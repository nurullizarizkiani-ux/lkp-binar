/* supabase-config.js — templat koneksi Supabase & helper data untuk LKP Binar Komputer Tegal.
 *
 * Cara mengaktifkan:
 * 1. Buat proyek di https://supabase.com lalu buka Project Settings > API.
 * 2. Ganti SUPABASE_URL dan SUPABASE_ANON_KEY di bawah ini.
 * 3. Pastikan halaman HTML sudah memuat CDN Supabase:
 *    <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
 * 4. Selama URL / key masih berisi "YOUR_", semua helper otomatis mengembalikan
 *    { ok: false, source: "dummy" } dan app.js memakai data dummy lokal.
 *
 * Tabel Supabase yang dipakai:
 * - courses            : id, title, category, price, modes (text[]), duration, description, modules (jsonb)
 * - registrations      : id, full_name, whatsapp, email, course_id, mode, created_at
 * - student_progress   : id, student_id, course_id, completed_modules (text[]), updated_at
 */
(function () {
  "use strict";

  /* ---------- Isi dengan kredensial proyek Supabase Anda ---------- */
  const SUPABASE_URL = 'https://sivfkhdhgncsizqtvgee.supabase.co/rest/v1/';
  const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNpdmZraGRoZ25jc2l6cXR2Z2VlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg0NDE0NTMsImV4cCI6MjExNDAxNzQ1M30.VU1CHlqooWC-iH25D6bMJFRbqHKm7UyAbafFO2rE4_I';

  // Inisialisasi client (di-comment karena kredensial belum diisi).
  // Catatan: nama variabel "supabaseClient" dipakai agar tidak bentrok dengan
  // objek global "supabase" dari CDN.
  // const supabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

  function isPlaceholder(value) {
    return !value || value.indexOf("YOUR_") !== -1;
  }

  const isConfigured =
    !isPlaceholder(SUPABASE_URL) &&
    !isPlaceholder(SUPABASE_ANON_KEY) &&
    typeof window.supabase !== "undefined" &&
    typeof window.supabase.createClient === "function";

  const supabaseClient = isConfigured
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

  /**
   * Ambil daftar kursus dari tabel `courses`.
   * Mengembalikan { ok, source, data }. Jika Supabase belum aktif,
   * data berisi fallbackCourses (data dummy dari app.js).
   */
  async function fetchCoursesFromSupabase(fallbackCourses) {
    if (!supabaseClient) {
      return { ok: false, source: "dummy", data: fallbackCourses || [] };
    }
    try {
      const { data, error } = await supabaseClient
        .from("courses")
        .select("*")
        .order("created_at", { ascending: true });
      if (error) throw error;
      return { ok: true, source: "supabase", data: data || [] };
    } catch (error) {
      console.warn("[Supabase] fetchCoursesFromSupabase gagal:", error);
      return { ok: false, source: "dummy", data: fallbackCourses || [] };
    }
  }

  /**
   * Simpan pendaftaran siswa baru ke tabel `registrations`.
   * formData: { fullName, whatsapp, email, courseId, courseTitle, mode }
   */
  async function registerStudentToSupabase(formData) {
    if (!supabaseClient) {
      return { ok: false, source: "dummy", data: formData };
    }
    try {
      const payload = {
        full_name: formData.fullName,
        whatsapp: formData.whatsapp,
        email: formData.email,
        course_id: formData.courseId,
        course_title: formData.courseTitle,
        mode: formData.mode
      };
      const { data, error } = await supabaseClient
        .from("registrations")
        .insert(payload)
        .select()
        .single();
      if (error) throw error;
      return { ok: true, source: "supabase", data: data };
    } catch (error) {
      console.warn("[Supabase] registerStudentToSupabase gagal:", error);
      return { ok: false, source: "dummy", data: formData };
    }
  }

  /**
   * Ambil progress belajar siswa dari tabel `student_progress`.
   * userId: id siswa di Supabase (misalnya dari auth.users).
   */
  async function getStudentProgressFromSupabase(userId) {
    if (!supabaseClient) {
      return { ok: false, source: "dummy", data: [] };
    }
    try {
      const { data, error } = await supabaseClient
        .from("student_progress")
        .select("*")
        .eq("student_id", userId);
      if (error) throw error;
      return { ok: true, source: "supabase", data: data || [] };
    } catch (error) {
      console.warn("[Supabase] getStudentProgressFromSupabase gagal:", error);
      return { ok: false, source: "dummy", data: [] };
    }
  }

  /**
   * Simpan progress modul siswa ke tabel `student_progress`.
   * (Helper tambahan agar tombol "Selesai" di dashboard bisa disinkronkan.)
   */
  async function saveStudentProgressToSupabase(userId, courseId, completedModules) {
    if (!supabaseClient) {
      return { ok: false, source: "dummy", data: null };
    }
    try {
      const { data, error } = await supabaseClient
        .from("student_progress")
        .upsert(
          {
            student_id: userId,
            course_id: courseId,
            completed_modules: completedModules,
            updated_at: new Date().toISOString()
          },
          { onConflict: "student_id,course_id" }
        )
        .select()
        .single();
      if (error) throw error;
      return { ok: true, source: "supabase", data: data };
    } catch (error) {
      console.warn("[Supabase] saveStudentProgressToSupabase gagal:", error);
      return { ok: false, source: "dummy", data: null };
    }
  }

  window.BinarSupabase = {
    isConfigured: isConfigured,
    client: supabaseClient,
    fetchCoursesFromSupabase: fetchCoursesFromSupabase,
    registerStudentToSupabase: registerStudentToSupabase,
    getStudentProgressFromSupabase: getStudentProgressFromSupabase,
    saveStudentProgressToSupabase: saveStudentProgressToSupabase
  };
})();
