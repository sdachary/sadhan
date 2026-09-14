
import { useState } from "react";
import { X, MapPin, Building2 } from "lucide-react";

const POPULAR_CITIES = [
  { id: "bangalore", name: "Bangalore", region: "Karnataka" },
  { id: "mumbai", name: "Mumbai", region: "Maharashtra" },
  { id: "delhi", name: "Delhi", region: "Delhi NCR" },
  { id: "pune", name: "Pune", region: "Maharashtra" },
  { id: "hyderabad", name: "Hyderabad", region: "Telangana" },
  { id: "chennai", name: "Chennai", region: "Tamil Nadu" },
];

interface City {
  id: string;
  name: string;
  region: string;
}

interface StepProps {
  data: { locations: string[]; remoteOnly: boolean };
  onUpdate: (data: { locations: string[]; remoteOnly: boolean }) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function Step2Location({ data, onUpdate, onNext, onBack }: StepProps) {
  const [customCity, setCustomCity] = useState("");
  const locations = data.locations || [];
  const remoteOnly = data.remoteOnly || false;

  const addLocation = (location: string) => {
    const trimmed = location.trim();
    if (trimmed && !locations.includes(trimmed)) {
      onUpdate({ locations: [...locations, trimmed], remoteOnly });
    }
  };

  const removeLocation = (location: string) => {
    onUpdate({
      locations: locations.filter((l) => l !== location),
      remoteOnly,
    });
  };

  const toggleCity = (city: City) => {
    const cityFull = `${city.name}, ${city.region}`;
    if (locations.includes(cityFull)) {
      removeLocation(cityFull);
    } else {
      addLocation(cityFull);
    }
  };

  const toggleRemoteOnly = () => {
    const newRemoteOnly = !remoteOnly;
    if (newRemoteOnly) {
      onUpdate({ locations: ["Remote"], remoteOnly: true });
    } else {
      onUpdate({ locations: locations.filter((l) => l !== "Remote"), remoteOnly: false });
    }
  };

  const isSelected = (city: City) => {
    return locations.includes(`${city.name}, ${city.region}`);
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3 p-4 rounded-lg bg-slate-50">
        <div className="p-2 rounded-lg bg-indigo-100">
          <Building2 className="w-5 h-5 text-indigo-600" />
        </div>
        <div className="flex-1">
          <p className="text-slate-900 font-medium">Remote Only</p>
          <p className="text-slate-500 text-sm">Work from anywhere</p>
        </div>
        <button
          onClick={toggleRemoteOnly}
          aria-label="Toggle remote only"
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
            remoteOnly ? "bg-indigo-600" : "bg-slate-300"
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              remoteOnly ? "translate-x-6" : "translate-x-1"
            }`}
          />
        </button>
      </div>

      {!remoteOnly && (
        <>
          {locations.length > 0 && (
            <div className="flex flex-wrap gap-2 p-4 bg-slate-50 rounded-lg">
              {locations.map((location) => (
                <span
                  key={location}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span className="text-sm font-medium">{location}</span>
                  <button
                    onClick={() => removeLocation(location)}
                    className="p-0.5 rounded-full hover:bg-indigo-100 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}

          <div>
            <p className="block text-sm font-medium text-slate-700 mb-3">
              Popular Cities
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {POPULAR_CITIES.map((city) => (
                <button
                  key={city.id}
                  onClick={() => toggleCity(city)}
                  className={`px-4 py-3 rounded-lg transition-all text-left ${
                    isSelected(city)
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <p className="font-medium">{city.name}</p>
                  <p className="text-xs opacity-80">{city.region}</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="customCity" className="block text-sm font-medium text-slate-700 mb-2">
              Add Custom Location
            </label>
            <input
              id="customCity"
              type="text"
              value={customCity}
              onChange={(e) => setCustomCity(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addLocation(customCity);
                  setCustomCity("");
                }
              }}
              placeholder="e.g., Kolkata, West Bengal"
              className="w-full px-4 py-3 rounded-lg bg-slate-50 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            />
          </div>
        </>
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
          disabled={locations.length === 0}
          className="flex-1 py-3 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
