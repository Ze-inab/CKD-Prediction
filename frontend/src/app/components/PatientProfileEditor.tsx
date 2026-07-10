
import { useState, useRef, useEffect } from 'react';
import api from '../../api';
import { motion, AnimatePresence } from 'motion/react';
import {
  Save,
  User,
  Lock,
  LogOut,
  ArrowLeft,
  Eye,
  EyeOff,
  CheckCircle2,
  ChevronRight,
  Menu,
  X,
  Home,
  FileText,
} from 'lucide-react';

interface PatientProfileEditorProps {
  patientName: string;
  onSave: (data: any) => void;
  onCancel: () => void;
  onSectionChange: (section: string) => void;
  onLogout: () => void;
  isDarkMode?: boolean;
}

type ViewType = 'menu' | 'personal' | 'security' | 'account';

export function PatientProfileEditor({
  patientName,
  onSave,
  onCancel,
  onSectionChange,
  onLogout,
  isDarkMode = false,
}: PatientProfileEditorProps) {
  const accentColor = '#9BBEC7';
  const textColor = isDarkMode ? '#e8edf2' : '#3A506B';
  const textSecondary = isDarkMode ? '#9CA3AF' : '#6B7280';
  const cardBg = isDarkMode ? '#252b3d' : '#ffffff';
  const borderColor = isDarkMode ? '#374151' : '#E5E7EB';
  const inputBg = isDarkMode ? '#1f2937' : '#ffffff';
  const softRed = '#C0616A';

  const [currentView, setCurrentView] = useState<ViewType>('menu');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const [formData, setFormData] = useState({
    userId: 0,
    fullName: '',
    age: '',
    gender: 'Female',
    phone: '',
    weight: '',
    height: '',
    chronicDiseases: [] as string[],
    currentMedications: '',
    symptoms: '',
    lifestyleInfo: '',
  });

  const [securityData, setSecurityData] = useState({
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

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

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [menuOpen]);

  const genderToNumber = (gender: string) => {
    if (gender === 'Male') return 0;
    if (gender === 'Female') return 1;
    return 2;
  };

  const numberToGender = (gender: number) => {
    if (gender === 0) return 'Male';
    if (gender === 1) return 'Female';
    return 'Other';
  };

  useEffect(() => {
    const getPatientProfile = async () => {
      try {
        setIsLoadingProfile(true);
        setErrorMessage('');

        const response = await api.get('/patient/profile');
        const profile = response.data;

        setFormData({
          userId: profile.userId ?? 0,
          fullName: profile.fullName ?? patientName ?? '',
          age: profile.age?.toString() ?? '',
          gender: numberToGender(profile.gender ?? 1),
          phone: profile.phoneNumber ?? '',
          weight: profile.weight?.toString() ?? '',
          height: profile.height?.toString() ?? '',
          chronicDiseases: [],
          currentMedications: profile.medicalHistory ?? '',
          symptoms: profile.symptoms ?? '',
          lifestyleInfo: profile.lifestyleInfo ?? '',
        });

        setSecurityData((prev) => ({
          ...prev,
          email: profile.email ?? '',
        }));
      } catch (error) {
        console.error('Failed to load patient profile:', error);
        setErrorMessage('Failed to load your profile data.');
      } finally {
        setIsLoadingProfile(false);
      }
    };

    getPatientProfile();
  }, [patientName]);

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSecurityChange = (field: string, value: string) => {
    setSecurityData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleChronicDiseaseToggle = (disease: string) => {
    setFormData((prev) => ({
      ...prev,
      chronicDiseases: prev.chronicDiseases.includes(disease)
        ? prev.chronicDiseases.filter((d) => d !== disease)
        : [...prev.chronicDiseases, disease],
    }));
  };

  const handleSavePersonalInfo = async () => {
    try {
      setIsSaving(true);
      setErrorMessage('');

      const medicalHistoryParts = [
        formData.chronicDiseases.length > 0
          ? `Chronic diseases: ${formData.chronicDiseases.join(', ')}`
          : '',
        formData.currentMedications
          ? `Current medications: ${formData.currentMedications}`
          : '',
      ].filter(Boolean);

      const payload = {
        userId: formData.userId,
        age: Number(formData.age),
        gender: genderToNumber(formData.gender),
        weight: Number(formData.weight),
        height: Number(formData.height),
        medicalHistory: medicalHistoryParts.join('\n'),
        symptoms: formData.symptoms,
        lifestyleInfo: formData.lifestyleInfo,
      };

      await api.put('/patient/profile', payload);

      setSaveSuccess(true);

      setTimeout(() => {
        setCurrentView('menu');
        setSaveSuccess(false);
        onSave(formData);
      }, 1500);
    } catch (error) {
      console.error('Failed to update patient profile:', error);
      setErrorMessage('Failed to save changes. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveSecurity = () => {
    if (
      securityData.newPassword &&
      securityData.newPassword !== securityData.confirmPassword
    ) {
      setErrorMessage('New password and confirm password do not match.');
      return;
    }

    setErrorMessage(
      'Security update endpoint is not available yet in the backend API.'
    );
  };

  const chronicDiseaseOptions = [
    { id: 'diabetes', label: 'Diabetes' },
    { id: 'hypertension', label: 'Hypertension' },
    { id: 'heart-disease', label: 'Heart Disease' },
    { id: 'kidney-disease', label: 'Chronic Kidney Disease' },
    { id: 'asthma', label: 'Asthma' },
  ];

  const sections = [
    {
      title: 'Profile',
      items: [
        {
          id: 'personal' as const,
          icon: User,
          title: 'Personal Information',
          iconColor: accentColor,
        },
      ],
    },
    {
      title: 'Security & Privacy',
      items: [
        {
          id: 'security' as const,
          icon: Lock,
          title: 'Security',
          iconColor: '#B07D2A',
        },
      ],
    },
    {
      title: 'Account',
      items: [
        {
          id: 'account' as const,
          icon: LogOut,
          title: 'Account Settings',
          iconColor: softRed,
        },
      ],
    },
  ];

  const renderMenu = () => (
    <AnimatePresence>
      {menuOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/30 z-40"
            onClick={() => setMenuOpen(false)}
          />

          <motion.div
            ref={menuRef}
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: 'tween', duration: 0.3 }}
            className="fixed left-0 top-0 bottom-0 w-[280px] sm:w-[320px] bg-white shadow-2xl z-50 overflow-y-auto"
          >
            <div className="flex flex-col h-full">
              <div className="p-6 pb-4 flex justify-end border-b border-gray-200">
                <button
                  onClick={() => setMenuOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <div className="flex-1 p-6 space-y-2">
                {[
                  { id: 'dashboard', icon: Home, label: 'Dashboard' },
                  { id: 'lab-reports', icon: FileText, label: 'Lab Reports' },
                  { id: 'profile', icon: User, label: 'My Profile' },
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
                        item.id === 'profile'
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
                  <p className="text-sm font-semibold text-gray-800">
                    {patientName}
                  </p>
                </div>

                <button
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout();
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors"
                  style={{ color: softRed }}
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

  if (saveSuccess) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center h-[600px] rounded-xl border shadow-sm"
        style={{ backgroundColor: cardBg, borderColor }}
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring' }}
        >
          <CheckCircle2
            className="w-20 h-20 mb-4"
            style={{ color: accentColor }}
          />
        </motion.div>

        <h3 className="text-2xl font-bold mb-2" style={{ color: textColor }}>
          Saved Successfully!
        </h3>

        <p style={{ color: textSecondary }}>
          Your changes have been updated.
        </p>
      </motion.div>
    );
  }

  if (isLoadingProfile) {
    return (
      <div
        className="flex items-center justify-center h-[500px] rounded-xl border"
        style={{ backgroundColor: cardBg, borderColor }}
      >
        <p style={{ color: textSecondary }}>Loading profile data...</p>
      </div>
    );
  }

  if (currentView === 'menu') {
    return (
      <>
        {renderMenu()}

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                ref={menuButtonRef}
                onClick={() => setMenuOpen(!menuOpen)}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <Menu
                  className="w-7 h-7 md:w-8 md:h-8"
                  style={{ color: textColor }}
                />
              </button>

              <div>
                <h2
                  className="text-xl md:text-2xl font-bold"
                  style={{ color: accentColor }}
                >
                  My Profile
                </h2>

                <p
                  className="text-sm mt-1"
                  style={{ color: textSecondary }}
                >
                  Manage your account settings and preferences
                </p>
              </div>
            </div>

            <button
              onClick={onCancel}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              style={{
                color: textColor,
                backgroundColor: isDarkMode ? '#374151' : '#F3F4F6',
              }}
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
          </div>

          {errorMessage && (
            <div className="p-4 rounded-xl bg-red-50 text-red-600 text-sm">
              {errorMessage}
            </div>
          )}

          <div className="space-y-3">
            {sections.flatMap((section) => section.items).map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentView(item.id)}
                  className="w-full group transition-all duration-200"
                >
                  <div
                    className="rounded-2xl border p-6 transition-all duration-200"
                    style={{
                      backgroundColor: cardBg,
                      borderColor,
                    }}
                  >
                    <div className="flex items-center gap-5">
                      <div
                        className="w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{
                          backgroundColor: `${item.iconColor}15`,
                        }}
                      >
                        <Icon
                          className="w-7 h-7"
                          style={{ color: item.iconColor }}
                        />
                      </div>

                      <div className="flex-1 min-w-0 text-left">
                        <h3
                          className="text-lg font-semibold"
                          style={{ color: textColor }}
                        >
                          {item.title}
                        </h3>

                        <p
                          className="text-sm mt-1"
                          style={{ color: textSecondary }}
                        >
                          {item.id === 'personal' &&
                            'Update your personal and medical details'}
                          {item.id === 'security' &&
                            'Manage your email and password'}
                          {item.id === 'account' &&
                            'Account settings and sign out'}
                        </p>
                      </div>

                      <ChevronRight
                        className="w-6 h-6 flex-shrink-0 group-hover:translate-x-1"
                        style={{ color: textSecondary }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </>
    );
  }

  if (currentView === 'personal') {
    return (
      <>
        {renderMenu()}

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                ref={menuButtonRef}
                onClick={() => setMenuOpen(!menuOpen)}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <Menu
                  className="w-7 h-7 md:w-8 md:h-8"
                  style={{ color: textColor }}
                />
              </button>

              <div>
                <h2
                  className="text-xl md:text-2xl font-bold"
                  style={{ color: accentColor }}
                >
                  Personal Information
                </h2>

                <p
                  className="text-sm mt-1"
                  style={{ color: textSecondary }}
                >
                  Update your personal and medical details
                </p>
              </div>
            </div>

            <button
              onClick={() => setCurrentView('menu')}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium"
              style={{
                color: textColor,
                backgroundColor: isDarkMode ? '#374151' : '#F3F4F6',
              }}
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
          </div>

          {errorMessage && (
            <div className="p-4 rounded-xl bg-red-50 text-red-600 text-sm">
              {errorMessage}
            </div>
          )}

          <div
            className="rounded-2xl border p-8 space-y-8"
            style={{ backgroundColor: cardBg, borderColor }}
          >
            <div>
              <h3
                className="text-xl font-bold mb-5"
                style={{ color: textColor }}
              >
                Basic Information
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label
                    className="block text-sm font-semibold mb-2.5"
                    style={{ color: textColor }}
                  >
                    Full Name
                  </label>

                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={(e) =>
                      handleInputChange('fullName', e.target.value)
                    }
                    className="w-full px-4 py-3.5 rounded-xl border-2 focus:outline-none"
                    style={{
                      backgroundColor: inputBg,
                      borderColor,
                      color: textColor,
                    }}
                  />
                </div>

                <div>
                  <label
                    className="block text-sm font-semibold mb-2.5"
                    style={{ color: textColor }}
                  >
                    Age
                  </label>

                  <input
                    type="number"
                    value={formData.age}
                    onChange={(e) =>
                      handleInputChange('age', e.target.value)
                    }
                    className="w-full px-4 py-3.5 rounded-xl border-2 focus:outline-none"
                    style={{
                      backgroundColor: inputBg,
                      borderColor,
                      color: textColor,
                    }}
                  />
                </div>

                <div>
                  <label
                    className="block text-sm font-semibold mb-2.5"
                    style={{ color: textColor }}
                  >
                    Gender
                  </label>

                  <select
                    value={formData.gender}
                    onChange={(e) =>
                      handleInputChange('gender', e.target.value)
                    }
                    className="w-full px-4 py-3.5 rounded-xl border-2 focus:outline-none"
                    style={{
                      backgroundColor: inputBg,
                      borderColor,
                      color: textColor,
                    }}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label
                    className="block text-sm font-semibold mb-2.5"
                    style={{ color: textColor }}
                  >
                    Phone Number
                  </label>

                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) =>
                      handleInputChange('phone', e.target.value)
                    }
                    className="w-full px-4 py-3.5 rounded-xl border-2 focus:outline-none"
                    style={{
                      backgroundColor: inputBg,
                      borderColor,
                      color: textColor,
                    }}
                  />
                </div>

                <div>
                  <label
                    className="block text-sm font-semibold mb-2.5"
                    style={{ color: textColor }}
                  >
                    Weight (kg)
                  </label>

                  <input
                    type="number"
                    value={formData.weight}
                    onChange={(e) =>
                      handleInputChange('weight', e.target.value)
                    }
                    className="w-full px-4 py-3.5 rounded-xl border-2 focus:outline-none"
                    style={{
                      backgroundColor: inputBg,
                      borderColor,
                      color: textColor,
                    }}
                  />
                </div>

                <div>
                  <label
                    className="block text-sm font-semibold mb-2.5"
                    style={{ color: textColor }}
                  >
                    Height (cm)
                  </label>

                  <input
                    type="number"
                    value={formData.height}
                    onChange={(e) =>
                      handleInputChange('height', e.target.value)
                    }
                    className="w-full px-4 py-3.5 rounded-xl border-2 focus:outline-none"
                    style={{
                      backgroundColor: inputBg,
                      borderColor,
                      color: textColor,
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="border-t pt-8" style={{ borderColor }}>
              <h3
                className="text-xl font-bold mb-5"
                style={{ color: textColor }}
              >
                Medical Information
              </h3>

              <div className="space-y-5">
                <div>
                  <label
                    className="block text-sm font-semibold mb-3"
                    style={{ color: textColor }}
                  >
                    Chronic Diseases
                  </label>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {chronicDiseaseOptions.map((disease) => (
                      <label
                        key={disease.id}
                        className="flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer"
                        style={{
                          backgroundColor: formData.chronicDiseases.includes(
                            disease.id
                          )
                            ? `${accentColor}15`
                            : 'transparent',
                          borderColor: formData.chronicDiseases.includes(
                            disease.id
                          )
                            ? accentColor
                            : borderColor,
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={formData.chronicDiseases.includes(
                            disease.id
                          )}
                          onChange={() =>
                            handleChronicDiseaseToggle(disease.id)
                          }
                          className="w-5 h-5 rounded-md"
                          style={{ accentColor }}
                        />

                        <span
                          className="text-sm font-medium"
                          style={{ color: textColor }}
                        >
                          {disease.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    className="block text-sm font-semibold mb-2.5"
                    style={{ color: textColor }}
                  >
                    Current Medications
                  </label>

                  <textarea
                    value={formData.currentMedications}
                    onChange={(e) =>
                      handleInputChange(
                        'currentMedications',
                        e.target.value
                      )
                    }
                    rows={4}
                    className="w-full px-4 py-3.5 rounded-xl border-2 focus:outline-none resize-none"
                    style={{
                      backgroundColor: inputBg,
                      borderColor,
                      color: textColor,
                    }}
                    placeholder="List your current medications..."
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-4 pt-6">
              <button
                onClick={() => setCurrentView('menu')}
                className="px-8 py-3.5 rounded-xl text-sm font-semibold"
                style={{
                  color: textColor,
                  backgroundColor: isDarkMode ? '#374151' : '#F3F4F6',
                }}
              >
                Cancel
              </button>

              <button
                onClick={handleSavePersonalInfo}
                disabled={isSaving}
                className="flex items-center gap-2 px-8 py-3.5 rounded-xl text-white text-sm font-semibold disabled:opacity-60"
                style={{ backgroundColor: accentColor }}
              >
                <Save className="w-5 h-5" />
                {isSaving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (currentView === 'security') {
    return (
      <>
        {renderMenu()}

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                ref={menuButtonRef}
                onClick={() => setMenuOpen(!menuOpen)}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <Menu
                  className="w-7 h-7 md:w-8 md:h-8"
                  style={{ color: textColor }}
                />
              </button>

              <div>
                <h2
                  className="text-xl md:text-2xl font-bold"
                  style={{ color: accentColor }}
                >
                  Security
                </h2>

                <p
                  className="text-sm mt-1"
                  style={{ color: textSecondary }}
                >
                  Update your email and password
                </p>
              </div>
            </div>

            <button
              onClick={() => setCurrentView('menu')}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium"
              style={{
                color: textColor,
                backgroundColor: isDarkMode ? '#374151' : '#F3F4F6',
              }}
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
          </div>

          {errorMessage && (
            <div className="p-4 rounded-xl bg-red-50 text-red-600 text-sm">
              {errorMessage}
            </div>
          )}

          <div
            className="rounded-2xl border p-8 space-y-8"
            style={{ backgroundColor: cardBg, borderColor }}
          >
            <div>
              <h3
                className="text-xl font-bold mb-5"
                style={{ color: textColor }}
              >
                Email Address
              </h3>

              <input
                type="email"
                value={securityData.email}
                onChange={(e) =>
                  handleSecurityChange('email', e.target.value)
                }
                className="w-full px-4 py-3 rounded-lg border focus:outline-none"
                style={{
                  backgroundColor: inputBg,
                  borderColor,
                  color: textColor,
                }}
              />
            </div>

            <div className="border-t pt-8" style={{ borderColor }}>
              <h3
                className="text-xl font-bold mb-5"
                style={{ color: textColor }}
              >
                Change Password
              </h3>

              <div className="space-y-5">
                <div className="relative">
                  <input
                    type={showCurrentPassword ? 'text' : 'password'}
                    value={securityData.currentPassword}
                    onChange={(e) =>
                      handleSecurityChange(
                        'currentPassword',
                        e.target.value
                      )
                    }
                    placeholder="Enter current password"
                    className="w-full px-4 py-3 pr-11 rounded-lg border focus:outline-none"
                    style={{
                      backgroundColor: inputBg,
                      borderColor,
                      color: textColor,
                    }}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowCurrentPassword(!showCurrentPassword)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    style={{ color: textSecondary }}
                  >
                    {showCurrentPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>

                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    value={securityData.newPassword}
                    onChange={(e) =>
                      handleSecurityChange('newPassword', e.target.value)
                    }
                    placeholder="Enter new password"
                    className="w-full px-4 py-3 pr-11 rounded-lg border focus:outline-none"
                    style={{
                      backgroundColor: inputBg,
                      borderColor,
                      color: textColor,
                    }}
                  />

                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    style={{ color: textSecondary }}
                  >
                    {showNewPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>

                <input
                  type="password"
                  value={securityData.confirmPassword}
                  onChange={(e) =>
                    handleSecurityChange('confirmPassword', e.target.value)
                  }
                  placeholder="Confirm new password"
                  className="w-full px-4 py-3.5 rounded-xl border-2 focus:outline-none"
                  style={{
                    backgroundColor: inputBg,
                    borderColor,
                    color: textColor,
                  }}
                />
              </div>
            </div>

            <div className="flex justify-end gap-4 pt-6">
              <button
                onClick={() => setCurrentView('menu')}
                className="px-8 py-3.5 rounded-xl text-sm font-semibold"
                style={{
                  color: textColor,
                  backgroundColor: isDarkMode ? '#374151' : '#F3F4F6',
                }}
              >
                Cancel
              </button>

              <button
                onClick={handleSaveSecurity}
                className="flex items-center gap-2 px-8 py-3.5 rounded-xl text-white text-sm font-semibold"
                style={{ backgroundColor: accentColor }}
              >
                <Save className="w-5 h-5" />
                Update Security
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (currentView === 'account') {
    return (
      <>
        {renderMenu()}

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                ref={menuButtonRef}
                onClick={() => setMenuOpen(!menuOpen)}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <Menu
                  className="w-7 h-7 md:w-8 md:h-8"
                  style={{ color: textColor }}
                />
              </button>

              <div>
                <h2
                  className="text-xl md:text-2xl font-bold"
                  style={{ color: accentColor }}
                >
                  Account Settings
                </h2>

                <p
                  className="text-sm mt-1"
                  style={{ color: textSecondary }}
                >
                  Manage your account options
                </p>
              </div>
            </div>

            <button
              onClick={() => setCurrentView('menu')}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium"
              style={{
                color: textColor,
                backgroundColor: isDarkMode ? '#374151' : '#F3F4F6',
              }}
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
          </div>

          <div
            className="rounded-2xl border p-8 space-y-8"
            style={{ backgroundColor: cardBg, borderColor }}
          >
            <div>
              <h3
                className="text-xl font-bold mb-3"
                style={{ color: textColor }}
              >
                Sign Out
              </h3>

              <p
                className="text-sm mb-6"
                style={{ color: textSecondary }}
              >
                Sign out of your account on this device
              </p>

              <button
                onClick={onLogout}
                className="flex items-center gap-2 px-8 py-3.5 rounded-xl text-white text-sm font-semibold"
                style={{ backgroundColor: softRed }}
              >
                <LogOut className="w-5 h-5" />
                Sign Out
              </button>
            </div>

            <div className="border-t pt-8" style={{ borderColor }}>
              <h3
                className="text-xl font-bold mb-3"
                style={{ color: softRed }}
              >
                Danger Zone
              </h3>

              <p
                className="text-sm mb-6"
                style={{ color: textSecondary }}
              >
                Once you delete your account, there is no going back. Please be
                certain.
              </p>

              <button
                className="px-8 py-3.5 rounded-xl border-2 text-sm font-semibold"
                style={{
                  borderColor: softRed,
                  color: softRed,
                  backgroundColor: 'transparent',
                }}
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  return null;
}

