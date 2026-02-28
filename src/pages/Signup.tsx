import { useState, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import { UserPlus, Mail, Lock, Eye, EyeOff, User, GraduationCap } from "lucide-react";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function Signup() {
  const navigate = useNavigate();
  const { signUp, universities } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [university, setUniversity] = useState("");
  const [universitySearch, setUniversitySearch] = useState("");
  const [showUniversityDropdown, setShowUniversityDropdown] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const filteredUniversities = useMemo(() => {
    if (!universitySearch) return universities;
    const search = universitySearch.toLowerCase();
    return universities.filter(
      (u) => u.name.toLowerCase().includes(search) || u.shortName.toLowerCase().includes(search)
    );
  }, [universities, universitySearch]);

  const handleSelectUniversity = (uniName: string) => {
    setUniversity(uniName);
    setUniversitySearch(uniName);
    setShowUniversityDropdown(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !email || !password || !university) {
      toast({
        title: "Missing Fields",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    if (password.length < 6) {
      toast({
        title: "Weak Password",
        description: "Password must be at least 6 characters long.",
        variant: "destructive",
      });
      return;
    }

    if (password !== confirmPassword) {
      toast({
        title: "Password Mismatch",
        description: "Passwords do not match.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const finalUniversity = university || universitySearch;
      await signUp(email, password, name, finalUniversity);
      toast({
        title: "Account Created!",
        description: "Welcome to PaperEase!",
      });
      navigate("/profile");
    } catch (error: any) {
      console.error("Signup error:", error);
      let message = "Failed to create account. Please try again.";
      if (error.code === "auth/email-already-in-use") {
        message = "An account with this email already exists.";
      } else if (error.code === "auth/invalid-email") {
        message = "Invalid email address.";
      } else if (error.code === "auth/weak-password") {
        message = "Password is too weak. Use at least 6 characters.";
      } else if (error.code === "auth/too-many-requests") {
        message = "Too many attempts. Please wait a bit and try again.";
      } else if (error.code === "auth/email-not-confirmed") {
        message = "Email confirmation is enabled in Supabase. Disable it to allow direct login.";
      }
      toast({
        title: "Signup Failed",
        description: message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-8">
      <Header />

      <main className="px-4 py-6 max-w-lg mx-auto">
        <Card className="border-border/50">
          <CardHeader className="text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <UserPlus className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">Create Account</CardTitle>
            <CardDescription>
              Join PaperEase to upload and share past papers
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="name"
                    type="text"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="university">University / College</Label>
                <div className="relative">
                  <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
                  <Input
                    id="university"
                    type="text"
                    placeholder="Search or type your university..."
                    value={universitySearch}
                    onChange={(e) => {
                      setUniversitySearch(e.target.value);
                      setUniversity("");
                      setShowUniversityDropdown(true);
                    }}
                    onFocus={() => setShowUniversityDropdown(true)}
                    className="pl-10"
                  />
                  {showUniversityDropdown && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-md shadow-lg z-50">
                      <ScrollArea className="h-48">
                        {filteredUniversities.length > 0 ? (
                          <div className="p-1">
                            {filteredUniversities.map((uni) => (
                              <button
                                key={uni.id}
                                type="button"
                                onClick={() => handleSelectUniversity(uni.name)}
                                className="w-full text-left px-3 py-2 text-sm hover:bg-muted rounded-sm transition-colors"
                              >
                                <span className="font-medium">{uni.name}</span>
                                <span className="text-muted-foreground ml-2">({uni.shortName})</span>
                              </button>
                            ))}
                          </div>
                        ) : (
                          <div className="p-3 text-center text-sm text-muted-foreground">
                            <p>No university found.</p>
                            <p className="text-xs mt-1">Your university will be added when you sign up!</p>
                          </div>
                        )}
                      </ScrollArea>
                      <button
                        type="button"
                        onClick={() => setShowUniversityDropdown(false)}
                        className="w-full p-2 text-xs text-muted-foreground hover:bg-muted border-t border-border"
                      >
                        Close
                      </button>
                    </div>
                  )}
                </div>
                {universitySearch && !university && (
                  <p className="text-xs text-muted-foreground">
                    Tip: If your university isn't listed, just type it in - it will be added automatically!
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="pl-10 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Creating Account..." : "Create Account"}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link to="/login" className="text-primary hover:underline font-medium">
                  Sign In
                </Link>
              </p>
            </div>

            <div className="mt-4 text-center">
              <Link to="/browse" className="text-sm text-muted-foreground hover:text-foreground">
                Continue browsing without an account {"->"}
              </Link>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
