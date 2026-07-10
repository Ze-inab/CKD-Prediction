import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Users, LogOut, Home, FileText, User, Filter,
  Menu, X, ChevronRight, ArrowLeft,
  Activity,
  UserCheck, UserX, CheckCircle, AlertCircle,
  Lock, Loader2
} from 'lucide-react';
import { adminService, AdminStats, User as ApiUser, AuditLog } from '../../services/admin.service';

interface AdminDashboardProps {
  onLogout: () => void;
  isDarkMode: boolean;
}

const accentColor = '#9BBEC7';
const textColor = '#3A506B';
const textSecondary = '#6B7280';
const bgColor = '#F4F7F6';
const cardBg = '#ffffff';
const borderColor = '#E5E7EB';
const softRed = '#C0616A';
const softGreen = '#4CAF82';
const softYellow = '#E9A84C';

// Map API role (number or string) to display string
function mapRole(role: string | number): string {
  if (role === 1 || role === '1' || String(role).toLowerCase() === 'patient') return 'Patient';
  if (role === 2 || role === '2' || String(role).toLowerCase() === 'doctor') return 'Doctor';
  if (role === 3 || role === '3' || String(role).toLowerCase() === 'admin') return 'Admin';
  return String(role);
}

// Map API role to numeric value for updateUser
function roleToNumber(role: string): number {
  if (role === 'Patient') return 1;
  if (role === 'Doctor') return 2;
  return 3;
}

// Normalize a User from API to local shape
interface LocalUser {
  id: number;
  name: string;
  role: string;
  email: string;
  active: boolean;
  lastLogin: string;
  reports: number;
  phone: string;
  joinDate: string;
  gender: string;
  age: number;
}

function normalizeUser(u: ApiUser): LocalUser {
  return {
    id: u.id,
    name: u.name,
    role: mapRole(u.role),
    email: u.email,
    active: u.isActive,
    lastLogin: u.lastLogin ? u.lastLogin.slice(0, 10) : '—',
    reports: u.reportsCount ?? 0,
    phone: u.phone ?? '—',
    joinDate: u.joinDate ? u.joinDate.slice(0, 10) : '—',
    gender: u.gender ?? '—',
    age: u.age ?? 0,
  };
}

export function AdminDashboard({ onLogout }: AdminDashboardProps) {
  type Tab = 'dashboard' | 'users' | 'user-detail' | 'screened-cases' | 'high-risk' | 'patients-today' | 'total-patients' | 'audit-logs' | 'profile' | 'personal-info' | 'security' | 'account-settings';
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [selectedUser, setSelectedUser] = useState<LocalUser | null>(null);
  const [users, setUsers] = useState<LocalUser[]>([]);
  const [editMode, setEditMode] = useState(false);
  const [editData, setEditData] = useState<LocalUser | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [userSearch, setUserSearch] = useState('');
  const [userStatuses, setUserStatuses] = useState<Record<number, boolean>>({});
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // API data states
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState<string | null>(null);

  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState<string | null>(null);
  const [usersTotalCount, setUsersTotalCount] = useState(0);

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [saveLoading, setSaveLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const currentUserEmail = localStorage.getItem('currentUserEmail') ?? 'admin@ckd-ai.com';

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        menuRef.current && !menuRef.current.contains(e.target as Node) &&
        menuButtonRef.current && !menuButtonRef.current.contains(e.target as Node)
      ) setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch dashboard stats
  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    setStatsError(null);
    try {
      const data = await adminService.getStats();
      setStats(data);
    } catch (err: any) {
      const status = err?.response?.status;
      if (status === 401 || status === 403) { onLogout(); return; }
      setStatsError('Failed to load statistics.');
    } finally {
      setStatsLoading(false);
    }
  }, [onLogout]);

  // Fetch users
  const fetchUsers = useCallback(async (search?: string) => {
    setUsersLoading(true);
    setUsersError(null);
    try {
      const data = await adminService.getUsers({ search, limit: 100 });
      const list: ApiUser[] = Array.isArray(data) ? data : (data?.data ?? data?.users ?? data?.items ?? []);
      const total: number = data?.totalCount ?? data?.total ?? list.length;
      const normalized = list.map(normalizeUser);
      setUsers(normalized);
      setUsersTotalCount(total);
      const statuses: Record<number, boolean> = {};
      normalized.forEach(u => { statuses[u.id] = u.active; });
      setUserStatuses(statuses);
    } catch (err: any) {
      const status = err?.response?.status;
      if (status === 401 || status === 403) { onLogout(); return; }
      setUsersError('Failed to load users.');
    } finally {
      setUsersLoading(false);
    }
  }, [onLogout]);

  // Fetch audit logs
  const fetchAuditLogs = useCallback(async () => {
    setAuditLoading(true);
    setAuditError(null);
    try {
      const data = await adminService.getAuditLogs({ limit: 50 });
      const list: AuditLog[] = Array.isArray(data) ? data : (data?.data ?? data?.logs ?? data?.items ?? []);
      setAuditLogs(list);
    } catch (err: any) {
      const status = err?.response?.status;
      if (status === 401 || status === 403) { onLogout(); return; }
      setAuditError('Failed to load audit logs.');
    } finally {
      setAuditLoading(false);
    }
  }, [onLogout]);

  // Load on tab change
  useEffect(() => {
    if (activeTab === 'dashboard') fetchStats();
  }, [activeTab, fetchStats]);

  useEffect(() => {
    if (activeTab === 'users') fetchUsers(userSearch || undefined);
  }, [activeTab]); // eslint-disable-line react-hooks/exhaustive-deps
useEffect(() => {
  if (activeTab === 'audit-logs') fetchAuditLogs();
}, [activeTab, fetchAuditLogs]);

// ================= Audit Filter =================

const filteredAuditLogs =
  selectedFilter === 'All'
    ? auditLogs
    : auditLogs.filter(
        log => log.action.toLowerCase() === selectedFilter.toLowerCase()
      );

