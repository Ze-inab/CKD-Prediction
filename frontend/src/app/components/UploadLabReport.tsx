import { useState, useRef, useEffect } from 'react';
import api from '../../api';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, FileText, X, CheckCircle2, Calendar, Menu, Home, User, LogOut } from 'lucide-react';

interface UploadLabReportProps {
  patientName: string;
  onUploadComplete: (files: File[], reportDate: string, notes: string) => void;
  onCancel: () => void;
  onSectionChange: (section: string) => void;
  onLogout: () => void;
}

const ACCENT_COLOR = '#9BBEC7';
const ALLOWED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png'];
const ALLOWED_MIME_TYPES = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const MENU_ITEMS = [
  { id: 'dashboard', icon: Home, label: 'Dashboard' },
  { id: 'lab-reports', icon: FileText, label: 'Reports' },
  { id: 'profile', icon: User, label: 'My Profile' }
] as const;

function isFileTypeAllowed(file: File): boolean {
  const nameLower = file.name.toLowerCase();
  const hasAllowedExtension = ALLOWED_EXTENSIONS.some(ext => nameLower.endsWith(ext));
  const hasAllowedMimeType = ALLOWED_MIME_TYPES.includes(file.type);
  return hasAllowedExtension || hasAllowedMimeType;
}

function isDuplicateFile(file: File, existingFiles: File[]): boolean {
  return existingFiles.some(
    existing =>
      existing.name === file.name &&
      existing.size === file.size &&
      existing.lastModified === file.lastModified
  );
}

