import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Card } from "../ui/card";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Label } from "../ui/label";
import { Flame, Mail, Lock, User, Phone, MapPin, Navigation } from "lucide-react";

export function SignupPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    location: "",
    password: "",
    confirmPassword: "",
  });
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    setIsGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setFormData((prev) => ({
          ...prev,
          location: `${latitude}, ${longitude}`,
        }));
        setIsGettingLocation(false);
      },
      (error) => {
        alert(`Error getting location: ${error.message}`);
        setIsGettingLocation(false);
      }
    );
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match");
      return;
    }
    try {
      const response = await fetch("http://localhost:8000/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          full_name: formData.fullName,
          phone: formData.phone,
          location_data: formData.location,
          role: "user"
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Signup failed");
      }

      // Automatically log them in after signup might be nice, or just redirect to login
      navigate("/login");
    } catch (error: any) {
      alert(`Error during signup: ${error.message}`);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-6xl grid md:grid-cols-2 gap-8 items-center">
        {/* Left side - Branding */}
        <div className="hidden md:block">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-red-600 rounded-xl">
                <Flame className="size-10 text-white" />
              </div>
              <div>
                <h1 className="text-3xl text-gray-900">Fire Alert System</h1>
                <p className="text-gray-600">Emergency Response Platform</p>
              </div>
            </div>
            <div className="bg-gradient-to-br from-red-600 to-orange-600 p-8 rounded-2xl text-white shadow-xl">
              <h3 className="text-2xl mb-4">Why Register?</h3>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <div className="p-1 bg-white/20 rounded-full mt-1">
                    <div className="size-2 bg-white rounded-full" />
                  </div>
                  <span>Instant emergency alert to fire department</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="p-1 bg-white/20 rounded-full mt-1">
                    <div className="size-2 bg-white rounded-full" />
                  </div>
                  <span>Real-time location tracking for faster response</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="p-1 bg-white/20 rounded-full mt-1">
                    <div className="size-2 bg-white rounded-full" />
                  </div>
                  <span>Receive important safety alerts and updates</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="p-1 bg-white/20 rounded-full mt-1">
                    <div className="size-2 bg-white rounded-full" />
                  </div>
                  <span>Track your emergency request status</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Right side - Signup Form */}
        <Card className="p-8 shadow-2xl border-0">
          <div className="space-y-6">
            <div className="text-center md:text-left">
              <div className="md:hidden flex items-center justify-center gap-2 mb-4">
                <div className="p-2 bg-red-600 rounded-lg">
                  <Flame className="size-6 text-white" />
                </div>
                <h1 className="text-2xl text-gray-900">Fire Alert</h1>
              </div>
              <h2 className="text-2xl text-gray-900">Create Account</h2>
              <p className="text-gray-600 mt-2">Join our emergency response network</p>
            </div>

            <form onSubmit={handleSignup} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-gray-400" />
                  <Input
                    id="fullName"
                    name="fullName"
                    type="text"
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={handleChange}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-gray-400" />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-gray-400" />
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder="Enter your phone number"
                    value={formData.phone}
                    onChange={handleChange}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Location / Address</Label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-gray-400" />
                    <Input
                      id="location"
                      name="location"
                      type="text"
                      placeholder="Enter your location"
                      value={formData.location}
                      onChange={handleChange}
                      className="pl-10"
                      required
                    />
                  </div>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={handleGetLocation}
                    disabled={isGettingLocation}
                    className="shrink-0"
                    title="Get Current Location"
                  >
                    <Navigation className={`size-5 ${isGettingLocation ? 'animate-pulse text-red-600' : 'text-gray-600'}`} />
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-gray-400" />
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="Create a password"
                    value={formData.password}
                    onChange={handleChange}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-gray-400" />
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div className="flex items-start gap-2 text-sm">
                <input type="checkbox" className="rounded border-gray-300 mt-1" required />
                <span className="text-gray-600">
                  I agree to the Terms of Service and Privacy Policy
                </span>
              </div>

              <Button type="submit" className="w-full bg-red-600 hover:bg-red-700">
                Create Account
              </Button>
            </form>

            <div className="text-center text-sm text-gray-600">
              Already have an account?{" "}
              <Link to="/login" className="text-red-600 hover:text-red-700 font-medium">
                Sign in
              </Link>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