// ================================================
  const handleUserSearch = (value: string) => {
    setUserSearch(value);
    fetchUsers(value || undefined);
  };

  const handleToggleStatus = async (userId: number, currentlyActive: boolean) => {
    setActionLoading(userId);
    try {
      if (currentlyActive) {
        await adminService.deactivateUser(userId);
      } else {
        await adminService.activateUser(userId);
      }
      setUserStatuses(prev => ({ ...prev, [userId]: !currentlyActive }));
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, active: !currentlyActive } : u));
      if (selectedUser?.id === userId) {
        setSelectedUser(prev => prev ? { ...prev, active: !currentlyActive } : prev);
      }
    } catch (err: any) {
      const status = err?.response?.status;
      if (status === 401 || status === 403) { onLogout(); return; }
      alert('Failed to update user status.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleSaveEdit = async () => {
    if (!editData) return;
    setSaveLoading(true);
    try {
      await adminService.updateUser(editData.id, {
        name: editData.name,
        email: editData.email,
        role: roleToNumber(editData.role),
      });
      setUsers(prev => prev.map(u => u.id === editData.id ? editData : u));
      setSelectedUser(editData);
      setEditMode(false);
    } catch (err: any) {
      const status = err?.response?.status;
      if (status === 401 || status === 403) { onLogout(); return; }
      alert('Failed to save changes.');
    } finally {
      setSaveLoading(false);
    }
  };

  // Delete is not in admin.service.ts — we keep local state update only (no API call available)
  const handleDeleteUser = async () => {
    if (!selectedUser) return;
    setDeleteLoading(true);
    try {
      // No delete endpoint in provided service — update local state only
      setUsers(prev => prev.filter(u => u.id !== selectedUser.id));
      setShowDeleteConfirm(false);
      setSelectedUser(null);
      setActiveTab('users');
    } finally {
      setDeleteLoading(false);
    }
  };

  const navItems = [
    { id: 'dashboard', icon: Home, label: 'Dashboard' },
    { id: 'users', icon: Users, label: 'Users' },
    { id: 'audit-logs', icon: FileText, label: 'Audit Logs' },
    { id: 'profile', icon: User, label: 'My Profile' },
  ];

  const filteredUsers = users; // search is handled server-side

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
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => { setActiveTab(item.id as Tab); setMenuOpen(false); }}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors ${
                        activeTab === item.id || (item.id === 'profile' && ['profile','personal-info','security','account-settings'].includes(activeTab))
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
                  <p className="text-sm font-semibold text-gray-800">Admin</p>
                  <p className="text-xs text-gray-500 mt-0.5">{currentUserEmail}</p>
                </div>
                <button
                  onClick={() => { setMenuOpen(false); onLogout(); }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors"
                  style={{ color: softRed }}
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

  const getBackTab = (): Tab => {
    if (['personal-info', 'security', 'account-settings'].includes(activeTab)) return 'profile';
    if (activeTab === 'user-detail') return 'users';
    if (['screened-cases', 'high-risk', 'patients-today', 'total-patients', 'audit-logs'].includes(activeTab)) return 'dashboard';
    return 'dashboard';
  };

  // Loading spinner helper
  const Spinner = () => (
    <div className="flex items-center justify-center py-16">
      <Loader2 className="w-8 h-8 animate-spin" style={{ color: accentColor }} />
    </div>
  );

  // Error state helper
  const ErrorState = ({ message, onRetry }: { message: string; onRetry: () => void }) => (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <AlertCircle className="w-8 h-8" style={{ color: softRed }} />
      <p className="text-sm" style={{ color: textSecondary }}>{message}</p>
      <button onClick={onRetry} className="px-4 py-2 rounded-xl text-sm font-semibold" style={{ backgroundColor: accentColor, color: '#fff' }}>
        Retry
      </button>
    </div>
  );

  return (
    <div className="min-h-screen relative" style={{ backgroundColor: bgColor }}>
      {renderMenu()}

      {/* Dot pattern */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03]">
        <svg width="100%" height="100%">
          <defs>
            <pattern id="dot-pattern-admin" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
              <circle cx="20" cy="20" r="1" fill="#9BBEC7" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#dot-pattern-admin)" />
        </svg>
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 pb-10">
        {/* Header */}
        <div className="sticky top-0 z-30 py-4 md:py-6" style={{ backgroundColor: bgColor }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 md:gap-4">
              <button
                ref={menuButtonRef}
                onClick={() => setMenuOpen(true)}
                className="p-2 rounded-xl transition-colors"
                style={{ backgroundColor: cardBg, border: `1px solid ${borderColor}` }}
              >
                <Menu className="w-7 h-7 md:w-8 md:h-8" style={{ color: textColor }} />
              </button>
              <div>
                <h2 className="text-lg md:text-2xl font-bold truncate max-w-[180px] sm:max-w-xs md:max-w-none" style={{ color: accentColor }}>
                  {activeTab === 'dashboard' && 'Admin Dashboard'}
                  {activeTab === 'users' && 'Users'}
                  {activeTab === 'user-detail' && (selectedUser?.name ?? 'User Details')}
                  {activeTab === 'screened-cases' && 'Total Screened Cases'}
                  {activeTab === 'high-risk' && 'High-Risk / Follow-up'}
                  {activeTab === 'patients-today' && 'Patients Today'}
                  {activeTab === 'total-patients' && 'Total Patients'}
                  {activeTab === 'audit-logs' && 'Audit Logs'}
                  {activeTab === 'profile' && 'My Profile'}
                  {activeTab === 'personal-info' && 'Personal Information'}
                  {activeTab === 'security' && 'Security'}
                  {activeTab === 'account-settings' && 'Account Settings'}
                </h2>
                <p className="text-sm mt-1" style={{ color: textSecondary }}>
                  {activeTab === 'dashboard' && 'System overview and key metrics'}
                  {activeTab === 'users' && 'Manage doctors and patients'}
                  {activeTab === 'user-detail' && (selectedUser?.role === 'Doctor' ? 'Doctor Account' : 'Patient Account')}
                  {activeTab === 'screened-cases' && 'All patients who completed multimodal screening'}
                  {activeTab === 'high-risk' && 'Patients classified as high-risk by AI model'}
                  {activeTab === 'patients-today' && 'All patients screened today'}
                  {activeTab === 'total-patients' && 'All registered patients in the system'}
                  {activeTab === 'audit-logs' && 'System event log and activity history'}
                  {activeTab === 'profile' && 'Manage your profile settings'}
                  {activeTab === 'personal-info' && 'Update your personal details'}
                  {activeTab === 'security' && 'Manage your email and password'}
                  {activeTab === 'account-settings' && 'Account settings and sign out'}
                </p>
              </div>
            </div>
            {activeTab !== 'dashboard' && (
              <button
                onClick={() => setActiveTab(getBackTab())}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 border-2"
                style={{ color: textColor, backgroundColor: cardBg, borderColor }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = accentColor; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = borderColor; }}
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
            )}
          </div>
        </div>

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">

            {statsLoading && <Spinner />}
            {statsError && <ErrorState message={statsError} onRetry={fetchStats} />}

            {!statsLoading && !statsError && (
              <>
                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    {
                      label: 'Total Users',
                      value: stats ? String(stats.totalUsers) : '—',
                      change: null,
                      up: true,
                      icon: Users,
                      color: '#7B72E9',
                      tab: null as Tab | null,
                      desc: 'Registered users in system',
                    },
                    {
                      label: 'Active Sessions',
                      value: stats ? String(stats.activeSessions) : '—',
                      change: null,
                      up: true,
                      icon: Activity,
                      color: softRed,
                      tab: null as Tab | null,
                      desc: 'Currently online',
                    },
                    {
                      label: 'Predictions Today',
                      value: stats ? String(stats.predictionsToday) : '—',
                      change: null,
                      up: true,
                      icon: UserCheck,
                      color: softGreen,
                      tab: null as Tab | null,
                      desc: 'AI predictions run today',
                    },
                  ].map((s) => (
                    <div
                      key={s.label}
                      className="rounded-2xl border p-5 shadow-sm transition-all duration-200"
                      style={{ backgroundColor: cardBg, borderColor }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-3px)'; (e.currentTarget as HTMLDivElement).style.boxShadow = `0 8px 20px ${s.color}25`; (e.currentTarget as HTMLDivElement).style.borderColor = s.color; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)'; (e.currentTarget as HTMLDivElement).style.boxShadow = 'none'; (e.currentTarget as HTMLDivElement).style.borderColor = borderColor; }}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${s.color}18` }}>
                          <s.icon className="w-5 h-5" style={{ color: s.color }} />
                        </div>
                        {stats && (
                          <span className="flex items-center gap-1 text-xs font-semibold" style={{ color: softGreen }}>
                            <CheckCircle className="w-3 h-3" />
                            Live
                          </span>
                        )}
                      </div>
                      <p className="text-2xl font-bold mb-0.5" style={{ color: textColor }}>{s.value}</p>
                      <p className="text-sm font-semibold" style={{ color: textColor }}>{s.label}</p>
                      <p className="text-xs mt-0.5" style={{ color: textSecondary }}>{s.desc}</p>
                    </div>
                  ))}
                </div>

                {/* Additional stats row */}
                {stats && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-2xl border p-5 shadow-sm" style={{ backgroundColor: cardBg, borderColor }}>
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${softYellow}18` }}>
                          <Activity className="w-4 h-4" style={{ color: softYellow }} />
                        </div>
                        <span className="text-sm font-semibold" style={{ color: textColor }}>Avg AI Response Time</span>
                      </div>
                      <p className="text-2xl font-bold" style={{ color: textColor }}>{stats.averageAiResponseTime.toFixed(1)}<span className="text-sm font-normal ml-1" style={{ color: textSecondary }}>ms</span></p>
                    </div>
                    <div className="rounded-2xl border p-5 shadow-sm" style={{ backgroundColor: cardBg, borderColor }}>
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${softRed}18` }}>
                          <AlertCircle className="w-4 h-4" style={{ color: softRed }} />
                        </div>
                        <span className="text-sm font-semibold" style={{ color: textColor }}>Error Rate</span>
                      </div>
                      <p className="text-2xl font-bold" style={{ color: stats.errorRate > 5 ? softRed : textColor }}>
                        {stats.errorRate.toFixed(2)}<span className="text-sm font-normal ml-1" style={{ color: textSecondary }}>%</span>
                      </p>
                    </div>
                  </div>
                )}

                {/* Row 1: eGFR Trend + Risk Donut (static charts retained for display) */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {/* Longitudinal eGFR Trend — SVG line chart */}
                  <div className="lg:col-span-2 rounded-2xl border p-6 shadow-sm" style={{ backgroundColor: cardBg, borderColor }}>
                    <div className="mb-4 flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-sm" style={{ color: textColor }}>Longitudinal eGFR Trend</h3>
                        <p className="text-xs mt-0.5" style={{ color: textSecondary }}>Average kidney function index across monitored patients (mL/min/1.73m²)</p>
                      </div>
                      <span className="text-xs px-2.5 py-1 rounded-lg font-semibold" style={{ backgroundColor: `${accentColor}18`, color: accentColor }}>6-month view</span>
                    </div>
                    {(() => {
                      const egfrData = [
                        { month: 'Jan', egfr: 68.2 }, { month: 'Feb', egfr: 66.5 },
                        { month: 'Mar', egfr: 65.1 }, { month: 'Apr', egfr: 63.8 },
                        { month: 'May', egfr: 62.4 }, { month: 'Jun', egfr: 61.4 },
                      ];
                      const W = 480; const H = 160; const pad = { t: 14, r: 16, b: 30, l: 36 };
                      const cW = W - pad.l - pad.r; const cH = H - pad.t - pad.b;
                      const minV = 55; const maxV = 75;
                      const xStep = cW / (egfrData.length - 1);
                      const yS = (v: number) => cH - ((v - minV) / (maxV - minV)) * cH;
                      const pts = egfrData.map((d, i) => `${pad.l + i * xStep},${pad.t + yS(d.egfr)}`).join(' ');
                      const area = `M${pad.l},${pad.t + cH} ` + egfrData.map((d, i) => `L${pad.l + i * xStep},${pad.t + yS(d.egfr)}`).join(' ') + ` L${pad.l + cW},${pad.t + cH} Z`;
                      const ticks = [60, 65, 70, 75];
                      return (
                        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 180 }}>
                          <defs>
                            <linearGradient id="egfr-grad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor={accentColor} stopOpacity="0.3" />
                              <stop offset="100%" stopColor={accentColor} stopOpacity="0" />
                            </linearGradient>
                          </defs>
                          <line x1={pad.l} y1={pad.t + yS(60)} x2={pad.l + cW} y2={pad.t + yS(60)} stroke={softRed} strokeDasharray="5 3" strokeOpacity="0.4" />
                          <text x={pad.l + cW + 2} y={pad.t + yS(60) + 4} fontSize={8} fill={softRed} fillOpacity="0.7">Stage 3</text>
                          {ticks.map(t => (
                            <g key={t}>
                              <line x1={pad.l} y1={pad.t + yS(t)} x2={pad.l + cW} y2={pad.t + yS(t)} stroke={borderColor} strokeDasharray="3 3" />
                              <text x={pad.l - 5} y={pad.t + yS(t) + 4} textAnchor="end" fontSize={9} fill={textSecondary}>{t}</text>
                            </g>
                          ))}
                          <path d={area} fill="url(#egfr-grad)" />
                          <polyline points={pts} fill="none" stroke={accentColor} strokeWidth="2.5" strokeLinejoin="round" />
                          {egfrData.map((d, i) => (
                            <g key={d.month}>
                              <circle cx={pad.l + i * xStep} cy={pad.t + yS(d.egfr)} r="4.5" fill="white" stroke={accentColor} strokeWidth="2" />
                              <text x={pad.l + i * xStep} y={H - 8} textAnchor="middle" fontSize={10} fill={textSecondary}>{d.month}</text>
                            </g>
                          ))}
                        </svg>
                      );
                    })()}
                  </div>

                  {/* Risk Stratification Donut */}
                  <div className="rounded-2xl border p-6 shadow-sm" style={{ backgroundColor: cardBg, borderColor }}>
                    <div className="mb-4">
                      <h3 className="font-semibold text-sm" style={{ color: textColor }}>AI Risk Stratification</h3>
                      <p className="text-xs mt-0.5" style={{ color: textSecondary }}>Patient classification by AI model</p>
                    </div>
                    <div className="flex items-center justify-center mb-4">
                      <div className="relative">
                        <svg viewBox="0 0 120 120" className="w-28 h-28">
                          {(() => {
                            const risk = [
                              { name: 'Low', value: 48, color: softGreen },
                              { name: 'Moderate', value: 31, color: softYellow },
                              { name: 'High', value: 21, color: softRed },
                            ];
                            const cx = 60; const cy = 60; const r = 46; const inner = 30;
                            const total = risk.reduce((s, d) => s + d.value, 0);
                            let offset = -Math.PI / 2;
                            return risk.map((d) => {
                              const angle = (d.value / total) * 2 * Math.PI;
                              const x1 = cx + r * Math.cos(offset); const y1 = cy + r * Math.sin(offset);
                              const x2 = cx + r * Math.cos(offset + angle); const y2 = cy + r * Math.sin(offset + angle);
                              const xi1 = cx + inner * Math.cos(offset); const yi1 = cy + inner * Math.sin(offset);
                              const xi2 = cx + inner * Math.cos(offset + angle); const yi2 = cy + inner * Math.sin(offset + angle);
                              const large = angle > Math.PI ? 1 : 0;
                              const path = `M${x1},${y1} A${r},${r} 0 ${large} 1 ${x2},${y2} L${xi2},${yi2} A${inner},${inner} 0 ${large} 0 ${xi1},${yi1} Z`;
                              offset += angle + 0.04;
                              return <path key={d.name} d={path} fill={d.color} />;
                            });
                          })()}
                          <text x="60" y="57" textAnchor="middle" fontSize="13" fontWeight="bold" fill={textColor}>{stats ? stats.totalUsers : '—'}</text>
                          <text x="60" y="70" textAnchor="middle" fontSize="8" fill={textSecondary}>users</text>
                        </svg>
                      </div>
                    </div>
                    <div className="space-y-2.5">
                      {[
                        { label: 'Low Risk', value: 48, color: softGreen },
                        { label: 'Moderate Risk', value: 31, color: softYellow },
                        { label: 'High Risk', value: 21, color: softRed },
                      ].map((item) => (
                        <div key={item.label}>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="flex items-center gap-1.5">
                              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                              <span style={{ color: textColor }}>{item.label}</span>
                            </span>
                            <span className="font-semibold" style={{ color: textColor }}>{item.value}%</span>
                          </div>
                          <div className="h-1.5 rounded-full" style={{ backgroundColor: borderColor }}>
                            <div className="h-1.5 rounded-full" style={{ width: `${item.value}%`, backgroundColor: item.color }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Row 2: Age Demographics bar chart */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="rounded-2xl border p-6 shadow-sm" style={{ backgroundColor: cardBg, borderColor }}>
                    <div className="mb-4">
                      <h3 className="font-semibold text-sm" style={{ color: textColor }}>Patient Age Distribution</h3>
                      <p className="text-xs mt-0.5" style={{ color: textSecondary }}>Screened patients by age group</p>
                    </div>
                    {(() => {
                      const ageData = [
                        { group: '20–30', male: 42, female: 38 },
                        { group: '31–40', male: 88, female: 74 },
                        { group: '41–50', male: 156, female: 132 },
                        { group: '51–60', male: 204, female: 189 },
                        { group: '61–70', male: 178, female: 165 },
                        { group: '71+', male: 98, female: 81 },
                      ];
                      const W = 440; const H = 150; const pad = { t: 10, r: 10, b: 28, l: 28 };
                      const cW = W - pad.l - pad.r; const cH = H - pad.t - pad.b;
                      const maxVal = Math.max(...ageData.map(d => d.male + d.female));
                      const groupW = cW / ageData.length;
                      const barW = (groupW - 8) / 2;
                      return (
                        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 160 }}>
                          {ageData.map((d, i) => {
                            const x = pad.l + i * groupW + 4;
                            const mH = (d.male / maxVal) * cH;
                            const fH = (d.female / maxVal) * cH;
                            return (
                              <g key={d.group}>
                                <rect x={x} y={pad.t + cH - mH} width={barW} height={mH} fill={accentColor} rx="2" fillOpacity="0.85" />
                                <rect x={x + barW + 2} y={pad.t + cH - fH} width={barW} height={fH} fill={softGreen} rx="2" fillOpacity="0.7" />
                                <text x={x + barW} y={H - 8} textAnchor="middle" fontSize={9} fill={textSecondary}>{d.group}</text>
                              </g>
                            );
                          })}
                          <line x1={pad.l} y1={pad.t} x2={pad.l} y2={pad.t + cH} stroke={borderColor} />
                          <line x1={pad.l} y1={pad.t + cH} x2={pad.l + cW} y2={pad.t + cH} stroke={borderColor} />
                        </svg>
                      );
                    })()}
                  </div>

                  {/* Daily activity placeholder */}
                  <div className="rounded-2xl border p-6 shadow-sm" style={{ backgroundColor: cardBg, borderColor }}>
                    <div className="mb-4">
                      <h3 className="font-semibold text-sm" style={{ color: textColor }}>Weekly Activity</h3>
                      <p className="text-xs mt-0.5" style={{ color: textSecondary }}>Daily prediction requests this week</p>
                    </div>
                    {(() => {
                      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
                      const vals = [42, 58, 71, 65, 87, 34, 19];
                      const W = 380; const H = 150; const pad = { t: 10, r: 10, b: 28, l: 28 };
                      const cW = W - pad.l - pad.r; const cH = H - pad.t - pad.b;
                      const maxVal = Math.max(...vals);
                      const barW = (cW / days.length) - 6;
                      const todayIdx = (new Date().getDay() + 6) % 7;
                      return (
                        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 160 }}>
                          {days.map((d, i) => {
                            const x = pad.l + i * (cW / days.length) + 3;
                            const bH = (vals[i] / maxVal) * cH;
                            const isToday = i === todayIdx;
                            return (
                              <g key={d}>
                                <rect x={x} y={pad.t + cH - bH} width={barW} height={bH} fill={isToday ? accentColor : `${accentColor}55`} rx="3" />
                                <text x={x + barW / 2} y={H - 8} textAnchor="middle" fontSize={9} fill={isToday ? textColor : textSecondary} fontWeight={isToday ? 'bold' : 'normal'}>{d}</text>
                              </g>
                            );
                          })}
                          <line x1={pad.l} y1={pad.t + cH} x2={pad.l + cW} y2={pad.t + cH} stroke={borderColor} />
                        </svg>
                      );
                    })()}
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="rounded-2xl border shadow-sm" style={{ backgroundColor: cardBg, borderColor }}>
              <div className="p-6 border-b" style={{ borderColor }}>
                <input
                  type="text"
                  placeholder="Search users..."
                  value={userSearch}
                  onChange={(e) => handleUserSearch(e.target.value)}
                  className="w-full px-4 py-3 border rounded-xl text-sm outline-none transition-all"
                  style={{ borderColor, color: textColor, backgroundColor: bgColor }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = accentColor; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = borderColor; }}
                />
              </div>

              {usersLoading && <Spinner />}
              {usersError && <ErrorState message={usersError} onRetry={() => fetchUsers(userSearch || undefined)} />}

              {!usersLoading && !usersError && (
                <div className="overflow-x-auto">
                  {filteredUsers.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 gap-2">
                      <Users className="w-8 h-8" style={{ color: textSecondary }} />
                      <p className="text-sm" style={{ color: textSecondary }}>No users found.</p>
                    </div>
                  ) : (
                    <table className="w-full min-w-[600px]">
                      <thead>
                        <tr style={{ backgroundColor: '#F9FAFB' }}>
                          <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider" style={{ color: textSecondary }}>User</th>
                          <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider" style={{ color: textSecondary }}>Role</th>
                          <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider hidden md:table-cell" style={{ color: textSecondary }}>Last Login</th>
                          <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider hidden md:table-cell" style={{ color: textSecondary }}>Reports</th>
                          <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider" style={{ color: textSecondary }}>Status</th>
                          <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider" style={{ color: textSecondary }}>Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y" style={{ borderColor }}>
                        {filteredUsers.map((user) => (
                          <tr key={user.id} className="transition-colors hover:bg-gray-50 cursor-pointer"
                            onClick={() => { setSelectedUser(user); setEditMode(false); setActiveTab('user-detail'); }}>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-semibold flex-shrink-0"
                                  style={{ backgroundColor: user.role === 'Doctor' ? accentColor : softGreen }}>
                                  {user.name.split(' ').map(n => n[0]).join('')}
                                </div>
                                <div>
                                  <p className="text-sm font-semibold" style={{ color: textColor }}>{user.name}</p>
                                  <p className="text-xs" style={{ color: textSecondary }}>{user.email}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className="px-2.5 py-1 rounded-lg text-xs font-semibold"
                                style={{ backgroundColor: user.role === 'Doctor' ? `${accentColor}20` : `${softGreen}20`, color: user.role === 'Doctor' ? accentColor : softGreen }}>
                                {user.role}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-sm hidden md:table-cell" style={{ color: textSecondary }}>{user.lastLogin}</td>
                            <td className="px-6 py-4 text-sm hidden md:table-cell" style={{ color: textColor }}>{user.reports}</td>
                            <td className="px-6 py-4">
                              <span className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: userStatuses[user.id] ? softGreen : softRed }}>
                                <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: userStatuses[user.id] ? softGreen : softRed }} />
                                {userStatuses[user.id] ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <button
                                onClick={(e) => { e.stopPropagation(); handleToggleStatus(user.id, userStatuses[user.id]); }}
                                disabled={actionLoading === user.id}
                                className="p-2 rounded-lg transition-colors"
                                style={{ color: userStatuses[user.id] ? softRed : softGreen }}
                                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = userStatuses[user.id] ? `${softRed}15` : `${softGreen}15`; }}
                                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                              >
                                {actionLoading === user.id
                                  ? <Loader2 className="w-4 h-4 animate-spin" />
                                  : userStatuses[user.id] ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* User Detail Tab */}
        {activeTab === 'user-detail' && selectedUser && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">

            {/* Delete Confirm Modal */}
            {showDeleteConfirm && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                  className="rounded-2xl border p-7 shadow-2xl w-full max-w-sm mx-4" style={{ backgroundColor: cardBg, borderColor }}>
                  <div className="w-12 h-12 rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: `${softRed}15` }}>
                    <AlertCircle className="w-6 h-6" style={{ color: softRed }} />
                  </div>
                  <h3 className="text-base font-bold mb-1" style={{ color: textColor }}>Delete User</h3>
                  <p className="text-sm mb-6" style={{ color: textSecondary }}>
                    Are you sure you want to delete <span className="font-semibold" style={{ color: textColor }}>{selectedUser.name}</span>? This action cannot be undone.
                  </p>
                  <div className="flex gap-3">
                    <button onClick={() => setShowDeleteConfirm(false)}
                      className="flex-1 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all"
                      style={{ color: textColor, borderColor, backgroundColor: 'transparent' }}
                      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = bgColor; }}
                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}>
                      Cancel
                    </button>
                    <button
                      onClick={handleDeleteUser}
                      disabled={deleteLoading}
                      className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2"
                      style={{ backgroundColor: softRed, color: '#fff' }}
                      onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.9'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; }}>
                      {deleteLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                      Delete
                    </button>
                  </div>
                </motion.div>
              </div>
            )}

            {/* Avatar + name card */}
            <div className="rounded-2xl border p-6 shadow-sm" style={{ backgroundColor: cardBg, borderColor }}>
              <div className="flex items-start gap-4 flex-wrap">
                <div className="w-16 h-16 rounded-full flex items-center justify-center text-white text-xl font-bold flex-shrink-0"
                  style={{ backgroundColor: selectedUser.role === 'Doctor' ? accentColor : softGreen }}>
                  {selectedUser.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-bold" style={{ color: textColor }}>{selectedUser.name}</h3>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className="px-2.5 py-1 rounded-lg text-xs font-semibold"
                      style={{ backgroundColor: selectedUser.role === 'Doctor' ? `${accentColor}20` : `${softGreen}20`, color: selectedUser.role === 'Doctor' ? accentColor : softGreen }}>
                      {selectedUser.role}
                    </span>
                    <span className="flex items-center gap-1 text-xs font-semibold" style={{ color: userStatuses[selectedUser.id] ? softGreen : softRed }}>
                      <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: userStatuses[selectedUser.id] ? softGreen : softRed }} />
                      {userStatuses[selectedUser.id] ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => { setEditData({ ...selectedUser }); setEditMode(true); }}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border-2 transition-all"
                    style={{ color: accentColor, borderColor: accentColor, backgroundColor: 'transparent' }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = `${accentColor}12`; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}>
                    <FileText className="w-4 h-4" />
                    Edit
                  </button>
                  <button
                    onClick={() => setShowDeleteConfirm(true)}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border-2 transition-all"
                    style={{ color: softRed, borderColor: softRed, backgroundColor: 'transparent' }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = `${softRed}12`; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}>
                    <UserX className="w-4 h-4" />
                    Delete
                  </button>
                </div>
              </div>
            </div>

            {/* Edit Form */}
            {editMode && editData ? (
              <div className="rounded-2xl border p-6 shadow-sm" style={{ backgroundColor: cardBg, borderColor }}>
                <h4 className="text-sm font-semibold mb-5" style={{ color: textColor }}>Edit Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { label: 'Full Name', key: 'name', type: 'text' },
                    { label: 'Email', key: 'email', type: 'email' },
                  ].map((field) => (
                    <div key={field.key}>
                      <label className="block text-sm font-medium mb-1" style={{ color: textSecondary }}>{field.label}</label>
                      <input
                        type={field.type}
                        value={String((editData as any)[field.key])}
                        onChange={(e) => setEditData(prev => prev ? { ...prev, [field.key]: e.target.value } : prev)}
                        className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition-all"
                        style={{ borderColor, color: textColor, backgroundColor: bgColor }}
                        onFocus={(e) => { e.currentTarget.style.borderColor = accentColor; }}
                        onBlur={(e) => { e.currentTarget.style.borderColor = borderColor; }}
                      />
                    </div>
                  ))}
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: textSecondary }}>Role</label>
                    <select value={editData.role}
                      onChange={(e) => setEditData(prev => prev ? { ...prev, role: e.target.value } : prev)}
                      className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition-all"
                      style={{ borderColor, color: textColor, backgroundColor: bgColor }}>
                      <option>Patient</option>
                      <option>Doctor</option>
                    </select>
                  </div>
                </div>
                <div className="flex gap-3 mt-5">
                  <button onClick={() => setEditMode(false)}
                    className="px-6 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all"
                    style={{ color: textColor, borderColor, backgroundColor: 'transparent' }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = bgColor; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}>
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveEdit}
                    disabled={saveLoading}
                    className="px-6 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2"
                    style={{ backgroundColor: accentColor, color: '#fff' }}
                    onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.9'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; }}>
                    {saveLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    Save Changes
                  </button>
                </div>
              </div>
            ) : (
              /* Info grid (view mode) */
              <div className="rounded-2xl border p-6 shadow-sm" style={{ backgroundColor: cardBg, borderColor }}>
                <h4 className="text-sm font-semibold mb-4" style={{ color: textColor }}>Account Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-8">
                  {[
                    { label: 'Full Name', value: selectedUser.name },
                    { label: 'Email', value: selectedUser.email },
                    { label: 'Phone', value: selectedUser.phone },
                    { label: 'Gender', value: selectedUser.gender },
                    { label: 'Age', value: selectedUser.age ? `${selectedUser.age} years` : '—' },
                    { label: 'Role', value: selectedUser.role },
                    { label: 'Join Date', value: selectedUser.joinDate },
                    { label: 'Last Login', value: selectedUser.lastLogin },
                    { label: 'Total Reports', value: String(selectedUser.reports) },
                  ].map((item) => (
                    <div key={item.label}>
                      <p className="text-xs font-medium mb-1" style={{ color: textSecondary }}>{item.label}</p>
                      <p className="text-sm font-semibold" style={{ color: textColor }}>{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
{/* Audit Logs Page */}
{activeTab === 'audit-logs' && (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="space-y-4"
  >
    <div
      className="rounded-2xl border p-4 flex flex-wrap gap-3 items-center"
      style={{ backgroundColor: cardBg, borderColor }}
    >
      <Filter
        className="w-4 h-4 flex-shrink-0"
        style={{ color: textSecondary }}
      />

      {(
        ['All', 'Login', 'Upload', 'Prediction', 'Admin Action', 'Error'] as const
      ).map((f) => (
        <button
          key={f}
          onClick={() => setSelectedFilter(f)}
          className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200"
          style={{
            backgroundColor:
              selectedFilter === f
                ? accentColor
                : `${accentColor}12`,
            color:
              selectedFilter === f
                ? '#fff'
                : textSecondary,
          }}
        >
          {f}
        </button>
      ))}
    </div>

    {auditLoading && <Spinner />}

    {auditError && (
      <ErrorState
        message={auditError}
        onRetry={fetchAuditLogs}
      />
    )}

    {!auditLoading && !auditError && (
      <div
        className="rounded-2xl border shadow-sm overflow-hidden"
        style={{ backgroundColor: cardBg, borderColor }}
      >
        {(selectedFilter === 'All'
          ? auditLogs
          : auditLogs.filter((log) => {
              const action = (log.action || '').toLowerCase().trim();

              switch (selectedFilter) {
                case 'Login':
                  return action.includes('login');

                case 'Upload':
                  return action.includes('upload');

                case 'Prediction':
                  return (
                    action.includes('prediction') ||
                    action.includes('predict')
                  );

                case 'Admin Action':
                  return (
                    action.includes('admin') ||
                    action.includes('create') ||
                    action.includes('update') ||
                    action.includes('edit') ||
                    action.includes('delete') ||
                    action.includes('activate') ||
                    action.includes('deactivate')
                  );

                case 'Error':
                  return (
                    action.includes('error') ||
                    (log.status || '').toLowerCase() === 'error'
                  );

                default:
                  return true;
              }
            })).length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-2">
            <FileText
              className="w-8 h-8"
              style={{ color: textSecondary }}
            />
            <p
              className="text-sm"
              style={{ color: textSecondary }}
            >
              No audit logs found for this filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px]">
              <thead>
                <tr style={{ backgroundColor: '#F9FAFB' }}>
                  {[
                    'Timestamp',
                    'User',
                    'Role',
                    'Action',
                    'Details',
                    'Status',
                  ].map((h) => (
                    <th
                      key={h}
                      className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider"
                      style={{ color: textSecondary }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody
                className="divide-y"
                style={{ borderColor }}
              >
                {(selectedFilter === 'All'
                  ? auditLogs
                  : auditLogs.filter((log) => {
                      const action = (log.action || '').toLowerCase().trim();

                      switch (selectedFilter) {
                        case 'Login':
                          return action.includes('login');

                        case 'Upload':
                          return action.includes('upload');

                        case 'Prediction':
                          return (
                            action.includes('prediction') ||
                            action.includes('predict')
                          );

                        case 'Admin Action':
                          return (
                            action.includes('admin') ||
                            action.includes('create') ||
                            action.includes('update') ||
                            action.includes('edit') ||
                            action.includes('delete') ||
                            action.includes('activate') ||
                            action.includes('deactivate')
                          );

                        case 'Error':
                          return (
                            action.includes('error') ||
                            (log.status || '').toLowerCase() === 'error'
                          );

                        default:
                          return true;
                      }
                    })).map((log, i) => {

                  const statusColor =
                    log.status === 'success'
                      ? softGreen
                      : log.status === 'error'
                      ? softRed
                      : softYellow;

                  const actionColor =
                    (log.action || '').toLowerCase().includes('login')
                      ? accentColor
                      : (log.action || '').toLowerCase().includes('upload')
                      ? '#7B72E9'
                      : (log.action || '').toLowerCase().includes('predict')
                      ? softGreen
                      : (log.action || '').toLowerCase().includes('error')
                      ? softRed
                      : softYellow;

                  return (
                    <tr
                      key={i}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td
                        className="px-5 py-3.5 text-xs font-mono"
                        style={{ color: textSecondary }}
                      >
                        {log.timestamp}
                      </td>

                      <td
                        className="px-5 py-3.5 text-sm font-semibold"
                        style={{ color: textColor }}
                      >
                        {log.user}
                      </td>

                      <td className="px-5 py-3.5">
                        <span
                          className="px-2 py-0.5 rounded text-xs font-medium"
                          style={{
                            backgroundColor: `${accentColor}12`,
                            color: textSecondary,
                          }}
                        >
                          {log.role}
                        </span>
                      </td>

                      <td className="px-5 py-3.5">
                        <span
                          className="px-2.5 py-1 rounded-lg text-xs font-bold"
                          style={{
                            backgroundColor: `${actionColor}15`,
                            color: actionColor,
                          }}
                        >
                          {log.action}
                        </span>
                      </td>

                      <td
                        className="px-5 py-3.5 text-xs max-w-[200px] truncate"
                        style={{ color: textSecondary }}
                      >
                        {log.details}
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <div
                            className="w-1.5 h-1.5 rounded-full"
                            style={{
                              backgroundColor: statusColor,
                            }}
                          />

                          <span
                            className="text-xs font-semibold capitalize"
                            style={{ color: statusColor }}
                          >
                            {log.status}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    )}
  </motion.div>
)}
        {/* My Profile Tab */}
        {activeTab === 'profile' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
            <button className="w-full group transition-all duration-200" onClick={() => setActiveTab('personal-info')}>
              <div className="rounded-2xl border p-6 transition-all duration-200" style={{ backgroundColor: cardBg, borderColor }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.08)'; e.currentTarget.style.borderColor = accentColor; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.borderColor = borderColor; }}>
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${accentColor}15` }}>
                    <User className="w-7 h-7" style={{ color: accentColor }} />
                  </div>
                  <div className="flex-1 min-w-0 text-left">
                    <h3 className="text-lg font-semibold" style={{ color: textColor }}>Personal Information</h3>
                    <p className="text-sm mt-1" style={{ color: textSecondary }}>Update your personal details</p>
                  </div>
                  <ChevronRight className="w-6 h-6 flex-shrink-0 transition-all duration-200 group-hover:translate-x-1" style={{ color: textSecondary }} />
                </div>
              </div>
            </button>

            <button className="w-full group transition-all duration-200" onClick={() => setActiveTab('security')}>
              <div className="rounded-2xl border p-6 transition-all duration-200" style={{ backgroundColor: cardBg, borderColor }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.08)'; e.currentTarget.style.borderColor = '#B07D2A'; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.borderColor = borderColor; }}>
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: '#B07D2A15' }}>
                    <Lock className="w-7 h-7" style={{ color: '#B07D2A' }} />
                  </div>
                  <div className="flex-1 min-w-0 text-left">
                    <h3 className="text-lg font-semibold" style={{ color: textColor }}>Security</h3>
                    <p className="text-sm mt-1" style={{ color: textSecondary }}>Manage your email and password</p>
                  </div>
                  <ChevronRight className="w-6 h-6 flex-shrink-0 transition-all duration-200 group-hover:translate-x-1" style={{ color: textSecondary }} />
                </div>
              </div>
            </button>

            <button className="w-full group transition-all duration-200" onClick={() => setActiveTab('account-settings')}>
              <div className="rounded-2xl border p-6 transition-all duration-200" style={{ backgroundColor: cardBg, borderColor }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.08)'; e.currentTarget.style.borderColor = softRed; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.borderColor = borderColor; }}>
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${softRed}15` }}>
                    <LogOut className="w-7 h-7" style={{ color: softRed }} />
                  </div>
                  <div className="flex-1 min-w-0 text-left">
                    <h3 className="text-lg font-semibold" style={{ color: textColor }}>Account Settings</h3>
                    <p className="text-sm mt-1" style={{ color: textSecondary }}>Account settings and sign out</p>
                  </div>
                  <ChevronRight className="w-6 h-6 flex-shrink-0 transition-all duration-200 group-hover:translate-x-1" style={{ color: textSecondary }} />
                </div>
              </div>
            </button>
          </motion.div>
        )}

        {/* Personal Information Page */}
        {activeTab === 'personal-info' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="rounded-2xl border p-6" style={{ backgroundColor: cardBg, borderColor }}>
              <h3 className="text-base font-semibold mb-5" style={{ color: textColor }}>Basic Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { label: 'First Name', value: 'Admin', type: 'text' },
                  { label: 'Last Name', value: 'User', type: 'text' },
                  { label: 'Phone Number', value: '+20 100 000 0000', type: 'tel' },
                ].map((field) => (
                  <div key={field.label}>
                    <label className="block text-sm font-medium mb-1" style={{ color: textSecondary }}>{field.label}</label>
                    <input type={field.type} defaultValue={field.value}
                      className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition-all duration-200"
                      style={{ borderColor, color: textColor, backgroundColor: bgColor }}
                      onFocus={(e) => { e.currentTarget.style.borderColor = accentColor; }}
                      onBlur={(e) => { e.currentTarget.style.borderColor = borderColor; }} />
                  </div>
                ))}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-1" style={{ color: textSecondary }}>Email</label>
                  <input type="email" defaultValue={currentUserEmail}
                    className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition-all duration-200"
                    style={{ borderColor, color: textColor, backgroundColor: bgColor }}
                    onFocus={(e) => { e.currentTarget.style.borderColor = accentColor; }}
                    onBlur={(e) => { e.currentTarget.style.borderColor = borderColor; }} />
                </div>
              </div>
            </div>
            <button className="w-full py-3 rounded-xl text-sm font-semibold transition-all duration-200"
              style={{ backgroundColor: accentColor, color: '#fff' }}
              onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.9'; }}
              onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; }}>
              Save Changes
            </button>
          </motion.div>
        )}

        {/* Security Page */}
        {activeTab === 'security' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="rounded-2xl border p-6" style={{ backgroundColor: cardBg, borderColor }}>
              <h3 className="text-base font-semibold mb-5" style={{ color: textColor }}>Email Address</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: textSecondary }}>Current Email</label>
                  <input type="email" defaultValue={currentUserEmail}
                    className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition-all duration-200"
                    style={{ borderColor, color: textColor, backgroundColor: bgColor }}
                    onFocus={(e) => { e.currentTarget.style.borderColor = '#B07D2A'; }}
                    onBlur={(e) => { e.currentTarget.style.borderColor = borderColor; }} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: textSecondary }}>New Email</label>
                  <input type="email" placeholder="Enter new email"
                    className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition-all duration-200"
                    style={{ borderColor, color: textColor, backgroundColor: bgColor }}
                    onFocus={(e) => { e.currentTarget.style.borderColor = '#B07D2A'; }}
                    onBlur={(e) => { e.currentTarget.style.borderColor = borderColor; }} />
                </div>
                <button className="px-6 py-2.5 rounded-xl text-sm font-semibold" style={{ backgroundColor: '#B07D2A', color: '#fff' }}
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
                  { label: 'Current Password', placeholder: 'Enter current password' },
                  { label: 'New Password', placeholder: 'Enter new password' },
                  { label: 'Confirm New Password', placeholder: 'Confirm new password' },
                ].map((field) => (
                  <div key={field.label}>
                    <label className="block text-sm font-medium mb-1" style={{ color: textSecondary }}>{field.label}</label>
                    <input type="password" placeholder={field.placeholder}
                      className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition-all duration-200"
                      style={{ borderColor, color: textColor, backgroundColor: bgColor }}
                      onFocus={(e) => { e.currentTarget.style.borderColor = '#B07D2A'; }}
                      onBlur={(e) => { e.currentTarget.style.borderColor = borderColor; }} />
                  </div>
                ))}
                <button className="px-6 py-2.5 rounded-xl text-sm font-semibold" style={{ backgroundColor: '#B07D2A', color: '#fff' }}
                  onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.9'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; }}>
                  Update Password
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Account Settings Page */}
        {activeTab === 'account-settings' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="rounded-2xl border p-6" style={{ backgroundColor: cardBg, borderColor: `${softRed}40` }}>
              <h3 className="text-base font-semibold mb-2" style={{ color: softRed }}>Sign Out</h3>
              <p className="text-sm mb-4" style={{ color: textSecondary }}>You will be signed out of your account on this device.</p>
              <button onClick={onLogout}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all"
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
  );
}