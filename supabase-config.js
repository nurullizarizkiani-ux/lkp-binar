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

  /* =========================================================
     MULAI TAMBAHAN BARU (LANGKAH 2)
     ========================================================= */

  /* ---------- AMBIL SEMUA SISWA & PROGRESS (UNTUK GURU) ---------- */
  async function fetchAllStudentsFromSupabase() {
    if (!supabaseClient) return { ok: false, data: [] };
    try {
      const [regRes, progRes] = await Promise.all([
        supabaseClient.from("registrations").select("*").order("created_at", { ascending: false }),
        supabaseClient.from("student_progress").select("*")
      ]);
      if (regRes.error) throw regRes.error;
      if (progRes.error) throw progRes.error;

      const progressMap = {};
      (progRes.data || []).forEach(p => {
        progressMap[p.student_id.toLowerCase() + "_" + p.course_id] = p.completed_modules || [];
      });

      const students = (regRes.data || []).map(r => ({
        id: r.id,
        name: r.full_name,
        whatsapp: r.whatsapp,
        email: r.email,
        courseId: r.course_id,
        mode: r.mode || "ONLINE",
        completed: progressMap[(r.email || "").toLowerCase() + "_" + r.course_id] || []
      }));

      return { ok: true, data: students };
    } catch (error) {
      console.warn("[Supabase] Gagal mengambil daftar siswa:", error);
      return { ok: false, data: [] };
    }
  }

  /* ---------- KELOLA KONTEN GURU (MATERI, TUGAS, SERTIFIKAT) ---------- */
  async function fetchGuruContentsFromSupabase() {
    if (!supabaseClient) return { ok: false, data: null };
    try {
      const { data, error } = await supabaseClient
        .from("guru_contents")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;

      const formatted = { materials: [], assignments: [], certificates: [] };
      (data || []).forEach(item => {
        if (item.type === "material") {
          formatted.materials.push({
            id: item.id, courseId: item.course_id, title: item.title,
            type: item.content_type, link: item.link, note: item.note
          });
        } else if (item.type === "assignment") {
          formatted.assignments.push({
            id: item.id, courseId: item.course_id, title: item.title,
            deadline: item.deadline, link: item.link, note: item.note
          });
        } else if (item.type === "certificate") {
          formatted.certificates.push({
            id: item.id, studentEmail: item.student_email, studentName: item.student_name,
            courseId: item.course_id, mode: item.mode, certNo: item.cert_no,
            note: item.note, fileName: item.file_name, fileData: item.file_data
          });
        }
      });
      return { ok: true, data: formatted };
    } catch (error) {
      console.warn("[Supabase] Gagal mengambil konten guru:", error);
      return { ok: false, data: null };
    }
  }

  async function saveGuruContentToSupabase(payload) {
    if (!supabaseClient) return { ok: false };
    try {
      const { error } = await supabaseClient.from("guru_contents").insert(payload);
      if (error) throw error;
      return { ok: true };
    } catch (error) {
      console.warn("[Supabase] Gagal menyimpan konten guru:", error);
      return { ok: false };
    }
  }

  async function deleteGuruContentFromSupabase(id) {
    if (!supabaseClient) return { ok: false };
    try {
      const { error } = await supabaseClient.from("guru_contents").delete().eq("id", id);
      if (error) throw error;
      return { ok: true };
    } catch (error) {
      console.warn("[Supabase] Gagal menghapus konten guru:", error);
      return { ok: false };
    }
  }

  /* =========================================================
     AKHIR TAMBAHAN BARU (LANGKAH 2)
     ========================================================= */

  /* ---------- HUBUNGKAN KE APP.JS ---------- */
  window.BinarSupabase = {
    isConfigured,
    client: supabaseClient,
    fetchCoursesFromSupabase,
    registerStudentToSupabase,
    getStudentProgressFromSupabase,
    saveStudentProgressToSupabase,
    fetchAllStudentsFromSupabase,
    fetchGuruContentsFromSupabase,
    saveGuruContentToSupabase,
    deleteGuruContentFromSupabase
  };

  console.log("[LKP Binar] Supabase configured:", isConfigured);
})();
