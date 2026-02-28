import { supabase } from "@/lib/supabase";

export async function incrementPaperDownloads(paperId: string): Promise<number | null> {
  const { data, error } = await supabase.rpc("increment_paper_downloads", {
    p_paper_id: paperId,
  });

  if (error) {
    console.error("Failed to increment download count:", error);
    return null;
  }

  return typeof data === "number" ? data : null;
}
