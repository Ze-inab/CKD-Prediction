import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FileText, Download, Eye, Calendar, Clock, TrendingUp, TrendingDown, Minus, ArrowLeft, Menu, X, Home, User, LogOut, Brain, Loader2 } from 'lucide-react';
import api from "../../api";

interface LabReport {
  id: string;
  date: string;
  uploadedAt: string;
  fileName: string;
  fileSize: string;
  status: 'analyzed' | 'pending';
  patientName: string;
  // These come from the AI analysis and may legitimately be unavailable —
  // null means "not available", never a fake 0/empty placeholder.
  riskScore: number | null;
  egfr: number | null;
  creatinine: number | null;
  trend?: 'IMPROVING' | 'STABLE' | 'WORSENING';
  stage: string | null;
  explanation: string | null;
  symptoms: Array<{
    name: string;
    status: 'Present' | 'Moderate' | 'Being managed';
    severity: 'high' | 'medium' | 'low';
  }>;
  nextSteps: Array<{
    title: string;
    date: string;
  }>;
  actionPlan: string[];
}

interface LabReportsHistoryProps {
  patientName: string;
  onBack: () => void;
  onSectionChange: (section: string) => void;
  onLogout: () => void;
  isDarkMode?: boolean;
}

// ---------- Safe normalization helpers ----------
// The backend may send symptoms/next steps as plain strings OR as objects.
// These helpers accept either shape and never throw.
function normalizeSymptoms(input: unknown): LabReport['symptoms'] {
  if (!Array.isArray(input)) return [];
  return input.map((item) => {
    if (typeof item === 'string') {
      return { name: item, status: 'Present', severity: 'medium' };
    }
    const obj = item as Record<string, any>;
    return {
      name: obj?.name ?? 'Unknown symptom',
      status: obj?.status ?? 'Present',
      severity: obj?.severity ?? 'medium',
    };
  });
}

function normalizeNextSteps(input: unknown): LabReport['nextSteps'] {
  if (!Array.isArray(input)) return [];
  return input.map((item) => {
    if (typeof item === 'string') return { title: item, date: '' };
    const obj = item as Record<string, any>;
    return { title: obj?.title ?? obj?.name ?? 'Next step', date: obj?.date ?? '' };
  });
}

function normalizeActionPlan(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  return input.map((item) => (typeof item === 'string' ? item : String(item?.text ?? item)));
}

function extractFileName(filePath: unknown): string {
  if (typeof filePath !== 'string' || filePath.length === 0) return 'Report.pdf';
  const parts = filePath.split(/[\\/]/);
  return parts[parts.length - 1] || 'Report.pdf';
}

