import api from '../api';

// ─────────────────────────────────────────────────────────────────────────────
// DTOs — field names inferred from backend naming conventions (PascalCase C#
// properties serialised to camelCase by System.Text.Json default settings).
//
// ⚠  These shapes MUST be verified against the actual PatientController DTOs
//    once those files are available. Every field marked "assumed" should be
//    confirmed before shipping.
// ─────────────────────────────────────────────────────────────────────────────

/** GET /api/v1/patient/profile */
export interface PatientProfile {
  patientId: number;
  name: string;
  age: number | null;
  gender: string;
  medicalHistory: string;
  symptoms: string;
  lifestyleInfo: string;
}

/** One item from GET /api/v1/patient/lab-reports (assumed shape) */
export interface LabReportItem {
  id: number;                  // assumed: lab-report record id
  uploadedAt: string;          // assumed: ISO datetime
  fileName?: string;           // assumed: original file name (may not be stored)
  status?: 'Pending' | 'Analyzed' | string; // assumed
  predictionId?: number;       // assumed: link to prediction created from this report
}

/** GET /api/v1/patient/monitoring-history — same shape as doctor-side */
export interface PatientMonitoringEntry {
  predictionId: number;
  riskLevel: string;
  trendIndicator: string;
  recordedAt: string; // ISO datetime
}

/** GET /api/v1/patient/prediction/latest */
export interface LatestPrediction {
  predictionId: number;
  riskLevel: string;
  probabilityScore: number;  // decimal 0–1 from backend
  trendIndicator: string;
  recordedAt: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Unwrap common API envelope shapes defensively */
function unwrapArray<T>(raw: unknown): T[] {
  if (Array.isArray(raw)) return raw as T[];
  if (Array.isArray((raw as any)?.data)) return (raw as any).data as T[];
  if (Array.isArray((raw as any)?.items)) return (raw as any).items as T[];
  return [];
}

// ─── Service ─────────────────────────────────────────────────────────────────

export const patientService = {

  /** GET /api/v1/patient/profile */
  getProfile: (): Promise<PatientProfile> =>
    api.get('/patient/profile').then(r => r.data),

  /**
   * GET /api/v1/patient/lab-reports
   * Returns a list of uploaded lab reports for the logged-in patient.
   */
  getLabReports: (): Promise<LabReportItem[]> =>
    api.get('/patient/lab-reports').then(r => {
      console.log('[patientService.getLabReports] raw:', r.data);
      return unwrapArray<LabReportItem>(r.data);
    }),

  /**
   * GET /api/v1/patient/monitoring-history
   * Same shape as doctor's monitoring history.
   */
  getMonitoringHistory: (): Promise<PatientMonitoringEntry[]> =>
    api.get('/patient/monitoring-history').then(r => {
      console.log('[patientService.getMonitoringHistory] raw:', r.data);
      return unwrapArray<PatientMonitoringEntry>(r.data);
    }),

  /**
   * GET /api/v1/patient/prediction/latest
   * Returns the most recent AI prediction for the logged-in patient.
   * Returns null on 404 (no prediction yet).
   */
  getLatestPrediction: (): Promise<LatestPrediction | null> =>
    api.get('/patient/prediction/latest')
      .then(r => r.data as LatestPrediction)
      .catch(e => {
        if (e?.response?.status === 404) return null;
        throw e;
      }),
};