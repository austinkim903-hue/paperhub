import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { GraduationCap, TrendingUp, Clock, ChevronRight, Upload, FileText } from "lucide-react";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { SearchBar } from "@/components/SearchBar";
import { PaperCard } from "@/components/PaperCard";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { usePapers, useInstitutions } from "@/hooks/usePapers";
import { useRecentPapers } from "@/hooks/useRecentPapers";
import { useAuth } from "@/contexts/AuthContext";

export default function Home() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const { papers, loading } = usePapers({ searchQuery });
  const { institutions } = useInstitutions();
  const { recentPapers } = useRecentPapers();
  const { user } = useAuth();

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query) {
      navigate(`/browse?q=${encodeURIComponent(query)}`);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header />
      
      <main className="px-4 py-4 max-w-lg mx-auto space-y-6">
        {/* Hero Section */}
        <section className="text-center py-6">
          <h1 className="text-2xl font-bold text-foreground mb-2">
            Find Past Papers <span className="text-primary">Easily</span>
          </h1>
          <p className="text-muted-foreground text-sm">
            Access exam papers from Kenyan universities & colleges
          </p>
        </section>

        {/* Search Bar */}
        <SearchBar 
          value={searchQuery} 
          onChange={handleSearch}
          placeholder="Search by course or unit name..."
        />

        {/* Quick Stats */}
        <section className="grid grid-cols-3 gap-3">
          <Card className="border-border/50">
            <CardContent className="p-3 text-center">
              <div className="p-2 rounded-full bg-primary/10 w-fit mx-auto mb-2">
                <GraduationCap className="h-4 w-4 text-primary" />
              </div>
              <p className="text-lg font-bold text-foreground">8+</p>
              <p className="text-xs text-muted-foreground">Universities</p>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="p-3 text-center">
              <div className="p-2 rounded-full bg-accent/10 w-fit mx-auto mb-2">
                <TrendingUp className="h-4 w-4 text-accent" />
              </div>
              <p className="text-lg font-bold text-foreground">{papers.length || "0"}</p>
              <p className="text-xs text-muted-foreground">Papers</p>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="p-3 text-center">
              <div className="p-2 rounded-full bg-[hsl(25,95%,53%)]/10 w-fit mx-auto mb-2">
                <Clock className="h-4 w-4 text-[hsl(25,95%,53%)]" />
              </div>
              <p className="text-lg font-bold text-foreground">Free</p>
              <p className="text-xs text-muted-foreground">Access</p>
            </CardContent>
          </Card>
        </section>

        {/* Browse by Institution */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-foreground">Browse by University</h2>
            <button 
              onClick={() => navigate("/browse")}
              className="text-xs text-primary flex items-center gap-1"
            >
              See all <ChevronRight className="h-3 w-3" />
            </button>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {institutions.slice(0, 5).map((inst) => (
              <button
                key={inst.id}
                onClick={() => navigate(`/browse?institution=${encodeURIComponent(inst.name)}`)}
                className="shrink-0 px-4 py-2 rounded-full bg-card border border-border text-sm font-medium text-foreground hover:bg-secondary transition-colors"
              >
                {inst.shortName}
              </button>
            ))}
          </div>
        </section>

        {/* Recent Papers - only show if user has history */}
        {recentPapers.length > 0 ? (
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-foreground">Recent Papers</h2>
              <button 
                onClick={() => navigate("/browse")}
                className="text-xs text-primary flex items-center gap-1"
              >
                View all <ChevronRight className="h-3 w-3" />
              </button>
            </div>
            <div className="space-y-3">
              {recentPapers.slice(0, 4).map((entry) => (
                <PaperCard key={entry.paperId} paper={entry.paper} />
              ))}
            </div>
          </section>
        ) : (
          <section>
            <Card className="border-border/50">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
                  <FileText className="h-6 w-6 text-muted-foreground" />
                </div>
                <h3 className="font-medium text-foreground mb-1">No papers yet</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {user 
                    ? "Be the first to upload a past paper and help fellow students!"
                    : "Sign in and upload past papers to help fellow students!"
                  }
                </p>
                <Button 
                  size="sm"
                  onClick={() => navigate(user ? "/upload" : "/signup")}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  {user ? "Upload Paper" : "Get Started"}
                </Button>
              </CardContent>
            </Card>
          </section>
        )}

        {/* All Papers */}
        {papers.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-foreground">All Papers</h2>
              <button 
                onClick={() => navigate("/browse")}
                className="text-xs text-primary flex items-center gap-1"
              >
                View all <ChevronRight className="h-3 w-3" />
              </button>
            </div>
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-32 rounded-lg bg-muted animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {papers.slice(0, 4).map((paper) => (
                  <PaperCard key={paper.id} paper={paper} />
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
