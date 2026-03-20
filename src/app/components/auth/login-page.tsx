import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Card } from "../ui/card";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Label } from "../ui/label";
import { Flame, Mail, Lock } from "lucide-react";

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const formData = new URLSearchParams();
      formData.append("username", email);
      formData.append("password", password);

      const response = await fetch("http://localhost:8000/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Login failed");
      }

      const data = await response.json();
      localStorage.setItem("token", data.access_token);
      localStorage.setItem("role", data.role);
      localStorage.setItem("user_id", data.user_id);
      
      if (data.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/user/dashboard");
      }
    } catch (error: any) {
      alert(`Error during login: ${error.message}`);
    }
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
            <img
              src="https://images.unsplash.com/photo-1757343442316-190188dece81?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmaXJlJTIwZW1lcmdlbmN5JTIwZmlyZWZpZ2h0ZXJ8ZW58MXx8fHwxNzcwNzEyOTc0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
              alt="Fire Emergency"
              className="w-full h-[400px] object-cover rounded-2xl shadow-xl"
            />
            <p className="text-gray-700 text-lg">
              Quick emergency reporting to save lives and property
            </p>
          </div>
        </div>

        {/* Right side - Login Form */}
        <Card className="p-8 shadow-2xl border-0">
          <div className="space-y-6">
            <div className="text-center md:text-left">
              <div className="md:hidden flex items-center justify-center gap-2 mb-4">
                <div className="p-2 bg-red-600 rounded-lg">
                  <Flame className="size-6 text-white" />
                </div>
                <h1 className="text-2xl text-gray-900">Fire Alert</h1>
              </div>
              <h2 className="text-2xl text-gray-900">Welcome Back</h2>
              <p className="text-gray-600 mt-2">Sign in to your account</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-gray-400" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-gray-400" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="rounded border-gray-300" />
                  <span className="text-gray-600">Remember me</span>
                </label>
                <button type="button" className="text-red-600 hover:text-red-700">
                  Forgot password?
                </button>
              </div>

              <Button type="submit" className="w-full bg-red-600 hover:bg-red-700">
                Sign In
              </Button>
            </form>

            <div className="text-center text-sm text-gray-600">
              Don't have an account?{" "}
              <Link to="/signup" className="text-red-600 hover:text-red-700 font-medium">
                Sign up
              </Link>
            </div>

            {/* <div className="pt-4 border-t border-gray-200">
              <p className="text-xs text-gray-500 text-center">
                For admin access, use an email containing "admin"
              </p>
            </div> */}
          </div>
        </Card>
      </div>
    </div>
  );
}
