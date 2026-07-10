import { useState, useEffect } from 'react';
import api from '../../api';
import { motion, AnimatePresence } from 'motion/react';
import { Brain, Mail, Lock, User, Eye, EyeOff, ArrowLeft } from 'lucide-react';

interface AuthCardProps {
  onBack: () => void;
  onLogin: (email: string, password: string) => Promise<void>;
  onSignUp: (userData: { fullName: string; email: string; password: string; role: 'patient' | 'doctor' | 'admin'; specialization?: string; clinicName?: string }) => Promise<void>;
  isDarkMode: boolean;
  initialView?: 'login' | 'signup';
}

export function AuthCard({ onBack, onLogin, onSignUp, isDarkMode, initialView = 'login' }: AuthCardProps) {
  const accentColor = '#9BBEC7';
  const bgColor = isDarkMode ? '#1a1f2e' : '#F4F7F6';
  const textColor = isDarkMode ? '#e8edf2' : '#3A506B';
  const cardBg = isDarkMode ? '#252b3d' : '#ffffff';

  const [isFlipped, setIsFlipped] = useState(initialView === 'signup'); // false = Login, true = SignUp
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Sync isFlipped with initialView prop
  useEffect(() => {
    setIsFlipped(initialView === 'signup');
  }, [initialView]);

  // Login State
  const [loginData, setLoginData] = useState({
    email: '',
    password: ''
  });

  // Sign Up State
  const [signUpData, setSignUpData] = useState({
    role: 'patient' as 'patient' | 'doctor' | 'admin',
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    specialization: '',
    clinicName: ''
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const roles = [
    { id: 'patient', name: 'Patient' },
    { id: 'doctor', name: 'Doctor' },
    { id: 'admin', name: 'Admin' }
  ];

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
    setErrors({});
    setServerError('');
  };

  const validateLogin = () => {
    const newErrors: { [key: string]: string } = {};
    if (!loginData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(loginData.email)) {
      newErrors.email = 'Invalid email format';
    }
    if (!loginData.password) {
      newErrors.password = 'Password is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateSignUp = () => {
    const newErrors: { [key: string]: string } = {};
    if (!signUpData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }
    if (!signUpData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(signUpData.email)) {
      newErrors.email = 'Invalid email format';
    }
    if (!signUpData.password) {
      newErrors.password = 'Password is required';
    } else if (signUpData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    if (signUpData.password !== signUpData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    if (signUpData.role === 'doctor') {
      if (!signUpData.specialization.trim()) {
        newErrors.specialization = 'Specialization is required';
      }
      if (!signUpData.clinicName.trim()) {
        newErrors.clinicName = 'Clinic name is required';
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  setServerError('');

  if (!validateLogin()) return;

  setIsSubmitting(true);

  try {
    await onLogin(loginData.email, loginData.password);
  } catch (error: any) {
    setServerError(
      error?.response?.data?.message ||
      error?.message ||
      'Login failed'
    );
  } finally {
    setIsSubmitting(false);
  }
};
  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');
    if (validateSignUp()) {
      setIsSubmitting(true);
      try {
        await onSignUp({
          fullName: signUpData.fullName,
          email: signUpData.email,
          password: signUpData.password,
          role: signUpData.role,
          specialization: signUpData.specialization,
          clinicName: signUpData.clinicName
        });
      } catch (error: any) {
        setServerError(error?.response?.data?.message || error?.message || 'Unable to create the account right now.');
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="min-h-screen relative" style={{ backgroundColor: bgColor }}>
      {/* Dot pattern background */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03]">
        <svg width="100%" height="100%">
          <defs>
            <pattern id="dot-pattern-auth" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
              <circle cx="20" cy="20" r="1" fill="#9BBEC7" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#dot-pattern-auth)" />
        </svg>
      </div>

      {/* Back Button - Top Right */}
      <div className="container mx-auto px-4 md:px-6 py-4 md:py-6 relative z-10">
        <div className="flex justify-end">
          <button
            onClick={onBack}
            className="flex items-center gap-2 transition-colors text-sm md:text-base"
            style={{ color: isDarkMode ? '#9CA3AF' : '#6B7280' }}
            onMouseEnter={(e) => e.currentTarget.style.color = accentColor}
            onMouseLeave={(e) => e.currentTarget.style.color = isDarkMode ? '#9CA3AF' : '#6B7280'}
          >
            <ArrowLeft className="w-4 h-4 md:w-5 md:h-5" />
            Back
          </button>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-6 py-4 md:py-8 relative z-10">
        <div className="max-w-md mx-auto">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-6 md:mb-8"
          >
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl flex items-center justify-center mx-auto mb-3 md:mb-4" style={{ backgroundColor: accentColor }}>
              <Brain className="w-10 h-10 md:w-12 md:h-12 text-white" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold mb-2" style={{ color: textColor }}>
              {isFlipped ? 'Create Account' : 'Welcome Back'}
            </h1>
            <p className="text-sm md:text-base" style={{ color: isDarkMode ? '#9CA3AF' : '#6B7280' }}>
              {isFlipped ? 'Join KERA CKD Monitoring System' : 'Sign in to KERA CKD System'}
            </p>
          </motion.div>

          {/* Flip Card Container */}
          <div className="relative" style={{ perspective: '1000px', minHeight: '450px' }}>
            <AnimatePresence mode="wait">
              {!isFlipped ? (
                /* LOGIN CARD */
                <motion.div
                  key="login"
                  initial={{ rotateY: -90, opacity: 0 }}
                  animate={{ rotateY: 0, opacity: 1 }}
                  exit={{ rotateY: 90, opacity: 0 }}
                  transition={{ duration: 0.6, type: 'spring' }}
                  className="rounded-2xl shadow-lg border p-6 md:p-8"
                  style={{ transformStyle: 'preserve-3d', backgroundColor: cardBg, borderColor: isDarkMode ? '#374151' : '#E5E7EB' }}
                >
                <form onSubmit={handleLoginSubmit} className="space-y-4 md:space-y-5">
                    {serverError && (
                      <div className="rounded-lg border px-3 py-2 text-sm" style={{ backgroundColor: isDarkMode ? '#2d1b1b' : '#fef2f2', borderColor: '#ef4444', color: '#dc2626' }}>
                        {serverError}
                      </div>
                    )}

                    {/* Email */}
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>Email</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5" style={{ color: isDarkMode ? '#9CA3AF' : '#9CA3AF' }} />
                        <input
                          type="email"
                          value={loginData.email}
                          onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                          className={`w-full pl-11 pr-4 py-3 rounded-lg border focus:outline-none focus:ring-2 focus:ring-[#9BBEC7]/50 focus:border-[#9BBEC7]`}
                          style={{
                            backgroundColor: isDarkMode ? '#1f2937' : '#ffffff',
                            borderColor: errors.email ? '#EF4444' : (isDarkMode ? '#374151' : '#D1D5DB'),
                            color: textColor
                          }}
                          placeholder="your.email@example.com"
                        />
                      </div>
                      {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                    </div>

                    {/* Password */}
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>Password</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5" style={{ color: isDarkMode ? '#9CA3AF' : '#9CA3AF' }} />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={loginData.password}
                          onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                          className={`w-full pl-11 pr-11 py-3 rounded-lg border focus:outline-none focus:ring-2 focus:ring-[#9BBEC7]/50 focus:border-[#9BBEC7]`}
                          style={{
                            backgroundColor: isDarkMode ? '#1f2937' : '#ffffff',
                            borderColor: errors.password ? '#EF4444' : (isDarkMode ? '#374151' : '#D1D5DB'),
                            color: textColor
                          }}
                          placeholder="Enter your password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2"
                          style={{ color: isDarkMode ? '#9CA3AF' : '#9CA3AF' }}
                        >
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                      {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className={`w-full py-3 rounded-lg text-white font-semibold transition-opacity ${isSubmitting ? 'opacity-70 cursor-not-allowed' : 'hover:opacity-90'}`}
                      style={{ backgroundColor: accentColor }}
                    >
                      {isSubmitting ? 'Signing in...' : 'Sign In'}
                    </button>
                  </form>

                  {/* Switch to Sign Up */}
                  <div className="mt-6 text-center">
                    <p className="text-sm" style={{ color: isDarkMode ? '#9CA3AF' : '#6B7280' }}>
                      Don't have an account?{' '}
                      <button
                        onClick={handleFlip}
                        className="font-semibold hover:underline"
                        style={{ color: accentColor }}
                      >
                        Create Account
                      </button>
                    </p>
                  </div>
                </motion.div>
              ) : (
                /* SIGN UP CARD */
                <motion.div
                  key="signup"
                  initial={{ rotateY: -90, opacity: 0 }}
                  animate={{ rotateY: 0, opacity: 1 }}
                  exit={{ rotateY: 90, opacity: 0 }}
                  transition={{ duration: 0.6, type: 'spring' }}
                  className="rounded-2xl shadow-lg border p-6 md:p-8"
                  style={{ transformStyle: 'preserve-3d', backgroundColor: cardBg, borderColor: isDarkMode ? '#374151' : '#E5E7EB' }}
                >
                  <form onSubmit={handleSignUp} className="space-y-4 md:space-y-5">
                    {serverError && (
                      <div className="rounded-lg border px-3 py-2 text-sm" style={{ backgroundColor: isDarkMode ? '#2d1b1b' : '#fef2f2', borderColor: '#ef4444', color: '#dc2626' }}>
                        {serverError}
                      </div>
                    )}

                    {/* Role Selection - Simple */}
                    <div>
                      <div className="grid grid-cols-3 gap-1.5 md:gap-2">
                        {roles.map((role) => (
                          <button
                            key={role.id}
                            type="button"
                            onClick={() => setSignUpData({ ...signUpData, role: role.id as any })}
                            className="py-2.5 md:py-3 px-2 md:px-4 rounded-lg border-2 transition-all font-medium text-sm md:text-base"
                            style={{
                              borderColor: signUpData.role === role.id ? '#9BBEC7' : (isDarkMode ? '#374151' : '#D1D5DB'),
                              backgroundColor: signUpData.role === role.id ? '#9BBEC7' : 'transparent',
                              color: signUpData.role === role.id ? '#ffffff' : textColor
                            }}
                          >
                            {role.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Full Name */}
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>Full Name</label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5" style={{ color: isDarkMode ? '#9CA3AF' : '#9CA3AF' }} />
                        <input
                          type="text"
                          value={signUpData.fullName}
                          onChange={(e) => setSignUpData({ ...signUpData, fullName: e.target.value })}
                          className="w-full pl-11 pr-4 py-3 rounded-lg border focus:outline-none focus:ring-2 focus:ring-[#9BBEC7]/50 focus:border-[#9BBEC7]"
                          style={{
                            backgroundColor: isDarkMode ? '#1f2937' : '#ffffff',
                            borderColor: errors.fullName ? '#EF4444' : (isDarkMode ? '#374151' : '#D1D5DB'),
                            color: textColor
                          }}
                          placeholder="Enter your full name"
                        />
                      </div>
                      {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName}</p>}
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>Email</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5" style={{ color: isDarkMode ? '#9CA3AF' : '#9CA3AF' }} />
                        <input
                          type="email"
                          value={signUpData.email}
                          onChange={(e) => setSignUpData({ ...signUpData, email: e.target.value })}
                          className="w-full pl-11 pr-4 py-3 rounded-lg border focus:outline-none focus:ring-2 focus:ring-[#9BBEC7]/50 focus:border-[#9BBEC7]"
                          style={{
                            backgroundColor: isDarkMode ? '#1f2937' : '#ffffff',
                            borderColor: errors.email ? '#EF4444' : (isDarkMode ? '#374151' : '#D1D5DB'),
                            color: textColor
                          }}
                          placeholder="your.email@example.com"
                        />
                      </div>
                      {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                    </div>

                    {signUpData.role === 'doctor' && (
                      <>
                        <div>
                          <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>Specialization</label>
                          <input
                            type="text"
                            value={signUpData.specialization}
                            onChange={(e) => setSignUpData({ ...signUpData, specialization: e.target.value })}
                            className="w-full px-4 py-3 rounded-lg border focus:outline-none focus:ring-2 focus:ring-[#9BBEC7]/50 focus:border-[#9BBEC7]"
                            style={{
                              backgroundColor: isDarkMode ? '#1f2937' : '#ffffff',
                              borderColor: errors.specialization ? '#EF4444' : (isDarkMode ? '#374151' : '#D1D5DB'),
                              color: textColor
                            }}
                            placeholder="Nephrology"
                          />
                          {errors.specialization && <p className="text-red-500 text-xs mt-1">{errors.specialization}</p>}
                        </div>

                        <div>
                          <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>Clinic Name</label>
                          <input
                            type="text"
                            value={signUpData.clinicName}
                            onChange={(e) => setSignUpData({ ...signUpData, clinicName: e.target.value })}
                            className="w-full px-4 py-3 rounded-lg border focus:outline-none focus:ring-2 focus:ring-[#9BBEC7]/50 focus:border-[#9BBEC7]"
                            style={{
                              backgroundColor: isDarkMode ? '#1f2937' : '#ffffff',
                              borderColor: errors.clinicName ? '#EF4444' : (isDarkMode ? '#374151' : '#D1D5DB'),
                              color: textColor
                            }}
                            placeholder="KERA Clinic"
                          />
                          {errors.clinicName && <p className="text-red-500 text-xs mt-1">{errors.clinicName}</p>}
                        </div>
                      </>
                    )}

                    {/* Password */}
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>Password</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5" style={{ color: isDarkMode ? '#9CA3AF' : '#9CA3AF' }} />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={signUpData.password}
                          onChange={(e) => setSignUpData({ ...signUpData, password: e.target.value })}
                          className="w-full pl-11 pr-11 py-3 rounded-lg border focus:outline-none focus:ring-2 focus:ring-[#9BBEC7]/50 focus:border-[#9BBEC7]"
                          style={{
                            backgroundColor: isDarkMode ? '#1f2937' : '#ffffff',
                            borderColor: errors.password ? '#EF4444' : (isDarkMode ? '#374151' : '#D1D5DB'),
                            color: textColor
                          }}
                          placeholder="Enter password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2"
                          style={{ color: isDarkMode ? '#9CA3AF' : '#9CA3AF' }}
                        >
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                      {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
                    </div>

                    {/* Confirm Password */}
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>Confirm Password</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5" style={{ color: isDarkMode ? '#9CA3AF' : '#9CA3AF' }} />
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          value={signUpData.confirmPassword}
                          onChange={(e) => setSignUpData({ ...signUpData, confirmPassword: e.target.value })}
                          className="w-full pl-11 pr-11 py-3 rounded-lg border focus:outline-none focus:ring-2 focus:ring-[#9BBEC7]/50 focus:border-[#9BBEC7]"
                          style={{
                            backgroundColor: isDarkMode ? '#1f2937' : '#ffffff',
                            borderColor: errors.confirmPassword ? '#EF4444' : (isDarkMode ? '#374151' : '#D1D5DB'),
                            color: textColor
                          }}
                          placeholder="Confirm password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2"
                          style={{ color: isDarkMode ? '#9CA3AF' : '#9CA3AF' }}
                        >
                          {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                      {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className={`w-full py-3 rounded-lg text-white font-semibold transition-opacity ${isSubmitting ? 'opacity-70 cursor-not-allowed' : 'hover:opacity-90'}`}
                      style={{ backgroundColor: accentColor }}
                    >
                      {isSubmitting ? 'Creating account...' : 'Create Account'}
                    </button>
                  </form>

                  {/* Switch to Login */}
                  <div className="mt-6 text-center">
                    <p className="text-sm" style={{ color: isDarkMode ? '#9CA3AF' : '#6B7280' }}>
                      Already have an account?{' '}
                      <button
                        onClick={handleFlip}
                        className="font-semibold hover:underline"
                        style={{ color: accentColor }}
                      >
                        Sign In
                      </button>
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
