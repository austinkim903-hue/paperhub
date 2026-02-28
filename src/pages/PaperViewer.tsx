import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Download, Share2, FileText, Calendar, Building2, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { usePapers } from "@/hooks/usePapers";
import { useRecentPapers } from "@/hooks/useRecentPapers";
import { toast } from "@/hooks/use-toast";
import { incrementPaperDownloads } from "@/lib/papers";

export default function PaperViewer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { papers } = usePapers({});
  const { addRecent } = useRecentPapers();
  const [paper, setPaper] = useState(papers.find(p => p.id === id));

  useEffect(() => {
    const found = papers.find(p => p.id === id);
    if (found) {
      setPaper(found);
      addRecent(found, "viewed");
    }
  }, [papers, id]);

  const handleDownload = () => {
    if (paper?.pdfUrl) {
      // Create a download link - opens in external app (Word, WPS, Edge, etc.)
      const link = document.createElement("a");
      link.href = paper.pdfUrl;
      link.download = `${paper.unitCode}_${paper.unitName}`.replace(/\s+/g, "_");
      link.target = "_blank";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      void incrementPaperDownloads(paper.id).then((nextCount) => {
        if (typeof nextCount === "number") {
          setPaper((prev) => (prev ? { ...prev, downloads: nextCount } : prev));
        }
      });

      addRecent(paper, "downloaded");
      toast({
        title: "Download Started",
        description: "Your file will open in your default document reader.",
      });
    } else {
      toast({
        title: "File Not Available",
        description: "This paper doesn't have a file attached yet.",
        variant: "destructive"
      });
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: paper?.unitName,
          text: `Check out this past paper: ${paper?.unitCode} - ${paper?.unitName}`,
          url: window.location.href,
        });
      } catch (err) {
        console.log("Share cancelled");
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast({
        title: "Link Copied",
        description: "Paper link copied to clipboard.",
      });
    }
  };

  if (!paper) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Paper not found</p>
          <Button onClick={() => navigate("/browse")}>Browse Papers</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-6">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card/80 backdrop-blur-lg border-b border-border/50">
        <div className="flex items-center justify-between px-4 h-14 max-w-lg mx-auto">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-9 w-9"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="font-semibold text-sm text-foreground truncate max-w-[200px]">
            {paper.unitCode}
          </h1>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-9 w-9"
            onClick={handleShare}
          >
            <Share2 className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <main className="px-4 py-4 max-w-lg mx-auto space-y-4">
        {/* Paper Info Card */}
        <Card className="border-border/50">
          <CardContent className="p-4 space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-3 rounded-xl paper-gradient shrink-0">
                <FileText className="h-6 w-6 text-white" />
              </div>
              <div className="min-w-0">
                <Badge variant="secondary" className="mb-2">{paper.unitCode}</Badge>
                <h2 className="font-semibold text-lg text-foreground leading-tight">
                  {paper.unitName}
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Building2 className="h-4 w-4" />
                <span className="truncate">{paper.institution}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>{paper.year} Semester {paper.semester}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground col-span-2">
                <BookOpen className="h-4 w-4" />
                <span className="truncate">{paper.courseName}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <Button 
                className="flex-1 bg-accent hover:bg-accent/90"
                onClick={handleDownload}
              >
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={handleShare}
              >
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* File Info */}
        <Card className="border-border/50">
          <CardContent className="p-6">
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="p-4 rounded-full bg-muted mb-4">
                <FileText className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="font-medium text-foreground mb-2">Document Preview</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {paper.pdfUrl 
                  ? "Download to open in Word, WPS Office, Microsoft Edge, or your preferred reader"
                  : "No file available for this paper yet"
                }
              </p>
              {paper.pdfUrl && (
                <Button variant="outline" size="sm" onClick={handleDownload}>
                  <Download className="h-4 w-4 mr-2" />
                  Download & Open
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
          <span>{paper.downloads} downloads</span>
        </div>
      </main>
    </div>
  );
}
