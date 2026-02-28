export interface Paper {
  id: string;
  courseName: string;
  unitCode: string;
  unitName: string;
  institution: string;
  year: number;
  semester: "1" | "2";
  pdfUrl: string;
  uploadedAt: Date;
  downloads: number;
}

export interface Institution {
  id: string;
  name: string;
  shortName: string;
  type: "university" | "college" | "user-added";
}

export interface Course {
  id: string;
  name: string;
  institutionId: string;
}

export interface FilterOptions {
  institution?: string;
  course?: string;
  year?: number;
  semester?: "1" | "2";
  searchQuery?: string;
}
