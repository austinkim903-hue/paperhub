import { useState, useEffect, useCallback } from "react";
import { Paper } from "@/types/paper";

const RECENT_KEY = "paperease_recent_papers";
const MAX_RECENT = 20;

interface RecentEntry {
  paperId: string;
  paper: Paper;
  action: "viewed" | "downloaded";
  timestamp: number;
}

export function useRecentPapers() {
  const [recentPapers, setRecentPapers] = useState<RecentEntry[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(RECENT_KEY);
      if (stored) {
        setRecentPapers(JSON.parse(stored));
      }
    } catch {
      // ignore
    }
  }, []);

  const addRecent = useCallback((paper: Paper, action: "viewed" | "downloaded") => {
    setRecentPapers(prev => {
      // Remove existing entry for same paper+action
      const filtered = prev.filter(
        e => !(e.paperId === paper.id && e.action === action)
      );
      const newEntry: RecentEntry = {
        paperId: paper.id,
        paper,
        action,
        timestamp: Date.now(),
      };
      const updated = [newEntry, ...filtered].slice(0, MAX_RECENT);
      localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const uniqueRecentPapers = recentPapers.reduce<RecentEntry[]>((acc, entry) => {
    if (!acc.find(e => e.paperId === entry.paperId)) {
      acc.push(entry);
    }
    return acc;
  }, []);

  return { recentPapers: uniqueRecentPapers, addRecent };
}
