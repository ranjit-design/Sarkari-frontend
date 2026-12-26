/**
 * TypeScript contracts mirroring the Django REST Framework serializers in ../backend.
 * DRF serializes DecimalField values as strings (e.g. "5000.00"), so money is `string` here.
 */

export type Lang = "en" | "ne";

export type CopyType = "ORIGINAL" | "NOTARIZED" | "PHOTOCOPY";

export type ProcedureCategory =
  | "PASSPORT"
  | "NID"
  | "TRANSPORT"
  | "LAND"
  | "BUSINESS"
  | "CIVIL_REGISTRATION"
  | "EDUCATION"
  | "POLICE"
  | "OTHER";

export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

// ---- procedures ----------------------------------------------------------

export interface DocumentRequirement {
  id: number;
  name_en: string;
  name_ne: string;
  description_en: string;
  description_ne: string;
  copy_type: CopyType;
  is_mandatory: boolean;
  sample_notes: string;
  sample_image_url: string;
  order: number;
}

export interface ConditionalRulePublic {
  id: number;
  name: string;
  question_en: string;
  question_ne: string;
  trigger_conditions: Record<string, unknown>;
  fee_multiplier: string;
  additional_fee_npr: string;
  extra_days: number;
  notes_en: string;
  notes_ne: string;
}

export interface ProcedureSummary {
  id: number;
  slug: string;
  title_en: string;
  title_ne: string;
  category: ProcedureCategory;
  category_display: string;
  summary_en: string;
  summary_ne: string;
  base_gov_fee_npr: string;
  optional_service_fee_npr: string;
  estimated_days: number;
  official_portal_url: string;
  last_verified_at: string;
}

export interface ProcedureDetail extends ProcedureSummary {
  documents: DocumentRequirement[];
  conditional_rules: ConditionalRulePublic[];
}

/** One row of POST /api/checklist/evaluate/ → checklist_items */
export interface ChecklistItem {
  id: number | null;
  key: string;
  name_en: string;
  name_ne: string;
  description_en: string;
  description_ne: string;
  copy_type: CopyType;
  is_mandatory: boolean;
  sample_notes: string;
  sample_image_url: string;
  /** "BASE" | "LOCATION:<scope>" | "CONDITIONAL:<rule name>" */
  source: string;
}

export interface ChecklistEvaluationRequest {
  procedure_id?: number;
  procedure_slug?: string;
  district_id?: number | null;
  municipality_id?: number | null;
  ward_id?: number | null;
  answers: Record<string, boolean | string | number>;
}

export interface ChecklistEvaluationResponse {
  procedure: {
    id: number;
    slug: string;
    title_en: string;
    title_ne: string;
    category: ProcedureCategory;
    official_portal_url: string;
  };
  location_context: {
    district_id: number | null;
    municipality_id: number | null;
    ward_id: number | null;
  };
  checklist_items: ChecklistItem[];
  fees: {
    currency: "NPR";
    official_government_fee: {
      base_fee_npr: string;
      location_adjustment_npr: string;
      conditional_penalty_npr: string;
      total_official_gov_fee_npr: string;
    };
    optional_platform_service_fee: {
      document_audit_service_fee_npr: string;
      is_optional: true;
    };
    combined_if_service_selected_npr: string;
  };
  estimated_days: number;
  applied_location_overrides: Array<{
    id: number;
    scope: string;
    specificity_level: 1 | 2 | 3;
    fee_adjustment_npr: string;
    override_estimated_days: number | null;
    notes_en: string;
    notes_ne: string;
  }>;
  applied_conditional_rules: Array<{
    id: number;
    name: string;
    trigger_conditions: Record<string, unknown>;
    fee_multiplier: string;
    additional_fee_npr: string;
    fee_delta_npr: string;
    extra_days: number;
    notes_en: string;
    notes_ne: string;
  }>;
  last_verified_at: string;
}

export interface SavedChecklistDTO {
  id: number;
  procedure_slug: string;
  municipality: number | null;
  ward: number | null;
  answers: Record<string, boolean | string | number>;
  checked_keys: string[];
  updated_at: string;
}

// ---- locations -----------------------------------------------------------

export interface Province {
  id: number;
  code: number;
  name_en: string;
  name_ne: string;
}
export interface District {
  id: number;
  province: number;
  province_name: string;
  name_en: string;
  name_ne: string;
  code: string;
}
export interface Municipality {
  id: number;
  district: number;
  district_name: string;
  name_en: string;
  name_ne: string;
  municipality_type: string;
}
export interface Ward {
  id: number;
  municipality: number;
  municipality_name: string;
  ward_number: number;
  name_en: string;
  name_ne: string;
}

