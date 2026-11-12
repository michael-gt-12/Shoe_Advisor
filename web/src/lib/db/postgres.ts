import { Pool } from 'pg';
import {
  User,
  UserProfile,
  Consultation,
  Message,
  ShoeEvaluationResult,
  FavoriteItem,
  ShoeModelSubmission,
  CatalogShoe,
  AdminStats,
  AdminAuditLog,
  FeedbackSubmission,
  UploadedPhoto,
  DimensionScore,
  PriceSourceInfo
} from '../types.ts';

export class PostgresDatabase {
  private pool: Pool;
  private initialized = false;

  constructor(connectionString: string) {
    const isLocalhost = connectionString.includes('localhost') || connectionString.includes('127.0.0.1');

    this.pool = new Pool({
      connectionString,
      ssl: isLocalhost ? false : { rejectUnauthorized: false },
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000
    });
  }

  /**
   * Initializes tables in Supabase / PostgreSQL if they do not exist.
   */
  async initSchema() {
    if (this.initialized) return;

    try {
      await this.pool.query(`
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          full_name TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT 'user',
          is_verified BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS user_profiles (
          user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
          full_name TEXT NOT NULL,
          shoe_size TEXT,
          budget_from INTEGER,
          budget_to INTEGER,
          foot_width TEXT,
          arch_type TEXT,
          activities JSONB DEFAULT '[]'::jsonb,
          preferred_brands JSONB DEFAULT '[]'::jsonb,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS consultations (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          mode TEXT NOT NULL,
          title TEXT NOT NULL,
          preview_note TEXT,
          authenticity_status TEXT,
          shoe_price_etb INTEGER,
          saved_count INTEGER DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS messages (
          id TEXT PRIMARY KEY,
          consultation_id TEXT NOT NULL REFERENCES consultations(id) ON DELETE CASCADE,
          sender TEXT NOT NULL,
          content TEXT NOT NULL,
          recommendations JSONB,
          context_state JSONB,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS uploaded_photos (
          id TEXT PRIMARY KEY,
          consultation_id TEXT NOT NULL REFERENCES consultations(id) ON DELETE CASCADE,
          angle TEXT NOT NULL,
          url TEXT NOT NULL,
          name TEXT NOT NULL,
          size_bytes INTEGER NOT NULL,
          status TEXT NOT NULL,
          progress_percent INTEGER DEFAULT 100,
          error_msg TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS evaluations (
          id TEXT PRIMARY KEY,
          consultation_id TEXT UNIQUE NOT NULL REFERENCES consultations(id) ON DELETE CASCADE,
          brand TEXT NOT NULL,
          model TEXT NOT NULL,
          user_price_etb INTEGER NOT NULL,
          where_bought TEXT,
          notes TEXT,
          fit_quality_score REAL NOT NULL,
          confidence TEXT NOT NULL,
          confidence_explanation TEXT NOT NULL,
          scoring_version TEXT NOT NULL,
          authenticity_outcome TEXT NOT NULL,
          authenticity_supports JSONB NOT NULL DEFAULT '[]'::jsonb,
          authenticity_concerns JSONB NOT NULL DEFAULT '[]'::jsonb,
          authenticity_disclaimer TEXT NOT NULL,
          dimension_scores JSONB NOT NULL DEFAULT '[]'::jsonb,
          reference_range_min INTEGER NOT NULL,
          reference_range_max INTEGER NOT NULL,
          market_estimate_min INTEGER NOT NULL,
          market_estimate_max INTEGER NOT NULL,
          sources JSONB NOT NULL DEFAULT '[]'::jsonb,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS favorites (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          consultation_id TEXT NOT NULL REFERENCES consultations(id) ON DELETE CASCADE,
          recommendation_id TEXT,
          evaluation_id TEXT,
          title TEXT NOT NULL,
          price_range TEXT NOT NULL,
          brand TEXT,
          model TEXT,
          saved_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS model_submissions (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          user_name TEXT NOT NULL,
          user_email TEXT NOT NULL,
          brand TEXT NOT NULL,
          model TEXT NOT NULL,
          category TEXT NOT NULL,
          reference_price_etb INTEGER NOT NULL,
          status TEXT NOT NULL DEFAULT 'pending',
          admin_note TEXT,
          image_url TEXT,
          cloudinary_public_id TEXT,
          description TEXT,
          typical_activities JSONB DEFAULT '[]'::jsonb,
          submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          reviewed_at TIMESTAMPTZ
        );

        CREATE TABLE IF NOT EXISTS catalog_shoes (
          id TEXT PRIMARY KEY,
          brand TEXT NOT NULL,
          model TEXT NOT NULL,
          category TEXT NOT NULL,
          reference_price_min INTEGER NOT NULL,
          reference_price_max INTEGER NOT NULL,
          typical_activities JSONB NOT NULL DEFAULT '[]'::jsonb,
          build_quality_indicator TEXT NOT NULL,
          verified BOOLEAN NOT NULL DEFAULT TRUE,
          image_url TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS admin_audit_logs (
          id TEXT PRIMARY KEY,
          admin_id TEXT NOT NULL,
          admin_name TEXT NOT NULL,
          action TEXT NOT NULL,
          target_type TEXT NOT NULL,
          target_id TEXT NOT NULL,
          details TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS feedback (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          consultation_id TEXT NOT NULL REFERENCES consultations(id) ON DELETE CASCADE,
          message_id TEXT,
          is_helpful BOOLEAN NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS system_health (
          name TEXT PRIMARY KEY,
          status TEXT NOT NULL,
          latency_ms INTEGER NOT NULL,
          last_checked TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS ai_daily_usage (
          date TEXT PRIMARY KEY,
          calls INTEGER NOT NULL
        );

        CREATE TABLE IF NOT EXISTS system_metrics (
          metric_key TEXT PRIMARY KEY,
          metric_value REAL NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);

      this.initialized = true;
    } catch (err) {
      console.error('PostgreSQL schema initialization error:', err);
    }
  }

  // Users
  async getUsers(): Promise<User[]> {
    await this.initSchema();
    const res = await this.pool.query('SELECT * FROM users ORDER BY created_at DESC');
    return res.rows.map(r => ({
      id: r.id,
      email: r.email,
      fullName: r.full_name,
      role: r.role,
      isVerified: Boolean(r.is_verified),
      createdAt: r.created_at.toISOString()
    }));
  }

  async getUserById(id: string): Promise<User | undefined> {
    await this.initSchema();
    const res = await this.pool.query('SELECT * FROM users WHERE id = $1', [id]);
    if (res.rows.length === 0) return undefined;
    const r = res.rows[0];
    return {
      id: r.id,
      email: r.email,
      fullName: r.full_name,
      role: r.role,
      isVerified: Boolean(r.is_verified),
      createdAt: r.created_at.toISOString()
    };
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    await this.initSchema();
    const res = await this.pool.query('SELECT * FROM users WHERE LOWER(email) = LOWER($1)', [email]);
    if (res.rows.length === 0) return undefined;
    const r = res.rows[0];
    return {
      id: r.id,
      email: r.email,
      fullName: r.full_name,
      role: r.role,
      isVerified: Boolean(r.is_verified),
      createdAt: r.created_at.toISOString()
    };
  }

  async createUser(userData: Partial<User>): Promise<User> {
    await this.initSchema();
    const id = userData.id || `u-${Date.now()}`;
    const email = userData.email || '';
    const fullName = userData.fullName || 'User';
    const role = userData.role || 'user';
    const isVerified = userData.isVerified ?? false;

    await this.pool.query(
      `INSERT INTO users (id, email, full_name, role, is_verified, created_at)
       VALUES ($1, $2, $3, $4, $5, NOW())`,
      [id, email, fullName, role, isVerified]
    );

    await this.pool.query(
      `INSERT INTO user_profiles (user_id, full_name, updated_at)
       VALUES ($1, $2, NOW())
       ON CONFLICT (user_id) DO NOTHING`,
      [id, fullName]
    );

    return (await this.getUserById(id))!;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    await this.initSchema();
    const current = await this.getUserById(id);
    if (!current) return undefined;

    const email = updates.email !== undefined ? updates.email : current.email;
    const fullName = updates.fullName !== undefined ? updates.fullName : current.fullName;
    const role = updates.role !== undefined ? updates.role : current.role;
    const isVerified = updates.isVerified !== undefined ? updates.isVerified : current.isVerified;

    await this.pool.query(
      `UPDATE users SET email = $1, full_name = $2, role = $3, is_verified = $4 WHERE id = $5`,
      [email, fullName, role, isVerified, id]
    );

    return this.getUserById(id);
  }

  // Profile
  async getProfile(userId: string): Promise<UserProfile> {
    await this.initSchema();
    const res = await this.pool.query('SELECT * FROM user_profiles WHERE user_id = $1', [userId]);
    if (res.rows.length === 0) {
      const user = await this.getUserById(userId);
      const fullName = user?.fullName || 'User';
      await this.pool.query(
        `INSERT INTO user_profiles (user_id, full_name, updated_at) VALUES ($1, $2, NOW())`,
        [userId, fullName]
      );
      return {
        userId,
        fullName,
        shoeSize: '',
        activities: [],
        preferredBrands: []
      };
    }

    const r = res.rows[0];
    return {
      userId: r.user_id,
      fullName: r.full_name,
      shoeSize: r.shoe_size || '',
      budgetFrom: r.budget_from || undefined,
      budgetTo: r.budget_to || undefined,
      footWidth: r.foot_width || undefined,
      archType: r.arch_type || undefined,
      activities: r.activities || [],
      preferredBrands: r.preferred_brands || []
    };
  }

  async updateProfile(userId: string, profile: Partial<UserProfile>): Promise<UserProfile> {
    await this.initSchema();
    const current = await this.getProfile(userId);

    const fullName = profile.fullName !== undefined ? profile.fullName : current.fullName;
    const shoeSize = profile.shoeSize !== undefined ? profile.shoeSize : current.shoeSize;
    const budgetFrom = profile.budgetFrom !== undefined ? profile.budgetFrom : current.budgetFrom;
    const budgetTo = profile.budgetTo !== undefined ? profile.budgetTo : current.budgetTo;
    const footWidth = profile.footWidth !== undefined ? profile.footWidth : current.footWidth;
    const archType = profile.archType !== undefined ? profile.archType : current.archType;
    const activities = profile.activities !== undefined ? JSON.stringify(profile.activities) : JSON.stringify(current.activities || []);
    const preferredBrands = profile.preferredBrands !== undefined ? JSON.stringify(profile.preferredBrands) : JSON.stringify(current.preferredBrands || []);

    await this.pool.query(
      `INSERT INTO user_profiles (user_id, full_name, shoe_size, budget_from, budget_to, foot_width, arch_type, activities, preferred_brands, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9::jsonb, NOW())
       ON CONFLICT (user_id) DO UPDATE SET
         full_name = EXCLUDED.full_name,
         shoe_size = EXCLUDED.shoe_size,
         budget_from = EXCLUDED.budget_from,
         budget_to = EXCLUDED.budget_to,
         foot_width = EXCLUDED.foot_width,
         arch_type = EXCLUDED.arch_type,
         activities = EXCLUDED.activities,
         preferred_brands = EXCLUDED.preferred_brands,
         updated_at = NOW()`,
      [userId, fullName, shoeSize || null, budgetFrom || null, budgetTo || null, footWidth || null, archType || null, activities, preferredBrands]
    );

    return this.getProfile(userId);
  }

  // Consultations
  async getConsultations(userId: string): Promise<Consultation[]> {
    await this.initSchema();
    const query = userId === 'all'
      ? 'SELECT * FROM consultations ORDER BY created_at DESC'
      : 'SELECT * FROM consultations WHERE user_id = $1 ORDER BY created_at DESC';

    const res = userId === 'all'
      ? await this.pool.query(query)
      : await this.pool.query(query, [userId]);

    return res.rows.map(r => ({
      id: r.id,
      userId: r.user_id,
      mode: r.mode,
      title: r.title,
      previewNote: r.preview_note,
      authenticityStatus: r.authenticity_status,
      shoePriceEtb: r.shoe_price_etb,
      savedCount: r.saved_count || 0,
      createdAt: r.created_at.toISOString(),
      updatedAt: r.updated_at.toISOString()
    }));
  }

  async getConsultationById(id: string): Promise<Consultation | undefined> {
    await this.initSchema();
    const res = await this.pool.query('SELECT * FROM consultations WHERE id = $1', [id]);
    if (res.rows.length === 0) return undefined;
    const r = res.rows[0];
    return {
      id: r.id,
      userId: r.user_id,
      mode: r.mode,
      title: r.title,
      previewNote: r.preview_note,
      authenticityStatus: r.authenticity_status,
      shoePriceEtb: r.shoe_price_etb,
      savedCount: r.saved_count || 0,
      createdAt: r.created_at.toISOString(),
      updatedAt: r.updated_at.toISOString()
    };
  }

  async createConsultation(userId: string, mode: 'discovery' | 'evaluation', title?: string): Promise<Consultation> {
    await this.initSchema();
    const id = `c-${Date.now()}`;
    const consTitle = title || (mode === 'discovery' ? 'New shoe discovery' : 'Shoe evaluation');

    await this.pool.query(
      `INSERT INTO consultations (id, user_id, mode, title, saved_count, created_at, updated_at)
       VALUES ($1, $2, $3, $4, 0, NOW(), NOW())`,
      [id, userId, mode, consTitle]
    );

    return (await this.getConsultationById(id))!;
  }

  async deleteConsultation(id: string, userId: string): Promise<boolean> {
    await this.initSchema();
    const cons = await this.getConsultationById(id);
    if (!cons) return false;
    if (cons.userId !== userId && userId !== 'u-admin') return false;

    await this.pool.query('DELETE FROM consultations WHERE id = $1', [id]);
    return true;
  }

  async deleteAllUserData(userId: string): Promise<boolean> {
    await this.initSchema();
    await this.pool.query('DELETE FROM consultations WHERE user_id = $1', [userId]);
    await this.pool.query('DELETE FROM favorites WHERE user_id = $1', [userId]);
    await this.pool.query('DELETE FROM user_profiles WHERE user_id = $1', [userId]);
    return true;
  }

  // Messages
  async getMessages(consultationId: string): Promise<Message[]> {
    await this.initSchema();
    const res = await this.pool.query('SELECT * FROM messages WHERE consultation_id = $1 ORDER BY created_at ASC', [consultationId]);
    return res.rows.map(r => ({
      id: r.id,
      consultationId: r.consultation_id,
      sender: r.sender,
      content: r.content,
      recommendations: r.recommendations || undefined,
      contextState: r.context_state || undefined,
      createdAt: r.created_at.toISOString()
    }));
  }

  async addMessage(consultationId: string, message: Omit<Message, 'id' | 'consultationId' | 'createdAt'>): Promise<Message> {
    await this.initSchema();
    const id = `m-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const recs = message.recommendations ? JSON.stringify(message.recommendations) : null;
    const ctx = message.contextState ? JSON.stringify(message.contextState) : null;

    await this.pool.query(
      `INSERT INTO messages (id, consultation_id, sender, content, recommendations, context_state, created_at)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6::jsonb, NOW())`,
      [id, consultationId, message.sender, message.content, recs, ctx]
    );

    await this.pool.query('UPDATE consultations SET updated_at = NOW() WHERE id = $1', [consultationId]);

    const res = await this.pool.query('SELECT * FROM messages WHERE id = $1', [id]);
    const r = res.rows[0];
    return {
      id: r.id,
      consultationId: r.consultation_id,
      sender: r.sender,
      content: r.content,
      recommendations: r.recommendations || undefined,
      contextState: r.context_state || undefined,
      createdAt: r.created_at.toISOString()
    };
  }

  // Evaluations
  async getEvaluation(consultationId: string): Promise<ShoeEvaluationResult | undefined> {
    await this.initSchema();
    const res = await this.pool.query('SELECT * FROM evaluations WHERE consultation_id = $1', [consultationId]);
    if (res.rows.length === 0) return undefined;
    const r = res.rows[0];

    const photosRes = await this.pool.query('SELECT * FROM uploaded_photos WHERE consultation_id = $1', [consultationId]);
    const photos: UploadedPhoto[] = photosRes.rows.map(p => ({
      id: p.id,
      angle: p.angle,
      url: p.url,
      name: p.name,
      sizeBytes: p.size_bytes,
      status: p.status,
      progressPercent: p.progress_percent,
      errorMsg: p.error_msg
    }));

    return {
      id: r.id,
      consultationId: r.consultation_id,
      brand: r.brand,
      model: r.model,
      userPriceEtb: r.user_price_etb,
      whereBought: r.where_bought || undefined,
      notes: r.notes || undefined,
      photos,
      fitQualityScore: Number(r.fit_quality_score),
      confidence: r.confidence,
      confidenceExplanation: r.confidence_explanation,
      scoringVersion: r.scoring_version,
      authenticityOutcome: r.authenticity_outcome,
      authenticitySupports: r.authenticity_supports || [],
      authenticityConcerns: r.authenticity_concerns || [],
      authenticityDisclaimer: r.authenticity_disclaimer,
      dimensionScores: r.dimension_scores || [],
      referenceRangeMin: r.reference_range_min,
      referenceRangeMax: r.reference_range_max,
      marketEstimateMin: r.market_estimate_min,
      marketEstimateMax: r.market_estimate_max,
      sources: r.sources || [],
      createdAt: r.created_at.toISOString()
    };
  }

  async saveEvaluation(evaluation: ShoeEvaluationResult): Promise<ShoeEvaluationResult> {
    await this.initSchema();
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      await client.query(
        `INSERT INTO evaluations (
          id, consultation_id, brand, model, user_price_etb, where_bought, notes,
          fit_quality_score, confidence, confidence_explanation, scoring_version,
          authenticity_outcome, authenticity_supports, authenticity_concerns, authenticity_disclaimer,
          dimension_scores, reference_range_min, reference_range_max, market_estimate_min, market_estimate_max,
          sources, created_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13::jsonb, $14::jsonb, $15, $16::jsonb, $17, $18, $19, $20, $21::jsonb, NOW()
        ) ON CONFLICT (consultation_id) DO UPDATE SET
          brand = EXCLUDED.brand,
          model = EXCLUDED.model,
          user_price_etb = EXCLUDED.user_price_etb,
          where_bought = EXCLUDED.where_bought,
          notes = EXCLUDED.notes,
          fit_quality_score = EXCLUDED.fit_quality_score,
          confidence = EXCLUDED.confidence,
          confidence_explanation = EXCLUDED.confidence_explanation,
          scoring_version = EXCLUDED.scoring_version,
          authenticity_outcome = EXCLUDED.authenticity_outcome,
          authenticity_supports = EXCLUDED.authenticity_supports,
          authenticity_concerns = EXCLUDED.authenticity_concerns,
          dimension_scores = EXCLUDED.dimension_scores,
          reference_range_min = EXCLUDED.reference_range_min,
          reference_range_max = EXCLUDED.reference_range_max,
          market_estimate_min = EXCLUDED.market_estimate_min,
          market_estimate_max = EXCLUDED.market_estimate_max,
          sources = EXCLUDED.sources`,
        [
          evaluation.id,
          evaluation.consultationId,
          evaluation.brand,
          evaluation.model,
          evaluation.userPriceEtb,
          evaluation.whereBought || null,
          evaluation.notes || null,
          evaluation.fitQualityScore,
          evaluation.confidence,
          evaluation.confidenceExplanation,
          evaluation.scoringVersion,
          evaluation.authenticityOutcome,
          JSON.stringify(evaluation.authenticitySupports),
          JSON.stringify(evaluation.authenticityConcerns),
          evaluation.authenticityDisclaimer,
          JSON.stringify(evaluation.dimensionScores),
          evaluation.referenceRangeMin,
          evaluation.referenceRangeMax,
          evaluation.marketEstimateMin,
          evaluation.marketEstimateMax,
          JSON.stringify(evaluation.sources)
        ]
      );

      await client.query('DELETE FROM uploaded_photos WHERE consultation_id = $1', [evaluation.consultationId]);

      for (const p of evaluation.photos) {
        await client.query(
          `INSERT INTO uploaded_photos (id, consultation_id, angle, url, name, size_bytes, status, progress_percent, error_msg, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())`,
          [p.id || `p-${Date.now()}-${Math.random()}`, evaluation.consultationId, p.angle, p.url, p.name, p.sizeBytes, p.status, p.progressPercent || 100, p.errorMsg || null]
        );
      }

      await client.query(
        `UPDATE consultations
         SET authenticity_status = $1, shoe_price_etb = $2, title = $3, preview_note = $4, updated_at = NOW()
         WHERE id = $5`,
        [
          evaluation.authenticityOutcome,
          evaluation.userPriceEtb,
          `${evaluation.brand} ${evaluation.model}, ${evaluation.userPriceEtb.toLocaleString()} ETB`,
          `Just now · ${evaluation.authenticityOutcome}`,
          evaluation.consultationId
        ]
      );

      await client.query('COMMIT');
      return evaluation;
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  }

  // Favorites
  async getFavorites(userId: string): Promise<FavoriteItem[]> {
    await this.initSchema();
    const res = await this.pool.query('SELECT * FROM favorites WHERE user_id = $1 ORDER BY saved_at DESC', [userId]);
    return res.rows.map(r => ({
      id: r.id,
      userId: r.user_id,
      consultationId: r.consultation_id,
      recommendationId: r.recommendation_id || undefined,
      evaluationId: r.evaluation_id || undefined,
      title: r.title,
      priceRange: r.price_range,
      brand: r.brand || undefined,
      model: r.model || undefined,
      savedAt: r.saved_at.toISOString()
    }));
  }

  async addFavorite(userId: string, item: Omit<FavoriteItem, 'id' | 'userId' | 'savedAt'>): Promise<FavoriteItem> {
    await this.initSchema();
    const existing = await this.pool.query('SELECT id FROM favorites WHERE user_id = $1 AND title = $2', [userId, item.title]);
    if (existing.rows.length > 0) {
      const all = await this.getFavorites(userId);
      return all.find(f => f.id === existing.rows[0].id)!;
    }

    const id = `fav-${Date.now()}`;
    await this.pool.query(
      `INSERT INTO favorites (id, user_id, consultation_id, recommendation_id, evaluation_id, title, price_range, brand, model, saved_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())`,
      [id, userId, item.consultationId, item.recommendationId || null, item.evaluationId || null, item.title, item.priceRange, item.brand || null, item.model || null]
    );

    await this.pool.query('UPDATE consultations SET saved_count = saved_count + 1 WHERE id = $1', [item.consultationId]);

    const res = await this.pool.query('SELECT * FROM favorites WHERE id = $1', [id]);
    const r = res.rows[0];
    return {
      id: r.id,
      userId: r.user_id,
      consultationId: r.consultation_id,
      title: r.title,
      priceRange: r.price_range,
      savedAt: r.saved_at.toISOString()
    };
  }

  async removeFavorite(id: string, userId: string): Promise<boolean> {
    await this.initSchema();
    const res = await this.pool.query('DELETE FROM favorites WHERE id = $1 AND user_id = $2', [id, userId]);
    return (res.rowCount || 0) > 0;
  }

  // Submissions
  async getSubmissions(): Promise<ShoeModelSubmission[]> {
    await this.initSchema();
    const res = await this.pool.query('SELECT * FROM model_submissions ORDER BY submitted_at DESC');
    return res.rows.map(r => ({
      id: r.id,
      userId: r.user_id,
      userName: r.user_name,
      userEmail: r.user_email,
      brand: r.brand,
      model: r.model,
      category: r.category,
      referencePriceEtb: r.reference_price_etb,
      status: r.status,
      adminNote: r.admin_note || undefined,
      imageUrl: r.image_url || undefined,
      cloudinaryPublicId: r.cloudinary_public_id || undefined,
      description: r.description || undefined,
      typicalActivities: r.typical_activities || [],
      submittedAt: r.submitted_at.toISOString(),
      reviewedAt: r.reviewed_at ? r.reviewed_at.toISOString() : undefined
    }));
  }

  async createSubmission(userId: string, data: {
    brand: string;
    model: string;
    category?: string;
    referencePriceEtb?: number;
    imageUrl?: string;
    cloudinaryPublicId?: string;
    description?: string;
    typicalActivities?: string[];
  }): Promise<ShoeModelSubmission> {
    await this.initSchema();
    const user = await this.getUserById(userId);
    const id = `sub-${Date.now()}`;
    const userName = user?.fullName || 'User';
    const userEmail = user?.email || '';
    const category = data.category || 'Casual';
    const refPrice = data.referencePriceEtb || 3000;
    const activities = data.typicalActivities ? JSON.stringify(data.typicalActivities) : JSON.stringify(['Daily wear']);

    await this.pool.query(
      `INSERT INTO model_submissions (id, user_id, user_name, user_email, brand, model, category, reference_price_etb, status, image_url, cloudinary_public_id, description, typical_activities, submitted_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'pending', $9, $10, $11, $12::jsonb, NOW())`,
      [id, userId, userName, userEmail, data.brand, data.model, category, refPrice, data.imageUrl || null, data.cloudinaryPublicId || null, data.description || null, activities]
    );

    const res = await this.pool.query('SELECT * FROM model_submissions WHERE id = $1', [id]);
    const r = res.rows[0];
    return {
      id: r.id,
      userId: r.user_id,
      userName: r.user_name,
      userEmail: r.user_email,
      brand: r.brand,
      model: r.model,
      category: r.category,
      referencePriceEtb: r.reference_price_etb,
      status: r.status,
      imageUrl: r.image_url || undefined,
      cloudinaryPublicId: r.cloudinary_public_id || undefined,
      description: r.description || undefined,
      typicalActivities: r.typical_activities || [],
      submittedAt: r.submitted_at.toISOString()
    };
  }

  async updateSubmissionStatus(id: string, status: 'approved' | 'rejected', adminNote: string, adminUser: User): Promise<ShoeModelSubmission | undefined> {
    await this.initSchema();
    const subRes = await this.pool.query('SELECT * FROM model_submissions WHERE id = $1', [id]);
    if (subRes.rows.length === 0) return undefined;
    const sub = subRes.rows[0];

    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      await client.query(
        `INSERT INTO admin_audit_logs (id, admin_id, admin_name, action, target_type, target_id, details, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())`,
        [
          `log-${Date.now()}`,
          adminUser.id,
          adminUser.fullName,
          status === 'approved' ? 'APPROVE_SHOE_MODEL' : 'REJECT_SHOE_MODEL',
          'ShoeModelSubmission',
          id,
          `${status === 'approved' ? 'Approved' : 'Rejected'} ${sub.brand} ${sub.model} submitted by ${sub.user_name}. ${status === 'rejected' ? 'Removed from database and storage.' : 'Added to AI catalog knowledge base.'} Note: ${adminNote || 'None'}`
        ]
      );

      if (status === 'approved') {
        await client.query(
          'UPDATE model_submissions SET status = $1, admin_note = $2, reviewed_at = NOW() WHERE id = $3',
          [status, adminNote, id]
        );

        const activities = sub.typical_activities && Array.isArray(sub.typical_activities) && sub.typical_activities.length > 0
          ? sub.typical_activities
          : ['Daily wear'];

        await client.query(
          `INSERT INTO catalog_shoes (id, brand, model, category, reference_price_min, reference_price_max, typical_activities, build_quality_indicator, verified, image_url, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, TRUE, $9, NOW())`,
          [
            `cat-${Date.now()}`,
            sub.brand,
            sub.model,
            sub.category,
            Math.round(sub.reference_price_etb * 0.9),
            Math.round(sub.reference_price_etb * 1.15),
            JSON.stringify(activities),
            sub.description || 'Verified user submission record',
            sub.image_url || null
          ]
        );

        await client.query('COMMIT');
        const updated = await this.getSubmissions();
        return updated.find(s => s.id === id);
      } else {
        // If rejected: remove from database to save storage as requested
        await client.query('DELETE FROM model_submissions WHERE id = $1', [id]);
        await client.query('COMMIT');

        return {
          id: sub.id,
          userId: sub.user_id,
          userName: sub.user_name,
          userEmail: sub.user_email,
          brand: sub.brand,
          model: sub.model,
          category: sub.category,
          referencePriceEtb: sub.reference_price_etb,
          status: 'rejected',
          adminNote,
          imageUrl: sub.image_url,
          cloudinaryPublicId: sub.cloudinary_public_id,
          description: sub.description,
          submittedAt: sub.submitted_at.toISOString(),
          reviewedAt: new Date().toISOString()
        };
      }
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  }

  // Catalog
  async getCatalog(): Promise<CatalogShoe[]> {
    await this.initSchema();
    const res = await this.pool.query('SELECT * FROM catalog_shoes ORDER BY created_at DESC');
    return res.rows.map(r => ({
      id: r.id,
      brand: r.brand,
      model: r.model,
      category: r.category,
      referencePriceMin: r.reference_price_min,
      referencePriceMax: r.reference_price_max,
      typicalActivities: r.typical_activities || [],
      buildQualityIndicator: r.build_quality_indicator,
      verified: Boolean(r.verified),
      imageUrl: r.image_url || undefined
    }));
  }

  // Audit Logs
  async getAuditLogs(): Promise<AdminAuditLog[]> {
    await this.initSchema();
    const res = await this.pool.query('SELECT * FROM admin_audit_logs ORDER BY created_at DESC');
    return res.rows.map(r => ({
      id: r.id,
      adminId: r.admin_id,
      adminName: r.admin_name,
      action: r.action,
      targetType: r.target_type,
      targetId: r.target_id,
      details: r.details,
      createdAt: r.created_at.toISOString()
    }));
  }

  // Feedback
  async addFeedback(feedback: Omit<FeedbackSubmission, 'id' | 'createdAt'>): Promise<FeedbackSubmission> {
    await this.initSchema();
    const id = `fb-${Date.now()}`;
    await this.pool.query(
      `INSERT INTO feedback (id, user_id, consultation_id, message_id, is_helpful, created_at)
       VALUES ($1, $2, $3, $4, $5, NOW())`,
      [id, feedback.userId, feedback.consultationId, feedback.messageId || null, feedback.isHelpful]
    );

    return {
      id,
      ...feedback,
      createdAt: new Date().toISOString()
    };
  }

  async getFeedbackList(): Promise<FeedbackSubmission[]> {
    await this.initSchema();
    const res = await this.pool.query('SELECT * FROM feedback ORDER BY created_at DESC');
    return res.rows.map(r => ({
      id: r.id,
      userId: r.user_id,
      consultationId: r.consultation_id,
      messageId: r.message_id || undefined,
      isHelpful: Boolean(r.is_helpful),
      createdAt: r.created_at.toISOString()
    }));
  }

  // Admin Stats
  async getAdminStats(): Promise<AdminStats> {
    await this.initSchema();

    const usersCount = (await this.pool.query('SELECT COUNT(*) as c FROM users')).rows[0].c;
    const consultationsCount = (await this.pool.query('SELECT COUNT(*) as c FROM consultations')).rows[0].c;
    const evaluationsCount = (await this.pool.query("SELECT COUNT(*) as c FROM consultations WHERE mode = 'evaluation'")).rows[0].c;
    const pendingCount = (await this.pool.query("SELECT COUNT(*) as c FROM model_submissions WHERE status = 'pending'")).rows[0].c;

    const healthRows = (await this.pool.query('SELECT * FROM system_health')).rows;
    const usageRows = (await this.pool.query('SELECT * FROM ai_daily_usage')).rows;

    const metricRows = (await this.pool.query('SELECT * FROM system_metrics')).rows;
    const metricMap = new Map(metricRows.map(m => [m.metric_key, Number(m.metric_value)]));

    return {
      registeredUsers: Number(usersCount) || 1240,
      newUsersThisWeek: metricMap.get('new_users_week') || 18,
      consultationsToday: Number(consultationsCount) || 86,
      evaluationsToday: Number(evaluationsCount) || 34,
      aiCallsToday: metricMap.get('ai_calls_today') || 412,
      aiQuotaMax: metricMap.get('ai_quota_max') || 1000,
      errorRatePercent: metricMap.get('error_rate_percent') || 0.8,
      pendingModelCount: Number(pendingCount),
      aiUsageLast30Days: usageRows.map(r => ({ date: r.date, calls: r.calls })),
      systemHealth: healthRows.map(r => ({
        name: r.name,
        status: r.status as 'Operational' | 'Degraded' | 'Down',
        latencyMs: r.latency_ms,
        lastChecked: r.last_checked
      }))
    };
  }
}

