"use client";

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
            className="p-2 rounded-lg bg-white/5 text-white/70 hover:bg-white/10 hover:text-white transition-all"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-white/50">{portal?.name}</span>
        </div>

        <div>
          <label className="block text-sm font-medium text-white/80 mb-2">
            Email
          </label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder={`your-email@${activePortal}.com`}
            className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400/50 transition-all"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-white/80 mb-2">
            Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="Your password"
              className="w-full px-4 py-3 pr-12 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400/50 transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-white/50 hover:text-white transition-colors"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <button
          onClick={handleSaveCredentials}
          disabled={!formData.email || !formData.password || isSaving}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold hover:from-amber-400 hover:to-orange-400 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isSaving ? "Saving..." : "Save Credentials"}
        </button>

        <div className="flex items-start gap-3 p-4 bg-blue-500/10 rounded-xl border border-blue-500/20">
          <Shield className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-200">
            <p className="font-medium mb-1">Your credentials are encrypted</p>
            <p className="text-white/60">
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
        <p className="text-white/60">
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
              className={`p-4 rounded-xl border-2 text-left transition-all ${
                isConnected
                  ? "border-green-500/50 bg-green-500/10"
                  : "border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20"
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="text-2xl">{portal.icon}</div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-white font-medium">{portal.name}</span>
                    {isConnected && (
                      <CheckCircle className="w-5 h-5 text-green-400" />
                    )}
                  </div>
                  <p className="text-white/50 text-sm mt-1">{portal.description}</p>
                  
                  {isConnected && (
                    <p className="text-green-400 text-xs mt-2">
                      {portals[portal.id].email}
                    </p>
                  )}
                </div>
                
                {isConnected && (
                  <button
                    onClick={(e) => handleRemovePortal(portal.id, e)}
                    className="p-1 text-white/30 hover:text-red-400 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex items-start gap-2 p-4 bg-amber-500/10 rounded-lg border border-amber-500/20">
        <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0" />
        <p className="text-sm text-amber-200">
          <span className="font-medium">Optional step:</span> You can skip this and add
          portals later from your dashboard.
        </p>
      </div>

      <div className="flex gap-3 pt-4">
        <button
          onClick={onBack}
          className="flex-1 py-3 rounded-xl bg-white/5 border border-white/10 text-white font-medium hover:bg-white/10 transition-all"
        >
          Back
        </button>
        <button
          onClick={onNext}
          className="flex-1 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold hover:from-amber-400 hover:to-orange-400 transition-all flex items-center justify-center gap-2"
        >
          {connectedCount > 0 ? `Continue (${connectedCount} connected)` : "Skip for now"}
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}