export type OfficeType =
  | "WARD"
  | "CDO"
  | "YATAYAT"
  | "MALPOT"
  | "PASSPORT"
  | "OCR"
  | "TAX"
  | "EDUCATION"
  | "POLICE"
  | "OTHER";

export interface GovOffice {
  id: number;
  office_type: OfficeType;
  office_type_display: string;
  name_en: string;
  name_ne: string;
  province: number | null;
  district: number | null;
  municipality: number | null;
  ward: number | null;
  address_en: string;
  address_ne: string;
  latitude: string | null;
  longitude: string | null;
  phat_guide: Array<{ counter: string; task: string }>;
  operating_hours: Record<string, string>;
  contact_phone: string;
  official_website: string;
  is_active: boolean;
}

export type CheckInTag =
  | "SERVER_WORKING"
  | "SERVER_DOWN"
  | "SHORT_QUEUE"
  | "MODERATE_QUEUE"
  | "LONG_QUEUE"
  | "TOKENS_FINISHED"
  | "PHOTOCOPY_OPEN"
  | "HOLIDAY_CLOSED";

export interface OfficeCheckIn {
  id: number;
  office: number;
  status_tag: CheckInTag;
  status_label: string;
  comment: string;
  upvotes: number;
  reported_latitude: string | null;
  reported_longitude: string | null;
  reported_by: string;
  created_at: string;
}

export interface OfficeIntelligence {
  health_level: "GOOD" | "WARNING" | "CRITICAL" | "UNKNOWN";
  health_badge: string;
  dominant_tag?: CheckInTag;
  recent_valid_count: number;
  weighted_scores: Record<string, number>;
}

export interface OfficeStatusResponse {
  office: GovOffice;
  window_hours: number;
  active_tags: Array<{ status_tag: CheckInTag; count: number }>;
  recent_check_ins: OfficeCheckIn[];
  intelligence?: OfficeIntelligence;
}

export interface LocationSummary {
  provinces: number;
  districts: number;
  municipalities: number;
  wards: number;
  offices: number;
}

// ---- reviews -------------------------------------------------------------

export type ReviewStatus =
  | "PENDING_PAYMENT"
  | "IN_REVIEW"
  | "READY_TO_VISIT"
  | "FIX_REQUIRED";

export interface ReviewDocument {
  id: number;
  document_label: string;
  original_filename: string;
  mime_type: string;
  file_size: number;
  is_watermarked: boolean;
  uploaded_at: string;
  purged_at: string | null;
  download_path: string | null;
}

export interface AuditUploadSlot {
  requirement_id: number | null;
  key: string;
  name_en: string;
  name_ne: string;
  copy_type: CopyType;
  is_mandatory: boolean;
  source: string;
}

export interface AuditDocumentFile {
  id: number;
  requirement: number | null;
  requirement_name: string;
  slot_label: string;
  original_filename: string;
  mime_type: string;
  file_size: number;
  is_watermarked: boolean;
  is_approved: boolean | null;
  issue_note: string;
  uploaded_at: string;
  download_path: string | null;
}

export interface DocumentAuditRequest {
  id: number;
  user: number;
  procedure: number;
  procedure_slug: string;
  procedure_title: string;
  municipality: number | null;
  municipality_name: string;
  status: ReviewStatus;
  reviewer_summary: string;
  checklist_checks: Record<string, boolean>;
  recheck_used: boolean;
  sla_due_at: string | null;
  created_at: string;
  completed_at: string | null;
  purged_at: string | null;
  upload_slots: AuditUploadSlot[];
  files: AuditDocumentFile[];
}

export interface DocumentReviewRequest {
  id: number;
  user: number;
  procedure: number;
  procedure_slug: string;
  procedure_title: string;
  status: ReviewStatus;
  reviewer_notes: string;
  completed_at: string | null;
  purge_after: string | null;
  created_at: string;
  updated_at: string;
  uploaded_documents: ReviewDocument[];
}

// ---- marketplace / payments ----------------------------------------------

export type PaymentProvider = "ESEWA" | "KHALTI";

export interface ServicePackage {
  id: number;
  slug: string;
  title_en: string;
  title_ne: string;
  description_en: string;
  description_ne: string;
  agent_name: string;
  agent_type: "LAWYER" | "CA" | "PARALEGAL" | "RUNNER";
  agent_type_display: string;
  agent_license_number: string;
  is_verified: boolean;
  service_fee_npr: string;
  estimated_gov_fee_note: string;
  milestones: Array<{ title_en: string; title_ne?: string; percentage: number }>;
  city: string;
}

