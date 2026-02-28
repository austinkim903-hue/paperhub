# PaperHub (Supabase Backend)

PaperHub now uses Supabase as the only backend:
- Supabase Auth (email/password)
- Supabase PostgreSQL (`profiles`, `papers`, `categories`)
- Supabase Storage (`papers` bucket)
- RLS for ownership and public reads

## 1) Environment Variables

Set these in `.env.local`:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
VITE_SUPABASE_STORAGE_BUCKET=papers
```

## 2) Supabase Setup Steps

1. Create a Supabase project.
2. In **Authentication > Providers**, enable **Email**.
3. In **SQL Editor**, run [`supabase/schema.sql`](supabase/schema.sql).
4. In **Storage**, confirm bucket `papers` exists and is public.
5. In **Authentication > URL Configuration**, set your site URL (local + production).
6. Install dependencies:
   - `npm install`
7. Start app:
   - `npm run dev`

## 3) SQL Schema + RLS

Use [`supabase/schema.sql`](supabase/schema.sql).  
It creates:
- `profiles`
- `categories`
- `papers`
- `increment_paper_downloads(uuid)` RPC
- RLS policies for tables and storage objects

## 4) JavaScript Examples

### Auth (Email + Password)

```js
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY);

export async function signUp(email, password) {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
  return data.user;
}

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data.user;
}
```

### Uploading PDF to Supabase Storage + Insert Paper Row

```js
export async function uploadPaper({ userId, file, paper }) {
  const bucket = "papers";
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `${userId}/${Date.now()}_${safeName}`;

  const { error: uploadError } = await supabase.storage.from(bucket).upload(path, file, {
    upsert: false,
    contentType: "application/pdf",
  });
  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);

  const { error: insertError } = await supabase.from("papers").insert({
    uploaded_by: userId,
    institution: paper.institution,
    course_name: paper.courseName,
    unit_code: paper.unitCode,
    unit_name: paper.unitName,
    year: paper.year,
    semester: paper.semester,
    pdf_url: data.publicUrl,
    storage_path: path,
    original_file_name: file.name,
    mime_type: file.type,
    file_size: file.size,
  });
  if (insertError) throw insertError;
}
```

### Fetch / Display Papers

```js
export async function fetchPapers({ institution, year, semester, searchQuery }) {
  let query = supabase
    .from("papers")
    .select("id, institution, course_name, unit_code, unit_name, year, semester, pdf_url, created_at, downloads")
    .order("created_at", { ascending: false })
    .limit(50);

  if (institution) query = query.eq("institution", institution);
  if (year) query = query.eq("year", year);
  if (semester) query = query.eq("semester", Number(semester));
  if (searchQuery) {
    query = query.or(
      `unit_name.ilike.%${searchQuery}%,unit_code.ilike.%${searchQuery}%,course_name.ilike.%${searchQuery}%,institution.ilike.%${searchQuery}%`
    );
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}
```

## 5) Project Notes

- Firebase and XAMPP/PHP paths were removed from the frontend backend logic.
- App remains frontend-only (no PHP server).
- UI layout/components were preserved; backend integration changed to Supabase.
