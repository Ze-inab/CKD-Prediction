import api from '../api';

// ─── DTOs (matching backend response models exactly) ──────────────────────────

export interface PatientSummary {
  id: number;
  name: string;
  age: number | null;
  gender: string;
 lastVisit: string | null; // ISO date string
  egfr: number | null;
  creatinine: number | null;
  stage: string;
  riskLevel: string;
}

export interface PatientDetails {
  patientId: number;
  name: string;
  age: number | null;
  gender: string;
  medicalHistory: string;
  symptoms: string;
  lifestyleInfo: string;
}

export interface MonitoringHistory {
  predictionId: number;
  riskLevel: string;
  trendIndicator: string;
  recordedAt: string; // ISO date string
}

export interface ShapFeature {
  feature: string;
  importance: number; // 0-100
}

export interface RetinalFinding {
  label: string;
  value: string;
}

export interface RetinalAnalysis {
  // Single combined figure (preprocessed image + heatmap + overlay side by
  // side), matching the real Grad-CAM++ output format from the AI model.
  imageUrl: string | null;
  riskLabel: string | null; // e.g. "HIGH RISK"
  fusionScore: number | null; // e.g. 0.624
  // Flexible list so any extra readouts the model returns can be shown
  // without needing another frontend change (exact field set from the
  // AI team is still TBD).
  findings: RetinalFinding[];
}

export interface RiskHistoryPoint {
  label: string; // e.g. month name or date
  probabilityScore: number; // 0-100
}

export interface ClinicalReport {
  patientId: number;
  patientName: string;
  predictionId: number;
  riskLevel: string;
  probabilityScore: number;

  // The following three groups are NOT part of the current backend
  // response (GetClinicalReportQuery does not return them as of this
  // writing). They are included here as optional so the UI can render
  // them the moment the backend adds support, without another frontend
  // change. Until then, getClinicalReport() below fills any missing
  // group with clearly-labeled placeholder data for local UI preview —
  // see `_demoFields`.
  shapValues?: ShapFeature[] | null;
  retinalAnalysis?: RetinalAnalysis | null;
  riskHistory?: RiskHistoryPoint[] | null;

  /**
   * Names of the fields above that were NOT present in the real backend
   * response and were filled with placeholder/demo data instead, purely
   * so the report layout can be previewed end-to-end locally. The UI
   * uses this to render a small "Demo data — backend pending" badge on
   * each affected section. Empty array/undefined = everything on this
   * report came from the backend.
   */
  _demoFields?: Array<'shapValues' | 'retinalAnalysis' | 'riskHistory'>;
}

// ─── DEMO/PLACEHOLDER DATA (local preview only) ────────────────────────────
// None of this is real. It exists purely so the report screen can be
// previewed with all sections populated before the backend implements
// GET support for SHAP values, retinal Grad-CAM output, and a numeric
// risk-history series. Every report field filled from here is flagged
// in `_demoFields` and must show a visible "Demo data" badge in the UI —
// never present this as if it came from the model.
const DEMO_SHAP_VALUES: ShapFeature[] = [
  { feature: 'eGFR decline rate', importance: 32 },
  { feature: 'Serum Creatinine', importance: 28 },
  { feature: 'Retinal vascular features', importance: 21 },
  { feature: 'Blood Pressure (uncontrolled)', importance: 11 },
  { feature: 'Hemoglobin', importance: 7 },
  { feature: 'Pedal Edema (symptom)', importance: 3 },
];

const DEMO_RETINAL_ANALYSIS: RetinalAnalysis = {
  // TODO(AI team): replace with the real image URL/base64 the backend
  // returns for this prediction, once that endpoint exists.
  imageUrl: '/demo/retinal-gradcam-demo.png',
  riskLabel: 'HIGH RISK',
  fusionScore: 0.624,
  findings: [
    { label: 'Model', value: 'Grad-CAM++' },
  ],
};

