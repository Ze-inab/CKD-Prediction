import { useEffect, useState } from 'react';
import api from '../api';
import { HomePage } from './components/HomePage';
import { AuthCard } from './components/AuthCard';
import { PatientOnboardingForm } from './components/PatientOnboardingForm';
import { SimplifiedPatientDashboard } from './components/SimplifiedPatientDashboard';
import { DoctorDashboard } from './components/DoctorDashboard';
import { AdminDashboard } from './components/AdminDashboard';

type UserRole = 'patient' | 'doctor' | 'admin' | null;
type AppView = 'home' | 'auth' | 'onboarding' | 'dashboard';

const normalizeRole = (role: unknown): 'patient' | 'doctor' | 'admin' => {
  if (typeof role === 'number') {
    if (role === 1) return 'patient';
    if (role === 2) return 'doctor';
    if (role === 3) return 'admin';
  }

  if (typeof role === 'string') {
    const normalized = role.toLowerCase().trim();

    if (normalized === '1') return 'patient';
    if (normalized === '2') return 'doctor';
    if (normalized === '3') return 'admin';

    if (normalized.includes('patient')) return 'patient';
    if (normalized.includes('doctor')) return 'doctor';
    if (normalized.includes('admin')) return 'admin';
  }

  // Unknown role — return null so the caller can decide what to do
  return null as any;
};

const getRoleValue = (role: 'patient' | 'doctor' | 'admin') => {
  if (role === 'patient') return 1;
  if (role === 'doctor') return 2;
  return 3;
};

const loadUserDatabase = (): Map<
  string,
  { role: UserRole; onboardingCompleted: boolean }
> => {
  const stored = localStorage.getItem('ckd_user_database');

  if (stored) {
    try {
      return new Map(Object.entries(JSON.parse(stored)));
    } catch {
      return new Map();
    }
  }

  return new Map();
};

const saveUserDatabase = (
  db: Map<string, { role: UserRole; onboardingCompleted: boolean }>
) => {
  localStorage.setItem(
    'ckd_user_database',
    JSON.stringify(Object.fromEntries(db))
  );
};

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserRole>(null);
  const [currentView, setCurrentView] = useState<AppView>('home');
  const [profileCompleted, setProfileCompleted] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [currentUserEmail, setCurrentUserEmail] = useState('');
  const [authInitialView, setAuthInitialView] = useState<'login' | 'signup'>(
    'login'
  );
