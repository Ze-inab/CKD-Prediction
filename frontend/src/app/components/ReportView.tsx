import { motion } from 'motion/react';
import { AlertTriangle, TrendingDown, Download, Save, Eye, RefreshCw } from 'lucide-react';
import { useEffect, useState, useCallback } from "react";
import api from "../../api";

interface PatientDetailsResponse {
  patientId: number;
  name: string;
  age: number;
  gender: string;
  medicalHistory: string | null;
  lifestyleInfo: string | null;
  symptoms: string | null;
  riskLevel: string;
  probabilityScore: number | null;
  stage: string;
  trend: string;
  aiSummary: string;
  egfr: number | null;
  creatinine: number | null;
  aiSymptoms: string[] | null;
  actionPlan: string[] | null;
  nextSteps: string[] | null;
  lastPredictionDate: string | null;
}

interface ReportViewProps {
  patientName: string;
  patientId: number;
  age: number;
  gender: string;
  reportId: number;
  onBack?: () => void;
}

const formatPredictionDate = (iso: string | null): string => {
  if (!iso) return 'N/A';
  try {
    return new Date(iso).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
};

export function ReportView({
  patientName,
  patientId,
  age,
  gender,
  reportId
}: ReportViewProps) {

  const [patient, setPatient] = useState<PatientDetailsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [clinicalNotes, setClinicalNotes] = useState(
    "Patient shows accelerated decline compared to previous visit."
  );

  // ===============================
  // LOAD PATIENT DETAILS (AI included backend)
  // ===============================
  const loadPatient = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get<PatientDetailsResponse>(
        `/api/v1/doctor/patients/${patientId}`
      );

      setPatient(response.data);

    } catch (err) {
      console.error(err);
      setError('Failed to load patient report. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [patientId]);

  useEffect(() => {
    loadPatient();
  }, [loadPatient]);

  // ===============================
  // COLORS
  // ===============================
  const accentColor = '#9BBEC7';
  const textColor = '#3A506B';
  const textSecondary = '#6B7280';

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500 animate-pulse">
          AI analyzing report...
        </div>
      </div>
    );
  }

  if (error || !patient) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F7F6]">
        <div className="bg-white rounded-2xl border p-8 max-w-md w-full text-center shadow-sm">
          <AlertTriangle className="w-10 h-10 mx-auto mb-3" style={{ color: '#C0616A' }} />
          <h3 className="font-bold text-lg mb-1" style={{ color: textColor }}>
            Couldn't load report
          </h3>
          <p className="text-sm mb-5" style={{ color: textSecondary }}>
            {error ?? 'No patient data available.'}
          </p>
          <button
            onClick={loadPatient}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-white text-sm font-semibold"
            style={{ backgroundColor: accentColor }}
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  const riskPercent = Math.round((patient?.probabilityScore ?? 0) * 100);

  const riskColor =
    riskPercent >= 70
      ? "#EF4444"
      : riskPercent >= 40
        ? "#F59E0B"
        : "#10B981";

  const actionPlan = patient.actionPlan ?? [];
  const aiSymptoms = patient.aiSymptoms ?? [];
  const nextSteps = patient.nextSteps ?? [];

  return (
    <div className="min-h-screen bg-[#F4F7F6]">

      {/* HEADER */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-end gap-3">

          <button className="px-4 py-2 rounded-lg bg-gray-100 text-sm">
            Mark as Reviewed
          </button>

          <button className="px-4 py-2 rounded-lg text-white text-sm"
            style={{ backgroundColor: accentColor }}>
            <Download className="w-4 h-4 inline mr-1" />
            Export PDF
          </button>

        </div>
      </div>

      {/* CONTENT */}
      <div className="max-w-7xl mx-auto px-6 py-8">

        {/* TITLE */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl p-6 mb-6"
        >

          <h1 className="text-2xl font-bold" style={{ color: accentColor }}>
            Smart Clinical Report
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            {patientName} — {patientId} · {gender} · {age}y
          </p>

          <p className="text-xs text-gray-400 mt-1">
            Last Prediction: {formatPredictionDate(patient.lastPredictionDate)}
          </p>

          {/* RISK */}
          <div className="mt-6 p-5 rounded-xl border-2"
            style={{ borderColor: riskColor }}>

            <div className="flex justify-between">

              <div>
                <div className="flex items-center gap-2">
                  <AlertTriangle style={{ color: riskColor }} />
                  <h2 className="font-bold" style={{ color: riskColor }}>
                    {patient.riskLevel} RISK — {patient.stage}
                  </h2>
                </div>

                <p className="text-sm text-gray-500 mt-2">
                  {patient.aiSummary}
                </p>

                <div className="mt-3 text-sm space-y-1">
                  <div>eGFR: {patient.egfr ?? "N/A"}</div>
                  <div>Creatinine: {patient.creatinine ?? "N/A"}</div>
                  <div>Trend: {patient.trend}</div>
                </div>
              </div>

              <div className="text-right">
                <div className="text-5xl font-bold"
                  style={{ color: riskColor }}>
                  {riskPercent}%
                </div>
                <div className="text-xs text-gray-500">
                  CKD progression risk
                </div>
              </div>

            </div>
          </div>
        </motion.div>

        {/* KEY METRICS */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">

          <div className="bg-white p-4 rounded-lg border">
            <div className="text-sm text-gray-500">eGFR</div>
            <div className="text-xl font-bold">{patient.egfr ?? "N/A"}</div>
          </div>

          <div className="bg-white p-4 rounded-lg border">
            <div className="text-sm text-gray-500">Creatinine</div>
            <div className="text-xl font-bold">{patient.creatinine ?? "N/A"}</div>
          </div>

          <div className="bg-white p-4 rounded-lg border">
            <div className="text-sm text-gray-500">Stage</div>
            <div className="text-xl font-bold">{patient.stage}</div>
          </div>

          <div className="bg-white p-4 rounded-lg border">
            <div className="text-sm text-gray-500">Trend</div>
            <div className="text-xl font-bold">{patient.trend}</div>
          </div>

        </div>

        {/* MEDICAL HISTORY & LIFESTYLE */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">

          <motion.div className="bg-white p-6 rounded-2xl">
            <h3 className="font-bold mb-3">Medical History</h3>
            <p className="text-sm text-gray-600">
              {patient.medicalHistory || 'Not recorded'}
            </p>
          </motion.div>

          <motion.div className="bg-white p-6 rounded-2xl">
            <h3 className="font-bold mb-3">Lifestyle Information</h3>
            <p className="text-sm text-gray-600">
              {patient.lifestyleInfo || 'Not recorded'}
            </p>
          </motion.div>

        </div>

        {/* AI ACTION PLAN */}
        <motion.div className="bg-white p-6 rounded-2xl mb-6">

          <h3 className="font-bold mb-3">AI Action Plan</h3>

          {actionPlan.length === 0 ? (
            <p className="text-sm text-gray-500">No action plan available.</p>
          ) : (
            <ul className="space-y-2">
              {actionPlan.map((item, i) => (
                <li key={i}>• {item}</li>
              ))}
            </ul>
          )}

        </motion.div>

        {/* PATIENT-REPORTED SYMPTOMS */}
        <motion.div className="bg-white p-6 rounded-2xl mb-6">

          <h3 className="font-bold mb-3">Reported Symptoms</h3>

          <p className="text-sm text-gray-600">
            {patient.symptoms || 'No symptoms reported.'}
          </p>

        </motion.div>

        {/* AI SYMPTOMS */}
        <motion.div className="bg-white p-6 rounded-2xl mb-6">

          <h3 className="font-bold mb-3">AI-Detected Symptoms</h3>

          {aiSymptoms.length === 0 ? (
            <p className="text-sm text-gray-500">No AI-detected symptoms.</p>
          ) : (
            <ul className="space-y-2">
              {aiSymptoms.map((item, i) => (
                <li key={i}>• {item}</li>
              ))}
            </ul>
          )}

        </motion.div>

        {/* NEXT STEPS */}
        <motion.div className="bg-white p-6 rounded-2xl mb-6">

          <h3 className="font-bold mb-3">Next Steps</h3>

          {nextSteps.length === 0 ? (
            <p className="text-sm text-gray-500">No upcoming steps.</p>
          ) : (
            <ul className="space-y-2">
              {nextSteps.map((item, i) => (
                <li key={i}>• {item}</li>
              ))}
            </ul>
          )}

        </motion.div>
        

        {/* NOTES */}
        <motion.div className="bg-white p-6 rounded-2xl">

          <h3 className="font-bold mb-3">Clinical Notes</h3>

          <textarea
            className="w-full border p-3 rounded-lg"
            value={clinicalNotes}
            onChange={(e) => setClinicalNotes(e.target.value)}
          />

          <button
            className="mt-3 px-4 py-2 text-white rounded-lg"
            style={{ backgroundColor: accentColor }}
          >
            <Save className="w-4 h-4 inline mr-1" />
            Save Notes
          </button>

        </motion.div>

      </div>
    </div>
  );
}