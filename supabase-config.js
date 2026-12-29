
(function () {
  "use strict";

  /* ---------- KONFIGURASI SUPABASE LKP BINAR ---------- */
  const SUPABASE_URL = "https://sivfkhdhgncsizqtvgee.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_wL3PWdk631iu1fXLXtflGA_-0JTvdyw";

  /* ---------- INISIALISASI SUPABASE ---------- */
  const isConfigured =
    SUPABASE_URL.startsWith("https://") &&
    SUPABASE_ANON_KEY.startsWith("sb_publishable_") &&
    typeof window.supabase !== "undefined" &&
    typeof window.supabase.createClient === "function";

  const supabaseClient = isConfigured
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

  /* ---------- AMBIL DATA KURSUS ---------- */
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
      console.warn("[Supabase] Gagal mengambil kursus:", error);
      return { ok: false, source: "dummy", data: fallbackCourses || [] };
    }
  }

  /* ---------- SIMPAN PENDAFTARAN SISWA ---------- */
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

      return { ok: true, source: "supabase", data };
    } catch (error) {
      console.warn("[Supabase] Gagal menyimpan pendaftaran:", error);
      return { ok: false, source: "dummy", data: formData, error };
    }
  }

  /* ---------- AMBIL PROGRESS SISWA ---------- */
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
      console.warn("[Supabase] Gagal mengambil progress:", error);
      return { ok: false, source: "dummy", data: [] };
    }
  }

  /* ---------- SIMPAN PROGRESS SISWA ---------- */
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

      return { ok: true, source: "supabase", data };
    } catch (error) {
      console.warn("[Supabase] Gagal menyimpan progress:", error);
      return { ok: false, source: "dummy", data: null };
    }
  }

  /* ---------- HUBUNGKAN KE APP.JS ---------- */
  window.BinarSupabase = {
    isConfigured,
    client: supabaseClient,
    fetchCoursesFromSupabase,
    registerStudentToSupabase,
    getStudentProgressFromSupabase,
    saveStudentProgressToSupabase
  };

  console.log("[LKP Binar] Supabase configured:", isConfigured);
})();
