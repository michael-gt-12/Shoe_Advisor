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
  FeedbackSubmission
} from '../types';

class MockDatabase {
  private users: User[] = [
    {
      id: 'u-1',
      email: 'michael@example.com',
      fullName: 'Michael Tekle',
      role: 'user',
      isVerified: true,
      createdAt: '2026-10-15T09:00:00Z',
    },
    {
      id: 'u-admin',
      email: 'admin@shoeadvisor.et',
      fullName: 'Admin User',
      role: 'admin',
      isVerified: true,
      createdAt: '2026-09-01T08:00:00Z',
    }
  ];

  private profiles: Record<string, UserProfile> = {
    'u-1': {
      userId: 'u-1',
      fullName: 'Michael Tekle',
      shoeSize: '42',
      budgetFrom: 1500,
      budgetTo: 4000,
      footWidth: 'regular',
      archType: 'medium',
      activities: ['Walking', 'Casual'],
      preferredBrands: ['Nike', 'Adidas', 'Clarks']
    }
  };

  private consultations: Consultation[] = [
    {
      id: 'c-1',
      userId: 'u-1',
      mode: 'discovery',
      title: 'Everyday walking shoes',
      createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
      savedCount: 2,
      previewNote: 'Yesterday · 2 saved'
    },
    {
      id: 'c-2',
      userId: 'u-1',
      mode: 'evaluation',
      title: 'Leather loafers, 4,200 ETB',
      createdAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
      authenticityStatus: 'Suspicious',
      shoePriceEtb: 4200,
      previewNote: '3 days ago · Suspicious'
    },
    {
      id: 'c-3',
      userId: 'u-1',
      mode: 'discovery',
      title: 'Football boots for turf',
      createdAt: new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString(),
      previewNote: 'Last week'
    }
  ];

  private messages: Record<string, Message[]> = {
    'c-1': [
      {
        id: 'm-1',
        consultationId: 'c-1',
        sender: 'user',
        content: 'I need durable shoes for walking to work every day. My budget is around 3,000 ETB.',
        createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString()
      },
      {
        id: 'm-2',
        consultationId: 'c-1',
        sender: 'assistant',
        content: 'Thanks! Here are two shoe types that fit daily walking within your budget. I picked them for cushioning and sturdy soles.',
        recommendations: [
          {
            id: 'rec-1',
            title: 'Cushioned walking sneaker',
            brand: 'Asics / Skechers style',
            description: 'Thick midsole and a grippy outsole for paved roads. Holds up to daily use.',
            tradeOff: 'Trade-off: sportier look than most office dress codes allow.',
            priceMin: 2400,
            priceMax: 3200,
            priceSource: 'ai_estimate',
            isSaved: true
          },
          {
            id: 'rec-2',
            title: 'Leather casual shoe',
            brand: 'Anbessa / Tikur Abay / Clarks style',
            description: 'Smart-casual look with a stitched sole that can be repaired.',
            tradeOff: 'Trade-off: heavier and needs a break-in period.',
            priceMin: 2800,
            priceMax: 3500,
            priceSource: 'sourced',
            sourcedSite: 'Mercato Addis Retail Index',
            isSaved: true
          }
        ],
        contextState: {
          purpose: 'Daily walking to work',
          budget: 'Up to 3,000 ETB',
          size: '42 (from profile)',
          footWidth: 'Not set'
        },
        createdAt: new Date(Date.now() - 24 * 3600 * 1000 + 4000).toISOString()
      }
    ]
  };

