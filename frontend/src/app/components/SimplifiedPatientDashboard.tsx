import { useState, useRef, useEffect } from 'react';
import api from '../../api';
import { motion } from 'motion/react';
import {
  Upload, Activity, AlertTriangle, Droplets, Utensils, Zap, Heart, Waves, Brain, Menu
} from 'lucide-react';
import { PatientLayout } from './PatientLayout';
import { PatientProfileEditor } from './PatientProfileEditor';
import { UploadLabReport } from './UploadLabReport';
import { FloatingChatButton } from './FloatingChatButton';
import { LabReportsHistory } from './LabReportsHistory';

interface PatientDashboardProps {
  onLogout: () => void;
  isDarkMode: boolean;
  currentUserEmail: string;
}

// ── Gauge (semicircle) component with thinner, rounded bars ──────────────────
function GaugeChart({
  value, max, label, unit, color, fraction
}: {
  value: number; max: number; label: string; unit: string; color: string; fraction: number;
}) {
  const r = 62, cx = 80, cy = 82;
  const arcLen = Math.PI * r; // π × r ≈ 194.8
  const filled = fraction * arcLen;

  // dot position on the arc
  const dotX = cx - r * Math.cos(fraction * Math.PI);
  const dotY = cy - r * Math.sin(fraction * Math.PI);

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 160 90" width="100%" style={{ maxWidth: 160 }}>
        {/* Track - thinner with full round caps */}
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none" stroke="#E5E7EB" strokeWidth="8" strokeLinecap="round"
        />
        {/* Filled arc - thinner with full round caps */}
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none" stroke={color} strokeWidth="8" strokeLinecap="round"
          strokeDasharray={`${filled} ${arcLen}`}
        />
        {/* Dot indicator - smaller and smoother */}
        <circle cx={dotX} cy={dotY} r="5" fill="white" stroke={color} strokeWidth="2.5" />
        {/* Value text */}
        <text x={cx} y={cy - 6} textAnchor="middle" fontSize="22" fontWeight="700" fill={color}>
          {value}
        </text>
        <text x={cx} y={cy + 10} textAnchor="middle" fontSize="9" fill="#9CA3AF">
          {unit}
        </text>
      </svg>
      <p className="text-xs font-medium mt-0.5" style={{ color: '#6B7280' }}>{label}</p>
      <p className="text-xs mt-0.5" style={{ color: '#9CA3AF' }}>Normal: {max === 120 ? '90–120' : '0.7–1.3'}</p>
    </div>
  );
}