export interface PaymentInitiateRequest {
  provider: PaymentProvider;
  purpose: "REVIEW" | "AUDIT" | "PACKAGE";
  review_request_id?: number;
  audit_request_id?: number;
  package_slug?: string;
  lang: Lang;
}

export interface PaymentInitiateResponse {
  transaction_id: number;
  provider: PaymentProvider;
  amount_npr: string;
  esewa_form?: { method: "POST"; action: string; fields: Record<string, string> };
  payment_url?: string;
}

export interface EscrowMilestone {
  id: number;
  payment_transaction: number;
  agent: number | null;
  title: string;
  percentage: number;
  amount_npr: string;
  status: "HELD" | "RELEASED" | "DISPUTED";
  dispute_reason: string;
  released_at: string | null;
}

export interface PaymentTransaction {
  id: number;
  user: number;
  provider: PaymentProvider | "CONNECTIPS";
  gateway_reference: string;
  amount_npr: string;
  status: "PENDING" | "VERIFIED" | "FAILED" | "REFUNDED";
  review_request: number | null;
  verified_at: string | null;
  created_at: string;
  escrow_milestones: EscrowMilestone[];
  newly_verified?: boolean;
}

// ---- auth ----------------------------------------------------------------

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  is_staff: boolean;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

// ---- diagnostics, calculators, profile vault & nibedan -------------------

export interface DiagnosticQuestion {
  key: string;
  question_en: string;
  question_ne?: string;
  options: Array<boolean | string>;
}

export interface PortalIssueDTO {
  id: number;
  slug: string;
  portal: "NAGARIK_APP" | "EPASSPORT" | "DOTM" | "OCR" | "TAX_PAN" | "MALPOT";
  symptom_en: string;
  symptom_ne: string;
  description_en: string;
  description_ne: string;
  diagnostic_questions: DiagnosticQuestion[];
  steps_count: number;
}

export interface ResolutionStepDTO {
  id: number;
  priority: number;
  condition_match: Record<string, unknown>;
  cause_en: string;
  cause_ne: string;
  fix_channel: string;
  can_fix_online: boolean;
  action_steps_en: string[];
  action_steps_ne: string[];
  required_documents: string[];
}

export interface DiagnoseResponse {
  issue: PortalIssueDTO;
  most_likely_resolution: ResolutionStepDTO | null;
  ranked_resolutions: ResolutionStepDTO[];
}

export interface DeadlineCalculatorResponse {
  calculator: "civil_registration" | "bluebook_renewal" | "document_validity";
  [key: string]: unknown;
}

export interface CitizenProfileVaultDTO {
  full_name_en: string;
  full_name_ne: string;
  citizenship_number: string;
  citizenship_issue_district: string;
  father_name_en: string;
  father_name_ne: string;
  mother_name_en: string;
  mother_name_ne: string;
  province_name: string;
  district_name: string;
  municipality_name: string;
  ward_number: string;
  tole_name: string;
  phone_number: string;
  vehicle_number: string;
  company_reg_number: string;
  updated_at?: string;
}

export interface NibedanTemplateDTO {
  id: number;
  slug: string;
  title_en: string;
  title_ne: string;
  recipient_title_ne: string;
  subject_ne: string;
  required_fields: string[];
}

export interface NibedanCompileResponse {
  template_slug: string;
  title_ne: string;
  date_bs: string;
  recipient_title_ne: string;
  subject_ne: string;
  compiled_body_ne: string;
  missing_fields: string[];
}

// ---- notifications & escrow ledger ---------------------------------------

export interface NotificationDTO {
  id: number;
  channel: "IN_APP" | "SMS" | "WHATSAPP";
  category: "AUDIT_UPDATE" | "RULE_CHANGE" | "DEADLINE_REMINDER" | "ESCROW_UPDATE" | "GENERAL";
  title: string;
  message: string;
  metadata: Record<string, unknown>;
  is_read: boolean;
  dispatched_externally: boolean;
  created_at: string;
}

export interface NotificationListResponse {
  unread_count: number;
  results: NotificationDTO[];
}

export interface EscrowLedgerEntryDTO {
  id: number;
  payment_transaction_id: number;
  milestone_id: number | null;
  entry_type: "ESCROW_HOLD" | "PLATFORM_FEE" | "AGENT_PAYOUT" | "DISPUTE_FREEZE" | "REFUND";
  amount_npr: string;
  note: string;
  created_at: string;
}

// ---- citizen_services (Gunaso, Notices, Reminders, Date Converter, Tax) ----