export function LabReportsHistory({ patientName, onBack, onSectionChange, onLogout, isDarkMode = false }: LabReportsHistoryProps) {
  const accentColor = '#9BBEC7';
  const textColor = isDarkMode ? '#e8edf2' : '#3A506B';
  const textSecondary = isDarkMode ? '#9CA3AF' : '#6B7280';
  const cardBg = isDarkMode ? '#252b3d' : '#ffffff';
  const borderColor = isDarkMode ? '#374151' : '#E5E7EB';
  const softRed = '#C0616A';
  const softGreen = '#2E7D5A';
  const softAmber = '#B07D2A';

  const [reports, setReports] = useState<LabReport[]>([]);
  const [selectedReport, setSelectedReport] = useState<LabReport | null>(null);
  const [loadingReportId, setLoadingReportId] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    try {
      const res = await api.get("/patient/lab-reports");

      const mapped: LabReport[] = res.data.map((r: any) => ({
        id: r.id.toString(),
        date: r.createdAt ? new Date(r.createdAt).toLocaleDateString() : '',
        uploadedAt: r.createdAt ? new Date(r.createdAt).toLocaleString() : '',
        fileName: extractFileName(r.filePath),
        fileSize: "",
        status: r.status === "Completed" ? "analyzed" : "pending",
        patientName,
        riskScore: null,
        egfr: null,
        creatinine: null,
        trend: undefined,
        stage: null,
        explanation: null,
        symptoms: [],
        nextSteps: [],
        actionPlan: [],
      }));

      setReports(mapped);
    } catch (err) {
      console.error('[LabReportsHistory] Failed to load reports list:', err);
    }
  };

  /**
   * Fetches the full report + AI analysis for a single report.
   *
   * The backend route for a single report is ambiguous in this codebase:
   * the download link uses the singular `/patient/lab-report/{id}`, so we
   * try that first. If it 404s, we fall back to the plural form in case
   * the single-report endpoint is actually `/patient/lab-reports/{id}`.
   */
  const fetchReportDetailsRaw = async (reportId: string): Promise<any> => {
    try {
      const res = await api.get(`/patient/lab-report/${reportId}`);
      return res.data;
    } catch (err: any) {
      if (err?.response?.status === 404) {
        console.warn(
          '[LabReportsHistory] /patient/lab-report/{id} returned 404, retrying /patient/lab-reports/{id}'
        );
        const res = await api.get(`/patient/lab-reports/${reportId}`);
        return res.data;
      }
      throw err;
    }
  };

  const loadReportDetails = async (reportId: string) => {
    setLoadingReportId(reportId);
    try {
      const raw = await fetchReportDetailsRaw(reportId);
      console.log('[LabReportsHistory] Raw API response for report', reportId, ':', raw);

      // Backend may return { report, ai } OR a single flat object with
      // everything on it. Handle both without assuming a shape.
      const report = raw?.report ?? raw ?? {};
      const ai = raw?.ai ?? raw ?? {};

      console.log('[LabReportsHistory] report portion:', report);
      console.log('[LabReportsHistory] ai portion:', ai);

      // Merge so that `ai` fields win when present, but we still fall back
      // to whatever the base report itself carries.
      const merged: Record<string, any> = { ...report, ...ai };

      const missingFields: string[] = [];
      if (merged.riskScore == null) missingFields.push('riskScore');
      if (merged.egfr == null) missingFields.push('egfr');
      if (merged.creatinine == null) missingFields.push('creatinine');
      if (!merged.stage) missingFields.push('stage');
      if (!merged.summary && !merged.explanation) missingFields.push('summary/explanation');
      if (!merged.symptoms || merged.symptoms.length === 0) missingFields.push('symptoms');
      if (!merged.nextSteps || merged.nextSteps.length === 0) missingFields.push('nextSteps');
      if (!merged.actionPlan || merged.actionPlan.length === 0) missingFields.push('actionPlan');
      if (missingFields.length > 0) {
        console.warn('[LabReportsHistory] Backend response is missing fields:', missingFields);
      }

      setSelectedReport({
        id: (merged.id ?? reportId).toString(),
        date: merged.createdAt ?? merged.uploadDate ?? '',
        uploadedAt: merged.createdAt ?? merged.uploadDate ?? '',
        fileName: extractFileName(merged.filePath),
        fileSize: "",
        status: merged.status === "Completed" || merged.status === "analyzed" ? "analyzed" : "pending",

        patientName,

        // Never fall back to 0 — null means "genuinely not available"
        // and is rendered as such, instead of looking like a real result.
        riskScore: merged.riskScore != null ? Number(merged.riskScore) : null,
        egfr: merged.egfr != null ? Number(merged.egfr) : null,
        creatinine: merged.creatinine != null ? Number(merged.creatinine) : null,
        trend: merged.trend ?? undefined,
        stage: merged.stage ?? null,
        explanation: merged.summary ?? merged.explanation ?? null,

        symptoms: normalizeSymptoms(merged.symptoms),
        nextSteps: normalizeNextSteps(merged.nextSteps),
        actionPlan: normalizeActionPlan(merged.actionPlan),
      });
    } catch (err) {
      console.error('[LabReportsHistory] Failed to load report details:', err);
      alert('Unable to load this report right now. Please try again in a moment.');
    } finally {
      setLoadingReportId(null);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuOpen &&
        menuRef.current &&
        menuButtonRef.current &&
        !menuRef.current.contains(event.target as Node) &&
        !menuButtonRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const renderMenu = () => (
    <AnimatePresence>
      {menuOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/30 z-40"
            onClick={() => setMenuOpen(false)}
          />
          <motion.div
            ref={menuRef}
            initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
            transition={{ type: 'tween', duration: 0.3 }}
            className="fixed left-0 top-0 bottom-0 w-[280px] sm:w-[320px] bg-white shadow-2xl z-50 overflow-y-auto"
          >
            <div className="flex flex-col h-full">
              <div className="p-6 pb-4 flex justify-end border-b border-gray-200">
                <button onClick={() => setMenuOpen(false)} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              <div className="flex-1 p-6 space-y-2">
                {[
                  { id: 'dashboard', icon: Home, label: 'Dashboard' },
                  { id: 'lab-reports', icon: FileText, label: 'Reports' },
                  { id: 'profile', icon: User, label: 'My Profile' }
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        onSectionChange(item.id);
                        setMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors ${
                        item.id === 'lab-reports'
                          ? 'bg-[#9BBEC7]/20 text-[#7BA8B8] font-medium'
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
              <div className="p-6 pt-4 border-t border-gray-200">
                <div className="mb-3">
                  <p className="text-sm font-semibold text-gray-800">{patientName}</p>
                </div>
                <button
                  onClick={() => { setMenuOpen(false); onLogout(); }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors"
                  style={{ color: '#C0616A' }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#FDF3F4')}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <LogOut className="w-5 h-5" />
                  Logout
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Present':
        return softRed;
      case 'Moderate':
        return softAmber;
      case 'Being managed':
        return softGreen;
      default:
        return textSecondary;
    }
  };

  if (selectedReport) {
    const hasRiskScore = selectedReport.riskScore != null;
    const riskLevel = hasRiskScore
      ? selectedReport.riskScore! < 40
        ? 'Low Risk'
        : selectedReport.riskScore! < 65
        ? 'Medium Risk'
        : 'High Risk'
      : null;
    const riskColor = hasRiskScore
      ? selectedReport.riskScore! < 40
        ? '#2E7D5A'
        : selectedReport.riskScore! < 65
        ? '#B07D2A'
        : softRed
      : textSecondary;

    return (
      <>
        {renderMenu()}
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                ref={menuButtonRef}
                onClick={() => setMenuOpen(!menuOpen)}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <Menu className="w-7 h-7 md:w-8 md:h-8" style={{ color: textColor }} />
              </button>
              <div>
                <h2 className="text-2xl md:text-3xl font-bold" style={{ color: textColor }}>
                  Your Health Report
                </h2>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <p className="text-sm" style={{ color: textSecondary }}>
                    Hello {selectedReport.patientName} — here's what your latest results mean for you
                  </p>
                  {selectedReport.stage && (
                    <span
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold"
                      style={{ backgroundColor: accentColor + '20', color: accentColor }}
                    >
                      Stage {selectedReport.stage}
                    </span>
                  )}
                  {selectedReport.trend && (() => {
                    const cfg = {
                      IMPROVING: { label: 'Improving vs last report', color: '#2E7D5A', Icon: TrendingDown },
                      STABLE: { label: 'Stable vs last report', color: '#B07D2A', Icon: Minus },
                      WORSENING: { label: 'Worsening vs last report', color: '#C0616A', Icon: TrendingUp },
                    }[selectedReport.trend];
                    return (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold"
                        style={{ backgroundColor: cfg.color + '12', color: cfg.color }}>
                        <cfg.Icon className="w-3 h-3" /> {cfg.label}
                      </span>
                    );
                  })()}
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setSelectedReport(null)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors hover:opacity-80"
                style={{
                  color: textColor,
                  backgroundColor: isDarkMode ? '#374151' : '#F3F4F6'
                }}
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
              <button
                onClick={() =>
                  window.open(
                    `${api.defaults.baseURL}/patient/lab-report/${selectedReport.id}/download`,
                    "_blank"
                  )
                }
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-white text-sm font-medium hover:opacity-90 transition-opacity"
                style={{ backgroundColor: accentColor }}
              >
                <Download className="w-4 h-4" />
                Download
              </button>
            </div>
          </div>

        {/* Report Content */}
        <div className="space-y-6">
          {/* Alert Box — real AI summary, with a graceful fallback */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl p-6 border"
            style={{
              backgroundColor: isDarkMode ? '#1e2a38' : '#EEF6F7',
              borderColor: accentColor + '40'
            }}
          >
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5" style={{ backgroundColor: accentColor + '20' }}>
                <Brain className="w-4 h-4" style={{ color: accentColor }} />
              </div>
              <div>
                <h3 className="text-base font-bold mb-2" style={{ color: textColor }}>
                  AI Summary
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: textSecondary }}>
                  {selectedReport.explanation ?? 'AI summary is not available for this report yet.'}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Risk Score */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="rounded-2xl p-6 border text-center"
              style={{
                backgroundColor: cardBg,
                borderColor: borderColor
              }}
            >
              <p className="text-xs uppercase tracking-wide mb-3" style={{ color: textSecondary }}>
                Risk Level
              </p>
              {hasRiskScore ? (
                <div className="relative w-24 h-24 mx-auto mb-3">
                  <svg viewBox="0 0 96 96" className="w-full h-full -rotate-90">
                    <circle cx="48" cy="48" r="40" fill="none" stroke={riskColor + '20'} strokeWidth="8" />
                    <circle cx="48" cy="48" r="40" fill="none" stroke={riskColor} strokeWidth="8"
                      strokeDasharray={`${2 * Math.PI * 40}`}
                      strokeDashoffset={`${2 * Math.PI * 40 * (1 - selectedReport.riskScore! / 100)}`}
                      strokeLinecap="round" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xs font-bold" style={{ color: riskColor }}>{riskLevel!.split(' ')[0]}</span>
                    <span className="text-xs font-bold" style={{ color: riskColor }}>Risk</span>
                  </div>
                </div>
              ) : (
                <div className="w-24 h-24 mx-auto mb-3 flex items-center justify-center rounded-full border-4" style={{ borderColor: borderColor }}>
                  <span className="text-xs font-semibold" style={{ color: textSecondary }}>N/A</span>
                </div>
              )}
            </motion.div>

            {/* eGFR */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="rounded-2xl p-6 border text-center"
              style={{
                backgroundColor: cardBg,
                borderColor: borderColor
              }}
            >
              <p className="text-xs uppercase tracking-wide mb-2" style={{ color: textSecondary }}>
                Kidney function (eGFR)
              </p>
              <p className="text-6xl font-bold mb-2" style={{ color: selectedReport.egfr != null ? softRed : textSecondary }}>
                {selectedReport.egfr ?? 'N/A'}
              </p>
              <p className="text-xs" style={{ color: textSecondary }}>
                {selectedReport.egfr != null ? 'mL/min/1.73m²' : 'Not available yet'}
              </p>
            </motion.div>

            {/* Creatinine */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="rounded-2xl p-6 border text-center"
              style={{
                backgroundColor: cardBg,
                borderColor: borderColor
              }}
            >
              <p className="text-xs uppercase tracking-wide mb-2" style={{ color: textSecondary }}>
                Creatinine
              </p>
              <p className="text-6xl font-bold mb-2" style={{ color: selectedReport.creatinine != null ? textColor : textSecondary }}>
                {selectedReport.creatinine ?? 'N/A'}
              </p>
              <p className="text-xs" style={{ color: textSecondary }}>
                {selectedReport.creatinine != null ? 'mg/dL' : 'Not available yet'}
              </p>
            </motion.div>
          </div>

          {/* Progress Chart Placeholder */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="rounded-2xl p-6 border"
            style={{
              backgroundColor: cardBg,
              borderColor: borderColor
            }}
          >
            <h3 className="text-sm font-bold uppercase tracking-wide mb-4" style={{ color: textSecondary }}>
              YOUR PROGRESS OVER TIME
            </h3>
            <div className="h-48 flex items-center justify-center rounded-xl" style={{ backgroundColor: isDarkMode ? '#1a1f2e' : '#F9FAFB' }}>
              <div className="text-center">
                <TrendingUp className="w-12 h-12 mx-auto mb-2" style={{ color: accentColor, opacity: 0.3 }} />
                <p className="text-sm" style={{ color: textSecondary }}>
                  {selectedReport.trend === 'WORSENING'
                    ? "Your risk score has been rising — this is why it's important to act now"
                    : selectedReport.trend === 'IMPROVING'
                    ? "Your risk score has been improving — keep up your current plan"
                    : "Trend data will appear here once more reports are available"}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Current Symptoms */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="rounded-2xl p-6 border"
              style={{
                backgroundColor: cardBg,
                borderColor: borderColor
              }}
            >
              <h3 className="text-sm font-bold uppercase tracking-wide mb-4" style={{ color: textSecondary }}>
                YOUR CURRENT SYMPTOMS
              </h3>
              <div className="space-y-3">
                {(selectedReport.symptoms ?? []).length === 0 && (
                  <p className="text-sm" style={{ color: textSecondary }}>No symptoms reported.</p>
                )}
                {(selectedReport.symptoms ?? []).map((symptom, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: isDarkMode ? '#1a1f2e' : '#F9FAFB' }}>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: getStatusColor(symptom.status) }} />
                      <span className="text-sm" style={{ color: textColor }}>{symptom.name}</span>
                    </div>
                    <span className="text-xs font-semibold" style={{ color: getStatusColor(symptom.status) }}>
                      {symptom.status}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* What Happens Next */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="rounded-2xl p-6 border"
              style={{
                backgroundColor: cardBg,
                borderColor: borderColor
              }}
            >
              <h3 className="text-sm font-bold uppercase tracking-wide mb-4" style={{ color: textSecondary }}>
                WHAT HAPPENS NEXT
              </h3>
              <div className="space-y-3">
                {(selectedReport.nextSteps ?? []).length === 0 && (
                  <p className="text-sm" style={{ color: textSecondary }}>No upcoming steps yet.</p>
                )}
                {(selectedReport.nextSteps ?? []).map((step, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: isDarkMode ? '#1a1f2e' : '#F9FAFB' }}>
                    <span className="text-sm" style={{ color: textColor }}>{step.title}</span>
                    <span className="text-xs font-semibold" style={{ color: idx === 0 ? softRed : textSecondary }}>
                      {step.date}
                    </span>
                  </div>
                ))}
                <div className="p-4 rounded-lg border" style={{
                  backgroundColor: isDarkMode ? '#1f2d3d' : '#E8F4F8',
                  borderColor: accentColor
                }}>
                  <p className="text-xs leading-relaxed" style={{ color: textColor }}>
                    💬 Your Health Assistant is ready to help you follow your daily plan — tap the Chatbot tab!
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Personal Action Plan */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="rounded-2xl p-6 border"
            style={{
              backgroundColor: cardBg,
              borderColor: borderColor
            }}
          >
            <h3 className="text-sm font-bold uppercase tracking-wide mb-2" style={{ color: textSecondary }}>
              YOUR PERSONAL ACTION PLAN
            </h3>
            <p className="text-sm mb-4" style={{ color: textSecondary }}>
              Based on your results, here's what you should do starting today:
            </p>
            <div className="space-y-3">
              {(selectedReport.actionPlan ?? []).length === 0 && (
                <p className="text-sm" style={{ color: textSecondary }}>No action plan available yet.</p>
              )}
              {(selectedReport.actionPlan ?? []).map((action, idx) => (
                <div key={idx} className="flex items-start gap-4 p-4 rounded-xl" style={{ backgroundColor: isDarkMode ? '#1a1f2e' : '#F9FAFB' }}>
                  <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold text-white" style={{ backgroundColor: accentColor }}>
                    {idx + 1}
                  </div>
                  <p className="text-sm leading-relaxed flex-1" style={{ color: textColor }}>
                    {action}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
        </div>
      </>
    );
  }

  return (
    <>
      {renderMenu()}
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              ref={menuButtonRef}
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Menu className="w-7 h-7 md:w-8 md:h-8" style={{ color: textColor }} />
            </button>
            <div>
              <h2 className="text-xl md:text-2xl font-bold" style={{ color: accentColor }}>
                Reports History
              </h2>
              <p className="text-sm mt-1" style={{ color: textSecondary }}>
                View your previous health reports
              </p>
            </div>
          </div>
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            style={{
              color: textColor,
              backgroundColor: isDarkMode ? '#374151' : '#F3F4F6'
            }}
            onMouseEnter={(e) => e.currentTarget.style.opacity = '0.8'}
            onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
        </div>

      {/* Reports List */}
      <div className="grid grid-cols-1 gap-4">
        {reports.map((report, index) => {
          const isLoadingThis = loadingReportId === report.id;
          return (
            <motion.div
              key={report.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="rounded-2xl p-6 border shadow-sm hover:shadow-md transition-shadow"
              style={{
                backgroundColor: cardBg,
                borderColor: borderColor
              }}
            >
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                {/* Left side - Report info */}
                <div className="flex items-start gap-4 flex-1">
                  <div className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${accentColor}20` }}>
                    <FileText className="w-6 h-6" style={{ color: accentColor }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-semibold mb-1" style={{ color: textColor }}>
                      {report.fileName}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 text-xs" style={{ color: textSecondary }}>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>Lab Date: {report.date || 'Unknown'}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Uploaded: {report.uploadedAt || 'Unknown'}</span>
                      </div>
                      {report.fileSize && (
                        <>
                          <span className="text-gray-400">•</span>
                          <span>{report.fileSize}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Trend Indicator */}
                {report.trend && (() => {
                  const cfg = {
                    IMPROVING: { label: 'Improving', color: '#2E7D5A', Icon: TrendingDown },
                    STABLE: { label: 'Stable', color: '#B07D2A', Icon: Minus },
                    WORSENING: { label: 'Worsening', color: '#C0616A', Icon: TrendingUp },
                  }[report.trend];
                  return (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold flex-shrink-0"
                      style={{ backgroundColor: cfg.color + '12', color: cfg.color }}>
                      <cfg.Icon className="w-3.5 h-3.5" />
                      {cfg.label}
                    </div>
                  );
                })()}

                {/* Right side - Actions */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => loadReportDetails(report.id)}
                    disabled={isLoadingThis}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                    style={{
                      color: accentColor,
                      backgroundColor: `${accentColor}15`
                    }}
                  >
                    {isLoadingThis ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Loading...
                      </>
                    ) : (
                      <>
                        <Eye className="w-4 h-4" />
                        View Report
                      </>
                    )}
                  </button>

                  <button
                    onClick={() =>
                      window.open(
                        `${api.defaults.baseURL}/patient/lab-report/${report.id}/download`,
                        "_blank"
                      )
                    }
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-white text-sm font-medium hover:opacity-90 transition-opacity"
                    style={{ backgroundColor: accentColor }}
                  >
                    <Download className="w-4 h-4" />
                    Download
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Empty state if no reports */}
      {reports.length === 0 && (
        <div className="rounded-2xl p-12 text-center border" style={{ backgroundColor: cardBg, borderColor: borderColor }}>
          <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center" style={{ backgroundColor: `${accentColor}20` }}>
            <FileText className="w-8 h-8" style={{ color: accentColor }} />
          </div>
          <h3 className="text-lg font-semibold mb-2" style={{ color: textColor }}>
            No Reports Yet
          </h3>
          <p className="text-sm mb-4" style={{ color: textSecondary }}>
            Upload your first lab report to get started with AI analysis
          </p>
        </div>
      )}
      </div>
    </>
  );
}
