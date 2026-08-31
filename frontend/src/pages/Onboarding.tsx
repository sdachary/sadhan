
import { useNavigate } from "react-router-dom";
import OnboardingWizard from "@/components/onboarding/OnboardingWizard";

export default function OnboardingPage() {
  const navigate = useNavigate();

  const handleComplete = (rung?: string) => {
    if (rung === "byok" || rung === "byoc") {
      navigate("/settings");
    } else {
      navigate("/dashboard");
    }
  };

  return <OnboardingWizard onComplete={handleComplete} />;
}