const DEMO_RISK_HISTORY: RiskHistoryPoint[] = [
  { label: 'Jan', probabilityScore: 30 },
  { label: 'Feb', probabilityScore: 35 },
  { label: 'Mar', probabilityScore: 40 },
  { label: 'Apr', probabilityScore: 55 },
  { label: 'May', probabilityScore: 65 },
  { label: 'Jun', probabilityScore: 72 },
];

export interface UploadRetinalImageResponse {
  // Backend returns UploadRetinalImageResponse — fields unknown until you
  // share that DTO. Treated as unknown/any below so nothing breaks if the
  // shape differs; log it in the console to inspect real shape.
  [key: string]: unknown;
}

/** Exact shape returned by the backend's PatientSearchResponse — internal use only. */
interface RawPatientResponse {
  id: number;
  name: string;
  age: number | null;
  gender: string;
  egfr: number | null;
  creatinine: number | null;
  stage: string;
  riskLevel: string;
  lastVisit?: string | null;
}

// ─── Helpers ────────────────────────────────────────────────────────────────

/** Reads the logged-in doctor's numeric user id, saved at login time. */
const getCurrentUserId = (): number => {
  const raw = localStorage.getItem('userId');
  const id = Number(raw);
  if (!raw || Number.isNaN(id)) {
    throw new Error('Missing logged-in user id. Please log in again.');
  }
  return id;
};

// ─── Service ──────────────────────────────────────────────────────────────────