  private evaluations: Record<string, ShoeEvaluationResult> = {
    'c-2': {
      id: 'eval-1',
      consultationId: 'c-2',
      brand: 'Gucci / Salvatore Ferragamo Style',
      model: 'Leather Loafer Classic',
      userPriceEtb: 4200,
      whereBought: 'Bole Boutique shop in Addis Ababa',
      notes: 'Seller claims authentic Italian imported deadstock',
      photos: [
        {
          id: 'p-1',
          angle: 'side',
          url: 'https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=600&auto=format&fit=crop&q=80',
          name: 'loafer_side.jpg',
          sizeBytes: 1840000,
          status: 'uploaded',
          progressPercent: 100
        },
        {
          id: 'p-2',
          angle: 'sole',
          url: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600&auto=format&fit=crop&q=80',
          name: 'loafer_sole.jpg',
          sizeBytes: 2100000,
          status: 'uploaded',
          progressPercent: 100
        },
        {
          id: 'p-3',
          angle: 'label',
          url: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&auto=format&fit=crop&q=80',
          name: 'loafer_label.jpg',
          sizeBytes: 1540000,
          status: 'uploaded',
          progressPercent: 100
        }
      ],
      fitQualityScore: 7.4,
      confidence: 'Medium',
      confidenceExplanation: 'Weighted from 4 scored dimensions. Insole photo is missing.',
      scoringVersion: 'v1.2-weighted',
      authenticityOutcome: 'Suspicious',
      authenticitySupports: [
        'Stitching is even and clean on the primary side panel.',
        'Upper material exhibits genuine full-grain leather texture.'
      ],
      authenticityConcerns: [
        'Logo metal hardware spacing is uneven compared to official specs.',
        'Inner tongue heat stamp font kerning differs noticeably from reference models.',
        'Soles lack verified serial micro-embossing.'
      ],
      authenticityDisclaimer: 'Photos alone cannot prove a shoe is real or fake. Treat this as a signal, not a verdict.',
      dimensionScores: [
        {
          key: 'build_quality',
          name: 'Build quality',
          score: 8,
          maxScore: 10,
          weight: 0.30,
          explanation: 'Clean glue lines and consistent stitching in the photos.'
        },
        {
          key: 'durability',
          name: 'Durability indicators',
          score: 7,
          maxScore: 10,
          weight: 0.25,
          explanation: 'Stitched sole and thick upper leather. Not lab-tested.'
        },
        {
          key: 'comfort',
          name: 'Comfort suitability',
          score: 7,
          maxScore: 10,
          weight: 0.25,
          explanation: 'Fits your daily-walking purpose. Padded collar, but lining not fully visible.'
        },
        {
          key: 'price_to_value',
          name: 'Price-to-value',
          score: 6,
          maxScore: 10,
          weight: 0.20,
          explanation: 'Above the reference market range for similar unverified leather shoes in Ethiopia.'
        },
        {
          key: 'inner_sole',
          name: 'Inner sole materials',
          score: null,
          maxScore: 10,
          weight: 0.0,
          explanation: 'Not visible. Add a photo of the insole to score this.'
        }
      ],
      referenceRangeMin: 3200,
      referenceRangeMax: 3800,
      marketEstimateMin: 2900,
      marketEstimateMax: 4500,
      sources: [
        {
          title: 'Ethiopian Footwear Manufacturers Association Price Index',
          retrievedDate: 'Nov 2026'
        },
        {
          title: 'Addis Ababa Bole Retail Market Surveillance',
          retrievedDate: 'Oct 2026'
        }
      ],
      isSaved: false,
      isHelpful: undefined,
      createdAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString()
    }
  };

  private favorites: FavoriteItem[] = [
    {
      id: 'fav-1',
      userId: 'u-1',
      consultationId: 'c-1',
      recommendationId: 'rec-1',
      title: 'Cushioned walking sneaker',
      priceRange: '2,400–3,200 ETB',
      savedAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString()
    },
    {
      id: 'fav-2',
      userId: 'u-1',
      consultationId: 'c-1',
      recommendationId: 'rec-2',
      title: 'Leather casual shoe',
      priceRange: '2,800–3,500 ETB',
      savedAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString()
    }
  ];

