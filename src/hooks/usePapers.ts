import { useEffect, useState } from "react";
import { Paper, FilterOptions } from "@/types/paper";
import { supabase } from "@/lib/supabase";

export function usePapers(filters: FilterOptions = {}) {
  const [papers, setPapers] = useState<Paper[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchPapers() {
      setLoading(true);
      setError(null);

      try {
        let query = supabase
          .from("papers")
          .select("id, institution, course_name, unit_code, unit_name, year, semester, pdf_url, created_at, downloads")
          .order("created_at", { ascending: false })
          .limit(50);

        if (filters.institution) {
          query = query.eq("institution", filters.institution);
        }
        if (filters.year) {
          query = query.eq("year", filters.year);
        }
        if (filters.semester) {
          query = query.eq("semester", Number(filters.semester));
        }
        if (filters.searchQuery) {
          const term = escapeLike(filters.searchQuery);
          query = query.or(
            `unit_name.ilike.%${term}%,unit_code.ilike.%${term}%,course_name.ilike.%${term}%,institution.ilike.%${term}%`
          );
        }

        const { data, error: queryError } = await query;

        if (queryError) {
          throw queryError;
        }

        const mapped: Paper[] = (data || []).map((paper) => ({
          id: paper.id,
          institution: paper.institution,
          courseName: paper.course_name,
          unitCode: paper.unit_code,
          unitName: paper.unit_name,
          year: Number(paper.year),
          semester: String(paper.semester) === "2" ? "2" : "1",
          pdfUrl: paper.pdf_url,
          uploadedAt: paper.created_at ? new Date(paper.created_at) : new Date(),
          downloads: Number(paper.downloads || 0),
        }));

        setPapers(mapped);
      } catch (err) {
        console.error("Error fetching papers:", err);
        setError("Failed to load papers. Please try again.");
        setPapers([]);
      } finally {
        setLoading(false);
      }
    }

    void fetchPapers();
  }, [filters.institution, filters.year, filters.semester, filters.searchQuery]);

  return { papers, loading, error };
}

function escapeLike(value: string) {
  return value.replace(/[,%]/g, " ").trim();
}

export function useInstitutions() {
  const defaultInstitutions = [
    { id: "uon", name: "University of Nairobi", shortName: "UoN", type: "university" as const },
    { id: "ku", name: "Kenyatta University", shortName: "KU", type: "university" as const },
    { id: "mu", name: "Moi University", shortName: "MU", type: "university" as const },
    { id: "jkuat", name: "Jomo Kenyatta University", shortName: "JKUAT", type: "university" as const },
    { id: "strathmore", name: "Strathmore University", shortName: "SU", type: "university" as const },
    { id: "maseno", name: "Maseno University", shortName: "Maseno", type: "university" as const },
    { id: "egerton", name: "Egerton University", shortName: "Egerton", type: "university" as const },
    { id: "tuk", name: "Technical University of Kenya", shortName: "TUK", type: "university" as const },
    { id: "tmu", name: "Tom Mboya University", shortName: "TMU", type: "university" as const },
    { id: "rongo", name: "Rongo University", shortName: "RU", type: "university" as const },
    { id: "kibabii", name: "Kibabii University", shortName: "KIBU", type: "university" as const },
    { id: "jooust", name: "Jaramogi Oginga Odinga University of Science and Technology", shortName: "JOOUST", type: "university" as const },
    { id: "mmust", name: "Masinde Muliro University of Science and Technology", shortName: "MMUST", type: "university" as const },
    { id: "dkut", name: "Dedan Kimathi University of Technology", shortName: "DeKUT", type: "university" as const },
    { id: "uoe", name: "University of Eldoret", shortName: "UoE", type: "university" as const },
    { id: "chuka", name: "Chuka University", shortName: "CU", type: "university" as const },
    { id: "meru", name: "Meru University of Science and Technology", shortName: "MUST", type: "university" as const },
    { id: "kisii", name: "Kisii University", shortName: "KSU", type: "university" as const },
    { id: "karatina", name: "Karatina University", shortName: "KarU", type: "university" as const },
    { id: "laikipia", name: "Laikipia University", shortName: "LU", type: "university" as const },
    { id: "mku", name: "Mount Kenya University", shortName: "MKU", type: "university" as const },
    { id: "usiu", name: "United States International University - Africa", shortName: "USIU", type: "university" as const },
    { id: "daystar", name: "Daystar University", shortName: "DU", type: "university" as const },
    { id: "cuea", name: "Catholic University of Eastern Africa", shortName: "CUEA", type: "university" as const },
    { id: "kca", name: "KCA University", shortName: "KCAU", type: "university" as const },
  ];

  const [institutions, setInstitutions] = useState(defaultInstitutions);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function fetchInstitutions() {
      const { data, error } = await supabase
        .from("categories")
        .select("id, name, short_name, type")
        .order("name", { ascending: true });

      if (!mounted) return;

      if (error || !data || data.length === 0) {
        if (error) {
          console.error("Error loading categories:", error);
        }
        setInstitutions(defaultInstitutions);
        setLoading(false);
        return;
      }

      setInstitutions(
        data.map((item) => ({
          id: item.id,
          name: item.name,
          shortName: item.short_name || item.name.slice(0, 4).toUpperCase(),
          type: (item.type || "university") as "university" | "college" | "user-added",
        }))
      );
      setLoading(false);
    }

    void fetchInstitutions();

    return () => {
      mounted = false;
    };
  }, []);

  return { institutions, loading };
}