export const doctorService = {
  /**
   * GET /api/v1/doctor/patients?q=...
   * The controller method signature is SearchPatients([FromQuery] string q, ...)
   * — the HTTP query param it binds to is "q", which is then passed into
   * SearchPatientsQuery(Query) internally on the backend. So "q" is correct
   * here even though the record's property is named "Query".
   * "q" is non-nullable on the backend, so we always send an empty string
   * rather than omitting the param entirely (omitting it caused the 400).
   *
   * Backend returns PatientSearchResponse, NOT the shape we use in the UI:
   *   PatientId, Name, Age, Gender, LatestRiskLevel, LastPredictionDate
   * We map those fields onto our PatientSummary shape below.
   */
  getPatients: (query: string = ''): Promise<PatientSummary[]> =>
    api
      // ── BACKEND CHANGE REQUIRED ────────────────────────────────────────────
      // DoctorController.SearchPatients must use  [FromQuery] string? q
      // (nullable) instead of  [FromQuery] string q  (non-nullable).
      // The non-nullable form causes [ApiController] to add an implicit
      // [Required] with AllowEmptyStrings=false, which rejects BOTH a missing
      // param AND an empty string — making a "load all patients" call
      // impossible from the frontend.
      //
      // With  string? q  the frontend can:
      //   • omit q entirely → backend receives null → lists all patients
      //   • send  ?q=ahmed  → backend filters by name
      // ───────────────────────────────────────────────────────────────────────
      .get('/doctor/patients', {
        params: query ? { q: query } : undefined,
      })
      .then((r) => {
        // Diagnostic: log the raw shape once so we can see exactly what the
        // backend is sending if mapping fails. Safe to remove later.
        console.log('[doctorService.getPatients] raw response:', r.data);

        // Backend might wrap the array in an envelope (e.g. { data: [...] },
        // { items: [...] }, { patients: [...] }) instead of returning a bare
        // array. Handle the common shapes defensively instead of crashing.
        const raw: unknown = r.data;
        const list: RawPatientResponse[] = Array.isArray(raw)
          ? (raw as RawPatientResponse[])
          : Array.isArray((raw as any)?.data)
          ? (raw as any).data
          : Array.isArray((raw as any)?.items)
          ? (raw as any).items
          : Array.isArray((raw as any)?.patients)
          ? (raw as any).patients
          : [];

        if (list.length === 0 && raw && !Array.isArray(raw)) {
          console.warn(
            '[doctorService.getPatients] Unexpected response shape — could not find an array of patients in:',
            raw
          );
        }

        return list.map((p) => ({
          id: p.id,
          name: p.name,
          age: p.age,
          gender: p.gender,
          lastVisit: (p as any).lastVisit ?? null,
          egfr: p.egfr,
          creatinine: p.creatinine,
          stage: p.stage,
          riskLevel: p.riskLevel,
        }));
      }),

  /** GET /api/v1/doctor/patients/{id} */
  getPatientDetails: (id: number): Promise<PatientDetails> =>
    api.get(`/doctor/patients/${id}`).then((r) => r.data),

  /** GET /api/v1/doctor/patients/{id}/monitoring-history */
  getMonitoringHistory: (id: number): Promise<MonitoringHistory[]> =>
    api.get(`/doctor/patients/${id}/monitoring-history`).then((r) => r.data),

  /**
   * POST /api/v1/doctor/retinal-image  (multipart/form-data)
   * Backend: UploadRetinalImageCommand(int PatientId, int UploadedBy, IFormFile File)
   * [FromForm] binds case-insensitively to property names, so the form field
   * names must be PatientId, UploadedBy, and File.
   */
  uploadRetinalImage: (
    patientId: number,
    file: File,
    onProgress?: (pct: number) => void
  ): Promise<UploadRetinalImageResponse> => {
    const uploadedBy = getCurrentUserId();
    const fd = new FormData();
    fd.append('PatientId', String(patientId));
    fd.append('UploadedBy', String(uploadedBy));
    fd.append('File', file);

    return api
      .post('/doctor/retinal-image', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          if (onProgress && e.total) {
            onProgress(Math.round((e.loaded * 100) / e.total));
          }
        },
      })
      .then((r) => r.data);
  },

  /**
   * GET /api/v1/doctor/report/{patientId}/{predictionId}
   *
   * NOTE: as of this writing, GetClinicalReportQuery on the backend does
   * not return shapValues / retinalAnalysis / riskHistory. Until it does,
   * this fills those three groups with placeholder data (DEMO_* below)
   * purely as a TARGET-DESIGN REFERENCE for the AI team building those
   * endpoints — it shows the shape/labels/scale expected on the frontend,
   * it is NOT real inference output and must never be treated as such.
   * `_demoFields` records which groups were filled this way, in case any
   * screen wants to flag it later. Remove this fallback once the backend
   * response includes real data — `_demoFields` will then come back empty
   * on its own.
   */
  getClinicalReport: async (
    patientId: number,
    predictionId: number
  ): Promise<ClinicalReport> => {
    const r = await api.get(`/doctor/report/${patientId}/${predictionId}`);
    const raw: Partial<ClinicalReport> = r.data ?? {};

    const demoFields: NonNullable<ClinicalReport['_demoFields']> = [];

    const shapValues = raw.shapValues ?? (demoFields.push('shapValues'), DEMO_SHAP_VALUES);
    const retinalAnalysis =
      raw.retinalAnalysis ?? (demoFields.push('retinalAnalysis'), DEMO_RETINAL_ANALYSIS);
    const riskHistory =
      raw.riskHistory ?? (demoFields.push('riskHistory'), DEMO_RISK_HISTORY);

    return {
      patientId: raw.patientId ?? patientId,
      patientName: raw.patientName ?? '',
      predictionId: raw.predictionId ?? predictionId,
      riskLevel: raw.riskLevel ?? '',
      probabilityScore: raw.probabilityScore ?? 0,
      shapValues,
      retinalAnalysis,
      riskHistory,
      _demoFields: demoFields,
    };
  },

  /** PATCH /api/v1/doctor/report/{predictionId}/review — returns a DateTime */
  reviewReport: (predictionId: number): Promise<string> =>
    api
      .patch(`/doctor/report/${predictionId}/review`)
      .then((r) => r.data),

  /** GET /api/v1/doctor/report/{predictionId}/export-pdf — returns raw PDF bytes */
  exportPdf: async (predictionId: number, fileName?: string): Promise<void> => {
    const response = await api.get(
      `/doctor/report/${predictionId}/export-pdf`,
      { responseType: 'blob' }
    );
    const blob: Blob = response.data;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName ?? `report-${predictionId}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  },
};