  private submissions: ShoeModelSubmission[] = [
    {
      id: 'sub-1',
      userId: 'u-1',
      userName: 'Michael Tekle',
      userEmail: 'michael@example.com',
      brand: 'Anbessa Shoe',
      model: 'Classic Brogue 402',
      category: 'Dress / Oxford',
      referencePriceEtb: 3600,
      status: 'pending',
      submittedAt: '2026-11-10T14:30:00Z'
    },
    {
      id: 'sub-2',
      userId: 'u-2',
      userName: 'Abebe Kebede',
      userEmail: 'abebe@example.com',
      brand: 'Tikur Abay',
      model: 'Highland Work Boot',
      category: 'Work & Safety Boots',
      referencePriceEtb: 4800,
      status: 'pending',
      submittedAt: '2026-11-09T11:20:00Z'
    },
    {
      id: 'sub-3',
      userId: 'u-3',
      userName: 'Selam Haile',
      userEmail: 'selam@example.com',
      brand: 'Nike',
      model: 'Pegasus 40 Ethiopian Edition',
      category: 'Running Shoes',
      referencePriceEtb: 8500,
      status: 'approved',
      adminNote: 'Verified with official East Africa Nike catalogue.',
      submittedAt: '2026-11-05T09:15:00Z',
      reviewedAt: '2026-11-06T10:00:00Z'
    },
    {
      id: 'sub-4',
      userId: 'u-4',
      userName: 'Yonas T.',
      userEmail: 'yonas@example.com',
      brand: 'Adidas',
      model: 'Samba OG Green Stripes Fake Batch',
      category: 'Sneakers',
      referencePriceEtb: 1200,
      status: 'rejected',
      adminNote: 'Known non-authentic replica serial; cannot be accepted as catalog baseline.',
      submittedAt: '2026-11-04T16:00:00Z',
      reviewedAt: '2026-11-05T12:00:00Z'
    },
    {
      id: 'sub-5',
      userId: 'u-5',
      userName: 'Dawit M.',
      userEmail: 'dawit@example.com',
      brand: 'Peacock Shoe',
      model: 'Sheba Derby Brown',
      category: 'Casual Leather',
      referencePriceEtb: 3200,
      status: 'pending',
      submittedAt: '2026-11-11T08:00:00Z'
    },
    {
      id: 'sub-6',
      userId: 'u-6',
      userName: 'Hanna B.',
      userEmail: 'hanna@example.com',
      brand: 'Kangaroo Shoe',
      model: 'Campus Sneaker Vulcanized',
      category: 'Sneakers',
      referencePriceEtb: 2400,
      status: 'pending',
      submittedAt: '2026-11-11T13:45:00Z'
    },
    {
      id: 'sub-7',
      userId: 'u-7',
      userName: 'Ephrem G.',
      userEmail: 'ephrem@example.com',
      brand: 'Puma',
      model: 'Suede Classic XXI',
      category: 'Lifestyle',
      referencePriceEtb: 4600,
      status: 'pending',
      submittedAt: '2026-11-12T06:30:00Z'
    }
  ];

  private catalog: CatalogShoe[] = [
    {
      id: 'cat-1',
      brand: 'Anbessa Shoe',
      model: 'Classic Oxford 201',
      category: 'Dress Shoes',
      referencePriceMin: 3200,
      referencePriceMax: 3900,
      typicalActivities: ['Work', 'Formal', 'Daily'],
      buildQualityIndicator: 'Full grain Ethiopian calfskin, Goodyear welted sole',
      verified: true
    },
    {
      id: 'cat-2',
      brand: 'Nike',
      model: 'Air Zoom Pegasus 40',
      category: 'Running Shoes',
      referencePriceMin: 7800,
      referencePriceMax: 9500,
      typicalActivities: ['Running', 'Walking', 'Training'],
      buildQualityIndicator: 'Engineered mesh, dual Zoom Air units',
      verified: true
    },
    {
      id: 'cat-3',
      brand: 'Tikur Abay',
      model: 'Highland Trekker Boot',
      category: 'Boots',
      referencePriceMin: 4200,
      referencePriceMax: 5400,
      typicalActivities: ['Work', 'Hiking', 'Heavy duty'],
      buildQualityIndicator: 'Heavy duty cowhide, oil-resistant lugged sole',
      verified: true
    },
    {
      id: 'cat-4',
      brand: 'Adidas',
      model: 'Stan Smith Classic',
      category: 'Casual Sneakers',
      referencePriceMin: 5500,
      referencePriceMax: 7200,
      typicalActivities: ['Casual', 'Walking'],
      buildQualityIndicator: 'Synthetic leather upper, rubber cupsole',
      verified: true
    }
  ];

