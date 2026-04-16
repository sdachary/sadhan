"use client";

import { useState, useCallback } from "react";
import { ChevronLeft, Check } from "lucide-react";
import Step1Roles from "./Step1Roles";
import Step2Location from "./Step2Location";
import Step3Experience from "./Step3Experience";
import Step4Portals from "./Step4Portals";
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
  [key: string]: any;
}

interface OnboardingWizardProps {
  onComplete: () => void;
}

const STEPS = [
  { id: 1, title: "Roles", required: true },
  { id: 2, title: "Location", required: true },
  { id: 3, title: "Experience", required: true },
  { id: 4, title: "Portals", required: false },
  { id: 5, title: "Launch", required: true },
];

const STEP_TITLES = [
  "What roles are you looking for?",
  "Where are you located?",
  "Tell us about your experience",
  "Connect your job portals",
  "Review and launch",
];

export default function OnboardingWizard({ onComplete }: OnboardingWizardProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [data, setData] = useState<OnboardingData>({
    roles: [],
    locations: [],
    remoteOnly: false,
    experience: "",
    resume: null,
    portals: {},
  });

  const updateData = useCallback((update: Partial<OnboardingData>) => {
    setData((prev) => ({ ...prev, ...update }));
  }, []);

  const canProceed = () => {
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
        return true;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (currentStep < STEPS.length) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleComplete = () => {
    onComplete();
  };

  const renderStep = () => {
    const commonProps = {
      data,
      onUpdate: updateData,
      onNext: handleNext,
      onBack: handleBack,
    };

    switch (currentStep) {
      case 1:
        return <Step1Roles {...commonProps} />;
      case 2:
        return <Step2Location {...commonProps} />;
      case 3:
        return <Step3Experience {...commonProps} />;
      case 4:
        return <Step4Portals {...commonProps} />;
      case 5:
        return <Step8Launch {...commonProps} onComplete={handleComplete} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Welcome to Unnati</h1>
          <p className="text-white/60">Let&apos;s set up your job hunt in a few simple steps</p>
        </div>

        <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/10 p-4 mb-6">
          <div className="flex items-center justify-between">
            {STEPS.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all ${
                      currentStep > step.id
                        ? "bg-green-500 text-white"
                        : currentStep === step.id
                        ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white ring-4 ring-amber-500/30"
                        : "bg-white/10 text-white/50 border border-white/20"
                    }`}
                  >
                    {currentStep > step.id ? (
                      <Check className="w-5 h-5" />
                    ) : (
                      step.id
                    )}
                  </div>
                  <span className="text-xs text-white/60 mt-1 hidden sm:block">{step.title}</span>
                </div>
                {index < STEPS.length - 1 && (
                  <div
                    className={`w-8 sm:w-16 h-0.5 mx-1 sm:mx-2 ${
                      currentStep > step.id ? "bg-green-500" : "bg-white/20"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/10 p-8">
          <div className="text-center mb-6">
            <span className="text-amber-400 text-sm font-medium uppercase tracking-wider">
              Step {currentStep} of {STEPS.length}
            </span>
            <h2 className="text-2xl font-bold text-white mt-2">
              {STEP_TITLES[currentStep - 1]}
            </h2>
          </div>
          {renderStep()}
        </div>

        <div className="flex items-center justify-between mt-6 text-white/60 text-sm">
          <button
            onClick={handleBack}
            disabled={currentStep === 1}
            className="flex items-center gap-1 hover:text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>
          <span>
            {currentStep === 1 && "* Required"}
          </span>
        </div>
      </div>
    </div>
  );
}