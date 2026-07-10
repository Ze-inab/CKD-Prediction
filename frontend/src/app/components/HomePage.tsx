import { motion } from 'motion/react';
import { useState } from 'react';
import { Activity, Shield, Eye, LineChart, Brain, Heart, Moon, Sun, ArrowLeft, Users, Stethoscope, Settings } from 'lucide-react';
import kidneyImage from '../../imports/ChatGPT_Image_Jun_1__2026__01_37_49_PM-1.png';
import { KidneyIllustration } from './KidneyIllustration';

interface HomePageProps {
  onLogin: () => void;
  onSignUp: () => void;
  isDarkMode: boolean;
  setIsDarkMode: (value: boolean) => void;
}

export function HomePage({ onLogin, onSignUp, isDarkMode, setIsDarkMode }: HomePageProps) {
  const [activePage, setActivePage] = useState<'home' | 'features' | 'platform' | 'about'>('home');

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

  const bgColor = isDarkMode ? '#1a1f2e' : '#F4F7F6';
  const textColor = isDarkMode ? '#e8edf2' : '#3A506B';
  const accentColor = '#9BBEC7';
  const navBg = isDarkMode ? '#252b3d' : '#ffffff';
  const cardBg = isDarkMode ? '#252b3d' : '#ffffff';
  const borderColor = isDarkMode ? accentColor + '20' : '#E5E7EB';

  return (
    <div className="min-h-screen relative" style={{ backgroundColor: bgColor }}>
      {/* Dot pattern background */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03]">
        <svg width="100%" height="100%">
          <defs>
            <pattern id="dot-pattern" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
              <circle cx="20" cy="20" r="1" fill="#9BBEC7" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#dot-pattern)" />
        </svg>
      </div>

      {/* Navigation */}
      <nav className="border-b" style={{
        backgroundColor: isDarkMode ? navBg + 'E5' : navBg + 'F5',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderColor: isDarkMode ? accentColor + '15' : accentColor + '08'
      }}>
        <div className="container mx-auto px-4 md:px-6 py-3 md:py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-2 md:gap-2.5">
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: accentColor }}>
                <Brain className="w-6 h-6 md:w-7 md:h-7 text-white" />
              </div>
              <div>
                <h1 className="text-lg md:text-xl font-semibold" style={{ color: textColor }}>KERA</h1>
                <p className="text-xs hidden sm:block" style={{ color: textColor, opacity: 0.7 }}>Kidney Explainable & Retinal Assessment</p>
              </div>
            </div>

            {/* Navigation Links */}
            <div className="hidden md:flex items-center gap-8">
              {(['features', 'platform', 'about'] as const).map((page) => (
                <button key={page} onClick={() => setActivePage(page)}
                  className="text-sm font-medium transition-colors capitalize"
                  style={{ color: activePage === page ? accentColor : textColor }}
                  onMouseEnter={(e) => e.currentTarget.style.color = accentColor}
                  onMouseLeave={(e) => e.currentTarget.style.color = activePage === page ? accentColor : textColor}>
                  {page.charAt(0).toUpperCase() + page.slice(1)}
                </button>
              ))}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 md:gap-3">
              {/* Dark/Light Mode Toggle */}
              <button
                onClick={toggleDarkMode}
                className="p-2 rounded-lg transition-all"
                style={{ backgroundColor: isDarkMode ? '#9BBEC7' + '20' : '#F4F7F6' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = accentColor + '30'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = isDarkMode ? accentColor + '20' : '#F4F7F6'}
              >
                {isDarkMode ? <Sun className="w-4 h-4" style={{ color: accentColor }} /> : <Moon className="w-4 h-4" style={{ color: accentColor }} />}
              </button>

              <button
                onClick={onLogin}
                className="px-3 md:px-4 py-2 text-xs md:text-sm font-medium rounded-lg transition-colors border"
                style={{
                  borderColor: '#6B98A8',
                  color: '#6B98A8',
                  backgroundColor: 'transparent'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#6B98A8';
                  e.currentTarget.style.color = '#ffffff';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = '#6B98A8';
                }}
              >
                Login
              </button>

              <button
                onClick={onSignUp}
                className="px-3 md:px-4 py-2 text-xs md:text-sm font-medium text-white rounded-lg transition-colors"
                style={{ backgroundColor: '#6B98A8' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#5d8694'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#6B98A8'}
              >
                Sign Up
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* ── Sub-pages ── */}
      {activePage !== 'home' && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="min-h-screen">
          {/* Back bar */}
          <div className="px-4 md:px-8 pt-8 pb-2 flex justify-end">
            <button onClick={() => setActivePage('home')}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 border-2"
              style={{ color: textColor, backgroundColor: cardBg, borderColor }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = accentColor; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = borderColor; }}>
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          </div>

          {/* Features Page */}
          {activePage === 'features' && (
            <div className="max-w-5xl mx-auto px-4 md:px-8 py-10">
              <div className="text-center mb-12">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-5 border" style={{ backgroundColor: accentColor + '10', borderColor: accentColor + '30' }}>
                  <Shield className="w-4 h-4" style={{ color: accentColor }} />
                  <span className="text-sm font-medium" style={{ color: textColor }}>What KERA Offers</span>
                </div>
                <h1 className="text-3xl md:text-5xl font-bold mb-4" style={{ color: textColor }}>Features</h1>
                <p className="text-base md:text-lg max-w-2xl mx-auto" style={{ color: textColor, opacity: 0.7 }}>
                  Cutting-edge AI capabilities built specifically for CKD detection and clinical decision support.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  { icon: Eye, title: 'Retinal Scan Analysis', desc: 'Advanced AI analyzes retinal fundus images to detect microvascular changes linked to chronic kidney disease — before symptoms appear.', color: '#7BA8B8' },
                  { icon: Activity, title: 'Clinical Data Analysis', desc: 'Automated processing of lab reports including eGFR, creatinine, BUN, and HbA1c for comprehensive health assessment and trend monitoring.', color: accentColor },
                  { icon: Brain, title: 'Explainable AI (XAI)', desc: 'SHAP-based explanations show exactly which factors drive each risk prediction, giving clinicians transparent, evidence-based insights.', color: '#9B72E9' },
                  { icon: LineChart, title: 'Longitudinal Tracking', desc: 'Monitor kidney function trends over time with visual eGFR charts, risk trajectory analysis, and automated progression alerts.', color: '#4CAF82' },
                  { icon: Shield, title: 'Risk Stratification', desc: 'Patients are automatically classified into Low, Medium, or High risk categories using a multimodal AI model trained on clinical datasets.', color: '#E9A84C' },
                  { icon: Heart, title: 'Patient-Centered Reports', desc: 'Simplified health summaries help patients understand their condition, symptoms, and next steps — in clear, non-clinical language.', color: '#C0616A' },
                ].map((f, i) => {
                  const Icon = f.icon;
                  return (
                    <motion.div key={i} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.07 }}
                      className="rounded-2xl p-6 border" style={{ backgroundColor: cardBg, borderColor }}>
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4" style={{ backgroundColor: f.color + '18' }}>
                        <Icon className="w-6 h-6" style={{ color: f.color }} />
                      </div>
                      <h3 className="text-lg font-semibold mb-2" style={{ color: textColor }}>{f.title}</h3>
                      <p className="text-sm leading-relaxed" style={{ color: textColor, opacity: 0.7 }}>{f.desc}</p>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Platform Page */}
          {activePage === 'platform' && (
            <div className="max-w-5xl mx-auto px-4 md:px-8 py-10">
              <div className="text-center mb-12">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-5 border" style={{ backgroundColor: accentColor + '10', borderColor: accentColor + '30' }}>
                  <Activity className="w-4 h-4" style={{ color: accentColor }} />
                  <span className="text-sm font-medium" style={{ color: textColor }}>Three portals, one platform</span>
                </div>
                <h1 className="text-3xl md:text-5xl font-bold mb-4" style={{ color: textColor }}>Our Platform</h1>
                <p className="text-base md:text-lg max-w-2xl mx-auto" style={{ color: textColor, opacity: 0.7 }}>
                  KERA provides a dedicated interface for every role in the CKD clinical workflow.
                </p>
              </div>
              <div className="space-y-6">
                {[
                  {
                    icon: Users,
                    title: 'Patient Portal',
                    color: '#4CAF82',
                    desc: 'Patients get a personal health dashboard showing their kidney risk level, latest lab values, symptom tracker, and AI-generated health summaries — all in simple, accessible language.',
                    points: ['Risk level indicator (Low / Medium / High)', 'eGFR and creatinine trend view', 'Symptom tracking with severity flags', 'Upload lab reports for AI analysis', 'Personal profile management'],
                  },
                  {
                    icon: Stethoscope,
                    title: 'Doctor Dashboard',
                    color: accentColor,
                    desc: 'Clinicians can manage their patient list, review AI-generated diagnostic reports, upload retinal scans for analysis, and make informed decisions backed by explainable AI.',
                    points: ['Full patient list with risk badges', 'Detailed AI clinical reports with SHAP explanations', 'Retinal image upload & analysis', 'Report review & sign-off workflow', 'High-risk patient alerts'],
                  },
                  {
                    icon: Settings,
                    title: 'Admin Panel',
                    color: '#3A506B',
                    desc: 'Administrators oversee the full system — managing users, monitoring screening activity, tracking high-risk cases, and ensuring the platform runs smoothly across all clinics.',
                    points: ['User management (doctors & patients)', 'System-wide screening statistics', 'eGFR trend monitoring across patients', 'High-risk follow-up tracking', 'Daily activity and assessment reports'],
                  },
                ].map((p, i) => {
                  const Icon = p.icon;
                  return (
                    <motion.div key={i} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                      className="rounded-2xl border p-6 md:p-8" style={{ backgroundColor: cardBg, borderColor }}>
                      <div className="flex items-start gap-5">
                        <div className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: p.color + '15' }}>
                          <Icon className="w-7 h-7" style={{ color: p.color }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-xl font-bold mb-2" style={{ color: p.color }}>{p.title}</h3>
                          <p className="text-sm leading-relaxed mb-4" style={{ color: textColor, opacity: 0.75 }}>{p.desc}</p>
                          <ul className="space-y-1.5">
                            {p.points.map((pt, j) => (
                              <li key={j} className="flex items-center gap-2 text-sm" style={{ color: textColor, opacity: 0.8 }}>
                                <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: p.color }} />
                                {pt}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}

          {/* About Page */}
          {activePage === 'about' && (
            <div className="max-w-4xl mx-auto px-4 md:px-8 py-10">
              <div className="text-center mb-12">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-5 border" style={{ backgroundColor: accentColor + '10', borderColor: accentColor + '30' }}>
                  <Brain className="w-4 h-4" style={{ color: accentColor }} />
                  <span className="text-sm font-medium" style={{ color: textColor }}>About KERA</span>
                </div>
                <h1 className="text-3xl md:text-5xl font-bold mb-4" style={{ color: textColor }}>Built for Early Detection</h1>
                <p className="text-base md:text-lg max-w-2xl mx-auto" style={{ color: textColor, opacity: 0.7 }}>
                  Designed for clinicians, built for patients, powered by AI.
                </p>
              </div>
              <div className="space-y-6">
                <div className="rounded-2xl border p-6 md:p-8" style={{ backgroundColor: cardBg, borderColor }}>
                  <h2 className="text-xl font-bold mb-3" style={{ color: accentColor }}>What is KERA?</h2>
                  <p className="text-sm md:text-base leading-relaxed" style={{ color: textColor, opacity: 0.8 }}>
                    KERA (Kidney Explainable & Retinal Assessment) is an AI-powered clinical platform developed to support early diagnosis of Chronic Kidney Disease. By combining retinal fundus imaging with clinical lab data, KERA provides physicians with explainable, evidence-based risk predictions — helping patients receive the right care before symptoms worsen.
                  </p>
                </div>
                <div className="rounded-2xl border p-6 md:p-8" style={{ backgroundColor: cardBg, borderColor }}>
                  <h2 className="text-xl font-bold mb-3" style={{ color: accentColor }}>Our Mission</h2>
                  <p className="text-sm md:text-base leading-relaxed" style={{ color: textColor, opacity: 0.8 }}>
                    Our mission is to make advanced AI diagnostics accessible to every clinic, reduce CKD progression through early intervention, and empower both patients and clinicians with clear, actionable health insights. We believe that transparent AI — not a black box — is the future of clinical decision support.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { stat: '87.4%', label: 'AI Diagnostic Accuracy' },
                    { stat: '1,500+', label: 'Patients Screened' },
                    { stat: 'XAI', label: 'Explainable Predictions' },
                  ].map((item, i) => (
                    <motion.div key={i} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                      className="rounded-2xl p-6 border text-center" style={{ backgroundColor: cardBg, borderColor }}>
                      <p className="text-3xl font-bold mb-1" style={{ color: accentColor }}>{item.stat}</p>
                      <p className="text-sm" style={{ color: textColor, opacity: 0.7 }}>{item.label}</p>
                    </motion.div>
                  ))}
                </div>
                <div className="rounded-2xl border p-6 md:p-8" style={{ backgroundColor: cardBg, borderColor }}>
                  <h2 className="text-xl font-bold mb-3" style={{ color: accentColor }}>Technology Stack</h2>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {['Deep Learning (CNN)', 'SHAP Explainability', 'Retinal Fundus Imaging', 'eGFR Trend Modeling', 'Multimodal Fusion AI', 'React + TypeScript UI'].map((tech, i) => (
                      <div key={i} className="px-3 py-2 rounded-xl text-sm font-medium text-center" style={{ backgroundColor: accentColor + '12', color: accentColor }}>
                        {tech}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {activePage === 'home' && <>
      {/* Hero Section */}
      <section className="relative overflow-hidden" style={{ background: isDarkMode ? 'linear-gradient(to bottom, #1a1f2e, #252b3d)' : 'linear-gradient(135deg, #F8FBFB 0%, #EEF6F7 100%)' }}>
        {/* Soft gradient overlay */}
        <div className="absolute top-1/4 right-1/4 w-[600px] h-[600px] rounded-full blur-3xl opacity-[0.08]" style={{ background: `radial-gradient(circle, ${accentColor} 0%, transparent 70%)` }} />

        <div className="container mx-auto px-4 md:px-6 pt-6 md:pt-0 pb-6 md:pb-0 relative z-10">
          <div className="max-w-[1600px] mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.4fr] gap-6 md:gap-8 items-center">

              {/* Left Content */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="max-w-xl px-0 md:pl-8 lg:pl-16 text-center lg:text-left"
              >
                {/* Headline */}
                <h1 className="mb-3 leading-tight">
                  <span className="block text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold" style={{ color: isDarkMode ? '#F4F7F6' : '#2C3E50' }}>
                    AI-Powered
                  </span>
                  <span className="block text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold" style={{ color: isDarkMode ? '#F4F7F6' : '#2C3E50' }}>
                    Early Detection
                  </span>
                  <span className="block text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold mt-1" style={{ color: '#7BA8B8' }}>
                    of Chronic Kidney Disease
                  </span>
                </h1>

                <p className="text-base md:text-lg mb-5 leading-relaxed max-w-lg mx-auto lg:mx-0" style={{ color: isDarkMode ? '#D1D5DB' : '#6B7280' }}>
                  Advanced AI platform combining retinal imaging and clinical data analysis for accurate CKD prediction and monitoring.
                </p>

                {/* CTA Buttons */}
                <div className="flex flex-wrap justify-center lg:justify-start gap-3 mb-6">
                  <button
                    onClick={onSignUp}
                    className="px-6 md:px-8 py-2.5 md:py-3 text-white rounded-lg transition-colors font-medium text-sm md:text-base shadow-md"
                    style={{ backgroundColor: '#6B98A8' }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#5d8694'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#6B98A8'}
                  >
                    Get Started
                  </button>
                  <button
                    onClick={() => setActivePage('about')}
                    className="px-6 md:px-8 py-2.5 md:py-3 rounded-lg transition-colors font-medium text-sm md:text-base border-2"
                    style={{
                      color: isDarkMode ? '#D1D5DB' : '#6B7280',
                      borderColor: isDarkMode ? '#D1D5DB' : '#6B7280'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = '#6B98A8';
                      e.currentTarget.style.borderColor = '#6B98A8';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = isDarkMode ? '#D1D5DB' : '#6B7280';
                      e.currentTarget.style.borderColor = isDarkMode ? '#D1D5DB' : '#6B7280';
                    }}
                  >
                    Learn More
                  </button>
                </div>

                {/* Feature Icons Grid — 2×2 on mobile, row on desktop */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-0 sm:inline-flex sm:items-center px-3 py-2.5 rounded-lg border" style={{
                  backgroundColor: isDarkMode ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, 0.6)',
                  borderColor: isDarkMode ? 'rgba(155, 190, 199, 0.2)' : 'rgba(209, 213, 219, 0.4)'
                }}>
                  {[
                    { icon: Activity, title: 'CKD Prediction', subtitle: 'AI-Based' },
                    { icon: LineChart, title: 'Risk Scoring', subtitle: 'Assessment' },
                    { icon: Eye, title: 'Monitoring', subtitle: 'Follow-up' },
                    { icon: Shield, title: 'Decision Support', subtitle: 'Evidence-Based' },
                  ].map((feature, i) => {
                    const Icon = feature.icon;
                    return (
                      <div key={i} className="flex items-center gap-2 sm:gap-3">
                        <div className="flex items-center gap-1.5 sm:gap-2">
                          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-md flex items-center justify-center flex-shrink-0" style={{ backgroundColor: '#E8F4F8' }}>
                            <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" style={{ color: '#6B98A8' }} />
                          </div>
                          <div className="flex flex-col">
                            <p className="text-[10px] sm:text-xs font-semibold leading-tight" style={{ color: isDarkMode ? '#F4F7F6' : '#2C3E50' }}>
                              {feature.title}
                            </p>
                            <p className="text-[9px] sm:text-[10px] font-medium leading-tight mt-0.5" style={{ color: isDarkMode ? '#D1D5DB' : '#6B7280' }}>
                              {feature.subtitle}
                            </p>
                          </div>
                        </div>
                        {i < 3 && (
                          <div className="hidden sm:block w-px h-8 bg-gray-300/40"></div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </motion.div>

              {/* Right - Kidney Illustration with Neural Networks */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="relative hidden lg:flex items-center justify-center min-h-[700px] -mt-16"
              >
                {/* Decorative circles around kidney */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 900 700">
                  {/* Solid circle */}
                  <circle cx="450" cy="350" r="240" stroke="#9BBEC7" strokeWidth="1.5" fill="none" opacity="0.15" />

                  {/* Dotted circle */}
                  <circle cx="450" cy="350" r="280" stroke="#9BBEC7" strokeWidth="1.5" fill="none" opacity="0.15" strokeDasharray="8 8" />

                  {/* Small squares/dots on the dotted circle */}
                  {/* Top */}
                  <rect x="447" y="67" width="6" height="6" fill="#9BBEC7" opacity="0.25" />
                  {/* Top Right */}
                  <rect x="625" y="148" width="6" height="6" fill="#9BBEC7" opacity="0.25" />
                  {/* Right */}
                  <rect x="727" y="347" width="6" height="6" fill="#9BBEC7" opacity="0.25" />
                  {/* Bottom Right */}
                  <rect x="625" y="547" width="6" height="6" fill="#9BBEC7" opacity="0.25" />
                  {/* Bottom */}
                  <rect x="447" y="627" width="6" height="6" fill="#9BBEC7" opacity="0.25" />
                  {/* Bottom Left */}
                  <rect x="269" y="547" width="6" height="6" fill="#9BBEC7" opacity="0.25" />
                  {/* Left */}
                  <rect x="167" y="347" width="6" height="6" fill="#9BBEC7" opacity="0.25" />
                  {/* Top Left */}
                  <rect x="269" y="148" width="6" height="6" fill="#9BBEC7" opacity="0.25" />
                </svg>

                {/* Animated pulsing dots */}
                {[
                  { top: '8%', left: '50%', delay: 0 },
                  { top: '50%', right: '8%', delay: 0.5 },
                  { bottom: '8%', left: '50%', delay: 1 },
                  { top: '50%', left: '8%', delay: 1.5 },
                ].map((pos, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-3 h-3 rounded-full bg-[#9BBEC7]"
                    style={pos}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{
                      opacity: [0, 0.3, 0],
                      scale: [0, 1, 0]
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      delay: pos.delay,
                      ease: "easeInOut"
                    }}
                  />
                ))}

                {/* Scattered dots network - Top Right */}
                <svg className="absolute top-16 right-6 w-96 h-96 opacity-30" viewBox="0 0 200 200">
                  {/* Scattered dots */}
                  <circle cx="50" cy="40" r="3" fill="#9BBEC7" opacity="0.4" />
                  <circle cx="80" cy="30" r="2.5" fill="#9BBEC7" opacity="0.35" />
                  <circle cx="110" cy="45" r="3" fill="#9BBEC7" opacity="0.4" />
                  <circle cx="140" cy="35" r="2.5" fill="#9BBEC7" opacity="0.35" />
                  <circle cx="170" cy="50" r="3" fill="#9BBEC7" opacity="0.4" />

                  <circle cx="40" cy="75" r="2.5" fill="#9BBEC7" opacity="0.35" />
                  <circle cx="70" cy="85" r="3" fill="#9BBEC7" opacity="0.4" />
                  <circle cx="100" cy="80" r="2.5" fill="#9BBEC7" opacity="0.35" />
                  <circle cx="130" cy="90" r="3" fill="#9BBEC7" opacity="0.4" />
                  <circle cx="160" cy="85" r="2.5" fill="#9BBEC7" opacity="0.35" />

                  <circle cx="55" cy="115" r="3" fill="#9BBEC7" opacity="0.4" />
                  <circle cx="85" cy="125" r="2.5" fill="#9BBEC7" opacity="0.35" />
                  <circle cx="115" cy="120" r="3" fill="#9BBEC7" opacity="0.4" />
                  <circle cx="145" cy="130" r="2.5" fill="#9BBEC7" opacity="0.35" />
                  <circle cx="175" cy="120" r="3" fill="#9BBEC7" opacity="0.4" />

                  <circle cx="45" cy="155" r="2.5" fill="#9BBEC7" opacity="0.35" />
                  <circle cx="75" cy="165" r="3" fill="#9BBEC7" opacity="0.4" />
                  <circle cx="105" cy="160" r="2.5" fill="#9BBEC7" opacity="0.35" />
                  <circle cx="135" cy="170" r="3" fill="#9BBEC7" opacity="0.4" />
                  <circle cx="165" cy="165" r="2.5" fill="#9BBEC7" opacity="0.35" />

                  {/* Connecting lines */}
                  <line x1="50" y1="40" x2="80" y2="30" stroke="#9BBEC7" strokeWidth="0.8" opacity="0.25" />
                  <line x1="80" y1="30" x2="110" y2="45" stroke="#9BBEC7" strokeWidth="0.8" opacity="0.25" />
                  <line x1="110" y1="45" x2="140" y2="35" stroke="#9BBEC7" strokeWidth="0.8" opacity="0.25" />
                  <line x1="140" y1="35" x2="170" y2="50" stroke="#9BBEC7" strokeWidth="0.8" opacity="0.25" />

                  <line x1="40" y1="75" x2="70" y2="85" stroke="#9BBEC7" strokeWidth="0.8" opacity="0.25" />
                  <line x1="70" y1="85" x2="100" y2="80" stroke="#9BBEC7" strokeWidth="0.8" opacity="0.25" />
                  <line x1="100" y1="80" x2="130" y2="90" stroke="#9BBEC7" strokeWidth="0.8" opacity="0.25" />
                  <line x1="130" y1="90" x2="160" y2="85" stroke="#9BBEC7" strokeWidth="0.8" opacity="0.25" />

                  <line x1="55" y1="115" x2="85" y2="125" stroke="#9BBEC7" strokeWidth="0.8" opacity="0.25" />
                  <line x1="85" y1="125" x2="115" y2="120" stroke="#9BBEC7" strokeWidth="0.8" opacity="0.25" />
                  <line x1="115" y1="120" x2="145" y2="130" stroke="#9BBEC7" strokeWidth="0.8" opacity="0.25" />
                  <line x1="145" y1="130" x2="175" y2="120" stroke="#9BBEC7" strokeWidth="0.8" opacity="0.25" />

                  <line x1="45" y1="155" x2="75" y2="165" stroke="#9BBEC7" strokeWidth="0.8" opacity="0.25" />
                  <line x1="75" y1="165" x2="105" y2="160" stroke="#9BBEC7" strokeWidth="0.8" opacity="0.25" />
                  <line x1="105" y1="160" x2="135" y2="170" stroke="#9BBEC7" strokeWidth="0.8" opacity="0.25" />
                  <line x1="135" y1="170" x2="165" y2="165" stroke="#9BBEC7" strokeWidth="0.8" opacity="0.25" />

                  {/* Vertical connections */}
                  <line x1="50" y1="40" x2="40" y2="75" stroke="#9BBEC7" strokeWidth="0.8" opacity="0.25" />
                  <line x1="70" y1="85" x2="55" y2="115" stroke="#9BBEC7" strokeWidth="0.8" opacity="0.25" />
                  <line x1="85" y1="125" x2="75" y2="165" stroke="#9BBEC7" strokeWidth="0.8" opacity="0.25" />
                  <line x1="110" y1="45" x2="100" y2="80" stroke="#9BBEC7" strokeWidth="0.8" opacity="0.25" />
                  <line x1="115" y1="120" x2="105" y2="160" stroke="#9BBEC7" strokeWidth="0.8" opacity="0.25" />
                  <line x1="170" y1="50" x2="160" y2="85" stroke="#9BBEC7" strokeWidth="0.8" opacity="0.25" />
                  <line x1="145" y1="130" x2="135" y2="170" stroke="#9BBEC7" strokeWidth="0.8" opacity="0.25" />
                </svg>

                {/* Kidney Image - Larger */}
                <div className="relative z-10 -mt-12" style={{ transform: 'scaleX(-1)' }}>
                  <motion.img
                    src={kidneyImage}
                    alt="Kidney Illustration"
                    className="w-full h-auto"
                    style={{
                      maxWidth: '792px',
                      width: '792px'
                    }}
                    animate={{
                      y: [0, -10, 0],
                    }}
                    transition={{
                      duration: 5,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  />
                </div>

                {/* Feature Grid - Right Side Above Chart */}
                <div className="absolute right-4 bottom-52 grid grid-cols-2 gap-2 opacity-40">
                  {[
                    { icon: Activity, label: 'AI-Driven\nAnalysis' },
                    { icon: LineChart, label: 'Risk\nAssessment' },
                    { icon: Eye, label: 'Early\nDetection' },
                    { icon: Shield, label: 'Monitoring' },
                  ].map((item, i) => {
                    const Icon = item.icon;
                    return (
                      <div key={i} className="flex items-center gap-1.5">
                        <div className="w-5 h-5 rounded-md bg-[#E8F4F8] flex items-center justify-center flex-shrink-0">
                          <Icon className="w-3 h-3 text-[#6B98A8]" />
                        </div>
                        <p className="text-[9px] font-medium text-gray-600 whitespace-pre-line leading-tight">
                          {item.label}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Bar Chart - Right Side */}
                <div className="absolute right-4 bottom-16 flex items-end gap-1.5 opacity-15">
                  <div className="w-3 h-14 bg-[#9BBEC7] rounded-t"></div>
                  <div className="w-3 h-20 bg-[#9BBEC7] rounded-t"></div>
                  <div className="w-3 h-16 bg-[#9BBEC7] rounded-t"></div>
                  <div className="w-3 h-24 bg-[#9BBEC7] rounded-t"></div>
                  <div className="w-3 h-18 bg-[#9BBEC7] rounded-t"></div>
                  <div className="w-3 h-28 bg-[#9BBEC7] rounded-t"></div>
                </div>


                {/* Scattered bottom dots */}
                <div className="absolute bottom-28 left-24">
                  <div className="w-2 h-2 rounded-full bg-[#9BBEC7] opacity-20"></div>
                </div>
                <div className="absolute bottom-44 left-36">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#9BBEC7] opacity-18"></div>
                </div>
                <div className="absolute bottom-60 right-28">
                  <div className="w-2 h-2 rounded-full bg-[#9BBEC7] opacity-22"></div>
                </div>

                {/* Grid pattern - top right */}
                <div className="absolute top-24 right-12 opacity-12">
                  <svg width="60" height="60" viewBox="0 0 60 60">
                    <rect x="0" y="0" width="2" height="2" fill="#9BBEC7" />
                    <rect x="0" y="15" width="2" height="2" fill="#9BBEC7" />
                    <rect x="0" y="30" width="2" height="2" fill="#9BBEC7" />
                    <rect x="15" y="0" width="2" height="2" fill="#9BBEC7" />
                    <rect x="30" y="0" width="2" height="2" fill="#9BBEC7" />
                    <rect x="15" y="15" width="2" height="2" fill="#9BBEC7" />
                  </svg>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-10 md:py-16" style={{ backgroundColor: bgColor }}>
        <div className="container mx-auto px-4 md:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-10">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-5 border"
                style={{ backgroundColor: isDarkMode ? accentColor + '10' : accentColor + '08', borderColor: accentColor + '25' }}>
                <Heart className="w-4 h-4" style={{ color: accentColor }} />
                <span className="text-sm font-medium" style={{ color: textColor }}>Trusted by healthcare professionals worldwide</span>
              </div>
              <h2 className="text-2xl md:text-4xl font-bold mb-4" style={{ color: textColor }}>Advanced Clinical Intelligence</h2>
              <p className="text-base md:text-lg max-w-2xl mx-auto" style={{ color: textColor, opacity: 0.7 }}>
                Cutting-edge AI technology for comprehensive kidney disease assessment
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {[
                { icon: Eye, title: 'Retinal Scan Analysis', desc: 'Advanced AI analyzes retinal images to detect early signs of kidney disease before symptoms appear' },
                { icon: Activity, title: 'Clinical Data Analysis', desc: 'Automated processing of lab reports and medical history for comprehensive health assessment' },
                { icon: Brain, title: 'Intelligent Risk Prediction', desc: 'Combines multiple data sources using AI to provide accurate kidney disease risk predictions' },
              ].map((feature, i) => {
                const Icon = feature.icon;
                return (
                  <motion.div key={i}
                    initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }} transition={{ delay: i * 0.1, duration: 0.5 }}
                    className="rounded-2xl p-5 md:p-8 border transition-all duration-300"
                    style={{ backgroundColor: isDarkMode ? '#252b3d' : '#ffffff', borderColor: isDarkMode ? accentColor + '25' : '#E5E7EB' }}
                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = accentColor + '50'; e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.08)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = isDarkMode ? accentColor + '25' : '#E5E7EB'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                  >
                    <div className="w-14 h-14 rounded-xl flex items-center justify-center mb-5" style={{ backgroundColor: accentColor + '20' }}>
                      <Icon className="w-7 h-7" style={{ color: accentColor }} />
                    </div>
                    <h3 className="text-base md:text-xl font-semibold mb-2 md:mb-3" style={{ color: textColor }}>{feature.title}</h3>
                    <p className="text-sm md:text-base leading-relaxed" style={{ color: textColor, opacity: 0.7 }}>{feature.desc}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      </>}
      {/* Footer */}
      <footer className="text-white py-10 md:py-16" style={{ backgroundColor: isDarkMode ? '#1a252f' : '#3A506B' }}>
        <div className="container mx-auto px-4 md:px-6">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-10 mb-10">
              <div>
                <div className="flex items-center gap-2.5 mb-5">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: accentColor }}>
                    <Brain className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <div className="font-semibold text-lg">KERA</div>
                    <div className="text-sm text-gray-400">Retinal Assessment</div>
                  </div>
                </div>
                <p className="text-gray-300 text-base leading-relaxed">
                  Advanced AI platform for early CKD detection and monitoring through intelligent clinical analysis.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-lg mb-4">Platform</h3>
                <ul className="space-y-3 text-gray-300 text-base">
                  <li><a href="#" className="transition-colors" onMouseEnter={(e) => e.currentTarget.style.color = accentColor} onMouseLeave={(e) => e.currentTarget.style.color = '#D1D5DB'}>Patient Portal</a></li>
                  <li><a href="#" className="transition-colors" onMouseEnter={(e) => e.currentTarget.style.color = accentColor} onMouseLeave={(e) => e.currentTarget.style.color = '#D1D5DB'}>Doctor Dashboard</a></li>
                  <li><a href="#" className="transition-colors" onMouseEnter={(e) => e.currentTarget.style.color = accentColor} onMouseLeave={(e) => e.currentTarget.style.color = '#D1D5DB'}>Admin Panel</a></li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold text-lg mb-4">Resources</h3>
                <ul className="space-y-3 text-gray-300 text-base">
                  <li><a href="#" className="transition-colors" onMouseEnter={(e) => e.currentTarget.style.color = accentColor} onMouseLeave={(e) => e.currentTarget.style.color = '#D1D5DB'}>Documentation</a></li>
                  <li><a href="#" className="transition-colors" onMouseEnter={(e) => e.currentTarget.style.color = accentColor} onMouseLeave={(e) => e.currentTarget.style.color = '#D1D5DB'}>API Reference</a></li>
                  <li><a href="#" className="transition-colors" onMouseEnter={(e) => e.currentTarget.style.color = accentColor} onMouseLeave={(e) => e.currentTarget.style.color = '#D1D5DB'}>Support</a></li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold text-lg mb-4">Legal</h3>
                <ul className="space-y-3 text-gray-300 text-base">
                  <li><a href="#" className="transition-colors" onMouseEnter={(e) => e.currentTarget.style.color = accentColor} onMouseLeave={(e) => e.currentTarget.style.color = '#D1D5DB'}>Privacy Policy</a></li>
                  <li><a href="#" className="transition-colors" onMouseEnter={(e) => e.currentTarget.style.color = accentColor} onMouseLeave={(e) => e.currentTarget.style.color = '#D1D5DB'}>Terms of Service</a></li>
                  <li><a href="#" className="transition-colors" onMouseEnter={(e) => e.currentTarget.style.color = accentColor} onMouseLeave={(e) => e.currentTarget.style.color = '#D1D5DB'}>HIPAA Compliance</a></li>
                </ul>
              </div>
            </div>

            <div className="pt-10 text-center text-gray-400 text-base border-t" style={{ borderColor: accentColor + '33' }}>
              <p>© 2026 KERA. All rights reserved. AI-Powered Clinical Decision Support Platform.</p>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}
