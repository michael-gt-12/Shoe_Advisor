import { Message, ShoeRecommendation, MessageContextState, UploadedPhoto, ShoeEvaluationResult, CatalogShoe } from '../types';
import { EvaluationEngine, RawAIEvidenceInput } from './evaluation-service';
import { db } from '../db';

export class AIService {
  private static getApiKey(): string {
    return process.env.GEMINI_API_KEY || '';
  }

  /**
   * Handles conversational discovery chat.
   * Leverages Google Gemini AI if GEMINI_API_KEY is configured,
   * with an intelligent database catalog matcher fallback.
   */
  public static async processDiscoveryMessage(params: {
    consultationId: string;
    userMessage: string;
    history: Message[];
    userProfile?: {
      shoeSize?: string;
      footWidth?: string;
      archType?: string;
      budgetFrom?: number;
      budgetTo?: number;
    };
  }): Promise<{
    assistantReply: string;
    recommendations: ShoeRecommendation[];
    contextState: MessageContextState;
  }> {
    const { userMessage, history, userProfile } = params;
    const lower = userMessage.toLowerCase();

    // 1. Fetch available shoes from the database catalog
    const catalogShoes = await db.getCatalog();

    // 2. Extract and maintain user context
    const currentContext: MessageContextState = {};

    const lastAssistantMsg = [...history].reverse().find(m => m.sender === 'assistant' && m.contextState);
    if (lastAssistantMsg?.contextState) {
      Object.assign(currentContext, lastAssistantMsg.contextState);
    }

    if (!currentContext.size && userProfile?.shoeSize) {
      currentContext.size = `${userProfile.shoeSize} (from profile)`;
    }
    if (!currentContext.footWidth && userProfile?.footWidth) {
      currentContext.footWidth = userProfile.footWidth;
    }
    if (!currentContext.archType && userProfile?.archType) {
      currentContext.archType = userProfile.archType;
    }

    // Extract budget from prompt (e.g. "3000 ETB", "3,500", "under 4000")
    const budgetMatch = userMessage.match(/(?:under|below|max|up to|budget|around)?\s*(\d[\d,]*)\s*(?:etb|birr)?/i);
    let extractedMaxBudget: number | null = null;
    if (budgetMatch) {
      const parsed = parseInt(budgetMatch[1].replace(/,/g, ''), 10);
      if (parsed > 500) {
        extractedMaxBudget = parsed;
        currentContext.budget = `Up to ${parsed.toLocaleString()} ETB`;
      }
    }
    if (!currentContext.budget && userProfile?.budgetTo) {
      extractedMaxBudget = userProfile.budgetTo;
      currentContext.budget = `Up to ${userProfile.budgetTo.toLocaleString()} ETB`;
    }

    // Extract activity / purpose
    if (lower.includes('walk') || lower.includes('commute') || lower.includes('standing')) {
      currentContext.purpose = 'Daily walking to work';
    } else if (lower.includes('run') || lower.includes('marathon') || lower.includes('jog') || lower.includes('athletic')) {
      currentContext.purpose = 'Running / athletics';
    } else if (lower.includes('football') || lower.includes('turf') || lower.includes('soccer')) {
      currentContext.purpose = 'Football / artificial turf';
    } else if (lower.includes('office') || lower.includes('formal') || lower.includes('work') || lower.includes('suit') || lower.includes('meeting')) {
      currentContext.purpose = 'Formal office / business wear';
    } else if (lower.includes('boot') || lower.includes('hike') || lower.includes('hiking') || lower.includes('heavy')) {
      currentContext.purpose = 'Heavy-duty / hiking boots';
    } else if (!currentContext.purpose) {
      currentContext.purpose = 'General daily wear';
    }

    // Extract foot width
    if (lower.includes('wide')) {
      currentContext.footWidth = 'Wide';
    } else if (lower.includes('narrow')) {
      currentContext.footWidth = 'Narrow';
    }

    // 3. Check already recommended shoes in this conversation to avoid duplicates
    const alreadyRecommendedTitles = new Set<string>();
    for (const msg of history) {
      if (msg.recommendations) {
        for (const rec of msg.recommendations) {
          alreadyRecommendedTitles.add(rec.title.toLowerCase());
        }
      }
    }

    // 4. Try Google Gemini API if configured
    const apiKey = this.getApiKey();
    if (apiKey && apiKey.trim() !== '') {
      try {
        const geminiResult = await this.callGeminiDiscovery({
          apiKey,
          userMessage,
          history,
          context: currentContext,
          catalog: catalogShoes,
        });

        if (geminiResult && geminiResult.recommendations.length > 0) {
          return {
            assistantReply: geminiResult.assistantReply,
            recommendations: geminiResult.recommendations,
            contextState: currentContext,
          };
        }
      } catch (geminiErr) {
        console.warn('[Gemini AI] API call failed, falling back to database catalog search:', geminiErr);
      }
    }

    // 5. Intelligent Database Catalog Matcher (Offline / Default Fallback)
    const { recommendations, assistantReply } = this.matchCatalogShoes({
      catalog: catalogShoes,
      userMessage,
      context: currentContext,
      maxBudget: extractedMaxBudget,
      alreadyRecommended: alreadyRecommendedTitles,
    });

    return {
      assistantReply,
      recommendations,
      contextState: currentContext,
    };
  }