  private auditLogs: AdminAuditLog[] = [
    {
      id: 'log-1',
      adminId: 'u-admin',
      adminName: 'Admin User',
      action: 'APPROVE_SHOE_MODEL',
      targetType: 'ShoeModelSubmission',
      targetId: 'sub-3',
      details: 'Approved Nike Pegasus 40 Ethiopian Edition into verified catalog',
      createdAt: '2026-11-06T10:00:00Z'
    },
    {
      id: 'log-2',
      adminId: 'u-admin',
      adminName: 'Admin User',
      action: 'REJECT_SHOE_MODEL',
      targetType: 'ShoeModelSubmission',
      targetId: 'sub-4',
      details: 'Rejected Adidas replica batch submission from user Yonas T.',
      createdAt: '2026-11-05T12:00:00Z'
    }
  ];

  private feedback: FeedbackSubmission[] = [
    {
      id: 'fb-1',
      userId: 'u-1',
      consultationId: 'c-1',
      messageId: 'm-2',
      isHelpful: true,
      createdAt: '2026-11-11T10:15:00Z'
    }
  ];

  // Users & Auth
  getUsers(): User[] {
    return this.users;
  }

  getUserById(id: string): User | undefined {
    return this.users.find(u => u.id === id);
  }

  getUserByEmail(email: string): User | undefined {
    return this.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  createUser(userData: Partial<User>): User {
    const newUser: User = {
      id: `u-${Date.now()}`,
      email: userData.email || '',
      fullName: userData.fullName || 'User',
      role: userData.role || 'user',
      isVerified: userData.isVerified ?? false,
      createdAt: new Date().toISOString()
    };
    this.users.push(newUser);
    return newUser;
  }

  updateUser(id: string, updates: Partial<User>): User | undefined {
    const user = this.getUserById(id);
    if (!user) return undefined;
    Object.assign(user, updates);
    return user;
  }

  // Profile
  getProfile(userId: string): UserProfile {
    if (!this.profiles[userId]) {
      const user = this.getUserById(userId);
      this.profiles[userId] = {
        userId,
        fullName: user?.fullName || 'User',
        shoeSize: '',
        budgetFrom: undefined,
        budgetTo: undefined,
        footWidth: undefined,
        archType: undefined,
        activities: [],
        preferredBrands: []
      };
    }
    return this.profiles[userId];
  }

  updateProfile(userId: string, profile: Partial<UserProfile>): UserProfile {
    const current = this.getProfile(userId);
    const updated = { ...current, ...profile };
    this.profiles[userId] = updated;
    return updated;
  }

  // Consultations
  getConsultations(userId: string): Consultation[] {
    return this.consultations.filter(c => c.userId === userId || userId === 'all')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  getConsultationById(id: string): Consultation | undefined {
    return this.consultations.find(c => c.id === id);
  }

  createConsultation(userId: string, mode: 'discovery' | 'evaluation', title?: string): Consultation {
    const newC: Consultation = {
      id: `c-${Date.now()}`,
      userId,
      mode,
      title: title || (mode === 'discovery' ? 'New shoe discovery' : 'Shoe evaluation'),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      savedCount: 0
    };
    this.consultations.unshift(newC);
    this.messages[newC.id] = [];
    return newC;
  }

  deleteConsultation(id: string, userId: string): boolean {
    const index = this.consultations.findIndex(c => c.id === id && (c.userId === userId || userId === 'u-admin'));
    if (index === -1) return false;
    this.consultations.splice(index, 1);
    delete this.messages[id];
    delete this.evaluations[id];
    this.favorites = this.favorites.filter(f => f.consultationId !== id);
    return true;
  }

  deleteAllUserData(userId: string): boolean {
    const userConsultations = this.consultations.filter(c => c.userId === userId);
    for (const c of userConsultations) {
      delete this.messages[c.id];
      delete this.evaluations[c.id];
    }
    this.consultations = this.consultations.filter(c => c.userId !== userId);
    this.favorites = this.favorites.filter(f => f.userId !== userId);
    delete this.profiles[userId];
    return true;
  }

  // Messages
  getMessages(consultationId: string): Message[] {
    return this.messages[consultationId] || [];
  }

  addMessage(consultationId: string, message: Omit<Message, 'id' | 'consultationId' | 'createdAt'>): Message {
    if (!this.messages[consultationId]) {
      this.messages[consultationId] = [];
    }
    const newMsg: Message = {
      id: `m-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      consultationId,
      ...message,
      createdAt: new Date().toISOString()
    };
    this.messages[consultationId].push(newMsg);

    // Update consultation timestamp
    const cons = this.getConsultationById(consultationId);
    if (cons) {
      cons.updatedAt = newMsg.createdAt;
    }

    return newMsg;
  }

  // Evaluations
  getEvaluation(consultationId: string): ShoeEvaluationResult | undefined {
    return this.evaluations[consultationId];
  }

  saveEvaluation(evaluation: ShoeEvaluationResult): ShoeEvaluationResult {
    this.evaluations[evaluation.consultationId] = evaluation;
    const cons = this.getConsultationById(evaluation.consultationId);
    if (cons) {
      cons.authenticityStatus = evaluation.authenticityOutcome;
      cons.shoePriceEtb = evaluation.userPriceEtb;
      cons.title = `${evaluation.brand} ${evaluation.model}, ${evaluation.userPriceEtb.toLocaleString()} ETB`;
    }
    return evaluation;
  }

  // Favorites
  getFavorites(userId: string): FavoriteItem[] {
    return this.favorites.filter(f => f.userId === userId);
  }

  addFavorite(userId: string, item: Omit<FavoriteItem, 'id' | 'userId' | 'savedAt'>): FavoriteItem {
    const existing = this.favorites.find(f => f.userId === userId && f.title === item.title);
    if (existing) return existing;
    const newFav: FavoriteItem = {
      id: `fav-${Date.now()}`,
      userId,
      ...item,
      savedAt: new Date().toISOString()
    };
    this.favorites.unshift(newFav);

    // Increment consultation savedCount
    const cons = this.getConsultationById(item.consultationId);
    if (cons) {
      cons.savedCount = (cons.savedCount || 0) + 1;
    }
    return newFav;
  }

  removeFavorite(id: string, userId: string): boolean {
    const index = this.favorites.findIndex(f => f.id === id && f.userId === userId);
    if (index === -1) return false;
    this.favorites.splice(index, 1);
    return true;
  }

  // Submissions
  getSubmissions(): ShoeModelSubmission[] {
    return this.submissions;
  }

  createSubmission(userId: string, data: { brand: string; model: string; category?: string; referencePriceEtb?: number }): ShoeModelSubmission {
    const user = this.getUserById(userId);
    const newSub: ShoeModelSubmission = {
      id: `sub-${Date.now()}`,
      userId,
      userName: user?.fullName || 'User',
      userEmail: user?.email || '',
      brand: data.brand,
      model: data.model,
      category: data.category || 'Casual',
      referencePriceEtb: data.referencePriceEtb || 3000,
      status: 'pending',
      submittedAt: new Date().toISOString()
    };
    this.submissions.unshift(newSub);
    return newSub;
  }

  updateSubmissionStatus(id: string, status: 'approved' | 'rejected', adminNote: string, adminUser: User): ShoeModelSubmission | undefined {
    const sub = this.submissions.find(s => s.id === id);
    if (!sub) return undefined;
    sub.status = status;
    sub.adminNote = adminNote;
    sub.reviewedAt = new Date().toISOString();

    // Log action to audit log
    this.auditLogs.unshift({
      id: `log-${Date.now()}`,
      adminId: adminUser.id,
      adminName: adminUser.fullName,
      action: status === 'approved' ? 'APPROVE_SHOE_MODEL' : 'REJECT_SHOE_MODEL',
      targetType: 'ShoeModelSubmission',
      targetId: id,
      details: `${status === 'approved' ? 'Approved' : 'Rejected'} ${sub.brand} ${sub.model} submitted by ${sub.userName}. Note: ${adminNote || 'None'}`,
      createdAt: new Date().toISOString()
    });

    if (status === 'approved') {
      this.catalog.push({
        id: `cat-${Date.now()}`,
        brand: sub.brand,
        model: sub.model,
        category: sub.category,
        referencePriceMin: Math.round(sub.referencePriceEtb * 0.9),
        referencePriceMax: Math.round(sub.referencePriceEtb * 1.15),
        typicalActivities: ['Daily wear'],
        buildQualityIndicator: 'Verified user submission record',
        verified: true
      });
    }

    return sub;
  }

  // Catalog
  getCatalog(): CatalogShoe[] {
    return this.catalog;
  }

  // Audit Logs
  getAuditLogs(): AdminAuditLog[] {
    return this.auditLogs;
  }

  // Feedback
  addFeedback(feedback: Omit<FeedbackSubmission, 'id' | 'createdAt'>): FeedbackSubmission {
    const fb: FeedbackSubmission = {
      id: `fb-${Date.now()}`,
      ...feedback,
      createdAt: new Date().toISOString()
    };
    this.feedback.unshift(fb);
    return fb;
  }

  getFeedbackList(): FeedbackSubmission[] {
    return this.feedback;
  }

  // Admin Stats
  getAdminStats(): AdminStats {
    const pendingCount = this.submissions.filter(s => s.status === 'pending').length;
    return {
      registeredUsers: 1240,
      newUsersThisWeek: 18,
      consultationsToday: 86,
      evaluationsToday: 34,
      aiCallsToday: 412,
      aiQuotaMax: 1000,
      errorRatePercent: 0.8,
      pendingModelCount: pendingCount,
      aiUsageLast30Days: [
        { date: 'Oct 14', calls: 140 },
        { date: 'Oct 18', calls: 180 },
        { date: 'Oct 22', calls: 160 },
        { date: 'Oct 26', calls: 240 },
        { date: 'Oct 30', calls: 220 },
        { date: 'Nov 03', calls: 310 },
        { date: 'Nov 07', calls: 290 },
        { date: 'Nov 11', calls: 412 }
      ],
      systemHealth: [
        { name: 'Gemini API', status: 'Operational', latencyMs: 340, lastChecked: '1 min ago' },
        { name: 'Cloudinary', status: 'Operational', latencyMs: 120, lastChecked: '2 mins ago' },
        { name: 'PostgreSQL', status: 'Operational', latencyMs: 15, lastChecked: 'Just now' },
        { name: 'Search provider', status: 'Degraded', latencyMs: 1250, lastChecked: '5 mins ago' }
      ]
    };
  }
}

// Global singleton instance across Next.js API calls in dev mode
const globalForDb = globalThis as unknown as { mockDb?: MockDatabase };
export const db = globalForDb.mockDb || new MockDatabase();
if (process.env.NODE_ENV !== 'production') globalForDb.mockDb = db;
