
import { useState, useCallback } from "react";
import { ChevronLeft, Check } from "lucide-react";
import { CompassRung } from "./CompassRung";
import Step1Roles from "./Step1Roles";
import Step2Location from "./Step2Location";
import Step3Experience from "./Step3Experience";
import Step4Portals from "./Step4Portals";
import Step5Superpowers from "./Step5Superpowers";
import Step6Compensation from "./Step6Compensation";
import Step7GitHub from "./Step7GitHub";
import Step8Launch from "./Step8Launch";

interface OnboardingData {
  roles: string[];
  locations: string[];
  remoteOnly: boolean;
  experience: string;
  resume: any;
  portals: {
    linkedin?: { email: string; password: string };
    indeed?: { email: string; password: string };
    naukri?: { email: string; password: string };
    glassdoor?: { email: string; password: string };
    foundit?: { email: string; password: string };
  };
  archetype: string;
  headline: string;
  superpowers: string[];
  targetRange: string;
  currency: string;
  minimum: string;
  flexibility: string;
  enrichedSkills: string[];
  enrichedRoles: string[];
  rung: string;
  [key: string]: any;
}

interface OnboardingWizardProps {
  onComplete: (rung?: string) => void;
}

const STEPS = [
  { id: 1, title: "Roles", required: true },
  { id: 2, title: "Location", required: true },
  { id: 3, title: "Experience", required: true },
  { id: 4, title: "Portals", required: false },
  { id: 5, title: "Superpowers", required: false },
  { id: 6, title: "Compensation", required: false },
  { id: 7, title: "GitHub", required: false },
  { id: 8, title: "Launch", required: true },
];

const STEP_TITLES = [
  "What roles are you looking for?",
  "Where are you located?",
  "Tell us about your experience",
  "Connect your job portals",
  "What are your superpowers?",
  "What compensation are you targeting?",
  "Import from GitHub (optional)",
  "Review and launch",
];

export default function OnboardingWizard({ onComplete }: OnboardingWizardProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [data, setData] = useState<OnboardingData>({
    roles: [],
    locations: [],
    remoteOnly: false,
    experience: "",
    resume: null,
    portals: {},
    archetype: "",
    headline: "",
    superpowers: [],
    targetRange: "",
    currency: "USD",
    minimum: "",
    flexibility: "",
    enrichedSkills: [],
    enrichedRoles: [],
    rung: "free",
  });

  const updateData = useCallback((update: Partial<OnboardingData>) => {
    setData((prev) => ({ ...prev, ...update }));
  }, []);

  const canProceed = () => {
    if (currentStep === 0) return !!data.rung;
    switch (currentStep) {
      case 1:
        return data.roles.length > 0;
      case 2:
        return data.locations.length > 0;
      case 3:
        return !!data.experience;
      case 4:
        return true;
      case 5:
        return data.superpowers.length >= 2;
      case 6:
        return true;
      case 7:
        return true;
      case 8:
        return true;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (currentStep === 0) {
      setCurrentStep(1);
      return;
    }
    if (currentStep < STEPS.length) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentStep === 1) {
      setCurrentStep(0);
      return;
    }
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  const handleComplete = () => {
    onComplete(data.rung);
  };

  const renderStep = () => {
    const commonProps = {
      data,
      onUpdate: updateData,
      onNext: handleNext,
      onBack: handleBack,
    };

    switch (currentStep) {
      case 0:
        return (
          <CompassRung
            value={data.rung}
            onChange={(rung) => updateData({ rung })}
            onSkip={handleSkip}
            onContinue={handleNext}
          />
        );
      case 1:
        return <Step1Roles {...commonProps} />;
      case 2:
        return <Step2Location {...commonProps} />;
      case 3:
        return <Step3Experience {...commonProps} />;
      case 4:
        return <Step4Portals {...commonProps} />;
      case 5:
        return <Step5Superpowers {...commonProps} />;
      case 6:
        return <Step6Compensation {...commonProps} />;
      case 7:
        return <Step7GitHub {...commonProps} />;
      case 8:
        return <Step8Launch {...commonProps} onComplete={handleComplete} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Welcome to Sadhan</h1>
          <p className="text-slate-500">Let&apos;s set up your career profile in a few steps</p>
        </div>

        {currentStep > 0 && (
          <div className="bg-white shadow-sm rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between overflow-x-auto">
              {STEPS.map((step, index) => (
                <div key={step.id} className="flex items-center shrink-0">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all text-sm ${
                        currentStep > step.id
                          ? "bg-indigo-600 text-white"
                          : currentStep === step.id
                          ? "bg-indigo-100 text-indigo-600"
                          : "bg-slate-100 text-slate-400"
                      }`}
                    >
                      {currentStep > step.id ? (
                        <Check className="w-5 h-5" />
                      ) : (
                        step.id
                      )}
                    </div>
                    <span className="text-xs text-slate-500 mt-1 hidden sm:block">{step.title}</span>
                  </div>
                  {index < STEPS.length - 1 && (
                    <div
                      className={`w-6 sm:w-12 h-0.5 mx-1 sm:mx-2 ${
                        currentStep > step.id ? "bg-indigo-600" : "bg-slate-200"
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bg-white shadow-sm rounded-lg p-8">
          {currentStep > 0 && (
            <div className="text-center mb-6">
              <span className="text-indigo-600 text-sm font-medium tracking-wider uppercase">
                Step {currentStep} of {STEPS.length}
              </span>
              <h2 className="text-2xl font-bold text-slate-900 mt-2">
                {STEP_TITLES[currentStep - 1]}
              </h2>
            </div>
          )}
          {renderStep()}
        </div>

        {currentStep > 0 && (
          <div className="flex items-center justify-between mt-6 text-slate-500 text-sm">
            <button
              onClick={handleBack}
              disabled={currentStep <= 1}
              className="flex items-center gap-1 hover:text-slate-900 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </button>
            <span>
              {currentStep === 1 && "* Required"}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
