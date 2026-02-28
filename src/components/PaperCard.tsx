import { FileText, Download, Eye, Calendar, Building2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Paper } from "@/types/paper";
import { useNavigate } from "react-router-dom";
import { useRecentPapers } from "@/hooks/useRecentPapers";
import { incrementPaperDownloads } from "@/lib/papers";

interface PaperCardProps {
  paper: Paper;
}

export function PaperCard({ paper }: PaperCardProps) {
  const navigate = useNavigate();
  const { addRecent } = useRecentPapers();
  
  const handleView = () => {
    addRecent(paper, "viewed");
    navigate(`/paper/${paper.id}`);
  };

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (paper.pdfUrl) {
      const link = document.createElement("a");
      link.href = paper.pdfUrl;
      link.download = `${paper.unitCode}_${paper.unitName}`.replace(/\s+/g, "_");
      link.target = "_blank";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      void incrementPaperDownloads(paper.id);
      addRecent(paper, "downloaded");
    }
  };

  return (
    <Card 
      className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer border-border/50 active:scale-[0.98] transition-transform"
      onClick={handleView}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-lg bg-primary/10 shrink-0">
            <FileText className="h-5 w-5 text-primary" />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <Badge variant="secondary" className="text-xs font-medium mb-1.5">
                  {paper.unitCode}
                </Badge>
                <h3 className="font-semibold text-foreground line-clamp-2 text-sm leading-tight">
                  {paper.unitName}
                </h3>
              </div>
            </div>
            
            <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
              {paper.courseName}
            </p>
            
            <div className="flex items-center gap-3 mt-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Building2 className="h-3.5 w-3.5" />
                <span className="truncate max-w-[100px]">{paper.institution}</span>
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {paper.year} S{paper.semester}
              </span>
            </div>
            
            <div className="flex items-center gap-2 mt-3">
              <Button 
                size="sm" 
                variant="outline" 
                className="flex-1 h-8 text-xs"
                onClick={handleView}
              >
                <Eye className="h-3.5 w-3.5 mr-1" />
                View
              </Button>
              <Button 
                size="sm" 
                className="flex-1 h-8 text-xs bg-accent hover:bg-accent/90"
                onClick={handleDownload}
                disabled={!paper.pdfUrl}
              >
                <Download className="h-3.5 w-3.5 mr-1" />
                Download
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
