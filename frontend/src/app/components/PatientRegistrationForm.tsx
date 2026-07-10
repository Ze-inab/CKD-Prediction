import { useState } from 'react';
import { motion } from 'motion/react';
import { User, Mail, Lock, Calendar, Heart, Activity, Upload, FileText, X, CheckCircle, Brain } from 'lucide-react';

interface PatientRegistrationFormProps {
  onComplete: () => void;
  onBack: () => void;
}

export function PatientRegistrationForm({ onComplete, onBack }: PatientRegistrationFormProps) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    age: '',
    gender: '',
    phone: '',
    hasChronicDiseases: false,
    chronicDiseases: [] as string[],
    currentMedications: '',
    familyHistory: '',
    allergies: '',
    smokingStatus: '',
    alcoholConsumption: '',
    exerciseFrequency: '',
    dietType: '',
    sleepHours: '',
    stressLevel: '',
    currentSymptoms: [] as string[],
    symptomNotes: '',
  });

  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  const chronicDiseaseOptions = [
    'Diabetes',
    'Hypertension',
    'Heart Disease',
    'Kidney Disease',
    'Liver Disease',
    'Autoimmune Disorders',
    'Other'
  ];

  const symptomOptions = [
    'Fatigue',
    'Swelling in legs/feet',
    'Decreased urine output',
    'Blood in urine',
    'Foamy urine',
    'Difficulty sleeping',
    'Loss of appetite',
    'Nausea',
    'Muscle cramps',
    'Shortness of breath'
  ];

  // Colors matching HomePage
  const bgColor = '#F4F7F6';
  const accentColor = '#9BBEC7';
  const accentHover = '#7BA8B8';
  const textColor = '#3A506B';
  const textSecondary = '#6B7280';

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setUploadedFiles([...uploadedFiles, ...files]);
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(uploadedFiles.filter((_, i) => i !== index));
  };

  const toggleChronicDisease = (disease: string) => {
    if (formData.chronicDiseases.includes(disease)) {
      setFormData({
        ...formData,
        chronicDiseases: formData.chronicDiseases.filter(d => d !== disease)
      });
    } else {
      setFormData({
        ...formData,
        chronicDiseases: [...formData.chronicDiseases, disease]
      });
    }
  };

  const toggleSymptom = (symptom: string) => {
    if (formData.currentSymptoms.includes(symptom)) {
      setFormData({
        ...formData,
        currentSymptoms: formData.currentSymptoms.filter(s => s !== symptom)
      });
    } else {
      setFormData({
        ...formData,
        currentSymptoms: [...formData.currentSymptoms, symptom]
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 4) {
      setStep(step + 1);
    } else {
      console.log('Form Data:', formData);
      console.log('Uploaded Files:', uploadedFiles);
      onComplete();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4" style={{ backgroundColor: bgColor }}>
      {/* Dot pattern background */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03]">
        <svg width="100%" height="100%">
          <defs>
            <pattern id="dot-pattern-reg" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
              <circle cx="20" cy="20" r="1" fill="#9BBEC7" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#dot-pattern-reg)" />
        </svg>
      </div>

      {/* Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-1.5 bg-gray-200 z-50">
        <div
          className="h-full transition-all duration-500"
          style={{
            width: `${(step / 4) * 100}%`,
            backgroundColor: accentColor
          }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl relative z-10"
      >
        <div className="bg-white rounded-2xl shadow-xl p-8" style={{ border: `2px solid ${accentColor}20` }}>
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-lg flex items-center justify-center" style={{ backgroundColor: accentColor }}>
                <Brain className="w-9 h-9 text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-bold mb-2" style={{ color: textColor }}>
              Patient Registration
            </h1>
            <p className="text-sm" style={{ color: textSecondary }}>
              Step {step} of 4 - {
                step === 1 ? 'Account Details' :
                step === 2 ? 'Personal & Medical Information' :
                step === 3 ? 'Lifestyle & Symptoms' :
                'Upload Medical Reports'
              }
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Step 1: Basic Account Info */}
            {step === 1 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-5"
              >
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: accentColor }} />
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full pl-11 pr-4 py-3 rounded-lg border-2 border-gray-200 transition-colors focus:outline-none"
                      style={{ color: textColor }}
                      onFocus={(e) => e.currentTarget.style.borderColor = accentColor}
                      onBlur={(e) => e.currentTarget.style.borderColor = '#E5E7EB'}
                      placeholder="Enter your full name"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: accentColor }} />
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full pl-11 pr-4 py-3 rounded-lg border-2 border-gray-200 transition-colors focus:outline-none"
                      style={{ color: textColor }}
                      onFocus={(e) => e.currentTarget.style.borderColor = accentColor}
                      onBlur={(e) => e.currentTarget.style.borderColor = '#E5E7EB'}
                      placeholder="your.email@example.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: accentColor }} />
                    <input
                      type="password"
                      required
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="w-full pl-11 pr-4 py-3 rounded-lg border-2 border-gray-200 transition-colors focus:outline-none"
                      style={{ color: textColor }}
                      onFocus={(e) => e.currentTarget.style.borderColor = accentColor}
                      onBlur={(e) => e.currentTarget.style.borderColor = '#E5E7EB'}
                      placeholder="Create a strong password"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: accentColor }} />
                    <input
                      type="password"
                      required
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                      className="w-full pl-11 pr-4 py-3 rounded-lg border-2 border-gray-200 transition-colors focus:outline-none"
                      style={{ color: textColor }}
                      onFocus={(e) => e.currentTarget.style.borderColor = accentColor}
                      onBlur={(e) => e.currentTarget.style.borderColor = '#E5E7EB'}
                      placeholder="Confirm your password"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 2: Personal & Medical Info */}
            {step === 2 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-5"
              >
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>
                      Age
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: accentColor }} />
                      <input
                        type="number"
                        required
                        min="18"
                        max="120"
                        value={formData.age}
                        onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                        className="w-full pl-11 pr-4 py-3 rounded-lg border-2 border-gray-200 transition-colors focus:outline-none"
                        style={{ color: textColor }}
                        onFocus={(e) => e.currentTarget.style.borderColor = accentColor}
                        onBlur={(e) => e.currentTarget.style.borderColor = '#E5E7EB'}
                        placeholder="Age"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>
                      Gender
                    </label>
                    <select
                      required
                      value={formData.gender}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 transition-colors focus:outline-none"
                      style={{ color: textColor }}
                      onFocus={(e) => e.currentTarget.style.borderColor = accentColor}
                      onBlur={(e) => e.currentTarget.style.borderColor = '#E5E7EB'}
                    >
                      <option value="">Select</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 transition-colors focus:outline-none"
                    style={{ color: textColor }}
                    onFocus={(e) => e.currentTarget.style.borderColor = accentColor}
                    onBlur={(e) => e.currentTarget.style.borderColor = '#E5E7EB'}
                    placeholder="+1 (555) 000-0000"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-2 mb-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.hasChronicDiseases}
                      onChange={(e) => setFormData({ ...formData, hasChronicDiseases: e.target.checked })}
                      className="w-5 h-5 rounded"
                      style={{ accentColor: accentColor }}
                    />
                    <span className="text-sm font-medium" style={{ color: textColor }}>
                      I have chronic diseases
                    </span>
                  </label>

                  {formData.hasChronicDiseases && (
                    <div className="grid grid-cols-2 gap-3 mt-3">
                      {chronicDiseaseOptions.map((disease) => (
                        <label key={disease} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={formData.chronicDiseases.includes(disease)}
                            onChange={() => toggleChronicDisease(disease)}
                            className="w-4 h-4 rounded"
                            style={{ accentColor: accentColor }}
                          />
                          <span className="text-sm" style={{ color: textSecondary }}>{disease}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>
                    Current Medications
                  </label>
                  <textarea
                    value={formData.currentMedications}
                    onChange={(e) => setFormData({ ...formData, currentMedications: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 transition-colors focus:outline-none resize-none"
                    style={{ color: textColor }}
                    onFocus={(e) => e.currentTarget.style.borderColor = accentColor}
                    onBlur={(e) => e.currentTarget.style.borderColor = '#E5E7EB'}
                    rows={3}
                    placeholder="List any medications you're currently taking..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>
                    Family Medical History
                  </label>
                  <textarea
                    value={formData.familyHistory}
                    onChange={(e) => setFormData({ ...formData, familyHistory: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 transition-colors focus:outline-none resize-none"
                    style={{ color: textColor }}
                    onFocus={(e) => e.currentTarget.style.borderColor = accentColor}
                    onBlur={(e) => e.currentTarget.style.borderColor = '#E5E7EB'}
                    rows={3}
                    placeholder="Any family history of kidney disease, diabetes, etc..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>
                    Allergies
                  </label>
                  <input
                    type="text"
                    value={formData.allergies}
                    onChange={(e) => setFormData({ ...formData, allergies: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 transition-colors focus:outline-none"
                    style={{ color: textColor }}
                    onFocus={(e) => e.currentTarget.style.borderColor = accentColor}
                    onBlur={(e) => e.currentTarget.style.borderColor = '#E5E7EB'}
                    placeholder="Any known allergies..."
                  />
                </div>
              </motion.div>
            )}

            {/* Step 3: Lifestyle & Symptoms */}
            {step === 3 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-5"
              >
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>
                      Smoking Status
                    </label>
                    <select
                      value={formData.smokingStatus}
                      onChange={(e) => setFormData({ ...formData, smokingStatus: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 transition-colors focus:outline-none"
                      style={{ color: textColor }}
                      onFocus={(e) => e.currentTarget.style.borderColor = accentColor}
                      onBlur={(e) => e.currentTarget.style.borderColor = '#E5E7EB'}
                    >
                      <option value="">Select</option>
                      <option value="never">Never</option>
                      <option value="former">Former Smoker</option>
                      <option value="current">Current Smoker</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>
                      Alcohol Consumption
                    </label>
                    <select
                      value={formData.alcoholConsumption}
                      onChange={(e) => setFormData({ ...formData, alcoholConsumption: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 transition-colors focus:outline-none"
                      style={{ color: textColor }}
                      onFocus={(e) => e.currentTarget.style.borderColor = accentColor}
                      onBlur={(e) => e.currentTarget.style.borderColor = '#E5E7EB'}
                    >
                      <option value="">Select</option>
                      <option value="never">Never</option>
                      <option value="occasionally">Occasionally</option>
                      <option value="regularly">Regularly</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>
                      Exercise Frequency
                    </label>
                    <select
                      value={formData.exerciseFrequency}
                      onChange={(e) => setFormData({ ...formData, exerciseFrequency: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 transition-colors focus:outline-none"
                      style={{ color: textColor }}
                      onFocus={(e) => e.currentTarget.style.borderColor = accentColor}
                      onBlur={(e) => e.currentTarget.style.borderColor = '#E5E7EB'}
                    >
                      <option value="">Select</option>
                      <option value="never">Never</option>
                      <option value="1-2">1-2 times/week</option>
                      <option value="3-4">3-4 times/week</option>
                      <option value="5+">5+ times/week</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>
                      Diet Type
                    </label>
                    <select
                      value={formData.dietType}
                      onChange={(e) => setFormData({ ...formData, dietType: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 transition-colors focus:outline-none"
                      style={{ color: textColor }}
                      onFocus={(e) => e.currentTarget.style.borderColor = accentColor}
                      onBlur={(e) => e.currentTarget.style.borderColor = '#E5E7EB'}
                    >
                      <option value="">Select</option>
                      <option value="regular">Regular</option>
                      <option value="vegetarian">Vegetarian</option>
                      <option value="vegan">Vegan</option>
                      <option value="low-sodium">Low Sodium</option>
                      <option value="diabetic">Diabetic</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>
                      Sleep Hours/Night
                    </label>
                    <select
                      value={formData.sleepHours}
                      onChange={(e) => setFormData({ ...formData, sleepHours: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 transition-colors focus:outline-none"
                      style={{ color: textColor }}
                      onFocus={(e) => e.currentTarget.style.borderColor = accentColor}
                      onBlur={(e) => e.currentTarget.style.borderColor = '#E5E7EB'}
                    >
                      <option value="">Select</option>
                      <option value="<4">&lt; 4 hours</option>
                      <option value="4-6">4-6 hours</option>
                      <option value="7-8">7-8 hours</option>
                      <option value=">8">&gt; 8 hours</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>
                      Stress Level
                    </label>
                    <select
                      value={formData.stressLevel}
                      onChange={(e) => setFormData({ ...formData, stressLevel: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 transition-colors focus:outline-none"
                      style={{ color: textColor }}
                      onFocus={(e) => e.currentTarget.style.borderColor = accentColor}
                      onBlur={(e) => e.currentTarget.style.borderColor = '#E5E7EB'}
                    >
                      <option value="">Select</option>
                      <option value="low">Low</option>
                      <option value="moderate">Moderate</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-3" style={{ color: textColor }}>
                    Current Symptoms (Select all that apply)
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {symptomOptions.map((symptom) => (
                      <label key={symptom} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.currentSymptoms.includes(symptom)}
                          onChange={() => toggleSymptom(symptom)}
                          className="w-4 h-4 rounded"
                          style={{ accentColor: accentColor }}
                        />
                        <span className="text-sm" style={{ color: textSecondary }}>{symptom}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>
                    Additional Symptom Notes
                  </label>
                  <textarea
                    value={formData.symptomNotes}
                    onChange={(e) => setFormData({ ...formData, symptomNotes: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 transition-colors focus:outline-none resize-none"
                    style={{ color: textColor }}
                    onFocus={(e) => e.currentTarget.style.borderColor = accentColor}
                    onBlur={(e) => e.currentTarget.style.borderColor = '#E5E7EB'}
                    rows={3}
                    placeholder="Any additional details about your symptoms..."
                  />
                </div>
              </motion.div>
            )}

            {/* Step 4: Upload Medical Reports */}
            {step === 4 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-5"
              >
                <div>
                  <label className="block text-sm font-medium mb-3" style={{ color: textColor }}>
                    Upload Previous Medical Reports (Optional)
                  </label>
                  <p className="text-sm mb-4" style={{ color: textSecondary }}>
                    Upload any previous lab reports, test results, or medical records (PDF, JPG, PNG)
                  </p>

                  <label className="block cursor-pointer">
                    <div className="border-2 border-dashed rounded-lg p-8 text-center transition-colors" style={{ borderColor: '#D1D5DB' }}
                      onMouseEnter={(e) => e.currentTarget.style.borderColor = accentColor}
                      onMouseLeave={(e) => e.currentTarget.style.borderColor = '#D1D5DB'}
                    >
                      <Upload className="w-12 h-12 mx-auto mb-3" style={{ color: accentColor }} />
                      <p className="text-sm mb-1" style={{ color: textColor }}>
                        Click to upload or drag and drop
                      </p>
                      <p className="text-xs" style={{ color: textSecondary }}>
                        PDF, JPG, PNG up to 10MB each
                      </p>
                    </div>
                    <input
                      type="file"
                      multiple
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {uploadedFiles.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium" style={{ color: textColor }}>
                      Uploaded Files ({uploadedFiles.length})
                    </p>
                    {uploadedFiles.map((file, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 bg-white rounded-lg border-2 border-gray-200"
                      >
                        <div className="flex items-center gap-3">
                          <FileText className="w-5 h-5" style={{ color: accentColor }} />
                          <div>
                            <p className="text-sm" style={{ color: textColor }}>{file.name}</p>
                            <p className="text-xs" style={{ color: textSecondary }}>
                              {(file.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFile(index)}
                          className="p-1 hover:bg-red-100 rounded transition-colors"
                        >
                          <X className="w-5 h-5 text-red-500" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="rounded-lg p-4" style={{ backgroundColor: `${accentColor}20`, border: `2px solid ${accentColor}40` }}>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 mt-0.5 flex-shrink-0" style={{ color: accentColor }} />
                    <div>
                      <p className="text-sm font-medium mb-1" style={{ color: textColor }}>
                        You can skip this step
                      </p>
                      <p className="text-xs" style={{ color: textSecondary }}>
                        You can always upload your medical reports later from your dashboard. This information will help our AI provide more accurate predictions.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Navigation Buttons */}
            <div className="flex gap-4 pt-6">
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => setStep(step - 1)}
                  className="flex-1 py-3 rounded-lg border-2 transition-colors"
                  style={{ borderColor: '#D1D5DB', color: textColor }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F3F4F6'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  Back
                </button>
              )}
              {step === 1 && (
                <button
                  type="button"
                  onClick={onBack}
                  className="flex-1 py-3 rounded-lg border-2 transition-colors"
                  style={{ borderColor: '#D1D5DB', color: textColor }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F3F4F6'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                className="flex-1 py-3 rounded-lg text-white font-medium transition-colors"
                style={{ backgroundColor: accentColor }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = accentHover}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = accentColor}
              >
                {step < 4 ? 'Continue' : 'Complete Registration'}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
