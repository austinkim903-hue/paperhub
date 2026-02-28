import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowLeft, SlidersHorizontal } from "lucide-react";
import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { SearchBar } from "@/components/SearchBar";
import { FilterChips } from "@/components/FilterChips";
import { PaperCard } from "@/components/PaperCard";
import { usePapers } from "@/hooks/usePapers";
import { Button } from "@/components/ui/button";

export default function Browse() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [selectedInstitution, setSelectedInstitution] = useState(searchParams.get("institution") || "");
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [selectedSemester, setSelectedSemester] = useState("");
  
  const { papers, loading, error } = usePapers({
    searchQuery,
    institution: selectedInstitution,
    year: selectedYear || undefined,
    semester: selectedSemester as "1" | "2" | undefined
  });

  useEffect(() => {
    const params = new URLSearchParams();
    if (searchQuery) params.set("q", searchQuery);
    if (selectedInstitution) params.set("institution", selectedInstitution);
    setSearchParams(params, { replace: true });
  }, [searchQuery, selectedInstitution, setSearchParams]);

  const clearFilters = () => {
    setSelectedInstitution("");
    setSelectedYear(null);
    setSelectedSemester("");
    setSearchQuery("");
  };

  const hasActiveFilters = selectedInstitution || selectedYear || selectedSemester;

  return (
    <div className="min-h-screen bg-background pb-20">
      <header className="sticky top-0 z-40 bg-card/80 backdrop-blur-lg border-b border-border/50">
        <div className="flex items-center gap-3 px-4 h-14 max-w-lg mx-auto">
          <Link to="/">
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="font-semibold text-lg text-foreground">Browse Papers</h1>
        </div>
      </header>
      
      <main className="px-4 py-4 max-w-lg mx-auto space-y-4">
        {/* Search Bar */}
        <SearchBar 
          value={searchQuery} 
          onChange={setSearchQuery}
          placeholder="Search papers..."
        />

        {/* Filter Chips */}
        <div className="flex items-center gap-2">
          <FilterChips
            selectedInstitution={selectedInstitution}
            selectedYear={selectedYear}
            selectedSemester={selectedSemester}
            onInstitutionChange={setSelectedInstitution}
            onYearChange={setSelectedYear}
            onSemesterChange={setSelectedSemester}
          />
          {hasActiveFilters && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={clearFilters}
              className="shrink-0 text-xs text-muted-foreground"
            >
              Clear
            </Button>
          )}
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {loading ? "Searching..." : `${papers.length} papers found`}
          </p>
        </div>

        {/* Error State */}
        {error && (
          <div className="p-4 rounded-lg bg-destructive/10 text-destructive text-sm">
            {error}
          </div>
        )}

        {/* Papers List */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-32 rounded-lg bg-muted animate-pulse" />
            ))}
          </div>
        ) : papers.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-2">No papers found</p>
            <p className="text-sm text-muted-foreground">
              Try adjusting your search or filters
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {papers.map((paper) => (
              <PaperCard key={paper.id} paper={paper} />
            ))}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
