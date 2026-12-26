"use client";

import axios, { AxiosError } from "axios";
import { useAppStore } from "./store";
import type {
  AuthResponse,
  AuthUser,
  ChecklistEvaluationRequest,
  ChecklistEvaluationResponse,
  District,
  DocumentAuditRequest,
  DocumentReviewRequest,
  AuditDocumentFile,
  GovOffice,
  LocationSummary,
  Municipality,
  OfficeCheckIn,
  OfficeStatusResponse,
  Paginated,
  PaymentInitiateRequest,
  PaymentInitiateResponse,
  PaymentTransaction,
  ProcedureSummary,
  Province,
  ReviewDocument,
  SavedChecklistDTO,
  ServicePackage,
  Ward,
  CheckInTag,
  PaymentProvider,
  PortalIssueDTO,
  DiagnoseResponse,
  DeadlineCalculatorResponse,
  CitizenProfileVaultDTO,
  NibedanTemplateDTO,
  NibedanCompileResponse,
  NotificationListResponse,
  NotificationDTO,
  EscrowLedgerEntryDTO,
  DateInfoDTO,
  IncomeTaxRequest,
  IncomeTaxResponse,
  GrievanceCreateRequest,
  GrievanceDTO,
  GrievanceStatsDTO,
  PublicNoticeDTO,
  DocumentReminderDTO,
  ReminderDocType,
  OfficialOverviewDTO,
  OfficialProcedureDTO,
  AuditLogDTO,
  NoticeCategory,
} from "@/types/api";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api";

/** Axios instance pointing at the Django REST backend. */
export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { Accept: "application/json" },
});

