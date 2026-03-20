import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { User, MapPin, Home, Edit2, Save } from "lucide-react";

export function ProfileSetupPage() {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(true);
  const [profile, setProfile] = useState({
    fullName: "John Doe",
    phone: "+1 234 567 8900",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    emergencyContact: "",
    emergencyPhone: "",
    additionalInfo: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  const handleSave = () => {
    setIsEditing(false);
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleContinue = () => {
    navigate("/user/dashboard");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-3xl p-8 shadow-2xl border-0">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl text-gray-900">Complete Your Profile</h2>
              <p className="text-gray-600 mt-1">
                Help us serve you better in emergencies
              </p>
            </div>
            {!isEditing ? (
              <Button
                onClick={handleEdit}
                variant="outline"
                className="gap-2"
              >
                <Edit2 className="size-4" />
                Edit
              </Button>
            ) : (
              <Button
                onClick={handleSave}
                className="gap-2 bg-green-600 hover:bg-green-700"
              >
                <Save className="size-4" />
                Save
              </Button>
            )}
          </div>

          <div className="space-y-6">
            {/* Personal Information */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-gray-900">
                <User className="size-5" />
                <h3 className="font-medium">Personal Information</h3>
              </div>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    name="fullName"
                    value={profile.fullName}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    name="phone"
                    value={profile.phone}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                </div>
              </div>
            </div>

            {/* Address Information */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-gray-900">
                <Home className="size-5" />
                <h3 className="font-medium">Address Information</h3>
              </div>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="address">Street Address</Label>
                  <Input
                    id="address"
                    name="address"
                    placeholder="123 Main Street"
                    value={profile.address}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      name="city"
                      placeholder="City"
                      value={profile.city}
                      onChange={handleChange}
                      disabled={!isEditing}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="state">State</Label>
                    <Input
                      id="state"
                      name="state"
                      placeholder="State"
                      value={profile.state}
                      onChange={handleChange}
                      disabled={!isEditing}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="zipCode">ZIP Code</Label>
                    <Input
                      id="zipCode"
                      name="zipCode"
                      placeholder="12345"
                      value={profile.zipCode}
                      onChange={handleChange}
                      disabled={!isEditing}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Emergency Contact */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-gray-900">
                <MapPin className="size-5" />
                <h3 className="font-medium">Emergency Contact</h3>
              </div>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="emergencyContact">Contact Name</Label>
                  <Input
                    id="emergencyContact"
                    name="emergencyContact"
                    placeholder="Contact person name"
                    value={profile.emergencyContact}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="emergencyPhone">Contact Phone</Label>
                  <Input
                    id="emergencyPhone"
                    name="emergencyPhone"
                    placeholder="+1 234 567 8900"
                    value={profile.emergencyPhone}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                </div>
              </div>
            </div>

            {/* Additional Information */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="additionalInfo">Additional Information (Optional)</Label>
                <p className="text-sm text-gray-500 mt-1">
                  Any medical conditions, disabilities, or special needs we should know about
                </p>
              </div>
              <Textarea
                id="additionalInfo"
                name="additionalInfo"
                placeholder="E.g., mobility issues, elderly residents, pets in home..."
                value={profile.additionalInfo}
                onChange={handleChange}
                disabled={!isEditing}
                rows={4}
              />
            </div>
          </div>

          <div className="pt-4 border-t border-gray-200">
            <Button
              onClick={handleContinue}
              className="w-full bg-red-600 hover:bg-red-700"
              disabled={isEditing}
            >
              Continue to Dashboard
            </Button>
            {isEditing && (
              <p className="text-sm text-amber-600 text-center mt-2">
                Please save your profile before continuing
              </p>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
