// Comprehensive list of Kenyan universities and colleges
export const kenyanUniversities = [
  // Public Universities
  { id: "uon", name: "University of Nairobi", shortName: "UoN", type: "public" },
  { id: "ku", name: "Kenyatta University", shortName: "KU", type: "public" },
  { id: "mu", name: "Moi University", shortName: "MU", type: "public" },
  { id: "jkuat", name: "Jomo Kenyatta University of Agriculture and Technology", shortName: "JKUAT", type: "public" },
  { id: "egerton", name: "Egerton University", shortName: "Egerton", type: "public" },
  { id: "maseno", name: "Maseno University", shortName: "Maseno", type: "public" },
  { id: "mmust", name: "Masinde Muliro University of Science and Technology", shortName: "MMUST", type: "public" },
  { id: "tuk", name: "Technical University of Kenya", shortName: "TUK", type: "public" },
  { id: "tum", name: "Technical University of Mombasa", shortName: "TUM", type: "public" },
  { id: "dkut", name: "Dedan Kimathi University of Technology", shortName: "DeKUT", type: "public" },
  { id: "karatina", name: "Karatina University", shortName: "KarU", type: "public" },
  { id: "laikipia", name: "Laikipia University", shortName: "LU", type: "public" },
  { id: "mku", name: "Machakos University", shortName: "MksU", type: "public" },
  { id: "seku", name: "South Eastern Kenya University", shortName: "SEKU", type: "public" },
  { id: "pwani", name: "Pwani University", shortName: "PU", type: "public" },
  { id: "chuka", name: "Chuka University", shortName: "CU", type: "public" },
  { id: "meru", name: "Meru University of Science and Technology", shortName: "MUST", type: "public" },
  { id: "kibu", name: "Kisii University", shortName: "KSU", type: "public" },
  { id: "rongo", name: "Rongo University", shortName: "RU", type: "public" },
  { id: "jooust", name: "Jaramogi Oginga Odinga University of Science and Technology", shortName: "JOOUST", type: "public" },
  { id: "tmu", name: "Tom Mboya University", shortName: "TMU", type: "public" },
  { id: "kibabii", name: "Kibabii University", shortName: "KIBU", type: "public" },
  { id: "uoe", name: "University of Eldoret", shortName: "UoE", type: "public" },
  { id: "karu", name: "Kirinyaga University", shortName: "KyU", type: "public" },
  { id: "mu_muranga", name: "Murang'a University of Technology", shortName: "MUT", type: "public" },
  { id: "embu", name: "University of Embu", shortName: "UoEm", type: "public" },
  { id: "uok", name: "University of Kabianga", shortName: "UoK", type: "public" },
  { id: "tuny", name: "Turkana University", shortName: "TurkU", type: "public" },
  { id: "garissa", name: "Garissa University", shortName: "GU", type: "public" },
  { id: "taita", name: "Taita Taveta University", shortName: "TTU", type: "public" },
  { id: "cuk", name: "Co-operative University of Kenya", shortName: "CUK", type: "public" },
  { id: "multimedia", name: "Multimedia University of Kenya", shortName: "MMU", type: "public" },
  
  // Private Universities
  { id: "strathmore", name: "Strathmore University", shortName: "SU", type: "private" },
  { id: "usiu", name: "United States International University - Africa", shortName: "USIU", type: "private" },
  { id: "daystar", name: "Daystar University", shortName: "DU", type: "private" },
  { id: "cuea", name: "Catholic University of Eastern Africa", shortName: "CUEA", type: "private" },
  { id: "kca", name: "KCA University", shortName: "KCAU", type: "private" },
  { id: "mku_private", name: "Mount Kenya University", shortName: "MKU", type: "private" },
  { id: "spu", name: "St. Paul's University", shortName: "SPU", type: "private" },
  { id: "aiu", name: "Africa International University", shortName: "AIU", type: "private" },
  { id: "pau", name: "Pan Africa Christian University", shortName: "PAC", type: "private" },
  { id: "kabarak", name: "Kabarak University", shortName: "Kabarak", type: "private" },
  { id: "scott", name: "Scott Christian University", shortName: "SCU", type: "private" },
  { id: "gretsa", name: "Gretsa University", shortName: "GretU", type: "private" },
  { id: "adventist", name: "Adventist University of Africa", shortName: "AUA", type: "private" },
  { id: "kemu", name: "Kenya Methodist University", shortName: "KeMU", type: "private" },
  { id: "nazarene", name: "Africa Nazarene University", shortName: "ANU", type: "private" },
  { id: "agu", name: "Aga Khan University", shortName: "AKU", type: "private" },
  { id: "zetech", name: "Zetech University", shortName: "Zetech", type: "private" },
  { id: "riara", name: "Riara University", shortName: "RU", type: "private" },
  { id: "pioneer", name: "Pioneer International University", shortName: "PIU", type: "private" },
  { id: "lukenya", name: "Lukenya University", shortName: "LukU", type: "private" },
  { id: "management", name: "Management University of Africa", shortName: "MUA", type: "private" },
  { id: "kyu", name: "Kenya Highlands Evangelical University", shortName: "KHEU", type: "private" },
  { id: "umma", name: "Umma University", shortName: "UmmaU", type: "private" },
  { id: "great_lakes", name: "Great Lakes University of Kisumu", shortName: "GLUK", type: "private" },
  
  // Constituent Colleges
  { id: "cuea_mombasa", name: "CUEA - Mombasa Campus", shortName: "CUEA-MSA", type: "college" },
  { id: "uon_mombasa", name: "University of Nairobi - Mombasa Campus", shortName: "UoN-MSA", type: "college" },
  { id: "ku_mombasa", name: "Kenyatta University - Mombasa Campus", shortName: "KU-MSA", type: "college" },
];

export type University = typeof kenyanUniversities[number];

export function getUniversityById(id: string) {
  return kenyanUniversities.find(u => u.id === id);
}

export function getUniversityByName(name: string) {
  return kenyanUniversities.find(u => u.name.toLowerCase() === name.toLowerCase());
}
