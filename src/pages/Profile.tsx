import { User, Settings, HelpCircle, Share2, LogIn, Download, LogOut, GraduationCap } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

export default function Profile() {
  const navigate = useNavigate();
  const { user, userProfile, logout, loading } = useAuth();
  const displayName = userProfile?.name || user?.displayName || "User";
  const displayEmail = userProfile?.email || user?.email || "";
  const displayUniversity = userProfile?.university || "";

  const handleInstall = () => {
    toast({
      title: "Install PaperEase",
      description: "On Android: tap the browser menu → 'Add to Home Screen'. On iOS: tap Share → 'Add to Home Screen'.",
    });
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "PaperEase",
          text: "Access exam past papers easily for Kenyan universities!",
          url: window.location.origin,
        });
      } catch (err) {
        console.log("Share cancelled");
      }
    } else {
      navigator.clipboard.writeText(window.location.origin);
      toast({
        title: "Link Copied",
        description: "App link copied to clipboard.",
      });
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast({
        title: "Logged Out",
        description: "You have been successfully logged out.",
      });
      navigate("/");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to log out. Please try again.",
        variant: "destructive"
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background pb-20">
        <Header />
        <main className="px-4 py-4 max-w-lg mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </main>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header />
      
      <main className="px-4 py-4 max-w-lg mx-auto space-y-4">
        {/* Profile Card */}
        <Card className="border-border/50">
          <CardContent className="p-6">
            <div className="flex flex-col items-center text-center">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <User className="h-10 w-10 text-primary" />
              </div>
              
              {user ? (
                <>
                  <h2 className="font-semibold text-lg text-foreground mb-1">
                    {displayName}
                  </h2>
                  <p className="text-sm text-muted-foreground mb-2">
                    {displayEmail}
                  </p>
                  {displayUniversity && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                      <GraduationCap className="h-4 w-4" />
                      <span>{displayUniversity}</span>
                    </div>
                  )}
                  <Button variant="outline" className="gap-2" onClick={handleLogout}>
                    <LogOut className="h-4 w-4" />
                    Log Out
                  </Button>
                </>
              ) : (
                <>
                  <h2 className="font-semibold text-lg text-foreground mb-1">
                    Guest User
                  </h2>
                  <p className="text-sm text-muted-foreground mb-4">
                    Sign in to upload papers and track your contributions
                  </p>
                  <div className="flex gap-2">
                    <Button 
                      variant="default" 
                      className="gap-2"
                      onClick={() => navigate("/login")}
                    >
                      <LogIn className="h-4 w-4" />
                      Sign In
                    </Button>
                    <Button 
                      variant="outline" 
                      className="gap-2"
                      onClick={() => navigate("/signup")}
                    >
                      Create Account
                    </Button>
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="border-border/50">
          <CardContent className="p-2">
            <button 
              onClick={handleInstall}
              className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors"
            >
              <div className="p-2 rounded-lg bg-primary/10">
                <Download className="h-5 w-5 text-primary" />
              </div>
              <div className="text-left">
                <p className="font-medium text-foreground">Install App</p>
                <p className="text-xs text-muted-foreground">Add to home screen</p>
              </div>
            </button>
            
            <Separator className="my-1" />
            
            <button 
              onClick={handleShare}
              className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors"
            >
              <div className="p-2 rounded-lg bg-accent/10">
                <Share2 className="h-5 w-5 text-accent" />
              </div>
              <div className="text-left">
                <p className="font-medium text-foreground">Share PaperEase</p>
                <p className="text-xs text-muted-foreground">Tell your friends</p>
              </div>
            </button>
          </CardContent>
        </Card>

        {/* Settings & Help */}
        <Card className="border-border/50">
          <CardContent className="p-2">
            <button className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors">
              <div className="p-2 rounded-lg bg-muted">
                <Settings className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="text-left">
                <p className="font-medium text-foreground">Settings</p>
                <p className="text-xs text-muted-foreground">App preferences</p>
              </div>
            </button>
            
            <Separator className="my-1" />
            
            <button className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors">
              <div className="p-2 rounded-lg bg-muted">
                <HelpCircle className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="text-left">
                <p className="font-medium text-foreground">Help & Support</p>
                <p className="text-xs text-muted-foreground">FAQs and contact</p>
              </div>
            </button>
          </CardContent>
        </Card>

        {/* App Info */}
        <div className="text-center py-4">
          <p className="text-xs text-muted-foreground">
            PaperEase v1.0.0
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Made with ❤️ for Kenyan students
          </p>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