export function UploadLabReport({
  patientName,
  onUploadComplete,
  onCancel,
  onSectionChange,
  onLogout
}: UploadLabReportProps) {
  // ---- State ----
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [reportDate, setReportDate] = useState('');
  const [notes, setNotes] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // ---- Refs ----
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // ---- Effects ----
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

  // ---- Helpers ----
  const getStoredUserId = (): number | null => {
    const storedUserId = localStorage.getItem('userId');
    const userId = Number(storedUserId);
    if (!storedUserId || Number.isNaN(userId) || userId <= 0) {
      return null;
    }
    return userId;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files ? Array.from(e.target.files) : [];
    if (selectedFiles.length === 0) return;

    const validFiles: File[] = [];
    const errors: string[] = [];

    for (const file of selectedFiles) {
      if (!isFileTypeAllowed(file)) {
        errors.push(`"${file.name}" is not a supported file type (PDF, JPG, PNG only).`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        errors.push(`"${file.name}" exceeds the 10MB size limit.`);
        continue;
      }
      if (isDuplicateFile(file, [...uploadedFiles, ...validFiles])) {
        errors.push(`"${file.name}" has already been added.`);
        continue;
      }
      validFiles.push(file);
    }

    if (errors.length > 0) {
      alert(errors.join('\n'));
    }
    if (validFiles.length > 0) {
      setUploadedFiles(prev => [...prev, ...validFiles]);
    }

    // Allow re-selecting the same file after removal
    e.target.value = '';
  };

  const handleRemoveFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!reportDate) {
      alert('Please select a report date.');
      return;
    }

    if (uploadedFiles.length === 0) {
      alert('Please upload at least one file.');
      return;
    }

    const userId = getStoredUserId();
    if (!userId) {
      alert('User ID is missing. Please log in again.');
      return;
    }

    const formData = new FormData();
    formData.append('UserId', userId.toString());
    formData.append('File', uploadedFiles[0]);

    setIsUploading(true);
    try {
      await api.post('/patient/lab-report', formData);

      setUploadSuccess(true);
      setTimeout(() => {
        onUploadComplete(uploadedFiles, reportDate, notes);
      }, 1500);
    } catch (error: any) {
      console.error('[UploadLabReport] Upload failed:', error);
      const friendlyMessage =
        error?.response?.data?.message ||
        error?.response?.data?.title ||
        'Something went wrong while uploading your report. Please try again.';
      alert(friendlyMessage);
    } finally {
      setIsUploading(false);
    }
  };

  // ---- Render helpers ----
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
                {MENU_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        onSectionChange(item.id);
                        setMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors text-gray-600 hover:bg-gray-50"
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
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout();
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors"
                  style={{ color: '#C0616A' }}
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

  // ---- Success screen ----
  if (uploadSuccess) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center h-[500px] bg-white rounded-xl border border-gray-200 shadow-sm"
      >
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: 'spring' }}>
          <CheckCircle2 className="w-20 h-20 text-green-500 mb-4" />
        </motion.div>
        <h3 className="text-2xl font-bold text-gray-800 mb-2">Reports Uploaded!</h3>
        <p className="text-gray-600">Your reports have been submitted successfully.</p>
        <p className="text-sm text-gray-500 mt-2">AI analysis will be available soon.</p>
      </motion.div>
    );
  }

  // ---- Main render ----
  return (
    <>
      {renderMenu()}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {/* Header */}
        <div className="border-b border-gray-200 p-4 md:p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 md:gap-3">
              <button
                ref={menuButtonRef}
                onClick={() => setMenuOpen(true)}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <Menu className="w-5 h-5 text-gray-600" />
              </button>
              <div>
                <h3 className="text-lg md:text-xl font-bold text-gray-800">Upload Report</h3>
                <p className="text-xs md:text-sm text-gray-600 mt-1">
                  Upload your latest blood test results for AI analysis
                </p>
              </div>
            </div>
            <button onClick={onCancel} className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
              <X className="w-4 h-4 md:w-5 md:h-5 text-gray-500" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 md:p-6 space-y-4 md:space-y-6">
          {/* Report Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Report Date *</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="date"
                value={reportDate}
                onChange={(e) => setReportDate(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#9BBEC7]/50 focus:border-[#9BBEC7] text-gray-900"
              />
            </div>
          </div>

          {/* Upload Area */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Upload Files *</label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-[#9BBEC7] transition-colors">
              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-sm text-gray-600 mb-2">
                <span className="font-semibold">Click to upload</span> or drag and drop
              </p>
              <p className="text-xs text-gray-500 mb-4">PDF, JPG, PNG (Max 10MB per file)</p>
              <input
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileUpload}
                className="hidden"
                id="lab-file-upload"
              />
              <label
                htmlFor="lab-file-upload"
                className="inline-block px-6 py-2.5 rounded-lg text-white cursor-pointer hover:opacity-90 transition-opacity"
                style={{ backgroundColor: ACCENT_COLOR }}
              >
                Choose Files
              </label>
            </div>

            {/* Uploaded Files List */}
            {uploadedFiles.length > 0 && (
              <div className="mt-4 space-y-2">
                <p className="text-sm font-medium text-gray-700 mb-2">
                  Uploaded Files ({uploadedFiles.length})
                </p>
                {uploadedFiles.map((file, index) => (
                  <motion.div
                    key={`${file.name}-${file.lastModified}-${index}`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-gray-500" />
                      <div>
                        <p className="text-sm font-medium text-gray-800">{file.name}</p>
                        <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveFile(index)}
                      className="p-1.5 rounded-lg hover:bg-gray-200 transition-colors"
                    >
                      <X className="w-4 h-4 text-gray-500" />
                    </button>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Additional Notes (Optional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#9BBEC7]/50 focus:border-[#9BBEC7] text-gray-900"
              placeholder="Any additional information about your lab results..."
            />
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-blue-800 mb-2">What happens next?</h4>
            <ul className="text-xs text-blue-700 space-y-1">
              <li>• Your reports will be analyzed by our AI system</li>
              <li>• Results will combine with retinal imaging data (if available)</li>
              <li>• CKD risk prediction will be updated in your dashboard</li>
              <li>• Your assigned doctor will be notified</li>
            </ul>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="border-t border-gray-200 p-4 md:p-6 bg-gray-50">
          <div className="flex items-center justify-end gap-2 md:gap-3">
            <button
              onClick={onCancel}
              disabled={isUploading}
              className="px-4 md:px-6 py-2.5 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 transition-colors text-sm md:text-base disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={uploadedFiles.length === 0 || isUploading}
              className="px-4 md:px-6 py-2.5 rounded-lg text-white font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed text-sm md:text-base"
              style={{ backgroundColor: ACCENT_COLOR }}
            >
              <span className="hidden sm:inline">{isUploading ? 'Uploading...' : 'Upload & Submit'}</span>
              <span className="sm:hidden">{isUploading ? 'Uploading...' : 'Upload'}</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}