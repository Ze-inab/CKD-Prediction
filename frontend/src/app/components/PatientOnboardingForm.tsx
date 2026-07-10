import api from '../../api';
import { useState } from 'react';
import { motion } from 'motion/react';
import { User, Calendar, Heart, Activity, Upload, FileText, X, CheckCircle, ArrowRight, ArrowLeft } from 'lucide-react';

interface PatientOnboardingFormProps {
  onComplete: () => void;
  onBack?: () => void;
  isDarkMode: boolean;
}

export function PatientOnboardingForm({ onComplete, onBack, isDarkMode }: PatientOnboardingFormProps) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    // Personal Info
    age: '',
    gender: '',
    phone: '',
    weight: '',
    height: '',
    // Medical History
    hasChronicDiseases: false,
    chronicDiseases: [] as string[],
    currentMedications: '',
    familyHistory: '',
    allergies: '',
    // Lifestyle Info
    smokingStatus: '',
    alcoholConsumption: '',
    exerciseFrequency: '',
    dietType: '',
    sleepHours: '',
    stressLevel: '',
    waterIntake: '',
    // Symptoms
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
    'Shortness of breath',
    'Frequent urination',
    'Weakness',
    'Headaches',
    'Dizziness'
  ];

  const accentColor = '#9BBEC7';
  const accentHover = '#7BA8B8';
  const bgColor = isDarkMode ? '#1a1f2e' : '#F4F7F6';
  const textColor = isDarkMode ? '#e8edf2' : '#3A506B';
  const textSecondary = isDarkMode ? '#9CA3AF' : '#6B7280';
  const cardBg = isDarkMode ? '#252b3d' : '#ffffff';
  const inputBg = isDarkMode ? '#1f2937' : '#ffffff';
  const borderColor = isDarkMode ? '#374151' : '#E5E7EB';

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
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  if (step < 3) {
    setStep(step + 1);
    return;
  }

  try {
    // 1) حفظ بيانات البروفايل
   const profilePayload = {
  userId: Number(localStorage.getItem("userId")),

  age: Number(formData.age),

  gender:
    formData.gender === "male"
      ? 0
      : formData.gender === "female"
      ? 1
      : 2,

  weight: Number(formData.weight || 0),

  height: Number(formData.height || 0),

  medicalHistory: JSON.stringify({
    phone: formData.phone,
    hasChronicDiseases: formData.hasChronicDiseases,
    chronicDiseases: formData.chronicDiseases,
    currentMedications: formData.currentMedications,
    familyHistory: formData.familyHistory,
    allergies: formData.allergies,
  }),

  symptoms: JSON.stringify({
    currentSymptoms: formData.currentSymptoms,
    symptomNotes: formData.symptomNotes,
  }),

  lifestyleInfo: JSON.stringify({
    smokingStatus: formData.smokingStatus,
    alcoholConsumption: formData.alcoholConsumption,
    exerciseFrequency: formData.exerciseFrequency,
    dietType: formData.dietType,
    sleepHours: formData.sleepHours,
    stressLevel: formData.stressLevel,
    waterIntake: formData.waterIntake,
  }),
};
    await api.put('/patient/profile', profilePayload);

    // 2) رفع الملفات (إذا وجدت)
    if (uploadedFiles.length > 0) {
      for (const file of uploadedFiles) {
        const fileData = new FormData();
        fileData.append('File', file);
        await api.post('/patient/lab-report', fileData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
    }

    // 3) الانتهاء بنجاح
    onComplete();
  } catch (error: any) {
    console.error('Submission error:', error);
    alert('حدث خطأ أثناء حفظ البيانات، يرجى المحاولة مرة أخرى.');
  }
};
  const totalSteps = 3;
  const progress = (step / totalSteps) * 100;

  return (
    <div className="min-h-screen relative py-8 md:py-12 px-4 md:px-6" style={{ backgroundColor: bgColor }}>
      {/* Back Button - Top Right */}
      {onBack && (
        <div className="absolute top-4 right-4 md:top-6 md:right-6 z-20">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors text-sm md:text-base"
          >
            <ArrowLeft className="w-4 h-4 md:w-5 md:h-5" />
            <span className="hidden sm:inline">Back</span>
          </button>
        </div>
      )}

      {/* Dot pattern background */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03]">
        <svg width="100%" height="100%">
          <defs>
            <pattern id="dot-pattern-onboarding" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
              <circle cx="20" cy="20" r="1" fill="#9BBEC7" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#dot-pattern-onboarding)" />
        </svg>
      </div>

      {/* Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-1.5 bg-gray-200 z-50">
        <motion.div
          className="h-full transition-all duration-500"
          style={{ width: `${progress}%`, backgroundColor: accentColor }}
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-3xl relative z-10"
        >
          <div className="rounded-2xl shadow-xl p-8" style={{ backgroundColor: cardBg, border: `2px solid ${accentColor}20` }}>
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 mb-4 px-4 py-2 rounded-full" style={{ backgroundColor: `${accentColor}20`, color: accentColor }}>
              <Heart className="w-4 h-4" />
              <span className="text-sm font-medium">Complete Your Profile</span>
            </div>
            <h1 className="text-3xl font-bold mb-2" style={{ color: textColor }}>
              Patient Information
            </h1>
            <p className="text-sm" style={{ color: textSecondary }}>
              Step {step} of {totalSteps} - {
                step === 1 ? 'Personal & Medical Information' :
                step === 2 ? 'Lifestyle Information' :
                'Current Symptoms'
              }
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Step 1: Personal & Medical Info */}
            {step === 1 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>
                      Age *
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
                        className="w-full pl-11 pr-4 py-3 rounded-lg border-2 transition-colors focus:outline-none"
                        style={{ color: textColor, backgroundColor: inputBg, borderColor: borderColor }}
                        onFocus={(e) => e.currentTarget.style.borderColor = accentColor}
                        onBlur={(e) => e.currentTarget.style.borderColor = borderColor}
                        placeholder="Age"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>
                      Gender *
                    </label>
                    <select
                      required
                      value={formData.gender}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg border-2 transition-colors focus:outline-none"
                      style={{ color: textColor }}
                      onFocus={(e) => e.currentTarget.style.borderColor = accentColor}
                      onBlur={(e) => e.currentTarget.style.borderColor = borderColor}
                    >
                      <option value="">Select</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg border-2 transition-colors focus:outline-none"
                      style={{ color: textColor }}
                      onFocus={(e) => e.currentTarget.style.borderColor = accentColor}
                      onBlur={(e) => e.currentTarget.style.borderColor = borderColor}
                      placeholder="Phone number"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>
                      Weight (kg)
                    </label>
                    <input
                      type="number"
                      value={formData.weight}
                      onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg border-2 transition-colors focus:outline-none"
                      style={{ color: textColor }}
                      onFocus={(e) => e.currentTarget.style.borderColor = accentColor}
                      onBlur={(e) => e.currentTarget.style.borderColor = borderColor}
                      placeholder="Weight in kg"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>
                      Height (cm)
                    </label>
                    <input
                      type="number"
                      value={formData.height}
                      onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg border-2 transition-colors focus:outline-none"
                      style={{ color: textColor }}
                      onFocus={(e) => e.currentTarget.style.borderColor = accentColor}
                      onBlur={(e) => e.currentTarget.style.borderColor = borderColor}
                      placeholder="Height in cm"
                    />
                  </div>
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
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 p-3 md:p-4 rounded-lg bg-gray-50">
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
                    onBlur={(e) => e.currentTarget.style.borderColor = borderColor}
                    rows={3}
                    placeholder="List any medications you're currently taking..."
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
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
                      onBlur={(e) => e.currentTarget.style.borderColor = borderColor}
                      rows={3}
                      placeholder="Any family history of kidney disease, diabetes, etc..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>
                      Allergies
                    </label>
                    <textarea
                      value={formData.allergies}
                      onChange={(e) => setFormData({ ...formData, allergies: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 transition-colors focus:outline-none resize-none"
                      style={{ color: textColor }}
                      onFocus={(e) => e.currentTarget.style.borderColor = accentColor}
                      onBlur={(e) => e.currentTarget.style.borderColor = borderColor}
                      rows={3}
                      placeholder="Any known allergies..."
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 2: Lifestyle Info */}
            {step === 2 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>
                      Smoking Status
                    </label>
                    <select
                      value={formData.smokingStatus}
                      onChange={(e) => setFormData({ ...formData, smokingStatus: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg border-2 transition-colors focus:outline-none"
                      style={{ color: textColor }}
                      onFocus={(e) => e.currentTarget.style.borderColor = accentColor}
                      onBlur={(e) => e.currentTarget.style.borderColor = borderColor}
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
                      className="w-full px-4 py-3 rounded-lg border-2 transition-colors focus:outline-none"
                      style={{ color: textColor }}
                      onFocus={(e) => e.currentTarget.style.borderColor = accentColor}
                      onBlur={(e) => e.currentTarget.style.borderColor = borderColor}
                    >
                      <option value="">Select</option>
                      <option value="never">Never</option>
                      <option value="occasionally">Occasionally</option>
                      <option value="regularly">Regularly</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>
                      Exercise Frequency
                    </label>
                    <select
                      value={formData.exerciseFrequency}
                      onChange={(e) => setFormData({ ...formData, exerciseFrequency: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg border-2 transition-colors focus:outline-none"
                      style={{ color: textColor }}
                      onFocus={(e) => e.currentTarget.style.borderColor = accentColor}
                      onBlur={(e) => e.currentTarget.style.borderColor = borderColor}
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
                      Water Intake (L/day)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.waterIntake}
                      onChange={(e) => setFormData({ ...formData, waterIntake: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg border-2 transition-colors focus:outline-none"
                      style={{ color: textColor }}
                      onFocus={(e) => e.currentTarget.style.borderColor = accentColor}
                      onBlur={(e) => e.currentTarget.style.borderColor = borderColor}
                      placeholder="e.g., 2.0"
                    />
                  </div>
                </div>

                {/* File Upload Section */}
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>
                    Upload Previous Medical Reports (Optional)
                  </label>
                  <p className="text-sm mb-3" style={{ color: textSecondary }}>
                    Upload any previous lab reports, test results, or medical records
                  </p>
                  <label className="block cursor-pointer">
                    <div className="border-2 border-dashed rounded-xl p-8 text-center transition-colors hover:border-[#9BBEC7]" style={{ borderColor: '#D1D5DB' }}>
                      <Upload className="w-12 h-12 mx-auto mb-3" style={{ color: accentColor }} />
                      <p className="text-sm mb-1" style={{ color: textColor }}>Click to upload or drag and drop</p>
                      <p className="text-xs" style={{ color: textSecondary }}>PDF, JPG, PNG up to 10MB each</p>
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
                        className="flex items-center justify-between p-3 rounded-lg border-2"
                        style={{ backgroundColor: cardBg, borderColor: borderColor }}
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
                          className="p-1.5 hover:bg-red-50 rounded-lg transition-colors"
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
                      <p className="text-sm font-medium mb-1" style={{ color: textColor }}>You can skip this step</p>
                      <p className="text-xs" style={{ color: textSecondary }}>
                        You can always upload medical reports later. This helps our AI provide more accurate predictions.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 3: Current Symptoms */}
            {step === 3 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-5"
              >
                <div>
                  <label className="block text-sm font-medium mb-3" style={{ color: textColor }}>
                    Current Symptoms (Select all that apply)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 md:p-4 rounded-lg max-h-80 overflow-y-auto" style={{ backgroundColor: isDarkMode ? '#1f2937' : '#F9FAFB' }}>
                    {symptomOptions.map((symptom) => (
                      <label key={symptom} className="flex items-center gap-2 cursor-pointer p-2 rounded transition-colors" style={{ ':hover': { backgroundColor: cardBg } }}>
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
                    onBlur={(e) => e.currentTarget.style.borderColor = borderColor}
                    rows={4}
                    placeholder="Describe any additional symptoms or details..."
                  />
                </div>
              </motion.div>
            )}


            {/* Navigation Buttons */}
            <div className="flex gap-4 pt-6">
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => setStep(step - 1)}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-lg border-2 transition-colors"
                  style={{ borderColor: '#D1D5DB', color: textColor }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F3F4F6'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>
              )}
              <button
                type="submit"
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-white font-medium transition-colors"
                style={{ backgroundColor: accentColor }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = accentHover}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = accentColor}
              >
                {step < 3 ? (
                  <>
                    Continue
                    <ArrowRight className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    Complete & Go to Dashboard
                    <CheckCircle className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
