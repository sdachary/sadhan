
import { useState } from "react";
import { X, Plus } from "lucide-react";

const PREDEFINED_ROLES = [
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "DevOps Engineer",
  "Data Scientist",
  "QA Engineer",
  "Mobile Developer",
  "UI/UX Designer",
];

const POPULAR_ROLES = [
  "React Developer",
  "Node.js Developer",
  "Python Developer",
  "Java Developer",
  "Flutter Developer",
  "AWS Engineer",
  "ML Engineer",
  "iOS Developer",
];

interface StepProps {
  data: { roles: string[] };
  onUpdate: (data: { roles: string[] }) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function Step1Roles({ data, onUpdate, onNext, onBack }: StepProps) {
  const [customRole, setCustomRole] = useState("");
  const roles = data.roles || [];

  const addRole = (role: string) => {
    const trimmed = role.trim();
    if (trimmed && !roles.includes(trimmed)) {
      onUpdate({ roles: [...roles, trimmed] });
    }
    setCustomRole("");
  };

  const removeRole = (role: string) => {
    onUpdate({ roles: roles.filter((r) => r !== role) });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addRole(customRole);
    }
  };

  return (
    <div className="space-y-8">
      {roles.length > 0 && (
        <div className="flex flex-wrap gap-2 p-4 bg-slate-50 rounded-lg">
          {roles.map((role) => (
            <span
              key={role}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700"
            >
              <span className="text-sm font-medium">{role}</span>
              <button
                onClick={() => removeRole(role)}
                className="p-0.5 rounded-full hover:bg-indigo-100 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}

      <div>
        <label htmlFor="customRole" className="block text-sm font-medium text-slate-700 mb-2">
          Add Custom Role
        </label>
        <div className="relative">
          <input
            id="customRole"
            type="text"
            value={customRole}
            onChange={(e) => setCustomRole(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a role and press Enter..."
            className="w-full px-4 py-3 pr-12 rounded-lg bg-slate-50 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          />
          <button
            onClick={() => addRole(customRole)}
            disabled={!customRole.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg bg-indigo-600 text-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-indigo-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div>
        <p className="block text-sm font-medium text-slate-700 mb-3">
          Popular Roles
        </p>
        <div className="flex flex-wrap gap-2">
          {POPULAR_ROLES.map((role) => (
            <button
              key={role}
              onClick={() => addRole(role)}
              disabled={roles.includes(role)}
              className="px-4 py-2 rounded-lg bg-slate-50 text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-sm font-medium"
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="block text-sm font-medium text-slate-700 mb-3">
          Predefined Roles
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {PREDEFINED_ROLES.map((role) => (
            <button
              key={role}
              onClick={() => addRole(role)}
              disabled={roles.includes(role)}
              className="px-3 py-3 rounded-lg bg-slate-50 text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-sm font-medium text-center"
            >
              {role}
            </button>
          ))}
        </div>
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
          disabled={roles.length === 0}
          className="flex-1 py-3 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Continue
        </button>
      </div>
    </div>
  );
}