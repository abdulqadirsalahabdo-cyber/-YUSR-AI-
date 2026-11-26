export type Language = 'ar' | 'en';

export type UserSegment =
  | 'individual_family'
  | 'small_business'
  | 'freelancer_creator'
  | 'investor'
  | 'green_initiative';

export type LegalForm =
  | 'informal_planning'
  | 'sole_proprietorship'
  | 'llc_company'
  | 'salaried_household';

export type RevenueBracket =
  | 'under_500k'
  | '500k_to_3m'
  | '3m_to_15m'
  | '15m_to_20m'
  | 'over_20m';

export type DisputeStatus =
  | 'no_disputes'
  | 'unfiled_returns'
  | 'legacy_dispute'
  | 'new_registrant';

export type RuleClassification = 'official_rule' | 'illustrative_guidance';

export interface KnowledgeRule {
  id: string;
  category: 'sme' | 'disputes' | 'digital' | 'family' | 'green' | 'compliance' | 'transparency';
  classification: RuleClassification;
  sourceOrgAr: string;
  sourceOrgEn: string;
  legalRefAr: string;
  legalRefEn: string;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  detailsAr: string[];
  detailsEn: string[];
  officialChannelsAr: string;
  officialChannelsEn: string;
  keywords: string[];
}

export interface EligibilityInput {
  segment: UserSegment;
  legalForm: LegalForm;
  revenueBracket: RevenueBracket;
  isGreenActivity: boolean;
  disputeStatus: DisputeStatus;
}

export interface FacilitationTrack {
  trackId: string;
  ruleId: string;
  classification: RuleClassification;
  titleAr: string;
  titleEn: string;
  rationaleAr: string;
  rationaleEn: string;
  sourceAr: string;
  sourceEn: string;
  documentsAr: string[];
  documentsEn: string[];
  actionPlanAr: string[];
  actionPlanEn: string[];
}

export interface EligibilityResult {
  evaluatedAt: string;
  input: EligibilityInput;
  tracks: FacilitationTrack[];
  advisoryNoteAr: string;
  advisoryNoteEn: string;
}

export interface SimulatorInput {
  annualRevenueEgp: number;
  operatingExpenseRatio: number;
  segment: UserSegment;
  isFormalized: boolean;
  isGreenActivity: boolean;
}

export interface SimulatorBreakdown {
  grossRevenue: number;
  operatingExpenses: number;
  estimatedTaxContribution: number;
  complianceAndPenaltyBuffer: number;
  netCashflowRetained: number;
  reinvestmentCapacity: number;
  financingReadinessScore: number;
  appliedRuleId: string;
  effectiveRatePercent: number;
}

export interface SimulatorResult {
  input: SimulatorInput;
  currentBaseline: SimulatorBreakdown;
  withFacilitation: SimulatorBreakdown;
  annualNetGainEgp: number;
  cashflowRetentionLiftPercent: number;
  formulaSummaryAr: string;
  formulaSummaryEn: string;
}

export interface SavedEligibilityRecord {
  id: string;
  createdAt: string;
  titleAr: string;
  titleEn: string;
  result: EligibilityResult;
}

export interface SavedSimulationRecord {
  id: string;
  createdAt: string;
  labelAr: string;
  labelEn: string;
  result: SimulatorResult;
}

export interface BookmarkedGuidanceRecord {
  id: string;
  ruleId: string;
  createdAt: string;
  question: string;
  answer: string;
  sourceRef: string;
  classification: RuleClassification;
}

export interface ReminderItem {
  id: string;
  titleAr: string;
  titleEn: string;
  dueDate: string;
  completed: boolean;
}

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  actionType: 'eligibility' | 'simulation' | 'explainer' | 'profile' | 'auth';
  descriptionAr: string;
  descriptionEn: string;
}

export interface UserProfile {
  email: string;
  fullName: string;
  segment: UserSegment;
  preferredLanguage: Language;
  verifiedAt: string;
  savedEligibility: SavedEligibilityRecord[];
  savedSimulations: SavedSimulationRecord[];
  bookmarkedGuidance: BookmarkedGuidanceRecord[];
  reminders: ReminderItem[];
  activityHistory: ActivityLogEntry[];
}

export interface TransparencyFeedbackItem {
  id: string;
  authorLabel: string;
  segment: UserSegment;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ExplainerResponse {
  status: 'grounded' | 'out_of_scope';
  answer: string;
  citedRuleIds: string[];
  classification: RuleClassification;
  sourceLabel: string;
  transparencyNote: string;
  officialChannels: string;
  cacheHit: boolean;
}