useEffect(() => {
  const savedToken = localStorage.getItem('accessToken');
  const savedRole = localStorage.getItem('currentUserRole');
  const savedEmail = localStorage.getItem('currentUserEmail');

  if (savedToken && savedRole && savedEmail) {
    const restoredRole = normalizeRole(savedRole);
    if (!restoredRole) {
      // Stale / unrecognisable role in localStorage — clear and start fresh.
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('currentUserRole');
      localStorage.removeItem('currentUserEmail');
      return;
    }
    setCurrentUser(restoredRole);
    setCurrentUserEmail(savedEmail);
    setProfileCompleted(true);
    setCurrentView('dashboard');
  }
}, []);
  const handleLogin = async (email: string, password: string) => {
    try {
      const response = await api.post('/auth/login', { email, password });

      console.log('Login response:', response.data);

      const responseData = response.data;

      const accessToken =
        responseData?.accessToken ??
        responseData?.token ??
        responseData?.data?.accessToken ??
        responseData?.data?.token;

      const refreshToken =
        responseData?.refreshToken ?? responseData?.data?.refreshToken;

      if (accessToken) {
        localStorage.setItem('accessToken', accessToken);
      }

      if (refreshToken) {
        localStorage.setItem('refreshToken', refreshToken);
      }

     const backendUser =
  responseData?.user ??
  responseData?.data?.user ??
  responseData?.data ??
  responseData;

// Save doctor info
localStorage.setItem(
  'doctorName',
  backendUser?.fullName ??
  backendUser?.name ??
  ''
);

localStorage.setItem(
  'doctorSpecialization',
  backendUser?.specialization ??
  backendUser?.speciality ??
  ''
);

      const role = normalizeRole(
        backendUser?.role ??
          backendUser?.roleName ??
          backendUser?.userRole ??
          backendUser?.Role
      );

      // If the backend didn't return a recognisable role, refuse to proceed.
      if (!role) {
        throw new Error('Could not determine your account role. Please contact support.');
      }

      const userId =
        backendUser?.userId ??
        backendUser?.id ??
        backendUser?.UserId ??
        backendUser?.user?.id;

      if (userId !== undefined && userId !== null) {
        localStorage.setItem('userId', String(userId));
      }

      const hasCompletedOnboarding = Boolean(
        backendUser?.onboardingCompleted ??
          backendUser?.profileCompleted ??
          backendUser?.isProfileCompleted ??
          backendUser?.hasCompletedOnboarding ??
          true
      );

      console.log('Going to dashboard with:', {
        role,
        email,
        userId,
        hasCompletedOnboarding,
      });

      setCurrentUser(role);
      setCurrentUserEmail(backendUser?.email ?? email);
if (role) localStorage.setItem('currentUserRole', role);
localStorage.setItem('currentUserEmail', email);
      // مؤقتًا ندخل أي مستخدم على Dashboard.
      // بعد ما الربط يستقر، نعيد شرط الـ onboarding.
      if (hasCompletedOnboarding) {
  setProfileCompleted(true);
  setCurrentView('dashboard');
} else {
  setProfileCompleted(false);
  setCurrentView('onboarding');
}
} catch (error: any) {
  console.error('Login error:', error);

  const message =
    error?.response?.data?.message ||
    error?.message ||
    'Login failed';

  throw new Error(message);
}
};
  const handleSignUp = async (userData: {
    fullName: string;
    email: string;
    password: string;
    role: 'patient' | 'doctor' | 'admin';
    specialization?: string;
    clinicName?: string;
  }) => {
    try {
      const roleValue = getRoleValue(userData.role);
      const response = await api.post('/auth/register', {
        name: userData.fullName,
        email: userData.email,
        password: userData.password,
        role: roleValue,
        roleName: userData.role,
        specialization: userData.specialization ?? '',
        clinicName: userData.clinicName ?? '',
      });
      console.log('[Register] sent role:', roleValue, userData.role);

      console.log('Register response:', response.data);

      const responseData = response.data;

      const accessToken =
        responseData?.accessToken ??
        responseData?.token ??
        responseData?.data?.accessToken ??
        responseData?.data?.token;

      const refreshToken =
        responseData?.refreshToken ?? responseData?.data?.refreshToken;

      if (accessToken) localStorage.setItem('accessToken', accessToken);
      if (refreshToken) localStorage.setItem('refreshToken', refreshToken);

      const backendUser =
        responseData?.user ??
        responseData?.data?.user ??
        responseData?.data ??
        responseData;

      // Always trust the role the user selected in the form.
      // normalizeRole's fallback to 'patient' would silently misroute doctors/admins
      // if the backend doesn't echo the role back in the register response.
      const backendRole: 'patient' | 'doctor' | 'admin' = userData.role;

      const userId =
        backendUser?.userId ??
        backendUser?.id ??
        backendUser?.UserId ??
        backendUser?.user?.id;

      if (userId !== undefined && userId !== null) {
        localStorage.setItem('userId', String(userId));
      }

      const freshDatabase = loadUserDatabase();

      freshDatabase.set(userData.email, {
        role: backendRole,
        onboardingCompleted: false,
      });

      saveUserDatabase(freshDatabase);

      setCurrentUser(backendRole);
      setCurrentUserEmail(backendUser?.email ?? userData.email);
localStorage.setItem('currentUserRole', backendRole);
localStorage.setItem('currentUserEmail', userData.email);
      if (backendRole === 'patient') {
        setProfileCompleted(false);
        setCurrentView('onboarding');
      } else {
        setProfileCompleted(true);
        setCurrentView('dashboard');
      }
    } catch (error: any) {
      console.error('Sign up error:', error);

      const backendData = error?.response?.data;
      let backendMessage = 'Registration failed.';

      if (typeof backendData === 'string') {
        backendMessage = backendData;
      } else if (backendData?.message) {
        backendMessage = backendData.message;
      } else if (backendData?.title) {
        backendMessage = backendData.title;
      } else if (backendData?.error) {
        backendMessage = backendData.error;
      } else if (backendData?.errors) {
        backendMessage = Object.values(backendData.errors).flat().join('\n');
      } else if (error?.message) {
        backendMessage = error.message;
      }

      throw new Error(backendMessage);
    }
  };

  const handleCompleteOnboarding = () => {
    const freshDatabase = loadUserDatabase();
    const user = freshDatabase.get(currentUserEmail);

    if (user) {
      freshDatabase.set(currentUserEmail, {
        ...user,
        onboardingCompleted: true,
      });
      saveUserDatabase(freshDatabase);
    }

    setProfileCompleted(true);
    setCurrentView('dashboard');
  };

  const handleLogout = () => {
localStorage.removeItem('accessToken');
localStorage.removeItem('refreshToken');
localStorage.removeItem('currentUserRole');
localStorage.removeItem('currentUserEmail');
localStorage.removeItem('doctorName');
localStorage.removeItem('doctorSpecialization');

  setCurrentUser(null);
  setCurrentUserEmail('');
  setCurrentView('home');
  setProfileCompleted(false);
};

  if (currentView === 'home') {
    return (
      <HomePage
        onLogin={() => {
          setAuthInitialView('login');
          setCurrentView('auth');
        }}
        onSignUp={() => {
          setAuthInitialView('signup');
          setCurrentView('auth');
        }}
        isDarkMode={isDarkMode}
        setIsDarkMode={setIsDarkMode}
      />
    );
  }

  if (currentView === 'auth') {
    return (
      <AuthCard
        onBack={() => {
          setAuthInitialView('login');
          setCurrentView('home');
        }}
        onLogin={handleLogin}
        onSignUp={handleSignUp}
        isDarkMode={isDarkMode}
        initialView={authInitialView}
      />
    );
  }

  if (currentView === 'onboarding') {
    // Only patients go through onboarding — everyone else goes straight to dashboard
    if (currentUser === 'patient' && !profileCompleted) {
      return (
        <PatientOnboardingForm
          onComplete={handleCompleteOnboarding}
          onBack={handleLogout}
          isDarkMode={isDarkMode}
        />
      );
    }
    // Doctor/admin landed on onboarding by mistake — send to dashboard
    if (currentUser && currentUser !== 'patient') {
      setProfileCompleted(true);
      setCurrentView('dashboard');
      return null;
    }
  }

  if (currentView === 'dashboard') {
    // Guard: if currentUser hasn't landed yet (React batching), wait one frame.
    if (!currentUser) return null;

    if (currentUser === 'patient') {
      return (
        <SimplifiedPatientDashboard
          onLogout={handleLogout}
          isDarkMode={isDarkMode}
          currentUserEmail={currentUserEmail}
        />
      );
    }

    if (currentUser === 'doctor') {
      return (
        <DoctorDashboard
          onLogout={handleLogout}
          isDarkMode={isDarkMode}
        />
      );
    }

    if (currentUser === 'admin') {
      return (
        <AdminDashboard
          onLogout={handleLogout}
          isDarkMode={isDarkMode}
        />
      );
    }

    // Unknown role in state — clear session and render home immediately.
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('currentUserRole');
    localStorage.removeItem('currentUserEmail');
    // Schedule state reset outside the render cycle.
    setTimeout(() => {
      setCurrentUser(null);
      setCurrentUserEmail('');
      setProfileCompleted(false);
      setCurrentView('home');
    }, 0);
    return null;
  }

  return null;
}