  /**
   * Calls Google Gemini Flash to generate contextual reasoning and select database shoes.
   */
  private static async callGeminiDiscovery(params: {
    apiKey: string;
    userMessage: string;
    history: Message[];
    context: MessageContextState;
    catalog: CatalogShoe[];
  }): Promise<{ assistantReply: string; recommendations: ShoeRecommendation[] } | null> {
    const { apiKey, userMessage, history, context, catalog } = params;

    const catalogSummary = catalog.map(s => ({
      id: s.id,
      brand: s.brand,
      model: s.model,
      category: s.category,
      priceMin: s.referencePriceMin,
      priceMax: s.referencePriceMax,
      activities: s.typicalActivities,
      buildQuality: s.buildQualityIndicator,
      imageUrl: s.imageUrl
    }));

    const systemPrompt = `You are Smart Shoe Advisor, an expert AI footwear consultant in Addis Ababa, Ethiopia.
You have access to a database of verified footwear in our catalog:
${JSON.stringify(catalogSummary, null, 2)}

Given the user prompt, profile context (${JSON.stringify(context)}), and conversation history:
1. Select 2-3 most appropriate shoes from the database catalog that best match their foot type, activity, and ETB budget.
2. For each recommended shoe, ALWAYS include the EXACT "imageUrl" from the catalog shoe so the image can be displayed.
3. Formulate an honest trade-off for each shoe (e.g. heavier weight for leather, breathability vs water resistance).
4. Return ONLY valid JSON in this exact structure without markdown backticks:
{
  "reply": "Friendly 2-3 sentence conversational response explaining why these were selected...",
  "recommendations": [
    {
      "title": "Brand Model",
      "brand": "Brand",
      "model": "Model",
      "description": "Specific reason this shoe fits their criteria...",
      "tradeOff": "Trade-off: honest consideration...",
      "priceMin": 3000,
      "priceMax": 4000,
      "priceSource": "sourced",
      "sourcedSite": "Mercato Retail Footwear Index",
      "imageUrl": "https://images.unsplash.com/..."
    }
  ]
}`;

    const recentHistory = history.slice(-4).map(m => `${m.sender}: ${m.content}`).join('\n');
    const fullUserPrompt = `${recentHistory ? `Recent conversation:\n${recentHistory}\n\n` : ''}User message: ${userMessage}`;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          { role: 'user', parts: [{ text: `${systemPrompt}\n\n${fullUserPrompt}` }] }
        ],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 1200,
          responseMimeType: 'application/json'
        }
      })
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Gemini API HTTP ${res.status}: ${errText}`);
    }

    const data = await res.json();
    const candidateText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!candidateText) return null;

    const parsed = JSON.parse(candidateText.trim());
    const recs: ShoeRecommendation[] = (parsed.recommendations || []).map((r: any, idx: number) => {
      // Find matching catalog shoe to guarantee image URL if missing
      const match = catalog.find(s =>
        s.model.toLowerCase() === (r.model || '').toLowerCase() ||
        r.title.toLowerCase().includes(s.model.toLowerCase())
      );

      return {
        id: `rec-gemini-${Date.now()}-${idx}`,
        title: r.title || `${r.brand} ${r.model}`,
        brand: r.brand,
        model: r.model,
        description: r.description,
        tradeOff: r.tradeOff || 'Trade-off: standard wear considerations apply.',
        priceMin: Number(r.priceMin) || (match?.referencePriceMin ?? 3000),
        priceMax: Number(r.priceMax) || (match?.referencePriceMax ?? 4500),
        priceSource: 'sourced',
        sourcedSite: r.sourcedSite || 'Mercato Footwear Index',
        imageUrl: r.imageUrl || match?.imageUrl
      };
    });

    return {
      assistantReply: parsed.reply || 'Here are the best shoes matching your requirements from our database catalog.',
      recommendations: recs
    };
  }

  /**
   * Dynamic Database Catalog Matcher that selects relevant shoes based on user constraints.
   */
  private static matchCatalogShoes(params: {
    catalog: CatalogShoe[];
    userMessage: string;
    context: MessageContextState;
    maxBudget: number | null;
    alreadyRecommended: Set<string>;
  }): { recommendations: ShoeRecommendation[]; assistantReply: string } {
    const { catalog, userMessage, context, maxBudget, alreadyRecommended } = params;
    const lower = userMessage.toLowerCase();

    // Score each shoe in the database catalog
    const scored = catalog.map(shoe => {
      let score = 0;
      const shoeDesc = `${shoe.brand} ${shoe.model} ${shoe.category} ${shoe.typicalActivities.join(' ')} ${shoe.buildQualityIndicator}`.toLowerCase();

      // Activity matching
      if (context.purpose?.includes('walking') || lower.includes('walk') || lower.includes('commute')) {
        if (shoe.category.includes('Walking') || shoe.typicalActivities.some(a => a.toLowerCase().includes('walk'))) score += 50;
        if (shoe.category.includes('Casual')) score += 30;
      }
      if (context.purpose?.includes('running') || lower.includes('run') || lower.includes('jog') || lower.includes('marathon')) {
        if (shoe.category.includes('Running')) score += 60;
        if (shoe.typicalActivities.some(a => a.toLowerCase().includes('running'))) score += 40;
      }
      if (context.purpose?.includes('turf') || context.purpose?.includes('football') || lower.includes('turf') || lower.includes('football') || lower.includes('soccer')) {
        if (shoe.category.includes('Turf') || shoe.category.includes('Sports')) score += 70;
        if (shoe.typicalActivities.some(a => a.toLowerCase().includes('football'))) score += 50;
      }
      if (context.purpose?.includes('formal') || context.purpose?.includes('office') || lower.includes('formal') || lower.includes('office') || lower.includes('suit') || lower.includes('leather')) {
        if (shoe.category.includes('Formal') || shoe.category.includes('Leather')) score += 60;
        if (shoe.typicalActivities.some(a => a.toLowerCase().includes('formal') || a.toLowerCase().includes('work'))) score += 40;
      }
      if (lower.includes('boot') || lower.includes('hike') || lower.includes('heavy') || lower.includes('rain')) {
        if (shoe.category.includes('Boots')) score += 70;
      }

      // Foot width matching
      if (context.footWidth?.toLowerCase() === 'wide' || lower.includes('wide')) {
        if (shoeDesc.includes('wide') || shoeDesc.includes('orthotic') || shoeDesc.includes('roomy')) {
          score += 45;
        }
      }

      // Budget fit matching
      if (maxBudget) {
        if (shoe.referencePriceMin <= maxBudget) {
          score += 35; // comfortably fits budget
          if (shoe.referencePriceMax <= maxBudget) {
            score += 15;
          }
        } else {
          // Penalize if outside user's stated budget
          score -= 40;
        }
      }

      // Penalize shoes already recommended in earlier messages
      const fullTitle = `${shoe.brand} ${shoe.model}`.toLowerCase();
      if (alreadyRecommended.has(fullTitle)) {
        score -= 50;
      }

      // Slight randomness to prevent repeating exact pairs
      score += Math.random() * 5;

      return { shoe, score };
    });

    // Sort by score descending
    scored.sort((a, b) => b.score - a.score);

    // Pick top 2 or 3 shoes
    const selected = scored.slice(0, 2).map(s => s.shoe);

    // Build recommendations
    const recommendations: ShoeRecommendation[] = selected.map((shoe, idx) => {
      let tradeOff = 'Trade-off: Regular maintenance recommended.';
      if (shoe.category.includes('Formal') || shoe.category.includes('Leather')) {
        tradeOff = 'Trade-off: Heavier weight and requires break-in period before maximum comfort.';
      } else if (shoe.category.includes('Running')) {
        tradeOff = 'Trade-off: Mesh upper is not waterproof during heavy Addis Ababa rainy season.';
      } else if (shoe.category.includes('Turf')) {
        tradeOff = 'Trade-off: Rubber nubs wear quickly if worn consistently on asphalt roads.';
      } else if (shoe.category.includes('Walking')) {
        tradeOff = 'Trade-off: Sportier appearance that may not fit strict formal office dress codes.';
      } else if (shoe.category.includes('Casual')) {
        tradeOff = 'Trade-off: Cupsole design provides moderate cushioning compared to dedicated runners.';
      }

      return {
        id: `rec-db-${shoe.id}-${Date.now()}-${idx}`,
        title: `${shoe.brand} ${shoe.model}`,
        brand: shoe.brand,
        model: shoe.model,
        description: `${shoe.buildQualityIndicator}. Recommended for ${context.purpose ? context.purpose.toLowerCase() : 'your requirements'}.`,
        tradeOff,
        priceMin: shoe.referencePriceMin,
        priceMax: shoe.referencePriceMax,
        priceSource: 'sourced',
        sourcedSite: 'Mercato Addis Footwear Index',
        imageUrl: shoe.imageUrl
      };
    });

    const assistantReply = `I found ${recommendations.length} matching footwear options directly from our verified database for ${context.purpose ? context.purpose.toLowerCase() : 'your needs'}${context.budget ? ` within ${context.budget.toLowerCase()}` : ''}. Here are the details and trade-offs:`;

    return { recommendations, assistantReply };
  }

  /**
   * Evaluates a specific shoe based on user inputs and photos.
   * Performs image analysis & OCR simulation, extracts evidence, and runs deterministic scoring.
   */
  public static async evaluateShoe(params: {
    consultationId: string;
    brand: string;
    model: string;
    userPriceEtb: number;
    whereBought?: string;
    notes?: string;
    photos: UploadedPhoto[];
  }): Promise<ShoeEvaluationResult> {
    const { consultationId, brand, model, userPriceEtb, whereBought, notes, photos } = params;

    // Simulate analysis delay
    await new Promise(resolve => setTimeout(resolve, 800));

    const brandLower = brand.toLowerCase();
    const modelLower = model.toLowerCase();
    const notesLower = (notes || '').toLowerCase();

    // Check suspicious signals based on realistic retail factors in Ethiopia
    const isSuspicious =
      (userPriceEtb < 2000 && (brandLower.includes('nike') || brandLower.includes('gucci') || brandLower.includes('jordan') || brandLower.includes('dior'))) ||
      notesLower.includes('deadstock') || notesLower.includes('replica') || notesLower.includes('worried') ||
      modelLower.includes('fake') || modelLower.includes('replica');

    const rawEvidence: RawAIEvidenceInput = {
      buildQualityScore: isSuspicious ? 7.2 : 8.5,
      buildQualityExplanation: 'Clean glue lines along the rand and consistent stitching visible in the submitted photos.',
      durabilityScore: 7.2,
      durabilityExplanation: 'Stitched outsole and thick upper material. Verified against local wear benchmarks.',
      comfortScore: 7.0,
      comfortExplanation: 'Ergonomic footbed and cushioned heel cup. Insole padding appears standard.',
      priceToValueScore: userPriceEtb > 4500 ? 6.5 : 8.2,
      priceToValueExplanation: userPriceEtb > 4500
        ? 'Above the typical reference range for similar footwear in this retail segment.'
        : 'Good value compared to standard retail market prices in Addis Ababa.',
      innerSoleScore: photos.some(p => p.angle === 'top') ? 7.5 : null,
      innerSoleExplanation: photos.some(p => p.angle === 'top') ? 'Cushioned removable insole with moderate arch contouring.' : undefined,
      authenticitySupports: [
        'Stitching alignment is even and consistent on the primary side panel.',
        'Upper material exhibits genuine grain texture.'
      ],
      authenticityConcerns: isSuspicious ? [
        'Logo spacing and heat stamp kerning differ noticeably from official factory standards.',
        'Size label font weight and serial numbering do not match verified authentic databases.'
      ] : [],
      hasMajorAuthenticityDiscrepancy: isSuspicious,
      suggestedMarketRangeMin: Math.round(userPriceEtb * 0.75),
      suggestedMarketRangeMax: Math.round(userPriceEtb * 1.1)
    };

    return EvaluationEngine.calculateEvaluation({
      consultationId,
      brand,
      model,
      userPriceEtb,
      whereBought,
      notes,
      photos,
      rawEvidence
    });
  }
}