export interface DateInfoDTO {
  ad: string;
  ad_long: string;
  bs: string;
  bs_long_en: string;
  bs_long_ne: string;
  weekday_en: string;
  weekday_ne: string;
  days_from_today: number;
  difference_from_today: {
    years: number;
    months: number;
    days: number;
    is_past: boolean;
  };
  direction?: "BS_TO_AD" | "AD_TO_BS";
  input?: string;
}

export interface IncomeTaxRequest {
  annual_income: number;
  marital_status: "SINGLE" | "COUPLE";
  ssf_contribution?: number;
  cit_pf_contribution?: number;
  life_insurance_premium?: number;
  health_insurance_premium?: number;
  is_ssf_contributor?: boolean;
  is_female_single?: boolean;
}

export interface IncomeTaxResponse {
  fiscal_year: string;
  marital_status: "SINGLE" | "COUPLE";
  annual_income: number;
  deductions: {
    retirement: number;
    life_insurance: number;
    health_insurance: number;
    total: number;
  };
  taxable_income: number;
  slabs: Array<{
    from: number;
    to: number | null;
    rate_percent: number;
    taxable_amount: number;
    tax: number;
    note: string;
  }>;
  gross_tax: number;
  female_rebate: number;
  net_tax: number;
  monthly_tds: number;
  effective_rate_percent: number;
  disclaimer: string;
}

export type GrievanceCategory =
  | "SERVICE_DELAY"
  | "BRIBERY_DEMAND"
  | "STAFF_BEHAVIOUR"
  | "WRONG_INFORMATION"
  | "SYSTEM_DOWN"
  | "DOCUMENT_ERROR"
  | "OTHER";

export interface GrievanceCreateRequest {
  full_name: string;
  phone: string;
  email?: string;
  office?: number | null;
  office_name_text?: string;
  category: GrievanceCategory;
  subject: string;
  description: string;
  incident_date?: string | null;
}

export interface GrievanceDTO {
  id: number;
  ticket_no: string;
  subject: string;
  category: GrievanceCategory;
  category_display: string;
  office_display: string;
  status: "SUBMITTED" | "UNDER_REVIEW" | "FORWARDED" | "RESOLVED" | "CLOSED";
  status_display: string;
  official_response: string;
  status_history: Array<{ status: string; note: string; at: string }>;
  created_at: string;
  submitted_bs: string;
  resolved_at: string | null;
}

export interface GrievanceStatsDTO {
  total: number;
  resolved: number;
  in_progress: number;
  by_category: Array<{ category: string; label: string; count: number }>;
}

export type NoticeCategory =
  | "VACANCY"
  | "EXAM"
  | "OFFICE_NOTICE"
  | "POLICY_CHANGE"
  | "HOLIDAY";

export interface PublicNoticeDTO {
  id: number;
  category: NoticeCategory;
  category_display: string;
  title_en: string;
  title_ne: string;
  body_en: string;
  body_ne: string;
  issuing_body: string;
  source_url: string;
  published_on: string;
  published_bs: string;
  deadline: string | null;
  deadline_bs: string;
  days_left: number | null;
  is_pinned: boolean;
}

export type ReminderDocType =
  | "PASSPORT"
  | "DRIVING_LICENSE"
  | "BLUEBOOK_TAX"
  | "VEHICLE_INSURANCE"
  | "WARD_SIFARIS"
  | "POLICE_REPORT"
  | "WORK_PERMIT"
  | "TAX_RETURN"
  | "OTHER";

export interface DocumentReminderDTO {
  id: number;
  doc_type: ReminderDocType;
  doc_type_display: string;
  label: string;
  reference_hint: string;
  expiry_date: string;
  expiry_bs: string;
  remind_days_before: number;
  days_left: number;
  reminder_status: "EXPIRED" | "DUE_SOON" | "VALID";
  created_at: string;
}

// ---- official staff dashboard & audit logs --------------------------------

export interface OfficialOverviewDTO {
  stale_procedures: number;
  total_procedures: number;
  open_grievances: number;
  pending_audits: number;
  active_notices: number;
}

export interface OfficialProcedureDTO {
  id: number;
  slug: string;
  title_en: string;
  title_ne: string;
  category: ProcedureCategory;
  base_gov_fee_npr: string;
  optional_service_fee_npr: string;
  estimated_days: number;
  review_cycle_days: number;
  last_verified_at: string;
  is_active: boolean;
  is_stale: boolean;
}

export interface AuditLogDTO {
  id: number;
  actor: number | null;
  actor_username: string | null;
  action: string;
  target_type: string;
  target_id: string;
  ip_address: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}
