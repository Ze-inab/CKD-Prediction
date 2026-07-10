import { useState, useRef, useEffect, ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, LogOut, User, Brain, Home, FileText, Menu, X } from 'lucide-react';

interface PatientLayoutProps {
  children: ReactNode;
  patientName: string;
  activeSection: string;
  onSectionChange: (section: string) => void;
  onLogout: () => void;
  onUploadClick?: () => void;
  showUploadButton?: boolean;
  isDarkMode?: boolean;
  menuOpen?: boolean;
  setMenuOpen?: (open: boolean) => void;
  menuRef?: React.RefObject<HTMLDivElement>;
  menuButtonRef?: React.RefObject<HTMLButtonElement>;
}

export function PatientLayout({
  children,
  patientName,
  activeSection,
  onSectionChange,
  onLogout,
  onUploadClick,
  showUploadButton = true,
  isDarkMode = false,
  menuOpen = false,
  setMenuOpen,
  menuRef,
  menuButtonRef
}: PatientLayoutProps) {
  const accentColor = '#9BBEC7';
  const textColor = '#3A506B';
  const textSecondary = '#6B7280';
  const softRed = '#C0616A';
  const softRedBg = '#FDF3F4';
  const bgColor = '#F4F7F6';

  return (
    <div className="min-h-screen relative" style={{ backgroundColor: bgColor }}>
      {/* Dot pattern */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03]">
        <svg width="100%" height="100%">
          <defs>
            <pattern id="dot-pattern-patient" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
              <circle cx="20" cy="20" r="1" fill="#9BBEC7" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#dot-pattern-patient)" />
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
                <h1 className="text-base md:text-xl font-bold" style={{ color: textColor }}>KERA Patient Portal</h1>
                <p className="text-xs md:text-sm hidden sm:block" style={{ color: textSecondary }}>Chronic Kidney Disease Management</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Sliding Menu */}
      {setMenuOpen && menuRef && (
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
                            activeSection === item.id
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
                      style={{ color: softRed }}
                      onMouseEnter={e => (e.currentTarget.style.backgroundColor = softRedBg)}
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
      )}

      {/* Main Content */}
      <div className="w-full px-4 md:px-6 py-6 md:py-8">
        <div className="relative z-10 max-w-[1280px] mx-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
