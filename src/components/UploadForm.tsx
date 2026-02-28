import { useState } from "react";
import { Upload as UploadIcon, FileText, X, CheckCircle } from "lucide-react";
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
import { supabase } from "@/lib/supabase";

export default function UploadForm() {
  const { institutions } = useInstitutions();
  const { user } = useAuth();
  const storageBucket = (import.meta.env.VITE_SUPABASE_STORAGE_BUCKET as string | undefined) || "papers";

  const [file, setFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    institution: "",
    courseName: "",
    unitCode: "",
    unitName: "",
    year: "",
    semester: "",
  });
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploaded, setUploaded] = useState(false);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) => currentYear - i);

  const allowedTypes = ["application/pdf"];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (!allowedTypes.includes(selectedFile.type)) {
        toast({
          title: "Invalid File",
          description: "Please upload a PDF file.",
          variant: "destructive",
        });
        return;
      }
      if (selectedFile.size > 10 * 1024 * 1024) {
        toast({
          title: "File Too Large",
          description: "Maximum file size is 10MB.",
          variant: "destructive",
        });
        return;
      }
      setFile(selectedFile);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast({
        title: "Login Required",
        description: "Please sign in to upload papers.",
        variant: "destructive",
      });
      return;
    }

    if (!file) {
      toast({
        title: "No File Selected",
        description: "Please select a file to upload.",
        variant: "destructive",
      });
      return;
    }

    const requiredFields = ["institution", "courseName", "unitCode", "unitName", "year", "semester"];
    const missingFields = requiredFields.filter((field) => !formData[field as keyof typeof formData]);

    if (missingFields.length > 0) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    let storagePath = "";

    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const fileName = `${Date.now()}_${safeName}`;
      storagePath = `${user.uid}/${fileName}`;

      setUploadProgress(20);

      const { error: uploadError } = await supabase.storage
        .from(storageBucket)
        .upload(storagePath, file, {
          upsert: false,
          contentType: "application/pdf",
        });

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      const { data: publicUrlData } = supabase.storage.from(storageBucket).getPublicUrl(storagePath);
      const downloadURL = publicUrlData.publicUrl;

      setUploadProgress(80);

      const { error: insertError } = await supabase.from("papers").insert({
        uploaded_by: user.uid,
        institution: formData.institution,
        course_name: formData.courseName,
        unit_code: formData.unitCode,
        unit_name: formData.unitName,
        year: Number(formData.year),
        semester: Number(formData.semester),
        pdf_url: downloadURL,
        storage_path: storagePath,
        original_file_name: file.name,
        mime_type: file.type,
        file_size: file.size,
      });

      if (insertError) {
        void supabase.storage.from(storageBucket).remove([storagePath]);
        throw new Error(insertError.message);
      }

      setUploadProgress(100);
      setUploaded(true);
      toast({
        title: "Upload Completed",
        description: "Thank you for contributing. Your paper is now available for others.",
      });
    } catch (error: any) {
      console.error("Upload error:", error);
      toast({
        title: "Upload Failed",
        description: error.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const resetForm = () => {
    setFile(null);
    setUploadProgress(0);
    setFormData({
      institution: "",
      courseName: "",
      unitCode: "",
      unitName: "",
      year: "",
      semester: "",
    });
    setUploaded(false);
  };

  if (uploaded) {
    return (
      <Card className="border-border/50">
        <CardContent className="p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="h-8 w-8 text-accent" />
          </div>
          <h2 className="text-xl font-semibold text-foreground mb-2">Upload Completed</h2>
          <p className="text-muted-foreground mb-6">
            Thank you for contributing to PaperEase. Your paper will help other students.
          </p>
          <Button onClick={resetForm}>Upload Another Paper</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UploadIcon className="h-5 w-5 text-primary" />
          Upload Past Paper
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Help fellow students by sharing past papers
        </p>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Document File *</Label>
            {file ? (
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted">
                <FileText className="h-5 w-5 text-primary" />
                <span className="flex-1 text-sm truncate">{file.name}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setFile(null)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary/50 transition-colors">
                <UploadIcon className="h-8 w-8 text-muted-foreground mb-2" />
                <span className="text-sm text-muted-foreground">Tap to select document</span>
                <span className="text-xs text-muted-foreground mt-1">
                  PDF . Max 10MB
                </span>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          <div className="space-y-2">
            <Label>Institution *</Label>
            <Select
              value={formData.institution}
              onValueChange={(value) => setFormData((prev) => ({ ...prev, institution: value }))}
            >
              <SelectTrigger className="bg-card">
                <SelectValue placeholder="Select university/college" />
              </SelectTrigger>
              <SelectContent className="bg-popover">
                {institutions.map((inst) => (
                  <SelectItem key={inst.id} value={inst.name}>
                    {inst.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Course Name *</Label>
            <Input
              placeholder="e.g., Bachelor of Science in Computer Science"
              value={formData.courseName}
              onChange={(e) => setFormData((prev) => ({ ...prev, courseName: e.target.value }))}
              className="bg-card"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-2">
              <Label>Unit Code *</Label>
              <Input
                placeholder="CIT 3101"
                value={formData.unitCode}
                onChange={(e) => setFormData((prev) => ({ ...prev, unitCode: e.target.value }))}
                className="bg-card"
              />
            </div>
            <div className="space-y-2 col-span-2">
              <Label>Unit Name *</Label>
              <Input
                placeholder="Data Structures"
                value={formData.unitName}
                onChange={(e) => setFormData((prev) => ({ ...prev, unitName: e.target.value }))}
                className="bg-card"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Year *</Label>
              <Select
                value={formData.year}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, year: value }))}
              >
                <SelectTrigger className="bg-card">
                  <SelectValue placeholder="Select year" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  {years.map((year) => (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Semester *</Label>
              <Select
                value={formData.semester}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, semester: value }))}
              >
                <SelectTrigger className="bg-card">
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  <SelectItem value="1">Semester 1</SelectItem>
                  <SelectItem value="2">Semester 2</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button type="submit" className="w-full mt-6" disabled={uploading}>
            {uploading ? `Uploading... ${uploadProgress}%` : "Upload Paper"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