api.interceptors.request.use((config) => {
  const token = useAppStore.getState().token;
  if (token) config.headers.Authorization = `Token ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error: AxiosError) => {
    // Stale/revoked token → drop it so the user is prompted to log in again.
    if (error.response?.status === 401) useAppStore.getState().logout();
    return Promise.reject(error);
  },
);

/** Pull a human-readable message out of a DRF error response. */
export function apiErrorMessage(error: unknown, fallback = "Something went wrong."): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return "Network error — check your connection and try again.";
    const data = error.response.data as unknown;
    if (typeof data === "string") return data.slice(0, 200);
    if (data && typeof data === "object") {
      const record = data as Record<string, unknown>;
      const detail = record.detail ?? record.non_field_errors ?? Object.values(record)[0];
      if (Array.isArray(detail)) return String(detail[0]);
      if (detail) return String(detail);
    }
  }
  return fallback;
}

// ---- endpoint helpers -----------------------------------------------------

export const endpoints = {
  procedures: async (params?: { category?: string; q?: string }) =>
    (await api.get<Paginated<ProcedureSummary>>("/procedures/", { params })).data,

  evaluateChecklist: async (body: ChecklistEvaluationRequest) =>
    (await api.post<ChecklistEvaluationResponse>("/checklist/evaluate/", body)).data,

  provinces: async () => (await api.get<Province[]>("/locations/provinces/")).data,
  districts: async (provinceId: number) =>
    (await api.get<District[]>("/locations/districts/", { params: { province_id: provinceId } })).data,
  municipalities: async (districtId: number) =>
    (
      await api.get<Municipality[]>("/locations/municipalities/", {
        params: { district_id: districtId },
      })
    ).data,
  wards: async (municipalityId: number) =>
    (await api.get<Ward[]>("/locations/wards/", { params: { municipality_id: municipalityId } }))
      .data,

  offices: async (params?: {
    office_type?: string;
    province_id?: number;
    district_id?: number;
    municipality_id?: number;
    q?: string;
    page?: number;
  }) => (await api.get<Paginated<GovOffice>>("/offices/", { params })).data,
  locationSummary: async () =>
    (await api.get<LocationSummary>("/locations/summary/")).data,
  officeStatus: async (id: number) =>
    (await api.get<OfficeStatusResponse>(`/offices/${id}/status/`)).data,
  createCheckIn: async (
    id: number,
    body: { status_tag: CheckInTag; comment?: string; reported_latitude?: string; reported_longitude?: string },
  ) => (await api.post<OfficeCheckIn>(`/offices/${id}/check-ins/`, body)).data,

  savedChecklists: async () => (await api.get<SavedChecklistDTO[]>("/checklists/saved/")).data,
  saveChecklist: async (body: Omit<SavedChecklistDTO, "id" | "updated_at">) =>
    (await api.post<SavedChecklistDTO>("/checklists/saved/", body)).data,

  audits: async () => (await api.get<Paginated<DocumentAuditRequest>>("/audits/")).data,
  createAudit: async (procedureId: number, municipalityId?: number | null) =>
    (
      await api.post<DocumentAuditRequest>("/audits/", {
        procedure: procedureId,
        municipality: municipalityId ?? null,
      })
    ).data,
  uploadAuditFile: async (
    auditId: number,
    requirementId: number | null,
    slotLabel: string,
    file: File,
    onProgress?: (pct: number) => void,
  ) => {
    const form = new FormData();
    if (requirementId !== null) form.append("requirement_id", String(requirementId));
    form.append("slot_label", slotLabel);
    form.append("file", file);
    return (
      await api.post<AuditDocumentFile>(`/audits/${auditId}/upload/`, form, {
        onUploadProgress: (e) => {
          if (onProgress && e.total) onProgress(Math.round((e.loaded / e.total) * 100));
        },
      })
    ).data;
  },

  reviews: async () => (await api.get<Paginated<DocumentReviewRequest>>("/reviews/")).data,
  createReview: async (procedureId: number) =>
    (await api.post<DocumentReviewRequest>("/reviews/", { procedure: procedureId })).data,
  uploadReviewDocument: async (
    reviewId: number,
    label: string,
    file: File,
    onProgress?: (pct: number) => void,
  ) => {
    const form = new FormData();
    form.append("document_label", label);
    form.append("file", file);
    return (
      await api.post<ReviewDocument>(`/reviews/${reviewId}/documents/`, form, {
        onUploadProgress: (e) => {
          if (onProgress && e.total) onProgress(Math.round((e.loaded / e.total) * 100));
        },
      })
    ).data;
  },

  packages: async () => (await api.get<Paginated<ServicePackage>>("/marketplace/packages/")).data,
  initiatePayment: async (body: PaymentInitiateRequest) =>
    (await api.post<PaymentInitiateResponse>("/payments/initiate/", body)).data,
  verifyPaymentCallback: async (body: { provider: PaymentProvider; data?: string; pidx?: string }) =>
    (await api.post<PaymentTransaction>("/payments/verify-callback/", body)).data,

  login: async (username: string, password: string) =>
    (await api.post<AuthResponse>("/auth/login/", { username, password })).data,
  register: async (username: string, email: string, password: string) =>
    (await api.post<AuthResponse>("/auth/register/", { username, email, password })).data,
  me: async () => (await api.get<AuthUser>("/auth/me/")).data,

  portalIssues: async (portal?: string) =>
    (await api.get<Paginated<PortalIssueDTO>>("/diagnostics/issues/", { params: portal ? { portal } : undefined })).data,
  diagnosePortalIssue: async (issue_slug: string, answers: Record<string, unknown>) =>
    (await api.post<DiagnoseResponse>("/diagnostics/diagnose/", { issue_slug, answers })).data,
  calculateDeadline: async (body: Record<string, unknown>) =>
    (await api.post<DeadlineCalculatorResponse>("/calculators/deadline/", body)).data,

  getProfileVault: async () =>
    (await api.get<CitizenProfileVaultDTO>("/profile-vault/")).data,
  updateProfileVault: async (body: Partial<CitizenProfileVaultDTO>) =>
    (await api.patch<CitizenProfileVaultDTO>("/profile-vault/", body)).data,
  nibedanTemplates: async () =>
    (await api.get<Paginated<NibedanTemplateDTO>>("/nibedan/templates/")).data,
  compileNibedan: async (template_slug: string, overrides?: Record<string, string>) =>
    (await api.post<NibedanCompileResponse>("/nibedan/compile/", { template_slug, overrides })).data,

  notifications: async () =>
    (await api.get<NotificationListResponse>("/notifications/")).data,
  markNotificationRead: async (id: number) =>
    (await api.post<NotificationDTO>(`/notifications/${id}/read/`)).data,
  markAllNotificationsRead: async () =>
    (await api.post<{ marked_read: number }>("/notifications/read-all/")).data,

  escrowLedger: async () =>
    (await api.get<EscrowLedgerEntryDTO[]>("/escrow/ledger/")).data,

  todayDate: async () => (await api.get<DateInfoDTO>("/tools/today/")).data,
  convertDate: async (direction: "BS_TO_AD" | "AD_TO_BS", date: string) =>
    (await api.get<DateInfoDTO>("/tools/date-convert/", { params: { direction, date } })).data,
  calculateIncomeTax: async (body: IncomeTaxRequest) =>
    (await api.post<IncomeTaxResponse>("/tools/income-tax/", body)).data,

  createGrievance: async (body: GrievanceCreateRequest) =>
    (await api.post<GrievanceDTO>("/grievances/", body)).data,
  trackGrievance: async (ticket_no: string, phone: string) =>
    (await api.get<GrievanceDTO>("/grievances/track/", { params: { ticket_no, phone } })).data,
  myGrievances: async () =>
    (await api.get<Paginated<GrievanceDTO>>("/grievances/mine/")).data,
  grievanceStats: async () =>
    (await api.get<GrievanceStatsDTO>("/grievances/stats/")).data,

  publicNotices: async (params?: { category?: string; q?: string; include_expired?: boolean }) =>
    (await api.get<Paginated<PublicNoticeDTO>>("/notices/", { params })).data,

  reminders: async () =>
    (await api.get<DocumentReminderDTO[]>("/reminders/")).data,
  createReminder: async (body: {
    doc_type: ReminderDocType;
    label?: string;
    reference_hint?: string;
    expiry_date: string;
    remind_days_before?: number;
  }) => (await api.post<DocumentReminderDTO>("/reminders/", body)).data,
  deleteReminder: async (id: number) => api.delete(`/reminders/${id}/`),

  officialOverview: async () =>
    (await api.get<OfficialOverviewDTO>("/official/overview/")).data,
  officialProcedures: async () =>
    (await api.get<OfficialProcedureDTO[]>("/official/procedures/")).data,
  officialUpdateProcedure: async (
    id: number,
    body: Partial<OfficialProcedureDTO> & { notify_saved_users?: boolean },
  ) => (await api.patch<OfficialProcedureDTO>(`/official/procedures/${id}/`, body)).data,
  officialVerifyProcedureNow: async (id: number) =>
    (await api.post<OfficialProcedureDTO>(`/official/procedures/${id}/verify-now/`)).data,
  officialGrievances: async () =>
    (await api.get<GrievanceDTO[]>("/official/grievances/")).data,
  officialRespondGrievance: async (
    id: number,
    body: { status: GrievanceDTO["status"]; official_response: string },
  ) => (await api.post<GrievanceDTO>(`/grievances/${id}/respond/`, body)).data,
  officialNotices: async () =>
    (await api.get<PublicNoticeDTO[]>("/official/notices/")).data,
  officialCreateNotice: async (body: {
    category: NoticeCategory;
    title_en: string;
    title_ne?: string;
    body_en?: string;
    issuing_body: string;
    source_url?: string;
    deadline?: string | null;
    is_pinned?: boolean;
    is_active?: boolean;
  }) => (await api.post<PublicNoticeDTO>("/official/notices/", body)).data,
  officialToggleNotice: async (id: number, body: { is_active?: boolean; is_pinned?: boolean }) =>
    (await api.patch<PublicNoticeDTO>(`/official/notices/${id}/`, body)).data,
  auditLogs: async () =>
    (await api.get<Paginated<AuditLogDTO>>("/audit-logs/")).data,
};

/**
 * Redirect the browser to the gateway. eSewa needs a signed form POST (built by Django);
 * Khalti returns a hosted payment_url. Verification always happens server-side afterwards.
 */
export function redirectToGateway(payload: PaymentInitiateResponse) {
  if (payload.esewa_form) {
    const form = document.createElement("form");
    form.method = payload.esewa_form.method;
    form.action = payload.esewa_form.action;
    for (const [name, value] of Object.entries(payload.esewa_form.fields)) {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = name;
      input.value = value;
      form.appendChild(input);
    }
    document.body.appendChild(form);
    form.submit();
    return;
  }
  if (payload.payment_url) window.location.href = payload.payment_url;
}
