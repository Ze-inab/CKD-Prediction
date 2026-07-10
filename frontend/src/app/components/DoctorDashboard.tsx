import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search, Eye, FileText, LogOut, User, AlertTriangle,
  CheckCircle, Menu, X, Brain, Home, Users, Activity,
  TrendingUp, Calendar, ArrowLeft, Upload, Image as ImageIcon,
  Phone, Droplet, Ruler, Weight, Pill, Heart, Cigarette,
  Wine, Dumbbell, GlassWater, Stethoscope, Mail, Lock,
  ChevronRight, Download, RefreshCw, Clock,
} from 'lucide-react';
import {
  doctorService,
  PatientSummary,
  PatientDetails,
  MonitoringHistory,
  ClinicalReport,
} from '../../services/doctor.service';

type PatientSummaryWithCreatinine = PatientSummary & {
  creatinine?: number | null;
};

type PatientDetailsWithAiSymptoms = PatientDetails & {
  aiSymptoms?: string[];
};

// ─── Props ────────────────────────────────────────────────────────────────────

interface DoctorDashboardProps {
  onLogout: () => void;
  isDarkMode: boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const getRiskColor = (risk: string) => {
  switch (risk?.toLowerCase()) {
    case 'low':    return '#10B981';
    case 'medium': return '#F59E0B';
    case 'high':   return '#EF4444';
    default:       return '#9BBEC7';
  }
};

const getRiskBgColor = (risk: string) => `${getRiskColor(risk)}15`;

const fmtDate = (iso: string | null | undefined) => {
  if (!iso) return 'N/A';
  try {
    return new Date(iso).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
    });
  } catch { return iso; }
};

// Splits a comma-separated symptom string into individual tags. The backend
// sends "symptoms" as a single string (e.g. "Fatigue, Nausea"), not an array.
const splitList = (value: string | null | undefined): string[] => {
  if (!value) return [];
  return value.split(',').map((s) => s.trim()).filter(Boolean);
};

// ─── Skeleton ─────────────────────────────────────────────────────────────────

const Sk = ({ className = '' }: { className?: string }) => (
  <div className={`animate-pulse rounded-lg bg-gray-200 ${className}`} />
);

// ─── Main Component ───────────────────────────────────────────────────────────

export function DoctorDashboard({ onLogout, isDarkMode }: DoctorDashboardProps) {
  const accentColor   = '#9BBEC7';
  const textColor     = '#3A506B';
  const textSecondary = '#6B7280';
  const softRed       = '#C0616A';
  const bgColor       = '#F4F7F6';
  const cardBg        = '#ffffff';
  const borderColor   = '#E5E7EB';

  // ── Nav ────────────────────────────────────────────────────────────────────
  type Tab =
    | 'dashboard' | 'all-patients' | 'reports' | 'reports-today'
    | 'patients-today' | 'profile' | 'patient-profile' | 'report-view'
    | 'personal-info' | 'security' | 'account-settings';

  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef       = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // ── Patients ───────────────────────────────────────────────────────────────
  const [patients, setPatients]             = useState<PatientSummary[]>([]);
  const [patientsLoading, setPatientsLoading] = useState(true);
  const [patientsError, setPatientsError]   = useState('');
  const [searchQuery, setSearchQuery]       = useState('');
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  // ── Selected patient details ────────────────────────────────────────────────
  const [selectedPatient, setSelectedPatient]   = useState<PatientSummary | null>(null);
  const [patientDetails, setPatientDetails] = useState<
    PatientDetails & {
      riskLevel?: string;
      probabilityScore?: number;
      stage?: string;
      trend?: string;
      egfr?: number | null;
      creatinine?: number | null;
      lastPredictionDate?: string | null;
      aiSummary?: string;
      actionPlan?: string[];
      nextSteps?: string[];
    }
    | null
  >(null);
  const [detailsLoading, setDetailsLoading]     = useState(false);
  const [detailsError, setDetailsError]         = useState('');

  // ── Monitoring history ─────────────────────────────────────────────────────
  const [monitoringHistory, setMonitoringHistory]   = useState<MonitoringHistory[]>([]);

  // ── Clinical report ────────────────────────────────────────────────────────
  const [clinicalReport, setClinicalReport]     = useState<ClinicalReport | null>(null);
  const [reportLoading, setReportLoading]       = useState(false);
  const [reportError, setReportError]           = useState('');
  const [reviewedAt, setReviewedAt]             = useState<string | null>(null);
  const [reviewLoading, setReviewLoading]       = useState(false);
  const [pdfLoading, setPdfLoading]             = useState(false);

  // ── Selected history entry for report view ─────────────────────────────────
  const [selectedHistory, setSelectedHistory]   = useState<MonitoringHistory | null>(null);

  // ── Retinal upload ─────────────────────────────────────────────────────────
  const [retinalSearchQuery, setRetinalSearchQuery]               = useState('');
  const [selectedPatientForRetinal, setSelectedPatientForRetinal] = useState<PatientSummary | null>(null);
  const [uploadedRetinalImages, setUploadedRetinalImages]         = useState<File[]>([]);
  const [showUploadModal, setShowUploadModal]                     = useState(false);
  const [uploadProgress, setUploadProgress]                       = useState(0);
  const [uploadLoading, setUploadLoading]                         = useState(false);
  const [uploadError, setUploadError]                             = useState('');
  const [uploadSuccess, setUploadSuccess]                         = useState(false);

  const doctorName = localStorage.getItem("doctorName") || "Doctor";
const doctorSpecialization =
  localStorage.getItem("doctorSpecialization") || "";

  // ── Auth guard ─────────────────────────────────────────────────────────────
  const handleAuthError = useCallback((e: any) => {
    if (e?.response?.status === 401 || e?.response?.status === 403) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('currentUserRole');
      localStorage.removeItem('currentUserEmail');
      onLogout();
      return true;
    }
    return false;
  }, [onLogout]);

  // ── Load all patients ──────────────────────────────────────────────────────
  const loadPatients = useCallback(async (q: string = '') => {
    setPatientsLoading(true);
    setPatientsError('');
    try {
      const data = await doctorService.getPatients(q);
      setPatients(data);
    } catch (e: any) {
      console.error('[loadPatients] failed:', e?.response?.status, e?.response?.data ?? e?.message ?? e);
      if (!handleAuthError(e)) setPatientsError('Failed to load patients.');
    } finally {
      setPatientsLoading(false);
    }
  }, [handleAuthError]);

  useEffect(() => { loadPatients(); }, [loadPatients]);

  // ── Search with debounce ───────────────────────────────────────────────────
  useEffect(() => {
    if (searchTimeout.current) {
      clearTimeout(searchTimeout.current);
    }

    searchTimeout.current = setTimeout(() => {
      loadPatients(searchQuery);
    }, 350);

    return () => {
      if (searchTimeout.current) {
        clearTimeout(searchTimeout.current);
      }
    };
  }, [searchQuery, loadPatients]);

  // ── Load patient details + history when patient-profile opens ──────────────
  useEffect(() => {
    if (activeTab !== 'patient-profile' || !selectedPatient) return;

    const fetchDetails = async () => {
      setDetailsLoading(true);
      setDetailsError('');
      setPatientDetails(null);
      setMonitoringHistory([]);
      try {
        const [details, history] = await Promise.all([
          doctorService.getPatientDetails(selectedPatient.id),
          doctorService.getMonitoringHistory(selectedPatient.id),
        ]);
        setPatientDetails(details);
        // newest first
        setMonitoringHistory(
          [...history].sort((a, b) =>
            new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime()
          )
        );
      } catch (e: any) {
        if (!handleAuthError(e)) setDetailsError('Failed to load patient details.');
      } finally {
        setDetailsLoading(false);
      }
    };
    fetchDetails();
  }, [activeTab, selectedPatient, handleAuthError]);

  // ── Load clinical report when report-view opens ────────────────────────────
  useEffect(() => {
    if (activeTab !== 'report-view' || !selectedPatient || !selectedHistory) return;

    const fetchReport = async () => {
      setReportLoading(true);
      setReportError('');
      setClinicalReport(null);
      setReviewedAt(null);
      try {
        const report = await doctorService.getClinicalReport(
          selectedPatient.id,
          selectedHistory.predictionId
        );
        setClinicalReport(report);
      } catch (e: any) {
        if (!handleAuthError(e)) setReportError('Failed to load report.');
      } finally {
        setReportLoading(false);
      }
    };
    fetchReport();
  }, [activeTab, selectedPatient, selectedHistory, handleAuthError]);

  // ── Review handler ─────────────────────────────────────────────────────────
  const handleReview = async () => {
    if (!selectedHistory) return;
    setReviewLoading(true);
    try {
      const ts = await doctorService.reviewReport(selectedHistory.predictionId);
      setReviewedAt(ts);
      // Refresh patients so dashboard counts stay accurate
      loadPatients();
    } catch (e: any) {
      handleAuthError(e);
    } finally {
      setReviewLoading(false);
    }
  };

  // ── PDF export ─────────────────────────────────────────────────────────────
  const handleExportPdf = async () => {
    if (!selectedHistory) return;
    setPdfLoading(true);
    try {
      await doctorService.exportPdf(
        selectedHistory.predictionId,
        `report-${selectedHistory.predictionId}.pdf`
      );
    } catch (e: any) {
      handleAuthError(e);
    } finally {
      setPdfLoading(false);
    }
  };

  // ── Open a report from a monitoring-history entry ──────────────────────────
  const openReport = (entry: MonitoringHistory) => {
    setSelectedHistory(entry);
    setActiveTab('report-view');
  };

  // ── Retinal upload ─────────────────────────────────────────────────────────
  const closeUploadModal = () => {
    setShowUploadModal(false);
    setSelectedPatientForRetinal(null);
    setRetinalSearchQuery('');
    setUploadedRetinalImages([]);
    setUploadProgress(0);
    setUploadError('');
    setUploadSuccess(false);
  };

  const handleRetinalUpload = async () => {
    if (!selectedPatientForRetinal || uploadedRetinalImages.length === 0) return;
    setUploadLoading(true);
    setUploadError('');
    setUploadSuccess(false);
    try {
      // Upload one by one (backend accepts single image per request)
      for (let i = 0; i < uploadedRetinalImages.length; i++) {
       const result = await doctorService.uploadRetinalImage(
    selectedPatientForRetinal.id,
    uploadedRetinalImages[i],
    (pct) => {
        setUploadProgress(
            Math.round(((i * 100) + pct) / uploadedRetinalImages.length)
        );
    }
);

console.log("Upload Success:", result);
      }
      setUploadSuccess(true);
      await loadPatients();
      setTimeout(() => closeUploadModal(), 1500);
    } catch (e: any) {
      if (!handleAuthError(e))
        setUploadError(e?.response?.data?.message ?? 'Upload failed. Please try again.');
    } finally {
      setUploadLoading(false);
    }
  };

  // ── Filtered patients for retinal modal search ─────────────────────────────
  const retinalFiltered = patients.filter((p) =>
    p.name.toLowerCase().includes(retinalSearchQuery.toLowerCase())
  );

  // ── Computed summary counts ────────────────────────────────────────────────
  const highRiskPatients = patients.filter(
    (p) => p.riskLevel?.toLowerCase() === 'high'
  );
  const todayStr = new Date().toISOString().slice(0, 10);
  const patientsToday = patients.filter(
    (p) => p.lastVisit?.slice(0, 10) === todayStr
  );

  // ── Render side menu ───────────────────────────────────────────────────────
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
                {([
                  { id: 'dashboard',    icon: Home,     label: 'Dashboard' },
                  { id: 'all-patients', icon: Users,    label: 'Patients' },
                  { id: 'reports',      icon: FileText, label: 'Reports' },
                  { id: 'profile',      icon: User,     label: 'My Profile' },
                ] as const).map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => { setActiveTab(item.id); setMenuOpen(false); }}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors ${
                        activeTab === item.id
                          ? 'bg-[#9BBEC7]/20 text-[#7BA8B8] font-medium'
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      {item.label}
                    </button>
                  );
                })}
             <div className="mb-3">
  <p className="text-sm font-semibold text-gray-800">
    Dr. {doctorName}
  </p>

  <p className="text-xs text-gray-500 mt-0.5">
    {doctorSpecialization}
  </p>
