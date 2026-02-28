import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Upload as UploadIcon, FileText, X, CheckCircle, LogIn } from "lucide-react";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useInstitutions } from "@/hooks/usePapers";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";
import UploadForm from "@/components/UploadForm";

export default function Upload() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="min-h-screen bg-background pb-20">
        <Header />
        <main className="px-4 py-8 max-w-lg mx-auto">
          <div className="h-48 rounded-lg bg-muted animate-pulse" />
        </main>
        <BottomNav />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background pb-20">
        <Header />
        <main className="px-4 py-8 max-w-lg mx-auto">
          <Card className="border-border/50">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <LogIn className="h-8 w-8 text-primary" />
              </div>
              <h2 className="text-xl font-semibold text-foreground mb-2">
                Sign In Required
              </h2>
              <p className="text-muted-foreground mb-6">
                You need to sign in or create an account to upload past papers.
              </p>
              <div className="flex flex-col gap-3">
                <Button onClick={() => navigate("/login")}>Sign In</Button>
                <Button variant="outline" onClick={() => navigate("/signup")}>
                  Create Account
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header />
      <main className="px-4 py-4 max-w-lg mx-auto">
        <UploadForm />
      </main>
      <BottomNav />
    </div>
  );
}
