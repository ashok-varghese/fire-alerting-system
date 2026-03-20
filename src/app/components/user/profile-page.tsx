import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { ArrowLeft, User, MapPin, Phone, Mail, Save, Navigation } from "lucide-react";
import { toast } from "sonner";

export function ProfilePage() {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    emergencyContact: "",
    emergencyPhone: "",
    medicalInfo: "",
  });
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    const fetchProfile = async () => {
      try {
        const response = await fetch("http://localhost:8000/users/me", {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        if (response.ok) {
          const user = await response.json();
          setFormData((prev) => ({
            ...prev,
            fullName: user.full_name || "",
            email: user.email || "",
            phone: user.phone || "",
            address: user.location_data || "", // Mapping location data to address
          }));
        } else {
          localStorage.removeItem("token");
          navigate("/login");
        }
      } catch (err) {
        console.error("Failed to fetch profile", err);
      }
    };

    fetchProfile();
  }, [navigate]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      return;
    }

    setIsGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setFormData((prev) => ({
          ...prev,
          address: `${latitude}, ${longitude}`,
        }));
        toast.success("Location retrieved successfully");
        setIsGettingLocation(false);
      },
      (error) => {
        toast.error(`Error getting location: ${error.message}`);
        setIsGettingLocation(false);
      }
    );
  };

  const handleSave = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const response = await fetch("http://localhost:8000/users/me", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          full_name: formData.fullName,
          phone: formData.phone,
          location_data: formData.address,
        })
      });

      if (response.ok) {
        toast.success("Profile updated successfully!");
        setIsEditing(false);
      } else {
        toast.error("Failed to update profile.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error updating profile.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Button
              onClick={() => navigate("/user/dashboard")}
              variant="ghost"
              className="gap-2"
            >
              <ArrowLeft className="size-5" />
              Back to Dashboard
            </Button>
            <h1 className="text-xl text-gray-900">My Profile</h1>
            <div className="w-32"></div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Profile Header Card */}
          <Card className="p-8 border-0 shadow-lg">
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="p-6 bg-red-100 rounded-full">
                <User className="size-20 text-red-600" />
              </div>
              <div className="flex-1 text-center sm:text-left">
                <h2 className="text-2xl text-gray-900">{formData.fullName}</h2>
                <p className="text-gray-600">{formData.email}</p>
                <div className="flex flex-wrap gap-2 justify-center sm:justify-start mt-4">
                  <Button
                    onClick={() => setIsEditing(!isEditing)}
                    variant={isEditing ? "outline" : "default"}
                    className={isEditing ? "" : "bg-red-600 hover:bg-red-700"}
                  >
                    {isEditing ? "Cancel" : "Edit Profile"}
                  </Button>
                  {isEditing && (
                    <Button onClick={handleSave} className="gap-2 bg-green-600 hover:bg-green-700">
                      <Save className="size-4" />
                      Save Changes
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </Card>

          {/* Personal Information */}
          <Card className="p-6 border-0 shadow-lg">
            <h3 className="text-xl text-gray-900 mb-6">Personal Information</h3>
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="disabled:opacity-70"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="pl-10 disabled:opacity-70"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="pl-10 disabled:opacity-70"
                  />
                </div>
              </div>
            </div>
          </Card>

          {/* Address Information */}
          <Card className="p-6 border-0 shadow-lg">
            <div className="flex items-center gap-2 mb-6">
              <MapPin className="size-5 text-red-600" />
              <h3 className="text-xl text-gray-900">Address Information</h3>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="address">Street Address</Label>
                <div className="flex gap-2">
                  <Input
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="disabled:opacity-70 flex-1"
                  />
                  {isEditing && (
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={handleGetLocation}
                      disabled={isGettingLocation}
                      className="shrink-0"
                      title="Get Current Location"
                    >
                      <Navigation className={`size-4 ${isGettingLocation ? 'animate-pulse text-red-600' : 'text-gray-600'}`} />
                    </Button>
                  )}
                </div>
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="disabled:opacity-70"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state">State</Label>
                  <Input
                    id="state"
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="disabled:opacity-70"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="zipCode">ZIP Code</Label>
                  <Input
                    id="zipCode"
                    name="zipCode"
                    value={formData.zipCode}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="disabled:opacity-70"
                  />
                </div>
              </div>
            </div>
          </Card>

          {/* Emergency Contact */}
          <Card className="p-6 border-0 shadow-lg">
            <h3 className="text-xl text-gray-900 mb-6">Emergency Contact</h3>
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="emergencyContact">Contact Name</Label>
                <Input
                  id="emergencyContact"
                  name="emergencyContact"
                  value={formData.emergencyContact}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="disabled:opacity-70"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="emergencyPhone">Contact Phone</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
                  <Input
                    id="emergencyPhone"
                    name="emergencyPhone"
                    type="tel"
                    value={formData.emergencyPhone}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="pl-10 disabled:opacity-70"
                  />
                </div>
              </div>
            </div>
          </Card>

          {/* Medical Information */}
          <Card className="p-6 border-0 shadow-lg">
            <h3 className="text-xl text-gray-900 mb-6">Medical Information</h3>
            <div className="space-y-2">
              <Label htmlFor="medicalInfo">
                Allergies, Medical Conditions, or Special Notes
              </Label>
              <Textarea
                id="medicalInfo"
                name="medicalInfo"
                value={formData.medicalInfo}
                onChange={handleInputChange}
                disabled={!isEditing}
                className="min-h-24 disabled:opacity-70"
                placeholder="Enter any important medical information that emergency responders should know..."
              />
              <p className="text-sm text-gray-600">
                This information will be shared with emergency responders when you report an emergency.
              </p>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
