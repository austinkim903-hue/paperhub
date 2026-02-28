import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useInstitutions } from "@/hooks/usePapers";

interface FilterChipsProps {
  selectedInstitution: string;
  selectedYear: number | null;
  selectedSemester: string;
  onInstitutionChange: (value: string) => void;
  onYearChange: (value: number | null) => void;
  onSemesterChange: (value: string) => void;
}

export function FilterChips({
  selectedInstitution,
  selectedYear,
  selectedSemester,
  onInstitutionChange,
  onYearChange,
  onSemesterChange
}: FilterChipsProps) {
  const { institutions } = useInstitutions();
  
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
      {/* Institution Filter */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button 
            variant={selectedInstitution ? "default" : "outline"} 
            size="sm" 
            className="shrink-0 rounded-full text-xs h-8"
          >
            {selectedInstitution || "University"}
            <ChevronDown className="h-3.5 w-3.5 ml-1" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="bg-popover">
          <DropdownMenuItem onClick={() => onInstitutionChange("")}>
            All Universities
          </DropdownMenuItem>
          {institutions.map((inst) => (
            <DropdownMenuItem 
              key={inst.id} 
              onClick={() => onInstitutionChange(inst.name)}
            >
              {inst.name}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Year Filter */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button 
            variant={selectedYear ? "default" : "outline"} 
            size="sm" 
            className="shrink-0 rounded-full text-xs h-8"
          >
            {selectedYear || "Year"}
            <ChevronDown className="h-3.5 w-3.5 ml-1" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="bg-popover">
          <DropdownMenuItem onClick={() => onYearChange(null)}>
            All Years
          </DropdownMenuItem>
          {years.map((year) => (
            <DropdownMenuItem 
              key={year} 
              onClick={() => onYearChange(year)}
            >
              {year}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Semester Filter */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button 
            variant={selectedSemester ? "default" : "outline"} 
            size="sm" 
            className="shrink-0 rounded-full text-xs h-8"
          >
            {selectedSemester ? `Semester ${selectedSemester}` : "Semester"}
            <ChevronDown className="h-3.5 w-3.5 ml-1" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="bg-popover">
          <DropdownMenuItem onClick={() => onSemesterChange("")}>
            All Semesters
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onSemesterChange("1")}>
            Semester 1
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onSemesterChange("2")}>
            Semester 2
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