// ── Donut chart component - compact and balanced ─────────────────────────────
function DonutChart({ segments }: {
  segments: { label: string; value: number; color: string }[];
}) {
  const r = 45, cx = 60, cy = 60;
  const circ = 2 * Math.PI * r;
  let cumulative = 0;

  const arcs = segments.map(seg => {
    const arc = (seg.value / 100) * circ - 1.2; // 1.2 gap
    const offset = circ - cumulative;
    cumulative += (seg.value / 100) * circ;
    return { ...seg, arc, offset };
  });

  return (
    <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
      {/* SVG donut - smaller and more compact */}
      <div className="flex-shrink-0">
        <svg viewBox="0 0 120 120" width="110" height="110">
          <g transform={`rotate(-90 ${cx} ${cy})`}>
            {arcs.map((seg, i) => (
              <circle
                key={i}
                cx={cx} cy={cy} r={r}
                fill="none"
                stroke={seg.color}
                strokeWidth="20"
                strokeDasharray={`${seg.arc} ${circ}`}
                strokeDashoffset={seg.offset}
              />
            ))}
          </g>
          {/* Center label */}
          <text x={cx} y={cx - 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="#3A506B">AI</text>
          <text x={cx} y={cx + 9} textAnchor="middle" fontSize="8" fill="#9CA3AF">Analysis</text>
        </svg>
      </div>

      {/* Legend - no numbers, unified gradient colors */}
      <div className="flex flex-col gap-2.5 justify-center flex-1 w-full">
        {segments.map((seg, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="flex-1">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-medium" style={{ color: '#3A506B' }}>{seg.label}</span>
                <span className="text-xs font-bold" style={{ color: seg.color }}>{seg.value}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden" style={{ borderRadius: '100px' }}>
                <div className="h-full rounded-full transition-all" style={{
                  width: `${seg.value}%`,
                  backgroundColor: seg.color,
                  borderRadius: '100px'
                }} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Status Bar component ──────────────────────────────────────────────────────
function StatusBar({ value }: { value: number }) {
  const clampedPct = Math.min(Math.max(value, 2), 97);

  const zones = [
    { label: 'Low Risk', color: '#2E7D5A' },
    { label: 'Medium Risk', color: '#B07D2A' },
    { label: 'High Risk', color: '#C0616A' },
  ];

  const currentZone = value < 40 ? zones[0] : value < 65 ? zones[1] : zones[2];

  return (
    <div className="space-y-4">
      {/* Bar + pointer */}
      <div className="relative">
        <div
          className="h-5 rounded-full"
          style={{ background: 'linear-gradient(to right, #86EFAC 0%, #FDE68A 45%, #FDBA74 65%, #FCA5A5 80%, #FDA4AF 100%)' }}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 border-white shadow-lg"
          style={{ left: `calc(${clampedPct}% - 10px)`, backgroundColor: currentZone.color }}
        />
      </div>

      {/* Zone labels */}
      <div className="flex justify-between">
        {zones.map((z, i) => (
          <div key={i} className="flex flex-col items-center gap-0.5">
            <span className="text-xs font-semibold" style={{ color: z.color }}>{z.label}</span>
          </div>
        ))}
      </div>

      {/* Summary badge */}
      <div
        className="rounded-xl px-4 py-3 text-center"
        style={{ backgroundColor: `${currentZone.color}12`, border: `1px solid ${currentZone.color}30` }}
      >
        <p className="text-sm font-bold" style={{ color: currentZone.color }}>{currentZone.label}</p>
      </div>
    </div>
  );
}

// ── Symptom chips ─────────────────────────────────────────────────────────────
const symptomIconMap: Record<string, React.ElementType> = {
  'Pedal Edema': Waves,
  'Poor Appetite': Utensils,
  'Fatigue': Zap,
  'Anemia': Droplets,
  'Hypertension': Heart,
};

// ── Main Dashboard ────────────────────────────────────────────────────────────
export function SimplifiedPatientDashboard({ onLogout, isDarkMode, currentUserEmail }: PatientDashboardProps) {
  // Note: Dashboard styles remain in light mode for now - can be enhanced later
  const [activeSection, setActiveSection] = useState('dashboard');
  const [showProfileEditor, setShowProfileEditor] = useState(false);
  const [showUploadReport, setShowUploadReport] = useState(false);
  const [showLabReports, setShowLabReports] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

const [patientInfo, setPatientInfo] = useState({
  name: '',
  patientId: '',
  stage: '',
});

const [stats, setStats] = useState({
  riskLevel: '',
  riskProbability: 0,
  egfr: 0,
  creatinine: 0,
});

const [loading, setLoading] = useState(true);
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

  const loadPrediction = async () => {
  try {
    const res = await api.get("/patient/prediction/latest");
    console.log(res.data);

    setStats({
      riskLevel: res.data.riskLevel,
      riskProbability: res.data.probabilityScore,
      egfr: res.data.egfr ?? 0,
      creatinine: res.data.creatinine ?? 0,
    });

  } catch (err) {
    console.log(err);
  }
};
  // داخل المكون SimplifiedPatientDashboard
   const loadDashboard = async () => {
    try {
      setLoading(true);
      
      // جلب البيانات من الـ Endpoints التي حددتها في الـ Controller
      const [profileRes, predictionRes] = await Promise.all([
        api.get('/patient/profile'),
        api.get('/patient/prediction/latest')
      ]);

      setPatientInfo({
        name: profileRes.data.name, // تأكد من مطابقة أسماء الـ Fields في الـ DTO الخاص بك
        patientId: profileRes.data.id?.toString() ?? '',
        stage: predictionRes.data.progressionEstimate ?? '',
      });
      
      setStats({
        riskLevel: predictionRes.data.riskLevel,
        riskProbability: predictionRes.data.probabilityScore,
        egfr: predictionRes.data.egfr,
        creatinine: predictionRes.data.creatinine,
      });

    } catch (err) {
      console.error("Error loading dashboard:", err);
      // إذا كان الخطأ 401، يمكنك هنا توجيه المستخدم لصفحة تسجيل الدخول
      if (err.response?.status === 401) {
        onLogout(); 
      }
    } finally {
      setLoading(false);
    }
  };
  

useEffect(() => {
 
  loadDashboard();
}, []);

  const accentColor = '#9BBEC7';
  const bgColor = '#F4F7F6';
  const textColor = '#3A506B';
  const textSecondary = '#6B7280';
  const softRed = '#C0616A';
  const softRedBg = '#FDF3F4';
  const softRedBorder = '#EDCDD1';

  

  const symptoms = [
    { name: 'Pedal Edema', status: 'Present', severity: 'danger', emoji: '❌' },
    { name: 'Poor Appetite', status: 'Present', severity: 'danger', emoji: '❌' },
    { name: 'Fatigue', status: 'Moderate', severity: 'warning', emoji: '⚠️' },
    { name: 'Anemia', status: 'Managed', severity: 'success', emoji: '✅' },
    { name: 'Hypertension', status: 'Controlled', severity: 'warning', emoji: '⚠️' },
  ];

  const shapValues = [
    { feature: 'eGFR', importance: 34, critical: true },
    { feature: 'Creatinine', importance: 28, critical: true },
    { feature: 'Retinal features', importance: 22, critical: false },
    { feature: 'Blood Pressure', importance: 16, critical: false },
  ];

  // Color coding based on criticality
  const getFactorColor = (index: number, critical: boolean) => {
    if (critical) {
      return index === 0 ? '#C0616A' : '#D97B51'; // Red and orange for critical
    }
    const blues = ['#7BA8B8', '#9CB8C3'];
    return blues[index - 2] || blues[blues.length - 1];
  };

  const getChipColors = (severity: string) => {
    if (severity === 'danger') return { bg: '#FDEDEF', border: '#F5C2C7', text: softRed, icon: softRed };
    if (severity === 'warning') return { bg: '#FEF5E7', border: '#F8E5B9', text: '#B07D2A', icon: '#C9982A' };
    return { bg: '#E8F5E9', border: '#A5D6A7', text: '#2E7D5A', icon: '#2E7D5A' };
  };

  const handleSectionChange = (section: string) => {
    setActiveSection(section);
    if (section === 'dashboard') {
      setShowProfileEditor(false);
      setShowUploadReport(false);
      setShowLabReports(false);
    } else if (section === 'profile') {
      setShowProfileEditor(true);
      setShowUploadReport(false);
      setShowLabReports(false);
    } else if (section === 'lab-reports') {
      setShowLabReports(true);
      setShowProfileEditor(false);
      setShowUploadReport(false);
    }
  };

  return (
    <PatientLayout
      patientName={patientInfo.name}
      activeSection={activeSection}
      onSectionChange={handleSectionChange}
      onLogout={onLogout}
      onUploadClick={() => setShowUploadReport(true)}
      showUploadButton={!showUploadReport && !showLabReports && !showProfileEditor}
      isDarkMode={isDarkMode}
      menuOpen={menuOpen}
      setMenuOpen={setMenuOpen}
      menuRef={menuRef}
      menuButtonRef={menuButtonRef}
    >
      {showUploadReport ? (
        <UploadLabReport
        onUploadComplete={async (files, date, notes) => {

    try {

        // رفع التقرير
        await api.post("/patient/lab-report", {
            files,
            date,
            notes,
        });

        // إنشاء Prediction
        await api.post("/predictions", {
            patientId: Number(localStorage.getItem("patientId"))
        });

        // إعادة تحميل الداشبورد
        await loadDashboard();

    } catch(err){
        console.log(err);
    }

    setShowUploadReport(false);
    setActiveSection("dashboard");
}}
        />
      ) : showLabReports ? (
        <LabReportsHistory
          patientName={patientInfo.name}
          onBack={() => {
            setShowLabReports(false);
            setActiveSection('dashboard');
          }}
          onSectionChange={handleSectionChange}
          onLogout={onLogout}
          isDarkMode={isDarkMode}
        />
      ) : showProfileEditor ? (
        <PatientProfileEditor
          patientName={patientInfo.name}
          onSave={(data) => {
            console.log('Profile saved:', data);
            setShowProfileEditor(false);
            setActiveSection('dashboard');
          }}
          onCancel={() => {
            setShowProfileEditor(false);
            setActiveSection('dashboard');
          }}
          onSectionChange={handleSectionChange}
          onLogout={onLogout}
          isDarkMode={isDarkMode}
        />
      ) : (
        <>
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div className="flex items-center gap-3">
              <button
                ref={menuButtonRef}
                onClick={() => setMenuOpen(!menuOpen)}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <Menu className="w-7 h-7 md:w-8 md:h-8" style={{ color: textColor }} />
              </button>
              <div>
                <h2 className="text-xl md:text-2xl font-bold" style={{ color: accentColor }}>Welcome back, {patientInfo.name}!</h2>
                <p className="text-xs md:text-sm font-normal mt-0.5" style={{ color: '#6B7280' }}>Here is your health summary for today.</p>
              </div>
            </div>
            <button
              onClick={() => setShowUploadReport(true)}
              className="flex items-center gap-2 px-3 md:px-4 py-2 rounded-lg text-white text-sm font-medium hover:opacity-90 transition-opacity self-start sm:self-center"
              style={{ backgroundColor: accentColor }}
            >
              <Upload className="w-4 h-4" />
              <span className="hidden sm:inline">Upload Lab Report</span>
              <span className="sm:hidden">Upload</span>
            </button>
          </div>

              {/* ── First Row - Lab Values & Health Status ── */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6 mb-6">

                {/* 1. Key Lab Values → Gauge charts */}
                <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
                  <div className="flex items-center gap-2 mb-4">
                    <Activity className="w-4 h-4" style={{ color: textSecondary }} />
                    <h3 className="text-base font-bold" style={{ color: '#1F2937' }}>Your Latest Lab Numbers</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <GaugeChart
                      value={stats.egfr}
                      max={120}
                      label="eGFR"
                      unit="mL/min"
                      color="#C9982A"
                      fraction={stats.egfr / 120}
                    />
                    <GaugeChart
                      value={stats.creatinine}
                      max={4}
                      label="Creatinine"
                      unit="mg/dL"
                      color={softRed}
                      fraction={Math.min(stats.creatinine / 4, 1)}
                    />
                  </div>
                </div>

                {/* 2. Health Status → Gradient status bar */}
                <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
                  <div className="flex items-center gap-2 mb-4">
                    <AlertTriangle className="w-4 h-4" style={{ color: textSecondary }} />
                    <h3 className="text-base font-bold" style={{ color: '#1F2937' }}>Where You Stand</h3>
                  </div>
                  <StatusBar value={stats.riskProbability} />
                </div>
              </div>

              {/* ── Second Row ── */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 md:gap-6 items-stretch">

                {/* 4. What's Affecting Your Health → Donut chart */}
                <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm flex flex-col">
                  <div className="flex items-center gap-2 mb-5">
                    <Brain className="w-4 h-4" style={{ color: textSecondary }} />
                    <h3 className="text-base font-bold" style={{ color: '#1F2937' }}>What's Impacting You Most</h3>
                  </div>
                  <div className="flex-1 flex flex-col justify-center">
                    <DonutChart segments={shapValues.map((s, idx) => ({
                      label: s.feature,
                      value: s.importance,
                      color: getFactorColor(idx, s.critical)
                    }))} />
                    <p className="text-xs mt-4 text-center" style={{ color: '#9CA3AF' }}>
                      AI identified these key factors affecting your health
                    </p>
                  </div>
                </div>

                {/* 5. Your Symptoms → With icons and color-coded cards */}
                <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm flex flex-col">
                  <div className="flex items-center gap-2 mb-4">
                    <Activity className="w-4 h-4" style={{ color: textSecondary }} />
                    <h3 className="text-base font-bold" style={{ color: '#1F2937' }}>How Are You Feeling?</h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
                    {symptoms.slice(0, 4).map((symptom, i) => {
                      const chip = getChipColors(symptom.severity);
                      const Icon = symptomIconMap[symptom.name] ?? Activity;
                      return (
                        <motion.div
                          key={i}
                          whileHover={{ scale: 1.02 }}
                          className="flex items-center gap-3 px-4 py-3 border-2 rounded-xl cursor-default select-none shadow-sm"
                          style={{
                            backgroundColor: chip.bg,
                            borderColor: chip.border
                          }}
                        >
                          <div className="flex-shrink-0">
                            <Icon className="w-5 h-5" style={{ color: chip.icon }} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold truncate" style={{ color: chip.text }}>
                              {symptom.name}
                            </p>
                            <p className="text-xs" style={{ color: '#9CA3AF' }}>{symptom.status}</p>
                          </div>
                          <span className="text-lg flex-shrink-0">{symptom.emoji}</span>
                        </motion.div>
                      );
                    })}
                    {symptoms.length > 4 && (() => {
                      const symptom = symptoms[4];
                      const chip = getChipColors(symptom.severity);
                      const Icon = symptomIconMap[symptom.name] ?? Activity;
                      return (
                        <motion.div
                          key={4}
                          whileHover={{ scale: 1.02 }}
                          className="flex items-center gap-3 px-4 py-3 border-2 rounded-xl cursor-default select-none shadow-sm sm:col-span-1"
                          style={{
                            backgroundColor: chip.bg,
                            borderColor: chip.border
                          }}
                        >
                          <div className="flex-shrink-0">
                            <Icon className="w-5 h-5" style={{ color: chip.icon }} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold truncate" style={{ color: chip.text }}>
                              {symptom.name}
                            </p>
                            <p className="text-xs" style={{ color: '#9CA3AF' }}>{symptom.status}</p>
                          </div>
                          <span className="text-lg flex-shrink-0">{symptom.emoji}</span>
                        </motion.div>
                      );
                    })()}
                  </div>
                </div>
              </div>
        </>
      )}
      <FloatingChatButton />
    </PatientLayout>
  );
}
