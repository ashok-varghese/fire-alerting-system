import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { MapPin, Navigation, AlertCircle } from "lucide-react";

export function LocationAccessPage() {
  const navigate = useNavigate();
  const [locationStatus, setLocationStatus] = useState<"idle" | "requesting" | "granted" | "denied">("idle");
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const requestLocation = () => {
    setLocationStatus("requesting");
    setErrorMessage("");
    
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          setLocationStatus("granted");
        },
        (error) => {
          let message = "Unable to access location. ";
          switch (error.code) {
            case error.PERMISSION_DENIED:
              message += "Permission denied. Please allow location access in your browser settings.";
              break;
            case error.POSITION_UNAVAILABLE:
              message += "Location information unavailable.";
              break;
            case error.TIMEOUT:
              message += "Location request timed out.";
              break;
            default:
              message += "An unknown error occurred.";
          }
          setErrorMessage(message);
          setLocationStatus("denied");
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    } else {
      setErrorMessage("Geolocation is not supported by your browser.");
      setLocationStatus("denied");
    }
  };

  const handleContinue = () => {
    navigate("/onboarding/profile");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8 shadow-2xl border-0">
        <div className="space-y-6">
          <div className="text-center">
            <div className="inline-flex p-4 bg-red-100 rounded-full mb-4">
              <MapPin className="size-12 text-red-600" />
            </div>
            <h2 className="text-2xl text-gray-900">Enable Location Access</h2>
            <p className="text-gray-600 mt-2">
              We need your location to send emergency alerts to the nearest fire station
            </p>
          </div>

          {locationStatus === "idle" && (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex gap-3">
                  <AlertCircle className="size-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-blue-900">
                    <p className="font-medium mb-1">Why do we need this?</p>
                    <ul className="space-y-1 text-blue-800">
                      <li>• Automatic location sharing in emergencies</li>
                      <li>• Faster response from nearest fire station</li>
                      <li>• Accurate incident mapping</li>
                    </ul>
                  </div>
                </div>
              </div>

              <Button
                onClick={requestLocation}
                className="w-full bg-red-600 hover:bg-red-700"
              >
                <Navigation className="size-5 mr-2" />
                Allow Location Access
              </Button>

              <Button
                onClick={handleContinue}
                variant="outline"
                className="w-full"
              >
                Skip for Now
              </Button>
            </div>
          )}

          {locationStatus === "requesting" && (
            <div className="text-center py-8">
              <div className="animate-spin inline-block size-12 border-4 border-red-200 border-t-red-600 rounded-full mb-4" />
              <p className="text-gray-600">Requesting location access...</p>
            </div>
          )}

          {locationStatus === "granted" && (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center gap-3 text-green-900">
                  <div className="size-8 bg-green-600 rounded-full flex items-center justify-center">
                    <svg className="size-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-medium">Location Access Granted</p>
                    <p className="text-sm text-green-700">
                      Lat: {location?.lat.toFixed(6)}, Lng: {location?.lng.toFixed(6)}
                    </p>
                  </div>
                </div>
              </div>

              <Button
                onClick={handleContinue}
                className="w-full bg-red-600 hover:bg-red-700"
              >
                Continue to Profile Setup
              </Button>
            </div>
          )}

          {locationStatus === "denied" && (
            <div className="space-y-4">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex gap-3">
                  <AlertCircle className="size-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-yellow-900">
                    <p className="font-medium mb-1">Location Access Denied</p>
                    <p className="text-yellow-800">
                      {errorMessage || "You can enable it later in your browser settings or device preferences."}
                    </p>
                  </div>
                </div>
              </div>

              <Button
                onClick={requestLocation}
                variant="outline"
                className="w-full"
              >
                Try Again
              </Button>

              <Button
                onClick={handleContinue}
                className="w-full bg-red-600 hover:bg-red-700"
              >
                Continue Without Location
              </Button>
            </div>
          )}

          <div className="text-center">
            <p className="text-xs text-gray-500">
              Your location data is only used for emergency services and is never shared without your consent.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}