</div>
                <button
                  onClick={() => { setMenuOpen(false); onLogout(); }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors"
                  style={{ color: softRed }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#FDF3F4')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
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

  // ── JSX ───────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen relative" style={{ backgroundColor: bgColor }}>
      {renderMenu()}

      {/* Dot pattern */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03]">
        <svg width="100%" height="100%">
          <defs>
            <pattern id="dot-pattern-doctor" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
              <circle cx="20" cy="20" r="1" fill="#9BBEC7" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#dot-pattern-doctor)" />
        </svg>
      </div>

      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-lg sticky top-0 z-50" style={{ borderColor: `${accentColor}30` }}>
        <div className="container mx-auto px-4 md:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 md:gap-4">
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: accentColor }}>
                <Brain className="w-6 h-6 md:w-7 md:h-7 text-white" />
              </div>
              <div>
                <h1 className="text-base md:text-xl font-bold" style={{ color: textColor }}>KERA Doctor Portal</h1>
                <p className="text-xs md:text-sm hidden sm:block" style={{ color: textSecondary }}>CKD Patient Management System</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main */}
      <div className="relative z-10 w-full px-4 md:px-6 py-6 md:py-8">
        <div className="max-w-[1280px] mx-auto">

          {/* Page Header */}
          <div className="flex items-center justify-between mb-6 md:mb-8">
            <div className="flex items-center gap-3">
              <button
                ref={menuButtonRef}
                onClick={() => setMenuOpen(true)}
                className="p-2 rounded-lg hover:bg-white transition-colors"
              >
                <Menu className="w-7 h-7 md:w-8 md:h-8" style={{ color: textColor }} />
              </button>
              <div>
                <h2 className="text-lg md:text-2xl font-bold truncate max-w-[180px] sm:max-w-xs md:max-w-none" style={{ color: accentColor }}>
                  {activeTab === 'dashboard'        && 'Welcome Dr. Ahmed'}
                  {activeTab === 'all-patients'     && 'Patients'}
                  {activeTab === 'reports'          && 'Reports'}
                  {activeTab === 'reports-today'    && 'Reports Today'}
                  {activeTab === 'patients-today'   && 'Patients Today'}
                  {activeTab === 'profile'          && 'My Profile'}
                  {activeTab === 'patient-profile'  && (selectedPatient?.name ?? 'Patient')}
                  {activeTab === 'report-view'      && 'Report'}
                  {activeTab === 'personal-info'    && 'Personal Information'}
                  {activeTab === 'security'         && 'Security'}
                  {activeTab === 'account-settings' && 'Account Settings'}
                </h2>
                <p className="text-sm mt-1" style={{ color: textSecondary }}>
                  {activeTab === 'dashboard'        && "Here's your patient overview for today"}
                  {activeTab === 'all-patients'     && 'View and manage your patients'}
                  {activeTab === 'reports'          && 'Generate and view patient reports'}
                  {activeTab === 'reports-today'    && 'Reports generated today'}
                  {activeTab === 'patients-today'   && 'Appointments scheduled for today'}
                  {activeTab === 'profile'          && 'Manage your profile settings'}
                  {activeTab === 'patient-profile'  && 'Patient Profile'}
                  {activeTab === 'report-view'      && 'Clinical prediction report'}
                  {activeTab === 'personal-info'    && 'Update your personal and professional details'}
                  {activeTab === 'security'         && 'Manage your email and password'}
                  {activeTab === 'account-settings' && 'Account settings and sign out'}
                </p>
              </div>
            </div>

            {/* Back button */}
            {activeTab !== 'dashboard' && activeTab !== 'patient-profile' && (
              <button
                onClick={() => {
                  if (activeTab === 'personal-info' || activeTab === 'security' || activeTab === 'account-settings') {
                    setActiveTab('profile');
                  } else if (activeTab === 'report-view') {
                    setActiveTab('patient-profile');
                  } else {
                    setActiveTab('dashboard');
                  }
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 border-2"
                style={{ color: textColor, backgroundColor: cardBg, borderColor }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-1px)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';
                  e.currentTarget.style.borderColor = accentColor;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                  e.currentTarget.style.borderColor = borderColor;
                }}
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
            )}

            {activeTab === 'patient-profile' && (
              <button
                onClick={() => setActiveTab('all-patients')}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 border-2"
                style={{ color: textColor, backgroundColor: cardBg, borderColor }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-1px)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';
                  e.currentTarget.style.borderColor = accentColor;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                  e.currentTarget.style.borderColor = borderColor;
                }}
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Patients
              </button>
            )}
          </div>

          {/* ── DASHBOARD TAB ─────────────────────────────────────────────── */}
          {activeTab === 'dashboard' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>

              {patientsError && (
                <div className="mb-4 flex items-center gap-2 px-4 py-3 rounded-xl text-sm"
                  style={{ backgroundColor: '#FEF2F2', color: softRed }}>
                  <AlertTriangle className="w-4 h-4" />
                  {patientsError}
                  <button onClick={() => loadPatients()} className="ml-auto underline">Retry</button>
                </div>
              )}

              {/* Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                {/* Total Patients */}
                <button
                  onClick={() => setActiveTab('all-patients')}
                  className="group bg-white rounded-2xl border-2 p-6 shadow-sm transition-all duration-200 text-left"
                  style={{ borderColor }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.boxShadow = `0 12px 24px ${accentColor}30`;
                    e.currentTarget.style.borderColor = accentColor;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                    e.currentTarget.style.borderColor = borderColor;
                  }}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium mb-2" style={{ color: textSecondary }}>Total Patients</p>
                      {patientsLoading
                        ? <Sk className="h-10 w-12 mb-1" />
                        : <p className="text-4xl font-bold" style={{ color: textColor }}>{patients.length}</p>
                      }
                      <p className="text-xs mt-2" style={{ color: textSecondary }}>All registered patients</p>
                    </div>
                    <div className="w-14 h-14 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform"
                      style={{ backgroundColor: `${accentColor}15` }}>
                      <Users className="w-7 h-7" style={{ color: accentColor }} />
                    </div>
                  </div>
                </button>

                {/* Patients Today */}
                <button
                  onClick={() => setActiveTab('patients-today')}
                  className="group bg-white rounded-2xl border-2 p-6 shadow-sm transition-all duration-200 text-left"
                  style={{ borderColor }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.boxShadow = '0 12px 24px #10B98130';
                    e.currentTarget.style.borderColor = '#10B981';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                    e.currentTarget.style.borderColor = borderColor;
                  }}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium mb-2" style={{ color: textSecondary }}>Patients Today</p>
                      {patientsLoading
                        ? <Sk className="h-10 w-8 mb-1" />
                        : <p className="text-4xl font-bold" style={{ color: textColor }}>{patientsToday.length}</p>
                      }
                      <p className="text-xs mt-2" style={{ color: textSecondary }}>Appointments today</p>
                    </div>
                    <div className="w-14 h-14 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform"
                      style={{ backgroundColor: '#10B98115' }}>
                      <Calendar className="w-7 h-7" style={{ color: '#10B981' }} />
                    </div>
                  </div>
                </button>

                {/* High Risk */}
                <button
                  onClick={() => setActiveTab('all-patients')}
                  className="group bg-white rounded-2xl border-2 p-6 shadow-sm transition-all duration-200 text-left"
                  style={{ borderColor }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.boxShadow = '0 12px 24px #EF444430';
                    e.currentTarget.style.borderColor = '#EF4444';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                    e.currentTarget.style.borderColor = borderColor;
                  }}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium mb-2" style={{ color: textSecondary }}>High Risk</p>
                      {patientsLoading
                        ? <Sk className="h-10 w-8 mb-1" />
                        : <p className="text-4xl font-bold" style={{ color: textColor }}>{highRiskPatients.length}</p>
                      }
                      <p className="text-xs mt-2" style={{ color: textSecondary }}>Require attention</p>
                    </div>
                    <div className="w-14 h-14 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform"
                      style={{ backgroundColor: '#EF444415' }}>
                      <AlertTriangle className="w-7 h-7" style={{ color: '#EF4444' }} />
                    </div>
                  </div>
                </button>
              </div>

              {/* High Risk Patients List */}
              <div className="bg-white rounded-2xl border p-6 md:p-8 shadow-sm mb-6" style={{ borderColor }}>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-bold" style={{ color: textColor }}>High Risk Patients</h3>
                    <p className="text-sm mt-1" style={{ color: textSecondary }}>Patients requiring immediate attention</p>
                  </div>
                  <button
                    onClick={() => setActiveTab('all-patients')}
                    className="text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
                    style={{ color: accentColor }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = `${accentColor}15`)}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    View All
                  </button>
                </div>

                {patientsLoading ? (
                  <div className="space-y-3">
                    {[1, 2].map((i) => (
                      <div key={i} className="flex items-center gap-3 p-5 rounded-xl" style={{ backgroundColor: bgColor }}>
                        <Sk className="w-12 h-12 rounded-full" />
                        <div className="flex-1 space-y-2">
                          <Sk className="h-4 w-32" />
                          <Sk className="h-3 w-48" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : highRiskPatients.length === 0 ? (
                  <div className="text-center py-8">
                    <CheckCircle className="w-10 h-10 mx-auto mb-2" style={{ color: '#10B981' }} />
                    <p className="text-sm font-medium" style={{ color: textSecondary }}>No high-risk patients at this time.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {highRiskPatients.map((patient) => (
                      <motion.div
                        key={patient.id}
                        whileHover={{ y: -2 }}
                        onClick={() => { setSelectedPatient(patient); setActiveTab('patient-profile'); }}
                        className="p-5 rounded-xl border-2 transition-all duration-200 cursor-pointer"
                        style={{ borderColor, backgroundColor: '#EF444415' }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = '#EF4444';
                          e.currentTarget.style.boxShadow = '0 4px 12px rgba(239,68,68,0.2)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = borderColor;
                          e.currentTarget.style.boxShadow = 'none';
                        }}
                      >
                        <div className="flex items-center gap-3 flex-wrap">
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <div
                              className="w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center text-white font-semibold shadow-md flex-shrink-0"
                              style={{ backgroundColor: '#EF4444' }}
                            >
                              {patient.name.split(' ').map((n) => n[0]).join('')}
                            </div>
                            <div className="min-w-0">
                              <h4 className="font-semibold truncate" style={{ color: textColor }}>{patient.name}</h4>
                              <p className="text-sm" style={{ color: textSecondary }}>
                                {patient.age} yrs{patient.egfr != null ? ` • eGFR: ${patient.egfr} mL/min` : ''}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <span className="px-3 py-1.5 rounded-full text-xs font-semibold"
                              style={{ backgroundColor: '#EF444420', color: '#EF4444' }}>
                              HIGH RISK
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>

              {/* Upload Retinal Card */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <button
                  onClick={() => setShowUploadModal(true)}
                  className="w-full bg-white rounded-2xl border-2 p-6 md:p-8 shadow-sm transition-all duration-200 text-left group"
                  style={{ borderColor }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = accentColor;
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = `0 8px 16px ${accentColor}30`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = borderColor;
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform"
                      style={{ backgroundColor: `${accentColor}15` }}>
                      <Eye className="w-8 h-8" style={{ color: accentColor }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base md:text-xl font-bold mb-1 md:mb-2" style={{ color: textColor }}>Upload Retinal Images</h3>
                      <p className="text-sm hidden sm:block" style={{ color: textSecondary }}>
                        Upload and analyze retinal scans for CKD detection
                      </p>
                    </div>
                    <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl flex-shrink-0"
                      style={{ backgroundColor: `${accentColor}15` }}>
                      <Upload className="w-4 h-4 md:w-5 md:h-5" style={{ color: accentColor }} />
                      <span className="font-semibold text-sm hidden sm:inline" style={{ color: accentColor }}>Upload Now</span>
                    </div>
                  </div>
                </button>
              </motion.div>
            </motion.div>
          )}

          {/* ── UPLOAD MODAL ──────────────────────────────────────────────── */}
          <AnimatePresence>
            {showUploadModal && (
              <>
                <motion.div
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/50 z-50"
                  onClick={closeUploadModal}
                />
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 20 }}
                  className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-20"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="bg-white rounded-2xl border shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto" style={{ borderColor }}>
                    <div className="p-6 md:p-8">
                      {/* Modal Header */}
                      <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${accentColor}15` }}>
                            <Eye className="w-6 h-6" style={{ color: accentColor }} />
                          </div>
                          <div>
                            <h3 className="text-lg font-bold" style={{ color: textColor }}>Upload Retinal Images</h3>
                            <p className="text-sm" style={{ color: textSecondary }}>First select a patient, then upload retinal scans</p>
                          </div>
                        </div>
                        <button onClick={closeUploadModal} className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
                          <X className="w-6 h-6" style={{ color: textColor }} />
                        </button>
                      </div>

                      {/* Upload success */}
                      {uploadSuccess && (
                        <div className="mb-6 flex items-center gap-2 px-4 py-3 rounded-xl text-sm"
                          style={{ backgroundColor: '#ECFDF5', color: '#10B981' }}>
                          <CheckCircle className="w-4 h-4" />
                          Images uploaded successfully! Closing…
                        </div>
                      )}

                      {/* Upload error */}
                      {uploadError && (
                        <div className="mb-6 flex items-center gap-2 px-4 py-3 rounded-xl text-sm"
                          style={{ backgroundColor: '#FEF2F2', color: softRed }}>
                          <AlertTriangle className="w-4 h-4" />
                          {uploadError}
                        </div>
                      )}

                      {/* Selected patient */}
                      {selectedPatientForRetinal ? (
                        <div className="mb-6">
                          <div className="flex items-center gap-2 mb-3">
                            <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-sm font-bold"
                              style={{ backgroundColor: '#10B981' }}>✓</div>
                            <label className="text-sm font-bold" style={{ color: textColor }}>Selected Patient</label>
                          </div>
                          <motion.div
                            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                            className="p-4 rounded-xl border-2"
                            style={{ borderColor: '#10B981', backgroundColor: '#10B98110' }}
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold text-sm"
                                style={{ backgroundColor: '#10B981' }}>
                                {selectedPatientForRetinal.name.split(' ').map((n) => n[0]).join('')}
                              </div>
                              <div>
                                <p className="font-bold text-sm" style={{ color: textColor }}>{selectedPatientForRetinal.name}</p>
                                <p className="text-xs" style={{ color: textSecondary }}>
                                  {selectedPatientForRetinal.age} years • ID: {selectedPatientForRetinal.id}
                                </p>
                              </div>
                            </div>
                          </motion.div>
                        </div>
                      ) : (
                        /* Step 1: search patient */
                        <div className="mb-8">
                          <div className="flex items-center gap-2 mb-3">
                            <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-sm font-bold"
                              style={{ backgroundColor: accentColor }}>1</div>
                            <label className="text-sm font-bold" style={{ color: textColor }}>Select Patient Name *</label>
                          </div>
                          <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: textSecondary }} />
                            <input
                              type="text"
                              value={retinalSearchQuery}
                              onChange={(e) => setRetinalSearchQuery(e.target.value)}
                              placeholder="Search patients by name..."
                              className="w-full pl-12 pr-4 py-3 border rounded-xl text-sm outline-none"
                              style={{ borderColor, color: textColor }}
                              onFocus={(e) => (e.currentTarget.style.borderColor = accentColor)}
                              onBlur={(e) => (e.currentTarget.style.borderColor = borderColor)}
                            />
                          </div>
                          {retinalSearchQuery && (
                            <div className="mt-2 border rounded-xl overflow-hidden shadow-sm" style={{ borderColor }}>
                              {retinalFiltered.length === 0 ? (
                                <p className="px-4 py-3 text-sm" style={{ color: textSecondary }}>No patients found.</p>
                              ) : retinalFiltered.slice(0, 8).map((p) => (
                                <button
                                  key={p.id}
                                  onClick={() => { setSelectedPatientForRetinal(p); setRetinalSearchQuery(''); }}
                                  className="w-full flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-gray-50"
                                >
                                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
                                    style={{ backgroundColor: accentColor }}>
                                    {p.name.split(' ').map((n) => n[0]).join('')}
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium" style={{ color: textColor }}>{p.name}</p>
                                    <p className="text-xs" style={{ color: textSecondary }}>{p.age} yrs · ID {p.id}</p>
                                  </div>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Step 2: upload area */}
                      <div className="mb-6">
                        <div className="flex items-center gap-2 mb-3">
                          <div
                            className="w-7 h-7 rounded-full flex items-center justify-center text-white text-sm font-bold"
                            style={{ backgroundColor: selectedPatientForRetinal ? accentColor : '#D1D5DB' }}
                          >2</div>
                          <label className="text-sm font-bold" style={{ color: textColor }}>Upload Retinal Images *</label>
                        </div>

                        {selectedPatientForRetinal ? (
                          <div>
                            <div className="border-2 border-dashed rounded-2xl p-8 text-center mb-4" style={{ borderColor: accentColor, backgroundColor: `${accentColor}08` }}>
                              <div className="w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: `${accentColor}15` }}>
                                <ImageIcon className="w-8 h-8" style={{ color: accentColor }} />
                              </div>
                              <p className="font-semibold mb-2" style={{ color: textColor }}>Drop images here or click to browse</p>
                              <input
                                type="file"
                                multiple
                                accept="image/*"
                                onChange={(e) => {
                                  if (e.target.files) {
                                    setUploadedRetinalImages((prev) => [...prev, ...Array.from(e.target.files!)]);
                                  }
                                }}
                                className="hidden"
                                id="retinal-image-upload"
                              />
                              <label
                                htmlFor="retinal-image-upload"
                                className="inline-block px-8 py-3.5 rounded-xl text-white font-semibold cursor-pointer transition-all duration-200"
                                style={{ backgroundColor: accentColor }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.transform = 'translateY(-1px)';
                                  e.currentTarget.style.boxShadow = `0 8px 16px ${accentColor}40`;
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.transform = 'translateY(0)';
                                  e.currentTarget.style.boxShadow = 'none';
                                }}
                              >
                                Choose Files
                              </label>
                              <p className="text-xs mt-3" style={{ color: textSecondary }}>
                                Supported formats: JPG, PNG, DICOM (Max 10MB per file)
                              </p>
                            </div>

                            {/* Preview grid */}
                            {uploadedRetinalImages.length > 0 && (
                              <div>
                                <p className="text-sm font-semibold mb-3" style={{ color: textColor }}>
                                  Selected Images ({uploadedRetinalImages.length})
                                </p>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                  {uploadedRetinalImages.map((file, idx) => (
                                    <motion.div
                                      key={idx}
                                      initial={{ opacity: 0, scale: 0.9 }}
                                      animate={{ opacity: 1, scale: 1 }}
                                      className="relative group aspect-square rounded-xl border-2 overflow-hidden"
                                      style={{ borderColor }}
                                    >
                                      <div className="absolute inset-0 bg-gray-100 flex items-center justify-center">
                                        <ImageIcon className="w-12 h-12 text-gray-400" />
                                      </div>
                                      <div className="absolute inset-0 flex items-end justify-center p-2">
                                        <p className="text-xs font-medium text-center bg-white/80 rounded px-1 truncate w-full" style={{ color: textColor }}>
                                          {file.name}
                                        </p>
                                      </div>
                                      <button
                                        onClick={() => setUploadedRetinalImages((prev) => prev.filter((_, i) => i !== idx))}
                                        className="absolute top-2 right-2 p-1.5 bg-white rounded-lg shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
                                      >
                                        <X className="w-4 h-4 text-red-500" />
                                      </button>
                                    </motion.div>
                                  ))}
                                </div>

                                {/* Progress bar */}
                                {uploadLoading && (
                                  <div className="mt-4">
                                    <div className="flex items-center justify-between text-xs mb-1" style={{ color: textSecondary }}>
                                      <span>Uploading…</span>
                                      <span>{uploadProgress}%</span>
                                    </div>
                                    <div className="w-full h-2 rounded-full" style={{ backgroundColor: borderColor }}>
                                      <div
                                        className="h-2 rounded-full transition-all duration-300"
                                        style={{ width: `${uploadProgress}%`, backgroundColor: accentColor }}
                                      />
                                    </div>
                                  </div>
                                )}

                                {/* Buttons */}
                                <div className="mt-6 flex justify-end gap-3">
                                  <button
                                    onClick={() => {
                                      setSelectedPatientForRetinal(null);
                                      setRetinalSearchQuery('');
                                      setUploadedRetinalImages([]);
                                    }}
                                    disabled={uploadLoading}
                                    className="px-8 py-3.5 rounded-xl text-sm font-semibold transition-all duration-200 border-2 disabled:opacity-50"
                                    style={{ color: textColor, backgroundColor: cardBg, borderColor }}
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    onClick={handleRetinalUpload}
                                    disabled={uploadLoading}
                                    className="flex items-center gap-2 px-8 py-3.5 rounded-xl text-white text-sm font-semibold transition-all duration-200 disabled:opacity-60"
                                    style={{ backgroundColor: accentColor }}
                                    onMouseEnter={(e) => {
                                      if (!uploadLoading) {
                                        e.currentTarget.style.transform = 'translateY(-1px)';
                                        e.currentTarget.style.boxShadow = `0 8px 16px ${accentColor}40`;
                                      }
                                    }}
                                    onMouseLeave={(e) => {
                                      e.currentTarget.style.transform = 'translateY(0)';
                                      e.currentTarget.style.boxShadow = 'none';
                                    }}
                                  >
                                    {uploadLoading && <RefreshCw className="w-4 h-4 animate-spin" />}
                                    {uploadLoading ? 'Uploading…' : 'Upload & Analyze'}
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="border-2 border-dashed rounded-2xl p-8 text-center" style={{ borderColor, backgroundColor: '#F9FAFB' }}>
                            <div className="w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: '#E5E7EB' }}>
                              <Upload className="w-8 h-8 text-gray-400" />
                            </div>
                            <p className="font-semibold mb-2 text-gray-400">Upload Area Disabled</p>
                            <p className="text-sm text-gray-400">Select a patient first to enable upload</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>

         {/* ── ALL PATIENTS TAB ──────────────────────────────────────────── */}
{activeTab === 'all-patients' && (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
  >
    <div
      className="bg-white rounded-2xl border shadow-sm overflow-hidden"
      style={{ borderColor }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-6 py-5 border-b"
        style={{ borderColor }}
      >
        <div>
          <h2
            className="text-xl font-bold"
            style={{ color: textColor }}
          >
            All Patients
          </h2>

          <p
            className="text-sm mt-1"
            style={{ color: textSecondary }}
          >
            View and manage all registered patients
          </p>
        </div>

        <div
          className="px-4 py-2 rounded-full text-sm font-semibold"
          style={{
            backgroundColor: '#EEF7FA',
            color: accentColor,
          }}
        >
          {patients.length} Patients
        </div>
      </div>

      {/* Search */}
      <div
        className="p-6 border-b"
        style={{ borderColor }}
      >
        <div className="relative">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
          />

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search patients..."
            className="w-full pl-12 pr-4 py-3 border rounded-xl focus:outline-none transition-colors text-sm"
            style={{
              borderColor,
              color: textColor,
            }}
            onFocus={(e) =>
              (e.currentTarget.style.borderColor = accentColor)
            }
            onBlur={(e) =>
              (e.currentTarget.style.borderColor = borderColor)
            }
          />
        </div>
      </div>

      {patientsError && (
        <div
          className="px-6 py-3 flex items-center gap-2 text-sm"
          style={{ color: softRed }}
        >
          <AlertTriangle className="w-4 h-4" />

          {patientsError}

          <button
            onClick={() => loadPatients()}
            className="ml-auto underline font-medium"
          >
            Retry
          </button>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[950px]">
          <thead>
            <tr
              className="border-b"
              style={{
                backgroundColor: '#F9FAFB',
                borderColor,
              }}
            >
              <th
                className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider"
                style={{ color: textSecondary }}
              >
                Patient Name
              </th>

              <th
                className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider"
                style={{ color: textSecondary }}
              >
                Age
              </th>

              <th
                className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider"
                style={{ color: textSecondary }}
              >
                Gender
              </th>

              <th
                className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider"
                style={{ color: textSecondary }}
              >
                CKD Stage
              </th>

              <th
                className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider"
                style={{ color: textSecondary }}
              >
                eGFR
              </th>

              <th
                className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider"
                style={{ color: textSecondary }}
              >
                Creatinine
              </th>

              <th
                className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider"
                style={{ color: textSecondary }}
              >
                Last Prediction
              </th>

              <th
                className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider"
                style={{ color: textSecondary }}
              >
                Risk Level
              </th>

              <th className="w-12"></th>
            </tr>
          </thead>
                   <tbody className="bg-white divide-y" style={{ borderColor }}>
  {patientsLoading ? (
    [1, 2, 3, 4].map((i) => (
      <tr key={i}>
        <td className="px-5 py-5">
          <div className="flex items-center gap-3">
            <Sk className="w-11 h-11 rounded-full" />
            <Sk className="h-4 w-32" />
          </div>
        </td>

        <td className="px-5 py-5">
          <Sk className="h-4 w-8" />
        </td>

        <td className="px-5 py-5">
          <Sk className="h-4 w-14" />
        </td>

        <td className="px-5 py-5">
          <Sk className="h-7 w-20 rounded-full" />
        </td>

        <td className="px-5 py-5">
          <Sk className="h-4 w-12" />
        </td>

        <td className="px-5 py-5">
          <Sk className="h-4 w-12" />
        </td>

        <td className="px-5 py-5">
          <Sk className="h-4 w-24" />
        </td>

        <td className="px-5 py-5">
          <Sk className="h-7 w-20 rounded-full" />
        </td>

        <td className="px-5 py-5">
          <Sk className="h-5 w-5" />
        </td>
      </tr>
    ))
  ) : patients.length === 0 ? (
    <tr>
      <td colSpan={9} className="py-16">
        <div className="flex flex-col items-center justify-center">
          <Users className="w-12 h-12 text-gray-300 mb-4" />

          <h3
            className="font-semibold text-lg"
            style={{ color: textColor }}
          >
            No Patients Found
          </h3>

          <p
            className="text-sm mt-1"
            style={{ color: textSecondary }}
          >
            There are no registered patients yet.
          </p>
        </div>
      </td>
    </tr>
  ) : (
    patients.map((patient) => (
      <tr
        key={patient.id}
        onClick={() => {
          setSelectedPatient(patient);
          setActiveTab('patient-profile');
        }}
        className="cursor-pointer transition-all duration-200 hover:bg-[#F8FCFD] hover:shadow-sm"
      >
        {/* Patient */}
        <td className="px-5 py-4 whitespace-nowrap">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-md"
              style={{
                background: `linear-gradient(135deg, ${accentColor}, #6CA6B8)`
              }}
            >
              {patient.name
                .split(' ')
                .map((n) => n[0])
                .join('')}
            </div>

            <span
              className="font-semibold"
              style={{ color: textColor }}
            >
              {patient.name}
            </span>
          </div>
        </td>

        {/* Age */}
        <td
          className="px-5 py-4 text-sm"
          style={{ color: textSecondary }}
        >
          {patient.age}
        </td>

        {/* Gender */}
        <td
          className="px-5 py-4 text-sm"
          style={{ color: textSecondary }}
        >
          {patient.gender}
        </td>

        {/* CKD Stage */}
        <td className="px-5 py-4">
          <span
            className="px-3 py-1 rounded-full text-xs font-semibold"
            style={{
              backgroundColor: '#EEF7FA',
              color: accentColor,
            }}
          >
            {patient.stage ?? 'N/A'}
          </span>
        </td>

        {/* eGFR */}
        <td className="px-5 py-4 text-sm font-semibold">
          <span
            className={
              patient.egfr == null
                ? 'text-gray-500'
                : patient.egfr >= 90
                ? 'text-green-600'
                : patient.egfr >= 60
                ? 'text-yellow-600'
                : 'text-red-600'
            }
          >
            {patient.egfr ?? 'N/A'}
          </span>
        </td>

        {/* Creatinine */}
        <td
          className="px-5 py-4 text-sm"
          style={{ color: textSecondary }}
        >
          {patient.creatinine ?? 'N/A'}
        </td>

        {/* Last Prediction */}
        { <td
          className="px-5 py-4 text-sm"
          style={{ color: textSecondary }}
        >
          {fmtDate(patient.lastVisit)}
        </td> }

        {/* Risk */}
        <td className="px-5 py-4">
          <span
            className="inline-flex items-center justify-center px-4 py-2 rounded-full text-xs font-bold"
            style={{
              backgroundColor: getRiskBgColor(patient.riskLevel),
              color: getRiskColor(patient.riskLevel),
            }}
          >
            {patient.riskLevel}
          </span>
        </td>

        {/* Arrow */}
        <td className="px-5 py-4">
          <ChevronRight className="w-5 h-5 text-gray-400" />
        </td>
      </tr>
    ))
  )}
</tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {/* ── PATIENT PROFILE TAB ───────────────────────────────────────── */}
          {activeTab === 'patient-profile' && selectedPatient && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              {/* Profile Header Card */}
              <div className="bg-white rounded-2xl border shadow-sm p-6" style={{ borderColor: borderColor }}>
                <div className="flex flex-wrap gap-4 items-start justify-between">
                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    {/* Large Avatar */}
                    <div
                      className="w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center text-white text-2xl font-bold flex-shrink-0"
                      style={{ backgroundColor: `${accentColor}40` }}
                    >
                      <User className="w-8 h-8 md:w-10 md:h-10" style={{ color: accentColor }} />
                    </div>

                    {/* Name and Info */}
                    <div className="min-w-0">
                      <h3 className="text-xl md:text-2xl font-bold mb-1 truncate" style={{ color: textColor }}>{selectedPatient.name}</h3>
                      <p className="text-sm mb-2" style={{ color: textSecondary }}>ID: PT-2025-{selectedPatient.id.toString().padStart(3, '0')}</p>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="px-3 py-1 rounded-md text-xs font-semibold"
                          style={{ backgroundColor: `${accentColor}20`, color: accentColor }}
                        >
                          Active Patient
                        </span>
                        <span className="text-sm" style={{ color: textSecondary }}>{selectedPatient.age} years • {selectedPatient.gender}</span>
                      </div>
                    </div>
                  </div>

                  {/* Action Button */}
                  <div className="flex-shrink-0">
                    <button
                      onClick={() => {
                        setSelectedPatientForRetinal(selectedPatient);
                        setShowUploadModal(true);
                      }}
                      className="flex items-center gap-2 px-4 md:px-6 py-2.5 md:py-3 rounded-lg text-white text-sm font-semibold transition-all duration-200"
                      style={{ backgroundColor: accentColor }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = `0 8px 16px ${accentColor}40`;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    >
                      <Upload className="w-4 h-4 md:w-5 md:h-5" />
                      <span className="hidden sm:inline">Upload Retinal Images</span>
                      <span className="sm:hidden">Upload</span>
                    </button>
                  </div>
                </div>
              </div>

              {detailsError && (
                <div className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm" style={{ backgroundColor: '#FEF2F2', color: softRed }}>
                  <AlertTriangle className="w-4 h-4" />
                  {detailsError}
                  <button
                    onClick={() => { setActiveTab('dashboard'); setTimeout(() => setActiveTab('patient-profile'), 0); }}
                    className="ml-auto underline"
                  >
                    Retry
                  </button>
                </div>
              )}

              {/* Main Content */}
              <div className="bg-white rounded-2xl border shadow-sm" style={{ borderColor: borderColor }}>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-6">
                  {/* Left Section - Clinical Snapshot */}
                  <div className="space-y-6">
                    {/* Personal Information */}
                    <div>
                      <div className="flex items-center gap-2 mb-4">
                        <User className="w-5 h-5" style={{ color: accentColor }} />
                        <h4 className="font-semibold" style={{ color: textColor }}>Personal Information</h4>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="flex items-start gap-2">
                          <User className="w-4 h-4 flex-shrink-0 mt-1" style={{ color: textSecondary }} />
                          <div>
                            <p className="text-xs mb-0.5" style={{ color: textSecondary }}>Age</p>
                            <p className="text-sm font-medium" style={{ color: textColor }}>{selectedPatient.age}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <User className="w-4 h-4 flex-shrink-0 mt-1" style={{ color: textSecondary }} />
                          <div>
                            <p className="text-xs mb-0.5" style={{ color: textSecondary }}>Gender</p>
                            <p className="text-sm font-medium" style={{ color: textColor }}>{selectedPatient.gender}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Medical History & Lifestyle */}
                    <div>
                      <div className="flex items-center gap-2 mb-4">
                        <Heart className="w-5 h-5" style={{ color: accentColor }} />
                        <h4 className="font-semibold" style={{ color: textColor }}>Medical History &amp; Lifestyle</h4>
                      </div>
                      {detailsLoading ? (
                        <div className="space-y-3">
                          <Sk className="h-4 w-full" />
                          <Sk className="h-4 w-3/4" />
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <div className="flex items-start gap-2">
                            <Heart className="w-4 h-4 flex-shrink-0 mt-1" style={{ color: textSecondary }} />
                            <div className="flex-1">
                              <p className="text-xs mb-1" style={{ color: textSecondary }}>Medical History</p>
                              <p className="text-sm font-medium" style={{ color: textColor }}>
                                {patientDetails?.medicalHistory || 'Not recorded'}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-start gap-2">
                            <Cigarette className="w-4 h-4 flex-shrink-0 mt-1" style={{ color: textSecondary }} />
                            <div className="flex-1">
                              <p className="text-xs mb-1" style={{ color: textSecondary }}>Lifestyle Information</p>
                              <p className="text-sm font-medium" style={{ color: textColor }}>
                                {patientDetails?.lifestyleInfo || 'Not recorded'}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Reported Symptoms */}
                    <div>
                      <div className="flex items-center gap-2 mb-4">
                        <Stethoscope className="w-5 h-5" style={{ color: accentColor }} />
                        <h4 className="font-semibold" style={{ color: textColor }}>Reported Symptoms</h4>
                      </div>
                      {detailsLoading ? (
                        <div className="flex flex-wrap gap-2">
                          {[1, 2, 3].map((i) => <Sk key={i} className="h-7 w-20 rounded-lg" />)}
                        </div>
                      ) : splitList(patientDetails?.symptoms).length === 0 ? (
                        <p className="text-sm" style={{ color: textSecondary }}>No symptoms reported.</p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {splitList(patientDetails?.symptoms).map((symptom) => (
                            <span
                              key={symptom}
                              className="px-3 py-1.5 rounded-lg text-xs font-medium"
                              style={{ backgroundColor: `${accentColor}15`, color: textColor }}
                            >
                              {symptom}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* AI-Detected Symptoms */}
                    <div>
                      <div className="flex items-center gap-2 mb-4">
                        <Brain className="w-5 h-5" style={{ color: accentColor }} />
                        <h4 className="font-semibold" style={{ color: textColor }}>AI-Detected Symptoms</h4>
                      </div>
                      {detailsLoading ? (
                        <div className="flex flex-wrap gap-2">
                          {[1, 2].map((i) => <Sk key={i} className="h-7 w-24 rounded-lg" />)}
                        </div>
                      ) : splitList(patientDetails?.symptoms).length === 0 ? (
                        <p className="text-sm" style={{ color: textSecondary }}>No AI-detected symptoms yet.</p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {splitList(patientDetails?.symptoms).map((symptom) => (
                            <span
                              key={symptom}
                              className="px-3 py-1.5 rounded-lg text-xs font-medium"
                              style={{ backgroundColor: `${softRed}15`, color: softRed }}
                            >
                              {symptom}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Section - AI Clinical Assessment & History */}
                  <div className="space-y-6">
                    {/* Clinical Assessment */}
                    <div>
                      <div className="flex items-center gap-2 mb-4">
                        <Activity className="w-5 h-5" style={{ color: accentColor }} />
                        <h4 className="font-semibold" style={{ color: textColor }}>Clinical Assessment</h4>
                      </div>

                      {detailsLoading ? (
                        <div className="grid grid-cols-2 gap-3">
                          {[1, 2, 3, 4, 5, 6].map((i) => <Sk key={i} className="h-16 w-full rounded-xl" />)}
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-3">
                          <div className="p-3 rounded-xl border" style={{ borderColor, backgroundColor: bgColor }}>
                            <p className="text-xs mb-1" style={{ color: textSecondary }}>Risk Level</p>
                            {patientDetails?.riskLevel ? (
                              <span className="px-2 py-1 rounded-md text-xs font-bold uppercase"
                                style={{ backgroundColor: getRiskBgColor(patientDetails.riskLevel), color: getRiskColor(patientDetails.riskLevel) }}>
                                {patientDetails.riskLevel}
                              </span>
                            ) : (
                              <p className="text-sm font-medium" style={{ color: textColor }}>N/A</p>
                            )}
                          </div>
                          <div className="p-3 rounded-xl border" style={{ borderColor, backgroundColor: bgColor }}>
                            <p className="text-xs mb-1" style={{ color: textSecondary }}>Probability Score</p>
                            <p className="text-sm font-medium" style={{ color: textColor }}>
                              {patientDetails?.probabilityScore != null ? `${patientDetails.probabilityScore}%` : 'N/A'}
                            </p>
                          </div>
                          <div className="p-3 rounded-xl border" style={{ borderColor, backgroundColor: bgColor }}>
                            <p className="text-xs mb-1" style={{ color: textSecondary }}>CKD Stage</p>
                            <p className="text-sm font-medium" style={{ color: textColor }}>{patientDetails?.stage || 'N/A'}</p>
                          </div>
                          <div className="p-3 rounded-xl border" style={{ borderColor, backgroundColor: bgColor }}>
                            <p className="text-xs mb-1" style={{ color: textSecondary }}>Trend</p>
                            <p className="text-sm font-medium" style={{ color: textColor }}>{patientDetails?.trend || 'N/A'}</p>
                          </div>
                          <div className="p-3 rounded-xl border" style={{ borderColor, backgroundColor: bgColor }}>
                            <p className="text-xs mb-1" style={{ color: textSecondary }}>eGFR</p>
                            <p className="text-sm font-medium" style={{ color: textColor }}>
                              {patientDetails?.egfr != null ? patientDetails.egfr : 'N/A'}
                            </p>
                          </div>
                          <div className="p-3 rounded-xl border" style={{ borderColor, backgroundColor: bgColor }}>
                            <p className="text-xs mb-1" style={{ color: textSecondary }}>Creatinine</p>
                            <p className="text-sm font-medium" style={{ color: textColor }}>
                              {patientDetails?.creatinine != null ? patientDetails.creatinine : 'N/A'}
                            </p>
                          </div>
                        </div>
                      )}

                      {!detailsLoading && patientDetails?.lastPredictionDate && (
                        <p className="text-xs mt-3" style={{ color: textSecondary }}>
                          Last prediction: {fmtDate(patientDetails.lastPredictionDate)}
                        </p>
                      )}
                    </div>

                    {/* AI Summary */}
                    <div>
                      <div className="flex items-center gap-2 mb-4">
                        <Brain className="w-5 h-5" style={{ color: accentColor }} />
                        <h4 className="font-semibold" style={{ color: textColor }}>AI Summary</h4>
                      </div>
                      {detailsLoading ? (
                        <Sk className="h-16 w-full rounded-xl" />
                      ) : (
                        <div className="p-4 rounded-lg border" style={{ borderColor }}>
                          <p className="text-sm leading-relaxed" style={{ color: textColor }}>
                            {patientDetails?.aiSummary || 'AI summary is not available for this patient yet.'}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Action Plan */}
                    <div>
                      <div className="flex items-center gap-2 mb-4">
                        <Pill className="w-5 h-5" style={{ color: accentColor }} />
                        <h4 className="font-semibold" style={{ color: textColor }}>Action Plan</h4>
                      </div>
                      {detailsLoading ? (
                        <div className="space-y-2">
                          {[1, 2].map((i) => <Sk key={i} className="h-4 w-full" />)}
                        </div>
                      ) : (patientDetails?.actionPlan?.length ?? 0) === 0 ? (
                        <p className="text-sm" style={{ color: textSecondary }}>No action plan available.</p>
                      ) : (
                        <ul className="space-y-2">
                          {(patientDetails?.actionPlan ?? []).map((step, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-sm" style={{ color: textColor }}>
                              <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: accentColor }} />
                              {step}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {/* Next Steps */}
                    <div>
                      <div className="flex items-center gap-2 mb-4">
                        <Clock className="w-5 h-5" style={{ color: accentColor }} />
                        <h4 className="font-semibold" style={{ color: textColor }}>Next Steps</h4>
                      </div>
                      {detailsLoading ? (
                        <div className="space-y-2">
                          {[1, 2].map((i) => <Sk key={i} className="h-4 w-full" />)}
                        </div>
                      ) : (patientDetails?.nextSteps?.length ?? 0) === 0 ? (
                        <p className="text-sm" style={{ color: textSecondary }}>No upcoming steps.</p>
                      ) : (
                        <ul className="space-y-2">
                          {(patientDetails?.nextSteps ?? []).map((step, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-sm" style={{ color: textColor }}>
                              <ChevronRight className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: accentColor }} />
                              {step}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {/* Monitoring History / Medical Reports */}
                    <div>
                      <div className="flex items-center gap-2 mb-4">
                        <FileText className="w-5 h-5" style={{ color: accentColor }} />
                        <h4 className="font-semibold" style={{ color: textColor }}>Monitoring History</h4>
                      </div>

                      {detailsLoading ? (
                        <div className="space-y-4">
                          {[1, 2].map((i) => <Sk key={i} className="h-28 w-full rounded-xl" />)}
                        </div>
                      ) : monitoringHistory.length === 0 ? (
                        <p className="text-sm" style={{ color: textSecondary }}>No monitoring history yet.</p>
                      ) : (
                        <div className="space-y-4">
                          {monitoringHistory.map((entry) => (
                            <div key={entry.predictionId} className="p-6 rounded-xl border" style={{ borderColor, backgroundColor: cardBg }}>
                              <div className="flex items-start justify-between mb-3">
                                <div>
                                  <h5 className="font-bold text-lg mb-1" style={{ color: textColor }}>
                                    Prediction #{entry.predictionId}
                                  </h5>
                                  <p className="text-sm" style={{ color: textSecondary }}>
                                    Recorded: {fmtDate(entry.recordedAt)}
                                  </p>
                                  {entry.trendIndicator && (
                                    <p className="text-xs mt-1" style={{ color: textSecondary }}>
                                      Trend: {entry.trendIndicator}
                                    </p>
                                  )}
                                </div>
                                <span
                                  className="px-3 py-1 rounded-md text-xs font-semibold uppercase"
                                  style={{ backgroundColor: getRiskBgColor(entry.riskLevel), color: getRiskColor(entry.riskLevel) }}
                                >
                                  {entry.riskLevel}
                                </span>
                              </div>

                              <button
                                onClick={() => openReport(entry)}
                                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-white font-medium text-sm transition-all duration-200"
                                style={{ backgroundColor: accentColor }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.transform = 'translateY(-1px)';
                                  e.currentTarget.style.boxShadow = `0 4px 8px ${accentColor}40`;
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.transform = 'translateY(0)';
                                  e.currentTarget.style.boxShadow = 'none';
                                }}
                              >
                                <FileText className="w-4 h-4" />
                                View Report
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* ── PATIENTS TODAY TAB ────────────────────────────────────────── */}
          {activeTab === 'patients-today' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="bg-white rounded-2xl border shadow-sm" style={{ borderColor }}>
                <div className="p-6 border-b" style={{ borderColor }}>
                  <p className="text-sm" style={{ color: textSecondary }}>
                    {patientsToday.length} appointment{patientsToday.length !== 1 ? 's' : ''} for today
                  </p>
                </div>
                {patientsToday.length === 0 ? (
                  <div className="py-12 text-center">
                    <Calendar className="w-10 h-10 mx-auto mb-2" style={{ color: `${textSecondary}60` }} />
                    <p className="text-sm" style={{ color: textSecondary }}>No appointments today.</p>
                  </div>
                ) : (
                  <div className="divide-y" style={{ borderColor }}>
                    {patientsToday.map((patient) => (
                      <div
                        key={patient.id}
                        onClick={() => { setSelectedPatient(patient); setActiveTab('patient-profile'); }}
                        className="flex items-center gap-4 p-5 cursor-pointer transition-colors hover:bg-gray-50"
                      >
                        <div className="w-12 h-12 rounded-full flex items-center justify-center text-white text-sm font-semibold flex-shrink-0"
                          style={{ backgroundColor: accentColor }}>
                          {patient.name.split(' ').map((n) => n[0]).join('')}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm" style={{ color: textColor }}>{patient.name}</p>
                          <p className="text-xs mt-0.5" style={{ color: textSecondary }}>
                            {patient.age} yrs · {patient.gender}{patient.egfr != null ? ` · eGFR: ${patient.egfr}` : ''}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className="px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wide"
                            style={{ backgroundColor: getRiskBgColor(patient.riskLevel), color: getRiskColor(patient.riskLevel) }}>
                            {patient.riskLevel}
                          </span>
                          <ChevronRight className="w-4 h-4" style={{ color: textSecondary }} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* ── REPORTS TAB ───────────────────────────────────────────────── */}
          {activeTab === 'reports' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="bg-white rounded-2xl border shadow-sm" style={{ borderColor }}>
                <div className="p-6 border-b" style={{ borderColor }}>
                  <p className="text-sm" style={{ color: textSecondary }}>
                    Select a patient from the Patients tab, then open a monitoring entry to view its report.
                  </p>
                </div>
                {patientsLoading ? (
                  <div className="p-6 space-y-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex items-center gap-3">
                        <Sk className="w-10 h-10 rounded-full" />
                        <div className="flex-1 space-y-2">
                          <Sk className="h-4 w-32" />
                          <Sk className="h-3 w-48" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : patients.length === 0 ? (
                  <div className="py-12 text-center">
                    <FileText className="w-10 h-10 mx-auto mb-2" style={{ color: `${textSecondary}60` }} />
                    <p className="text-sm" style={{ color: textSecondary }}>No patients found.</p>
                  </div>
                ) : (
                  <div className="divide-y" style={{ borderColor }}>
                    {patients.map((patient) => (
                      <div
                        key={patient.id}
                        onClick={() => { setSelectedPatient(patient); setActiveTab('patient-profile'); }}
                        className="flex items-center gap-4 p-5 cursor-pointer transition-colors hover:bg-gray-50"
                      >
                        <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-semibold flex-shrink-0"
                          style={{ backgroundColor: accentColor }}>
                          {patient.name.split(' ').map((n) => n[0]).join('')}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm" style={{ color: textColor }}>{patient.name}</p>
                          <p className="text-xs mt-0.5" style={{ color: textSecondary }}>Last visit: {fmtDate(patient.lastVisit)}</p>
                        </div>
                        <span className="px-2.5 py-1 rounded-md text-xs font-bold uppercase"
                          style={{ backgroundColor: getRiskBgColor(patient.riskLevel), color: getRiskColor(patient.riskLevel) }}>
                          {patient.riskLevel}
                        </span>
                        <ChevronRight className="w-4 h-4 flex-shrink-0" style={{ color: textSecondary }} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* ── REPORT VIEW TAB ───────────────────────────────────────────── */}
          {activeTab === 'report-view' && selectedPatient && selectedHistory && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">

              {reportError && (
                <div className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm" style={{ backgroundColor: '#FEF2F2', color: softRed }}>
                  <AlertTriangle className="w-4 h-4" />
                  {reportError}
                </div>
              )}

              {/* Report Card */}
              <div className="bg-white rounded-2xl border shadow-sm p-6 md:p-8" style={{ borderColor }}>

                {/* Header */}
                <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
                  <div>
                    <h3 className="text-xl font-bold mb-1" style={{ color: textColor }}>
                      Clinical Report #{selectedHistory.predictionId}
                    </h3>
                    <p className="text-sm" style={{ color: textSecondary }}>
                      {fmtDate(selectedHistory.recordedAt)} · Patient: {selectedPatient.name}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {/* PDF export */}
                    <button
                      onClick={handleExportPdf}
                      disabled={pdfLoading}
                      className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all disabled:opacity-50"
                      style={{ borderColor, color: textColor, backgroundColor: cardBg }}
                      onMouseEnter={(e) => { e.currentTarget.style.borderColor = accentColor; }}
                      onMouseLeave={(e) => { e.currentTarget.style.borderColor = borderColor; }}
                    >
                      {pdfLoading
                        ? <RefreshCw className="w-4 h-4 animate-spin" />
                        : <Download className="w-4 h-4" />}
                      Export PDF
                    </button>

                    {/* Mark reviewed */}
                    {reviewedAt ? (
                      <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold"
                        style={{ backgroundColor: '#ECFDF5', color: '#10B981' }}>
                        <CheckCircle className="w-4 h-4" />
                        Reviewed {fmtDate(reviewedAt)}
                      </div>
                    ) : (
                      <button
                        onClick={handleReview}
                        disabled={reviewLoading}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-all disabled:opacity-60"
                        style={{ backgroundColor: accentColor }}
                        onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.9'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; }}
                      >
                        {reviewLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                        {reviewLoading ? 'Marking…' : 'Mark as Reviewed'}
                      </button>
                    )}
                  </div>
                </div>

                {reportLoading ? (
                  <div className="space-y-4">
                    <Sk className="h-20 w-full rounded-xl" />
                    <Sk className="h-20 w-full rounded-xl" />
                  </div>
                ) : clinicalReport ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { label: 'Patient',           value: clinicalReport.patientName },
                      { label: 'Patient ID',         value: `PT-2025-${clinicalReport.patientId.toString().padStart(3,'0')}` },
                      { label: 'Prediction ID',      value: `#${clinicalReport.predictionId}` },
                      { label: 'Risk Level',         value: clinicalReport.riskLevel, isRisk: true },
                      // NOTE: probabilityScore is already a 0-100 value from the
                      // backend (matches PatientDetails.probabilityScore, e.g.
                      // 82), not a 0-1 fraction. The previous "* 100" here was
                      // double-scaling it (82 -> "8200.0%"). If your actual
                      // ClinicalReport DTO does send a 0-1 fraction, restore the
                      // multiplication.
                      { label: 'Probability Score',  value: `${Number(clinicalReport.probabilityScore).toFixed(1)}%` },
                      { label: 'Trend Indicator',    value: selectedHistory.trendIndicator || '—' },
                    ].map((item) => (
                      <div key={item.label}
                        className="p-4 rounded-xl border" style={{ borderColor, backgroundColor: bgColor }}>
                        <p className="text-xs mb-1 font-medium" style={{ color: textSecondary }}>{item.label}</p>
                        {'isRisk' in item && item.isRisk ? (
                          <span className="px-3 py-1 rounded-md text-sm font-bold uppercase"
                            style={{ backgroundColor: getRiskBgColor(item.value), color: getRiskColor(item.value) }}>
                            {item.value}
                          </span>
                        ) : (
                          <p className="text-base font-semibold" style={{ color: textColor }}>{item.value}</p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : !reportError ? (
                  <p className="text-sm text-center py-8" style={{ color: textSecondary }}>No report data available.</p>
                ) : null}
              </div>

              {/* ── RETINAL ANALYSIS — GRAD-CAM ─────────────────────────── */}
              {!reportLoading && clinicalReport && (
                <div className="bg-white rounded-2xl border shadow-sm p-6" style={{ borderColor }}>
                  <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                    
                    <h3 className="text-lg font-bold" style={{ color: textColor }}>
                      Retinal Analysis — Grad-CAM
                    </h3>
                  </div>

                  {clinicalReport.retinalAnalysis ? (
                    <>
                      {(clinicalReport.retinalAnalysis.riskLabel || clinicalReport.retinalAnalysis.fusionScore != null) && (
                        <p className="text-center font-bold text-sm mb-4" style={{ color: '#EF4444' }}>
                          {clinicalReport.retinalAnalysis.riskLabel && `CKD Risk: ${clinicalReport.retinalAnalysis.riskLabel}`}
                          {clinicalReport.retinalAnalysis.riskLabel && clinicalReport.retinalAnalysis.fusionScore != null && '  |  '}
                          {clinicalReport.retinalAnalysis.fusionScore != null && `Fusion Score: ${clinicalReport.retinalAnalysis.fusionScore}`}
                        </p>
                      )}

                      <div className="rounded-xl overflow-hidden border mb-4" style={{ borderColor }}>
                        {clinicalReport.retinalAnalysis.imageUrl ? (
                          <img
                            src="src/imports/retinal-gradcam-demo.png"
                            alt="Grad-CAM retinal analysis"
                            className="w-full h-auto object-contain"
                          />
                        ) : (
                          <div className="bg-gray-100 flex items-center justify-center py-16">
                            <p className="text-xs text-gray-500">No image available</p>
                          </div>
                        )}
                      </div>

                      {clinicalReport.retinalAnalysis.findings.length > 0 && (
                        <div className="space-y-2 text-sm">
                          {clinicalReport.retinalAnalysis.findings.map((row) => (
                            <div key={row.label} className="flex justify-between">
                              <span style={{ color: textSecondary }}>{row.label}</span>
                              <span style={{ color: textColor }}>{row.value}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="text-sm" style={{ color: textSecondary }}>No retinal analysis available for this prediction.</p>
                  )}
                </div>
              )}

              {/* ── AI FEATURE IMPORTANCE — SHAP ────────────────────────── */}
              {!reportLoading && clinicalReport && (
                <div className="bg-white rounded-2xl border shadow-sm p-6" style={{ borderColor }}>
                 
                  <h3 className="text-lg font-bold mb-2" style={{ color: textColor }}>
                    AI Feature Importance — SHAP Values
                  </h3>
                  <p className="text-sm mb-6" style={{ color: textSecondary }}>What drove this prediction?</p>

                  {(clinicalReport.shapValues?.length ?? 0) === 0 ? (
                    <p className="text-sm" style={{ color: textSecondary }}>No feature importance data available.</p>
                  ) : (
                    <div className="space-y-4">
                      {clinicalReport.shapValues!.map((item, idx) => {
                        const color = item.importance >= 25 ? '#EF4444' : item.importance >= 15 ? '#F59E0B' : '#6B7280';
                        return (
                          <div key={idx}>
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-medium" style={{ color }}>{item.feature}</span>
                              <span className="text-sm font-bold" style={{ color }}>{item.importance}%</span>
                            </div>
                            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${item.importance}%` }}
                                transition={{ delay: 0.1 + idx * 0.1, duration: 0.6 }}
                                className="h-full rounded-full"
                                style={{ backgroundColor: color }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* ── LONGITUDINAL MONITORING ─────────────────────────────── */}
              {!reportLoading && clinicalReport && (
                <div className="bg-white rounded-2xl border shadow-sm p-6" style={{ borderColor }}>
                  
                  <h3 className="text-lg font-bold mb-6" style={{ color: textColor }}>
                    Longitudinal Monitoring
                  </h3>

                  {(clinicalReport.riskHistory?.length ?? 0) === 0 ? (
                    <p className="text-sm" style={{ color: textSecondary }}>Not enough history to chart yet.</p>
                  ) : (
                    <div className="relative h-64">
                      <div className="absolute left-0 top-0 bottom-0 flex flex-col justify-between text-xs" style={{ color: textSecondary }}>
                        <span>HIGH</span>
                        <span>MEDIUM</span>
                        <span>LOW</span>
                      </div>
                      <div className="ml-16 h-full relative border-l border-b" style={{ borderColor }}>
                        <div className="absolute inset-0 flex flex-col">
                          <div className="flex-1" style={{ backgroundColor: '#EF444410' }} />
                          <div className="flex-1" style={{ backgroundColor: '#F59E0B10' }} />
                          <div className="flex-1" style={{ backgroundColor: '#10B98110' }} />
                        </div>
                        <div className="absolute inset-0 flex items-end justify-around pb-2">
                          {clinicalReport.riskHistory!.map((point, idx) => (
                            <motion.div
                              key={idx}
                              initial={{ opacity: 0, scale: 0 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: 0.1 + idx * 0.1 }}
                              className="flex flex-col items-center"
                            >
                              <div
                                className="w-3 h-3 rounded-full"
                                style={{
                                  backgroundColor: point.probabilityScore >= 60 ? '#EF4444' : point.probabilityScore >= 40 ? '#F59E0B' : '#10B981',
                                  marginBottom: `${point.probabilityScore * 2.2}px`,
                                }}
                              />
                              <span className="text-xs mt-2" style={{ color: textSecondary }}>{point.label}</span>
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {/* ── PROFILE TAB ───────────────────────────────────────────────── */}
          {activeTab === 'profile' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              {[
                {
                  id: 'personal-info' as Tab,
                  icon: User,
                  label: 'Personal Information',
                  sub: 'Update your personal and professional details',
                  color: accentColor,
                },
                {
                  id: 'security' as Tab,
                  icon: Lock,
                  label: 'Security',
                  sub: 'Manage your email and password',
                  color: '#B07D2A',
                },
                {
                  id: 'account-settings' as Tab,
                  icon: LogOut,
                  label: 'Account Settings',
                  sub: 'Account settings and sign out',
                  color: softRed,
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button key={item.id} className="w-full group transition-all duration-200"
                    onClick={() => setActiveTab(item.id)}>
                    <div className="rounded-2xl border p-6 transition-all duration-200"
                      style={{ backgroundColor: cardBg, borderColor }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.08)';
                        e.currentTarget.style.borderColor = item.color;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = 'none';
                        e.currentTarget.style.borderColor = borderColor;
                      }}
                    >
                      <div className="flex items-center gap-5">
                        <div className="w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-200"
                          style={{ backgroundColor: `${item.color}15` }}>
                          <Icon className="w-7 h-7" style={{ color: item.color }} />
                        </div>
                        <div className="flex-1 min-w-0 text-left">
                          <h3 className="text-lg font-semibold" style={{ color: textColor }}>{item.label}</h3>
                          <p className="text-sm mt-1" style={{ color: textSecondary }}>{item.sub}</p>
                        </div>
                        <ChevronRight className="w-6 h-6 flex-shrink-0 transition-all duration-200 group-hover:translate-x-1"
                          style={{ color: textSecondary }} />
                      </div>
                    </div>
                  </button>
                );
              })}
            </motion.div>
          )}

          {/* ── PERSONAL INFO TAB ─────────────────────────────────────────── */}
          {activeTab === 'personal-info' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="rounded-2xl border p-6" style={{ backgroundColor: cardBg, borderColor }}>
                <h3 className="text-base font-semibold mb-5" style={{ color: textColor }}>Basic Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { label: 'First Name',     value: 'Ahmed',                      type: 'text' },
                    { label: 'Last Name',      value: 'Hassan',                     type: 'text' },
                    { label: 'Phone Number',   value: '+20 100 000 0000',           type: 'tel' },
                    { label: 'Specialization', value: 'Nephrology',                 type: 'text' },
                    { label: 'Clinic Name',    value: 'Cairo Kidney Care Center',   type: 'text' },
                  ].map((field) => (
                    <div key={field.label}>
                      <label className="block text-sm font-medium mb-1" style={{ color: textSecondary }}>{field.label}</label>
                      <input
                        type={field.type}
                        defaultValue={field.value}
                        className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition-all duration-200"
                        style={{ borderColor, color: textColor, backgroundColor: bgColor }}
                        onFocus={(e) => { e.currentTarget.style.borderColor = accentColor; }}
                        onBlur={(e) => { e.currentTarget.style.borderColor = borderColor; }}
                      />
                    </div>
                  ))}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium mb-1" style={{ color: textSecondary }}>Address</label>
                    <input type="text" defaultValue="Cairo, Egypt"
                      className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition-all duration-200"
                      style={{ borderColor, color: textColor, backgroundColor: bgColor }}
                      onFocus={(e) => { e.currentTarget.style.borderColor = accentColor; }}
                      onBlur={(e) => { e.currentTarget.style.borderColor = borderColor; }}
                    />
                  </div>
                </div>
              </div>
              <button className="w-full py-3 rounded-xl text-sm font-semibold transition-all duration-200"
                style={{ backgroundColor: accentColor, color: '#fff' }}
                onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.9'; }}
                onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; }}
              >
                Save Changes
              </button>
            </motion.div>
          )}

          {/* ── SECURITY TAB ──────────────────────────────────────────────── */}
          {activeTab === 'security' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="rounded-2xl border p-6" style={{ backgroundColor: cardBg, borderColor }}>
                <h3 className="text-base font-semibold mb-5" style={{ color: textColor }}>Email Address</h3>
                <div className="space-y-4">
                  {[
                    { label: 'Current Email', type: 'email', value: 'dr.ahmed@hospital.com', placeholder: '' },
                    { label: 'New Email',     type: 'email', value: '',                      placeholder: 'Enter new email' },
                  ].map((f) => (
                    <div key={f.label}>
                      <label className="block text-sm font-medium mb-1" style={{ color: textSecondary }}>{f.label}</label>
                      <input type={f.type} defaultValue={f.value} placeholder={f.placeholder}
                        className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition-all duration-200"
                        style={{ borderColor, color: textColor, backgroundColor: bgColor }}
                        onFocus={(e) => { e.currentTarget.style.borderColor = '#B07D2A'; }}
                        onBlur={(e) => { e.currentTarget.style.borderColor = borderColor; }}
                      />
                    </div>
                  ))}
                  <button className="px-6 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200"
                    style={{ backgroundColor: '#B07D2A', color: '#fff' }}
                    onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.9'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; }}>
                    Update Email
                  </button>
                </div>
              </div>
              <div className="rounded-2xl border p-6" style={{ backgroundColor: cardBg, borderColor }}>
                <h3 className="text-base font-semibold mb-5" style={{ color: textColor }}>Change Password</h3>
                <div className="space-y-4">
                  {[
                    { label: 'Current Password',     placeholder: 'Enter current password' },
                    { label: 'New Password',          placeholder: 'Enter new password' },
                    { label: 'Confirm New Password',  placeholder: 'Confirm new password' },
                  ].map((f) => (
                    <div key={f.label}>
                      <label className="block text-sm font-medium mb-1" style={{ color: textSecondary }}>{f.label}</label>
                      <input type="password" placeholder={f.placeholder}
                        className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition-all duration-200"
                        style={{ borderColor, color: textColor, backgroundColor: bgColor }}
                        onFocus={(e) => { e.currentTarget.style.borderColor = '#B07D2A'; }}
                        onBlur={(e) => { e.currentTarget.style.borderColor = borderColor; }}
                      />
                    </div>
                  ))}
                  <button className="px-6 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200"
                    style={{ backgroundColor: '#B07D2A', color: '#fff' }}
                    onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.9'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; }}>
                    Update Password
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* ── ACCOUNT SETTINGS TAB ──────────────────────────────────────── */}
          {activeTab === 'account-settings' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="rounded-2xl border p-6" style={{ backgroundColor: cardBg, borderColor: `${softRed}40` }}>
                <h3 className="text-base font-semibold mb-2" style={{ color: softRed }}>Sign Out</h3>
                <p className="text-sm mb-4" style={{ color: textSecondary }}>You will be signed out of your account on this device.</p>
                <button onClick={onLogout}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200"
                  style={{ backgroundColor: softRed, color: '#fff' }}
                  onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.9'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; }}>
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </motion.div>
          )}

        </div>
      </div>
    </div>
  );
}