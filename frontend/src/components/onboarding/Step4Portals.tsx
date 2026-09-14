
import { useState } from "react";
import { 
  CheckCircle, 
  ChevronRight, 
  ChevronLeft,
  Shield,
  Eye,
  EyeOff,
  AlertTriangle,
  X
} from "lucide-react";

const PORTALS = [
  { 
    id: "linkedin", 
    name: "LinkedIn", 
    color: "#0A66C2",
    icon: "💼",
    description: "Connect to search and apply"
  },
  { 
    id: "indeed", 
    name: "Indeed", 
    color: "#2164F3",
    icon: "🔍",
    description: "India's top job portal"
  },
  { 
    id: "naukri", 
    name: "Naukri", 
    color: "#FF4000",
    icon: "🚀",
    description: "Major Indian job site"
  },
  { 
    id: "glassdoor", 
    name: "Glassdoor", 
    color: "#0DADAA",
    icon: "🏢",
    description: "Company reviews & salaries"
  },
  { 
    id: "foundit", 
    name: "Foundit", 
    color: "#E53E3E",
    icon: "💡",
    description: "Monster is now Foundit"
  },
];

interface StepProps {
  data: any;
  onUpdate: (data: any) => void;
  onNext: () => void;
  onBack: () => void;
}

interface PortalCredentials {
  email: string;
  password: string;
}

export default function Step4Portals({ data, onUpdate, onNext, onBack }: StepProps) {
  const portals = data.portals || {};
  const [activePortal, setActivePortal] = useState<string | null>(null);
  const [formData, setFormData] = useState<PortalCredentials>({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const connectedCount = Object.keys(portals).filter(
    (key) => portals[key]?.email
  ).length;

  const handlePortalClick = (portalId: string) => {
    if (portals[portalId]?.email) {
      setActivePortal(portalId);
      setFormData({
        email: portals[portalId].email || "",
        password: portals[portalId].password || "",
      });
    } else {
      setActivePortal(portalId);
      setFormData({ email: "", password: "" });
    }
  };

  const handleSaveCredentials = () => {
    if (!formData.email || !formData.password) return;
    
    setIsSaving(true);
    setTimeout(() => {
      onUpdate({
        portals: {
          ...portals,
          [activePortal!]: {
            email: formData.email,
            password: formData.password,
          },
        },
      });
      setActivePortal(null);
      setFormData({ email: "", password: "" });
      setIsSaving(false);
    }, 500);
  };

  const handleRemovePortal = (portalId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newPortals = { ...portals };
    delete newPortals[portalId];
    onUpdate({ portals: newPortals });
  };

  if (activePortal) {
    const portal = PORTALS.find((p) => p.id === activePortal);
    
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={() => setActivePortal(null)}
            className="p-2 rounded-lg bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-all"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-slate-500">{portal?.name}</span>
        </div>

        <div>
          <label htmlFor="portalEmail" className="block text-sm font-medium text-slate-700 mb-2">
            Email
          </label>
          <input
            id="portalEmail"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder={`your-email@${activePortal}.com`}
            className="w-full px-4 py-3 rounded-lg bg-slate-50 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          />
        </div>

        <div>
          <label htmlFor="portalPassword" className="block text-sm font-medium text-slate-700 mb-2">
            Password
          </label>
          <div className="relative">
            <input
              id="portalPassword"
              type={showPassword ? "text" : "password"}
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="Your password"
              className="w-full px-4 py-3 pr-12 rounded-lg bg-slate-50 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 transition-colors"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <button
          onClick={handleSaveCredentials}
          disabled={!formData.email || !formData.password || isSaving}
          className="w-full py-3 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isSaving ? "Saving..." : "Save Credentials"}
        </button>

        <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg">
          <Shield className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-900">
            <p className="font-medium mb-1">Your credentials are encrypted</p>
            <p className="text-blue-700/80">
              We use bank-level encryption to secure your login details. Your
              passwords are never shared with anyone.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <p className="text-slate-500">
          Connect your job portals to enable auto-apply
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {PORTALS.map((portal) => {
          const isConnected = portals[portal.id]?.email;
          
          return (
            <button
              key={portal.id}
              onClick={() => handlePortalClick(portal.id)}
              className={`p-4 rounded-lg text-left transition-all ${
                isConnected
                  ? "bg-indigo-50 text-indigo-900"
                  : "bg-slate-50 hover:bg-slate-100"
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="text-2xl">{portal.icon}</div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{portal.name}</span>
                    {isConnected && (
                      <CheckCircle className="w-5 h-5 text-indigo-600" />
                    )}
                  </div>
                  <p className={`text-sm mt-1 ${isConnected ? "text-indigo-600" : "text-slate-500"}`}>
                    {portal.description}
                  </p>
                  
                  {isConnected && (
                    <p className="text-indigo-700 font-medium text-xs mt-2">
                      {portals[portal.id].email}
                    </p>
                  )}
                </div>
                
                {isConnected && (
                  <button
                    onClick={(e) => handleRemovePortal(portal.id, e)}
                    className="p-1 text-slate-400 hover:text-red-500 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex items-start gap-2 p-4 bg-amber-50 rounded-lg border border-amber-100">
        <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0" />
        <p className="text-sm text-amber-700">
          <span className="font-medium text-amber-900">Optional step:</span> You can skip this and add
          portals later from your dashboard.
        </p>
      </div>

      <div className="flex gap-3 pt-4">
        <button
          onClick={onBack}
          className="flex-1 py-3 rounded-lg bg-slate-100 text-slate-700 font-medium hover:bg-slate-200 transition-all"
        >
          Back
        </button>
        <button
          onClick={onNext}
          className="flex-1 py-3 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
        >
          {connectedCount > 0 ? `Continue (${connectedCount} connected)` : "Skip for now"}
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}