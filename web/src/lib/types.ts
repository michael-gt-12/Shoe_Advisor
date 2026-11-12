export type UserRole = 'guest' | 'user' | 'admin';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  isVerified: boolean;
  createdAt: string;
}

export type FootWidth = 'narrow' | 'regular' | 'wide';
export type ArchType = 'low' | 'medium' | 'high';

export interface UserProfile {
  userId: string;
  fullName: string;
  shoeSize?: string;
  budgetFrom?: number;
  budgetTo?: number;
  footWidth?: FootWidth;
  archType?: ArchType;
  activities?: string[];
  preferredBrands?: string[];
}

export type ConsultationMode = 'discovery' | 'evaluation';

export interface Consultation {
  id: string;
  userId: string;
  mode: ConsultationMode;
  title: string;
  createdAt: string;
  updatedAt: string;
  savedCount?: number;
  previewNote?: string;
  authenticityStatus?: 'Likely authentic' | 'Suspicious' | 'Insufficient evidence';
  shoePriceEtb?: number;
}

export interface ShoeRecommendation {
  id: string;
  title: string;
  brand?: string;
  model?: string;
  description: string;
  tradeOff: string;
  priceMin: number;
  priceMax: number;
  priceSource: 'ai_estimate' | 'sourced';
  sourcedSite?: string;
  isSaved?: boolean;
  imageUrl?: string;
}

export interface MessageContextState {
  purpose?: string;
  budget?: string;
  size?: string;
  footWidth?: string;
  archType?: string;
  activity?: string;
}

export interface Message {
  id: string;
  consultationId: string;
  sender: 'user' | 'assistant';
  content: string;
  recommendations?: ShoeRecommendation[];
  contextState?: MessageContextState;
  createdAt: string;
  isHelpful?: boolean;
}

export type ShoeAngle = 'side' | 'sole' | 'label' | 'heel' | 'top' | 'box';

export interface UploadedPhoto {
  id: string;
  angle: ShoeAngle;
  url: string;
  name: string;
  sizeBytes: number;
  status: 'uploaded' | 'uploading' | 'error';
  errorMsg?: string;
  progressPercent?: number;
}

export interface DimensionScore {
  key: string;
  name: string;
  score: number | null; // null if not scored (e.g. inner sole without photo)
  maxScore: number;
  weight: number;
  explanation: string;
}

export interface PriceSourceInfo {
  title: string;
  retrievedDate: string;
}

export interface ShoeEvaluationResult {
  id: string;
  consultationId: string;
  brand: string;
  model: string;
  userPriceEtb: number;
  whereBought?: string;
  notes?: string;
  photos: UploadedPhoto[];
  
  // Fit & Quality Score
  fitQualityScore: number;
  confidence: 'High' | 'Medium' | 'Low';
  confidenceExplanation: string;
  scoringVersion: string;

  // Authenticity
  authenticityOutcome: 'Likely authentic' | 'Suspicious' | 'Insufficient evidence';
  authenticitySupports: string[];
  authenticityConcerns: string[];
  authenticityDisclaimer: string;

  // Dimension Scores
  dimensionScores: DimensionScore[];

  // Price and Sources
  referenceRangeMin: number;
  referenceRangeMax: number;
  marketEstimateMin: number;
  marketEstimateMax: number;
  sources: PriceSourceInfo[];

  isSaved?: boolean;
  isHelpful?: boolean;
  createdAt: string;
}

export interface FavoriteItem {
  id: string;
  userId: string;
  consultationId: string;
  recommendationId?: string;
  evaluationId?: string;
  title: string;
  priceRange: string;
  brand?: string;
  model?: string;
  savedAt: string;
}

export type SubmissionStatus = 'pending' | 'approved' | 'rejected';

export interface ShoeModelSubmission {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  brand: string;
  model: string;
  category: string;
  referencePriceEtb: number;
  status: SubmissionStatus;
  adminNote?: string;
  imageUrl?: string;
  cloudinaryPublicId?: string;
  description?: string;
  typicalActivities?: string[];
  submittedAt: string;
  reviewedAt?: string;
}

export interface CatalogShoe {
  id: string;
  brand: string;
  model: string;
  category: string;
  referencePriceMin: number;
  referencePriceMax: number;
  typicalActivities: string[];
  buildQualityIndicator: string;
  verified: boolean;
  imageUrl?: string;
}

export interface SystemHealthItem {
  name: string;
  status: 'Operational' | 'Degraded' | 'Down';
  latencyMs?: number;
  lastChecked: string;
}

export interface AdminStats {
  registeredUsers: number;
  newUsersThisWeek: number;
  consultationsToday: number;
  evaluationsToday: number;
  aiCallsToday: number;
  aiQuotaMax: number;
  errorRatePercent: number;
  pendingModelCount: number;
  aiUsageLast30Days: { date: string; calls: number }[];
  systemHealth: SystemHealthItem[];
}

export interface AdminAuditLog {
  id: string;
  adminId: string;
  adminName: string;
  action: string;
  targetType: string;
  targetId: string;
  details: string;
  createdAt: string;
}

export interface FeedbackSubmission {
  id: string;
  userId: string;
  consultationId: string;
  messageId?: string;
  isHelpful: boolean;
  createdAt: string;
}

