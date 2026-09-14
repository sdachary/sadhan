
import { useState, useRef } from "react";
import { Upload, X, CheckCircle, AlertCircle, Loader2, ChevronRight } from "lucide-react";

const experienceOptions = [
  { value: "fresher", label: "Fresher", description: "Just starting out (0-1 years)" },
  { value: "junior", label: "Junior", description: "1-3 years of experience" },
  { value: "mid", label: "Mid-Level", description: "3-5 years of experience" },
  { value: "senior", label: "Senior", description: "5-8 years of experience" },
  { value: "lead", label: "Lead / Principal", description: "8+ years of experience" },
];

interface StepProps {
  data: any;
  onUpdate: (data: any) => void;
  onNext: () => void;
  onBack: () => void;
}

interface UploadedFile {
  name: string;
  size: number;
  type: string;
  url?: string;
}

const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = [".pdf", ".doc", ".docx"];

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

function getFileIcon(type: string) {
  if (type.includes("pdf")) return "📄";
  if (type.includes("word") || type.includes("document")) return "📝";
  return "📎";
}

export default function Step3Experience({ data, onUpdate, onNext, onBack }: StepProps) {
  const [selectedExperience, setSelectedExperience] = useState(data.experience || "");
  const [file, setFile] = useState<UploadedFile | null>(data.resume || null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [error, setError] = useState<string>("");
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSelectExperience = (value: string) => {
    setSelectedExperience(value);
    onUpdate({ experience: value });
  };

  const validateFile = (file: File): string | null => {
    const extension = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      return "Only PDF, DOC, and DOCX files are allowed";
    }
    if (file.size > MAX_SIZE) {
      return "File size must be less than 5MB";
    }
    return null;
  };

  const handleFile = async (selectedFile: File) => {
    setError("");
    const validationError = validateFile(selectedFile);
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await fetch("/api/resume/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Upload failed. Please try again.");
      }

      const result = await response.json();
      
      setUploadProgress(100);
      const uploadedFile: UploadedFile = {
        name: selectedFile.name,
        size: selectedFile.size,
        type: selectedFile.type,
        url: result.url,
      };
      setFile(uploadedFile);
      onUpdate({ resume: uploadedFile });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed. Please try again.");
    } finally {
      setIsUploading(false);
      setUploadProgress(null);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      handleFile(droppedFile);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      handleFile(selectedFile);
    }
  };

  const handleRemove = () => {
    setFile(null);
    onUpdate({ resume: null });
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const handleReplace = () => {
    inputRef.current?.click();
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="block text-sm font-medium text-slate-700 mb-3">
          What&apos;s your experience level?
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {experienceOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => handleSelectExperience(option.value)}
              className={`p-4 rounded-lg text-left transition-all ${
                selectedExperience === option.value
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <div className="font-medium">{option.label}</div>
              <div className={`text-sm mt-1 ${selectedExperience === option.value ? "text-indigo-200" : "text-slate-500"}`}>
                {option.description}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="block text-sm font-medium text-slate-700 mb-3">
          Upload your resume (optional)
        </p>
        
        {!file ? (
          <>
            <button
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => inputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  inputRef.current?.click();
                }
              }}
              tabIndex={0}
              aria-label="Upload resume"
              className={`w-full border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all ${
                isDragging
                  ? "border-indigo-600 bg-indigo-50"
                  : "border-slate-200 hover:border-indigo-300 bg-slate-50"
              } ${isUploading ? "pointer-events-none opacity-60" : ""}`}
            >
              {isUploading ? (
                <div className="flex flex-col items-center">
                  <Loader2 className="w-10 h-10 text-indigo-600 animate-spin mb-3" />
                  <p className="text-slate-900 font-medium">Uploading...</p>
                  {uploadProgress !== null && (
                    <div className="w-48 h-2 bg-slate-200 rounded-full mt-3 overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <div className="w-14 h-14 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Upload className="w-7 h-7 text-indigo-600" />
                  </div>
                  <p className="text-slate-900 font-medium mb-1">
                    Drag and drop your resume here
                  </p>
                  <p className="text-slate-500 text-sm">
                    PDF, DOC, DOCX up to 5MB
                  </p>
                </>
              )}
            </button>
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={handleInputChange}
              className="hidden"
              disabled={isUploading}
            />
          </>
        ) : (
          <div className="bg-slate-50 rounded-lg p-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center text-2xl shadow-sm">
                {getFileIcon(file.type)}
              </div>
              <div className="flex-1">
                <p className="text-slate-900 font-medium truncate">{file.name}</p>
                <p className="text-slate-500 text-sm">{formatFileSize(file.size)}</p>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <span className="text-sm text-green-500">Uploaded</span>
              </div>
            </div>
            <div className="flex gap-4 mt-4 pt-4 border-t border-slate-200">
              <button
                onClick={handleReplace}
                className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
              >
                Replace file
              </button>
              <span className="text-slate-300">|</span>
              <button
                onClick={handleRemove}
                className="text-sm text-red-500 hover:text-red-600 font-medium flex items-center gap-1"
              >
                <X className="w-4 h-4" />
                Remove
              </button>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 bg-red-50 rounded-lg">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      <div className="flex gap-3 pt-4">
        <button
          onClick={onBack}
          className="flex-1 py-3 rounded-lg bg-slate-100 text-slate-700 font-medium hover:bg-slate-200 transition-all"
        >
          Back
        </button>
        <button
          onClick={onNext}
          disabled={!selectedExperience}
          className="flex-1 py-3 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          Continue
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}