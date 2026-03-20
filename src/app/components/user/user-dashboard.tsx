import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { AlertTriangle, Bell, LogOut, User, Menu, X, Clock, MapPin, CheckCircle2 } from "lucide-react";

const mockAlerts = [
  {
    id: 1,
    title: "Fire Safety Drill",
    message: "Scheduled fire safety drill on Feb 15, 2026 at 10:00 AM",
    timestamp: "2 hours ago",
    priority: "info",
  },
  {
    id: 2,
    title: "Weather Alert",
    message: "High fire risk due to dry conditions. Please be cautious.",
    timestamp: "1 day ago",
    priority: "warning",
  },
  {
    id: 3,
    title: "System Maintenance",
    message: "Our system will undergo maintenance on Feb 12, 2026 from 2-4 AM",
    timestamp: "3 days ago",
    priority: "info",
  },
];

// Mock reports removed, using real data from backend

export function UserDashboard() {
  const navigate = useNavigate();
  const [showEmergencyDialog, setShowEmergencyDialog] = useState(false);
  const [emergencyReported, setEmergencyReported] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [userData, setUserData] = useState<any>(null);
  const [alerts, setAlerts] = useState<any[]>(mockAlerts);
  const [reports, setReports] = useState<any[]>([]);
  const [currentLocation, setCurrentLocation] = useState<string>("");
  const [currentCoordinates, setCurrentCoordinates] = useState<string>("");
  const [isLocating, setIsLocating] = useState(false);

  const fetchReports = async (token: string) => {
    try {
      const res = await fetch("http://localhost:8000/operations/me", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const formatted = data.map((op: any) => ({
          id: op.id,
          type: op.type,
          location: op.location,
          status: op.status,
          timestamp: new Date(op.reported_at).toLocaleString(),
          respondingUnit: op.assigned_unit,
        }));
        setReports(formatted);
      }
    } catch (err) {
      console.error("Failed to fetch reports", err);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    const fetchUserAndNotifications = async () => {
      try {
        const userRes = await fetch("http://localhost:8000/users/me", {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        if (userRes.ok) {
          const user = await userRes.json();
          setUserData(user);
        } else {
          localStorage.removeItem("token");
          navigate("/login");
        }

        const notifRes = await fetch("http://localhost:8000/notifications", {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        if (notifRes.ok) {
          const notifs = await notifRes.json();
          // Map backend notifications to the frontend format or just use them
          const formattedAlerts = notifs.map((n: any) => ({
            id: n.id,
            title: "Notification",
            message: n.message,
            timestamp: new Date(n.created_at).toLocaleString(),
            priority: "info"
          }));
          if (formattedAlerts.length > 0) {
            setAlerts(formattedAlerts);
          }
        }

        await fetchReports(token);
      } catch (err) {
        console.error("Failed to fetch data", err);
      }
    };

    fetchUserAndNotifications();
  }, [navigate]);

  const handleEmergencyClick = () => {
    setShowEmergencyDialog(true);
    setIsLocating(true);
    setCurrentLocation(userData?.location_data || "Locating...");

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          setCurrentCoordinates(`${latitude}, ${longitude}`);
          
          try {
            // Reverse geocoding using Nominatim
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
            if (res.ok) {
              const data = await res.json();
              setCurrentLocation(data.display_name);
            } else {
              setCurrentLocation(`Lat: ${latitude.toFixed(4)}, Lon: ${longitude.toFixed(4)}`);
            }
          } catch (error) {
            console.error("Geocoding failed", error);
            setCurrentLocation(`Lat: ${latitude.toFixed(4)}, Lon: ${longitude.toFixed(4)}`);
          } finally {
            setIsLocating(false);
          }
        },
        (error) => {
          console.error("Error getting location", error);
          setCurrentLocation(userData?.location_data || "Location Unknown");
          setIsLocating(false);
        },
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      );
    } else {
      setCurrentLocation(userData?.location_data || "Geolocation not supported");
      setIsLocating(false);
    }
  };

  const confirmEmergency = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const res = await fetch("http://localhost:8000/operations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          type: "Fire Emergency",
          location: currentLocation || userData?.location_data || "Unknown Location",
          coordinates: currentCoordinates || null,
          priority: "high"
        })
      });

      if (res.ok) {
        setEmergencyReported(true);
        fetchReports(token);
        setTimeout(() => {
          setShowEmergencyDialog(false);
          setEmergencyReported(false);
        }, 3000);
      } else {
        alert("Failed to report emergency");
      }
    } catch (err) {
      console.error("Error reporting emergency", err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("user_id");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-600 rounded-lg">
                <AlertTriangle className="size-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl text-gray-900">Fire Alert System</h1>
                <p className="text-xs text-gray-600">User Dashboard</p>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-4">
              <Button variant="ghost" className="gap-2" onClick={() => navigate("/user/notifications")}>
                <Bell className="size-5" />
                <Badge className="bg-red-600 text-white">{alerts.length}</Badge>
              </Button>
              <Button variant="ghost" className="gap-2" onClick={() => navigate("/user/profile")}>
                <User className="size-5" />
                <span>{userData?.full_name || "User"}</span>
              </Button>
              <Button onClick={handleLogout} variant="outline" className="gap-2">
                <LogOut className="size-5" />
                Logout
              </Button>
            </div>

            <Button
              variant="ghost"
              className="md:hidden"
              onClick={() => setShowMenu(!showMenu)}
            >
              {showMenu ? <X className="size-6" /> : <Menu className="size-6" />}
            </Button>
          </div>

          {showMenu && (
            <div className="md:hidden py-4 space-y-2 border-t border-gray-200">
              <Button variant="ghost" className="w-full justify-start gap-2" onClick={() => navigate("/user/notifications")}>
                <Bell className="size-5" />
                Notifications
                <Badge className="bg-red-600 text-white ml-auto">3</Badge>
              </Button>
              <Button variant="ghost" className="w-full justify-start gap-2" onClick={() => navigate("/user/profile")}>
                <User className="size-5" />
                Profile
              </Button>
              <Button onClick={handleLogout} variant="outline" className="w-full justify-start gap-2">
                <LogOut className="size-5" />
                Logout
              </Button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Emergency Button - Featured */}
          <div className="lg:col-span-2">
            <Card className="p-8 border-0 shadow-xl bg-gradient-to-br from-red-600 to-orange-600 text-white">
              <div className="space-y-6">
                <div>
                  <h2 className="text-3xl mb-2">Emergency Alert</h2>
                  <p className="text-red-100">
                    Press the button below to immediately alert the fire department
                  </p>
                </div>

                <Button
                  onClick={handleEmergencyClick}
                  size="lg"
                  className="w-full h-32 text-2xl bg-white text-red-600 hover:bg-red-50 shadow-2xl"
                >
                  <AlertTriangle className="size-12 mr-4" />
                  REPORT EMERGENCY
                </Button>

                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                  <p className="text-sm text-white/90">
                    <strong>What happens next:</strong><br />
                    1. Your location will be sent to the nearest fire station<br />
                    2. Emergency responders will be dispatched<br />
                    3. You'll receive real-time updates on response status
                  </p>
                </div>
              </div>
            </Card>

            {/* Recent Reports */}
            <Card className="mt-6 p-6 border-0 shadow-lg">
              <h3 className="text-xl text-gray-900 mb-4">My Emergency Reports</h3>
              <div className="space-y-4">
                {reports.length === 0 && (
                  <p className="text-gray-500 text-sm">No emergency reports found.</p>
                )}
                {reports.map((report) => (
                  <div
                    key={report.id}
                    className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className={`p-2 rounded-full ${
                      report.status === "in-progress" || report.status === "assigned" ? "bg-yellow-100" : report.status === "new" ? "bg-blue-100" : "bg-green-100"
                    }`}>
                      {report.status === "completed" ? (
                        <CheckCircle2 className="size-5 text-green-600" />
                      ) : (
                        <Clock className={`size-5 ${report.status === "new" ? "text-blue-600" : "text-yellow-600"}`} />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="font-medium text-gray-900">{report.type}</h4>
                          <p className="text-sm text-gray-600 flex items-center gap-1 mt-1">
                            <MapPin className="size-3" />
                            {report.location}
                          </p>
                        </div>
                        <Badge className={
                          report.status === "completed"
                            ? "bg-green-100 text-green-800"
                            : report.status === "new" ? "bg-blue-100 text-blue-800" : "bg-yellow-100 text-yellow-800"
                        }>
                          {report.status}
                        </Badge>
                      </div>
                      <div className="mt-2 text-xs text-gray-500">
                        <span>{report.timestamp}</span>
                        <span className="mx-2">•</span>
                        <span>Unit: {report.respondingUnit}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Alerts Sidebar */}
          <div className="space-y-6">
            <Card className="p-6 border-0 shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl text-gray-900">Department Alerts</h3>
                <Badge className="bg-red-600 text-white">{alerts.length}</Badge>
              </div>

              <div className="space-y-3">
                {alerts.map((alert) => (
                  <div
                    key={alert.id}
                    className={`p-4 rounded-lg border-l-4 ${
                      alert.priority === "warning"
                        ? "bg-amber-50 border-amber-500"
                        : "bg-blue-50 border-blue-500"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <Bell className={`size-5 flex-shrink-0 mt-0.5 ${
                        alert.priority === "warning" ? "text-amber-600" : "text-blue-600"
                      }`} />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-gray-900 text-sm">
                          {alert.title}
                        </h4>
                        <p className="text-sm text-gray-600 mt-1">
                          {alert.message}
                        </p>
                        <p className="text-xs text-gray-500 mt-2">
                          {alert.timestamp}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <Button variant="outline" className="w-full mt-4" onClick={() => navigate("/user/notifications")}>
                View All Alerts
              </Button>
            </Card>

            {/* Quick Stats */}
            <Card className="p-6 border-0 shadow-lg">
              <h3 className="text-lg text-gray-900 mb-4">Quick Stats</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Total Reports</span>
                  <span className="font-medium text-gray-900">{reports.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Active</span>
                  <span className="font-medium text-yellow-600">{reports.filter(r => r.status !== "completed").length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Completed</span>
                  <span className="font-medium text-green-600">{reports.filter(r => r.status === "completed").length}</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </main>

      {/* Emergency Dialog */}
      {showEmergencyDialog && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md p-6 border-0 shadow-2xl">
            {!emergencyReported ? (
              <div className="space-y-6">
                <div className="text-center">
                  <div className="inline-flex p-4 bg-red-100 rounded-full mb-4">
                    <AlertTriangle className="size-12 text-red-600" />
                  </div>
                  <h3 className="text-2xl text-gray-900 mb-2">Confirm Emergency</h3>
                  <p className="text-gray-600">
                    Are you sure you want to report an emergency? This will immediately alert the fire department.
                  </p>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-sm">
                  <p className="text-gray-700"><strong>Your Location:</strong> {currentLocation}</p>
                  <p className="text-gray-700"><strong>Nearest Station:</strong> Finding closest unit...</p>
                  <p className="text-gray-700"><strong>Estimated Response:</strong> Dependent on location</p>
                </div>

                <div className="flex gap-3">
                  <Button
                    onClick={() => setShowEmergencyDialog(false)}
                    variant="outline"
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={confirmEmergency}
                    disabled={isLocating}
                    className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-50"
                  >
                    {isLocating ? "Getting Location..." : "Confirm Emergency"}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-6 text-center py-8">
                <div className="inline-flex p-4 bg-green-100 rounded-full">
                  <CheckCircle2 className="size-12 text-green-600" />
                </div>
                <div>
                  <h3 className="text-2xl text-gray-900 mb-2">Emergency Reported</h3>
                  <p className="text-gray-600">
                    Fire department has been alerted. Help is on the way!
                  </p>
                </div>
                <div className="animate-pulse text-red-600 font-medium">
                  Response team dispatched...
                </div>
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}