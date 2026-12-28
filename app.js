/* app.js — logika interaksi UI, data dummy kursus, dan local state untuk LKP Binar Komputer Tegal.
 * Dipakai oleh index.html (katalog, form pendaftaran, chat) dan dashboard.html (progress, modul, sertifikat).
 * Jika Supabase belum dikonfigurasi (lihat supabase-config.js), semua data memakai fallback lokal.
 */
(function () {
  "use strict";

  /* ============================================================
   * 1. KONFIGURASI GOOGLE FORM (ganti dengan tautan resmi Anda)
   * ============================================================ */
  const GOOGLE_FORMS = {
    pendaftaran: "https://docs.google.com/forms/d/e/1FAIpQLSdGANTI_LINK_FORM_PENDAFTARAN/viewform",
    pembayaran: "https://docs.google.com/forms/d/e/1FAIpQLSdGANTI_LINK_FORM_BUKTI_PEMBAYARAN/viewform"
  };

  const CONTACT = {
    waDisplay: "0857-2573-7285",
    waLink: "https://wa.me/6285725737285"
  };

  /* Akun guru demo (login di login-guru.html). Ganti dengan autentikasi Supabase saat aktif. */
  const GURU_ACCOUNT = {
    email: "guru@binarkomputer.sch.id",
    password: "binar123",
    name: "Ahmad Fauzi, M.Kom."
  };

  /* ============================================================
   * 2. DATA DUMMY KURSUS (fallback jika Supabase belum aktif)
   *    Semua kursus BERBAYAR dan punya mode ONLINE + OFFLINE.
   *    Setiap modul punya tautan kuis eksternal (Google Form).
   * ============================================================ */
  let COURSES = [
    {
      id: "office-suite",
      title: "Office Suite (Komputer Kantor)",
      category: "Perkantoran",
      icon: "🗂️",
      price: 350000,
      modes: ["ONLINE", "OFFLINE"],
      duration: "24 jam · 8 pertemuan",
      description: "Kuasai Word, Excel, dan PowerPoint untuk pekerjaan kantor sehari-hari.",
      modules: [
        { id: "office-m1", title: "Pengenalan Komputer & Manajemen File", type: "Video", duration: "20 menit", quizUrl: "https://docs.google.com/forms/d/e/1FAIpQLSdGANTI_KUIS_OFFICE_1/viewform" },
        { id: "office-m2", title: "Microsoft Word: Surat & Laporan", type: "Video", duration: "35 menit", quizUrl: "https://docs.google.com/forms/d/e/1FAIpQLSdGANTI_KUIS_OFFICE_2/viewform" },
        { id: "office-m3", title: "Microsoft Excel: Rumus Dasar & Tabel", type: "Video", duration: "45 menit", quizUrl: "https://docs.google.com/forms/d/e/1FAIpQLSdGANTI_KUIS_OFFICE_3/viewform" },
        { id: "office-m4", title: "Microsoft PowerPoint: Presentasi Kerja", type: "Video", duration: "30 menit", quizUrl: "https://docs.google.com/forms/d/e/1FAIpQLSdGANTI_KUIS_OFFICE_4/viewform" }
      ]
    },
    {
      id: "desain-grafis",
      title: "Desain Grafis",
      category: "Kreatif",
      icon: "🎨",
      price: 450000,
      modes: ["ONLINE", "OFFLINE"],
      duration: "30 jam · 10 pertemuan",
      description: "Belajar desain poster, logo, dan konten media sosial dengan Canva & CorelDRAW.",
      modules: [
        { id: "desain-m1", title: "Prinsip Dasar Desain & Warna", type: "Video", duration: "25 menit", quizUrl: "https://docs.google.com/forms/d/e/1FAIpQLSdGANTI_KUIS_DESAIN_1/viewform" },
        { id: "desain-m2", title: "Tipografi & Layout", type: "Video", duration: "30 menit", quizUrl: "https://docs.google.com/forms/d/e/1FAIpQLSdGANTI_KUIS_DESAIN_2/viewform" },
        { id: "desain-m3", title: "Membuat Logo Sederhana", type: "Video", duration: "40 menit", quizUrl: "https://docs.google.com/forms/d/e/1FAIpQLSdGANTI_KUIS_DESAIN_3/viewform" },
        { id: "desain-m4", title: "Konten Media Sosial & Portofolio", type: "Video", duration: "35 menit", quizUrl: "https://docs.google.com/forms/d/e/1FAIpQLSdGANTI_KUIS_DESAIN_4/viewform" }
      ]
    },
    {
      id: "tkj",
      title: "Teknik Komputer & Jaringan (TKJ)",
      category: "Jaringan",
      icon: "🖥️",
      price: 550000,
      modes: ["ONLINE", "OFFLINE"],
      duration: "36 jam · 12 pertemuan",
      description: "Rakit komputer, pasang jaringan LAN, dan konfigurasi server dasar.",
      modules: [
        { id: "tkj-m1", title: "Perakitan & Troubleshooting Komputer", type: "Video", duration: "40 menit", quizUrl: "https://docs.google.com/forms/d/e/1FAIpQLSdGANTI_KUIS_TKJ_1/viewform" },
        { id: "tkj-m2", title: "Pengkabelan & Topologi Jaringan", type: "Video", duration: "35 menit", quizUrl: "https://docs.google.com/forms/d/e/1FAIpQLSdGANTI_KUIS_TKJ_2/viewform" },
        { id: "tkj-m3", title: "IP Address & Konfigurasi Router", type: "Video", duration: "45 menit", quizUrl: "https://docs.google.com/forms/d/e/1FAIpQLSdGANTI_KUIS_TKJ_3/viewform" },
        { id: "tkj-m4", title: "Dasar Server & Keamanan Jaringan", type: "Video", duration: "45 menit", quizUrl: "https://docs.google.com/forms/d/e/1FAIpQLSdGANTI_KUIS_TKJ_4/viewform" }
      ]
    },
    {
      id: "web-development",
      title: "Web Development",
      category: "Pemrograman",
      icon: "💻",
      price: 650000,
      modes: ["ONLINE", "OFFLINE"],
      duration: "40 jam · 14 pertemuan",
      description: "Bangun website pertamamu dengan HTML, CSS, dan JavaScript.",
      modules: [
        { id: "web-m1", title: "HTML5: Struktur Halaman", type: "Video", duration: "30 menit", quizUrl: "https://docs.google.com/forms/d/e/1FAIpQLSdGANTI_KUIS_WEB_1/viewform" },
        { id: "web-m2", title: "CSS3: Tampilan & Responsif", type: "Video", duration: "45 menit", quizUrl: "https://docs.google.com/forms/d/e/1FAIpQLSdGANTI_KUIS_WEB_2/viewform" },
        { id: "web-m3", title: "JavaScript Dasar & Interaksi", type: "Video", duration: "50 menit", quizUrl: "https://docs.google.com/forms/d/e/1FAIpQLSdGANTI_KUIS_WEB_3/viewform" },
        { id: "web-m4", title: "Deploy Website & Portofolio", type: "Video", duration: "35 menit", quizUrl: "https://docs.google.com/forms/d/e/1FAIpQLSdGANTI_KUIS_WEB_4/viewform" }
      ]
    }
  ];

  /* ============================================================
   * 3. LOCAL STATE (fallback sebelum Supabase aktif)
   * ============================================================ */
  const STORAGE_KEY = "binar_lms_state_v1";

  const DEFAULT_STATE = {
    student: {
      name: "Raka Pratama",
      whatsapp: "0812-3456-7890",
      email: "raka@binarkomputer.sch.id"
    },
    enrollments: [
      { courseId: "office-suite", mode: "ONLINE", completed: ["office-m1", "office-m2"] },
      { courseId: "desain-grafis", mode: "OFFLINE", completed: [] }
    ],
    activeCourseId: "office-suite"
  };

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function loadState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.student && Array.isArray(parsed.enrollments)) return parsed;
      }
    } catch (error) {
      /* abaikan, pakai state default */
    }
    return clone(DEFAULT_STATE);
  }

  function saveState(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      /* LocalStorage tidak tersedia: state tetap hidup selama halaman terbuka */
    }
  }

  /* ============================================================
   * 3b. DATA GURU: siswa bimbingan, materi, tugas, sertifikat
   * ============================================================ */
  const GURU_SESSION_KEY = "binar_guru_session";
  const STUDENTS_KEY = "binar_lms_students_v1";
  const CONTENT_KEY = "binar_lms_guru_content_v1";

  const DEFAULT_STUDENTS = [
    { id: "stu-1", name: "Raka Pratama", whatsapp: "0812-3456-7890", email: "raka@binarkomputer.sch.id", courseId: "office-suite", mode: "ONLINE", completed: ["office-m1", "office-m2"] },
    { id: "stu-2", name: "Siti Aminah", whatsapp: "0857-1111-2222", email: "siti@binarkomputer.sch.id", courseId: "desain-grafis", mode: "OFFLINE", completed: ["desain-m1"] },
    { id: "stu-3", name: "Budi Santoso", whatsapp: "0813-2222-3333", email: "budi@binarkomputer.sch.id", courseId: "web-development", mode: "ONLINE", completed: [] }
  ];

  const DEFAULT_CONTENT = {
    assignments: [
      { id: "asg-1", courseId: "office-suite", title: "Latihan Membuat Surat Resmi", deadline: "2027-01-15", link: "", note: "Buat 1 surat resmi di Microsoft Word. Kirim file ke WhatsApp guru." }
    ],
    materials: [
      { id: "mat-1", courseId: "office-suite", title: "Modul PDF Excel Dasar", type: "PDF", link: "", note: "Ringkasan rumus dasar Excel. Minta file lewat WhatsApp guru." }
    ],
    certificates: []
  };

  function loadJson(key, fallback, isValid) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (!isValid || isValid(parsed)) return parsed;
      }
    } catch (error) {
      /* abaikan, pakai data default */
    }
    return clone(fallback);
  }

  function saveJson(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      /* LocalStorage tidak tersedia atau penuh */
      return false;
    }
  }

  function loadStudents() {
    const list = loadJson(STUDENTS_KEY, DEFAULT_STUDENTS, Array.isArray);
    return list;
  }

  function saveStudents(list) {
    saveJson(STUDENTS_KEY, list);
  }

  function loadContent() {
    return loadJson(CONTENT_KEY, DEFAULT_CONTENT, function (item) {
      return item && Array.isArray(item.assignments) && Array.isArray(item.materials) && Array.isArray(item.certificates);
    });
  }

  function saveContent(content) {
    return saveJson(CONTENT_KEY, content);
  }

  function isGuruLoggedIn() {
    try {
      return !!window.localStorage.getItem(GURU_SESSION_KEY);
    } catch (error) {
      return false;
    }
  }

  function guruSession() {
    try {
      return JSON.parse(window.localStorage.getItem(GURU_SESSION_KEY) || "{}");
    } catch (error) {
      return {};
    }
  }

  function normalizeWa(number) {
    const digits = String(number || "").replace(/\D/g, "");
    if (!digits) return "";
    if (digits.charAt(0) === "0") return "62" + digits.slice(1);
    if (digits.indexOf("62") === 0) return digits;
    return "62" + digits;
  }

  function waChatLink(number, text) {
    const target = normalizeWa(number);
    if (!target) return "";
    return "https://wa.me/" + target + (text ? "?text=" + encodeURIComponent(text) : "");
  }

  function upsertStudent(entry) {
    const list = loadStudents();
    const key = String(entry.email || "").toLowerCase();
    const index = list.findIndex(function (item) { return String(item.email || "").toLowerCase() === key; });
    if (index !== -1) {
      list[index] = Object.assign({}, list[index], entry);
    } else {
      list.push(Object.assign({ id: "stu-" + Date.now(), joinedAt: new Date().toISOString().slice(0, 10) }, entry));
    }
    saveStudents(list);
  }

  function updateStudentProgress(email, courseId, completed) {
    const list = loadStudents();
    const key = String(email || "").toLowerCase();
    const student = list.find(function (item) { return String(item.email || "").toLowerCase() === key; });
    if (!student) return;
    student.courseId = courseId;
    student.completed = Array.isArray(completed) ? completed.slice() : [];
    saveStudents(list);
  }

  function studentProgress(student) {
    const course = findCourse(student.courseId);
    if (!course) return 0;
    return progressOf(course, { completed: student.completed || [] });
  }

  function formatDateId(value) {
    if (!value) return "";
    const date = new Date(value);
    if (isNaN(date.getTime())) return String(value);
    return date.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  }

  /* ============================================================
   * 4. UTILITAS
   * ============================================================ */
  function escapeHtml(value) {
    return String(value === undefined || value === null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function formatRupiah(number) {
    return "Rp " + Number(number || 0).toLocaleString("id-ID");
  }

  function findCourse(courseId) {
    return COURSES.find(function (course) { return course.id === courseId; }) || null;
  }

  function modeBadge(mode) {
    const isOnline = mode === "ONLINE";
    return '<span class="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-extrabold tracking-wide ' +
      (isOnline ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700") + '">' +
      (isOnline ? "● ONLINE" : "● OFFLINE") + "</span>";
  }

  /* Ambil kursus dari Supabase jika sudah dikonfigurasi; jika tidak, tetap pakai dummy. */
  async function refreshCourses() {
    if (window.BinarSupabase && window.BinarSupabase.isConfigured) {
      const result = await window.BinarSupabase.fetchCoursesFromSupabase(COURSES);
      if (result && result.ok && Array.isArray(result.data) && result.data.length) {
        COURSES = result.data.map(function (course) {
          return Object.assign({ modules: [], modes: ["ONLINE", "OFFLINE"] }, course);
        });
      }
    }
  }

  /* ============================================================
   * 5. HALAMAN UTAMA (index.html)
   * ============================================================ */
  function initHome() {
    refreshCourses().then(function () {
      renderCatalog();
      populateCourseSelect();
    });
    initRegistrationForm();
    initChat();
  }

  function renderCatalog() {
    const grid = document.getElementById("catalogGrid");
    if (!grid) return;

    grid.innerHTML = COURSES.map(function (course) {
      return '<article class="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">' +
        '<div class="relative flex h-28 items-center justify-center bg-gradient-to-br from-navy to-blue-700">' +
          '<span class="text-4xl" aria-hidden="true">' + escapeHtml(course.icon || "📘") + "</span>" +
          '<span class="absolute left-3 top-3 rounded-md bg-white/15 px-2 py-0.5 text-[11px] font-bold text-white">' + escapeHtml(course.category || "Umum") + "</span>" +
        "</div>" +
        '<div class="flex flex-1 flex-col p-5">' +
          '<div class="flex flex-wrap gap-1.5">' +
            (course.modes || ["ONLINE", "OFFLINE"]).map(function (mode) {
              return '<span class="rounded-md px-2 py-0.5 text-[11px] font-extrabold tracking-wide ' +
                (mode === "ONLINE" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700") + '">[' + escapeHtml(mode) + "]</span>";
            }).join("") +
          "</div>" +
          '<h3 class="mt-3 text-base font-extrabold leading-snug text-slate-900">' + escapeHtml(course.title) + "</h3>" +
          '<p class="mt-2 flex-1 text-sm leading-relaxed text-slate-500">' + escapeHtml(course.description) + "</p>" +
          '<p class="mt-3 text-xs font-semibold text-slate-400">' + escapeHtml(course.duration || "") + " · " + (course.modules ? course.modules.length : 0) + " modul</p>" +
          '<div class="mt-4 flex items-end justify-between border-t border-slate-100 pt-4">' +
            '<div><p class="text-lg font-extrabold text-navy">' + formatRupiah(course.price) + '</p><p class="text-[11px] text-slate-400">Biaya kursus</p></div>' +
          "</div>" +
          '<button type="button" data-daftar="' + escapeHtml(course.id) + '" class="mt-4 w-full rounded-xl bg-navy px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-navy-dark">Daftar Sekarang</button>' +
        "</div>" +
      "</article>";
    }).join("");

    grid.querySelectorAll("[data-daftar]").forEach(function (button) {
      button.addEventListener("click", function () {
        const select = document.getElementById("regCourse");
        if (select) {
          select.value = button.getAttribute("data-daftar");
          updatePriceHint();
        }
        const section = document.getElementById("pendaftaran");
        if (section) section.scrollIntoView({ behavior: "smooth" });
        const nameInput = document.getElementById("regName");
        if (nameInput) setTimeout(function () { nameInput.focus({ preventScroll: true }); }, 500);
      });
    });
  }

  function populateCourseSelect() {
    const select = document.getElementById("regCourse");
    if (!select) return;
    select.innerHTML = '<option value="">— Pilih kursus —</option>' + COURSES.map(function (course) {
      return '<option value="' + escapeHtml(course.id) + '">' + escapeHtml(course.title) + " — " + formatRupiah(course.price) + "</option>";
    }).join("");
    updatePriceHint();
  }

  function updatePriceHint() {
    const select = document.getElementById("regCourse");
    const hint = document.getElementById("regPriceHint");
    if (!select || !hint) return;
    const course = findCourse(select.value);
    hint.textContent = course ? "Biaya kursus: " + formatRupiah(course.price) + " (semua kursus berbayar)" : "";
  }

  function initRegistrationForm() {
    const form = document.getElementById("registerForm");
    if (!form) return;

    const select = document.getElementById("regCourse");
    if (select) select.addEventListener("change", updatePriceHint);

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      const errorBox = document.getElementById("formError");
      const name = document.getElementById("regName").value.trim();
      const whatsapp = document.getElementById("regWhatsapp").value.trim();
      const email = document.getElementById("regEmail").value.trim();
      const courseId = select ? select.value : "";
      const modeInput = form.querySelector('input[name="mode"]:checked');
      const mode = modeInput ? modeInput.value : "ONLINE";

      const errors = [];
      if (name.length < 3) errors.push("Nama lengkap minimal 3 karakter.");
      if (!/^[0-9+\-\s]{9,16}$/.test(whatsapp)) errors.push("Nomor WhatsApp tidak valid (contoh: 081234567890).");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("Email tidak valid.");
      if (!courseId) errors.push("Pilih salah satu kursus.");

      if (errors.length) {
        errorBox.innerHTML = errors.map(escapeHtml).join("<br>");
        errorBox.classList.remove("hidden");
        return;
      }
      errorBox.classList.add("hidden");

      const course = findCourse(courseId);
      const data = {
        fullName: name,
        whatsapp: whatsapp,
        email: email,
        courseId: courseId,
        courseTitle: course ? course.title : courseId,
        coursePrice: course ? course.price : 0,
        mode: mode
      };

      /* Kirim ke Supabase jika sudah aktif; jika belum, lanjut dengan state lokal. */
      if (window.BinarSupabase) {
        await window.BinarSupabase.registerStudentToSupabase(data);
      }

      /* Simpan ke local state agar Dashboard Siswa langsung menampilkan kursus ini. */
      const state = loadState();
      state.student = { name: name, whatsapp: whatsapp, email: email };
      const existing = state.enrollments.find(function (item) { return item.courseId === courseId; });
      if (existing) {
        existing.mode = mode;
      } else {
        state.enrollments.push({ courseId: courseId, mode: mode, completed: [] });
      }
      state.activeCourseId = courseId;
      saveState(state);

      /* Catat siswa baru agar muncul di Dashboard Guru (pantau siswa). */
      upsertStudent({ name: name, whatsapp: whatsapp, email: email, courseId: courseId, mode: mode, completed: existing ? existing.completed : [] });

      showRegisterModal(data);
    });
  }

  function showRegisterModal(data) {
    const modal = document.getElementById("registerModal");
    const content = document.getElementById("modalContent");
    if (!modal || !content) return;

    content.innerHTML =
      '<div class="flex items-start justify-between gap-4">' +
        '<div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">' +
          '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>' +
        "</div>" +
        '<button type="button" data-close-modal class="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600" aria-label="Tutup">' +
          '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>' +
        "</button>" +
      "</div>" +
      '<h3 id="modalTitle" class="mt-4 text-xl font-extrabold text-slate-900">Pendaftaran berhasil dikirim</h3>' +
      '<p class="mt-1 text-sm text-slate-500">Selesaikan 2 langkah berikut untuk mengaktifkan akun belajar Anda.</p>' +
      '<div class="mt-5 rounded-xl bg-slate-50 p-4 text-sm">' +
        '<div class="flex justify-between gap-4 py-1"><span class="text-slate-500">Nama</span><span class="font-bold text-slate-900">' + escapeHtml(data.fullName) + "</span></div>" +
        '<div class="flex justify-between gap-4 py-1"><span class="text-slate-500">WhatsApp</span><span class="font-bold text-slate-900">' + escapeHtml(data.whatsapp) + "</span></div>" +
        '<div class="flex justify-between gap-4 py-1"><span class="text-slate-500">Kursus</span><span class="text-right font-bold text-slate-900">' + escapeHtml(data.courseTitle) + "</span></div>" +
        '<div class="flex justify-between gap-4 py-1"><span class="text-slate-500">Mode Belajar</span><span class="font-bold text-navy">' + escapeHtml(data.mode) + "</span></div>" +
        '<div class="flex justify-between gap-4 py-1"><span class="text-slate-500">Biaya</span><span class="font-extrabold text-navy">' + formatRupiah(data.coursePrice) + "</span></div>" +
      "</div>" +
      '<div class="mt-5 space-y-3 text-sm text-slate-600">' +
        '<p><span class="font-extrabold text-navy">Langkah 1.</span> Isi Google Form Pendaftaran resmi agar data Anda tercatat admin.</p>' +
        '<p><span class="font-extrabold text-navy">Langkah 2.</span> Transfer biaya kursus, lalu kirim bukti pembayaran lewat Google Form Bukti Pembayaran.</p>' +
      "</div>" +
      '<div class="mt-6 grid gap-2.5 sm:grid-cols-2">' +
        '<a href="' + escapeHtml(GOOGLE_FORMS.pendaftaran) + '" target="_blank" rel="noopener" class="inline-flex items-center justify-center gap-2 rounded-xl bg-navy px-4 py-3 text-sm font-extrabold text-white transition hover:bg-navy-dark">Google Form Pendaftaran</a>' +
        '<a href="' + escapeHtml(GOOGLE_FORMS.pembayaran) + '" target="_blank" rel="noopener" class="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-navy px-4 py-3 text-sm font-extrabold text-navy transition hover:bg-blue-50">Form Bukti Pembayaran</a>' +
      "</div>" +
      '<a href="dashboard.html" class="mt-3 flex w-full items-center justify-center rounded-xl bg-slate-100 px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-200">Buka Dashboard Siswa</a>' +
      '<p class="mt-4 text-center text-xs text-slate-400">Admin mengonfirmasi pendaftaran via WhatsApp ' + escapeHtml(CONTACT.waDisplay) + ".</p>";

    modal.classList.remove("hidden");
    modal.classList.add("flex");
    document.body.style.overflow = "hidden";

    content.querySelector("[data-close-modal]").addEventListener("click", closeRegisterModal);
  }

  function closeRegisterModal() {
    const modal = document.getElementById("registerModal");
    if (!modal) return;
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    document.body.style.overflow = "";
  }

  function initModalDismiss() {
    const modal = document.getElementById("registerModal");
    if (!modal) return;
    modal.addEventListener("click", function (event) {
      if (event.target === modal) closeRegisterModal();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !modal.classList.contains("hidden")) closeRegisterModal();
    });
  }

  /* ============================================================
   * 6. FLOATING AI ASSISTANT (chatbot statis + quick reply chips)
   * ============================================================ */
  const CHAT_QUICK = [
    { label: "Info Kursus", key: "info" },
    { label: "Cara Bayar", key: "bayar" },
    { label: "Jadwal Kelas", key: "jadwal" },
    { label: "Online vs Offline", key: "mode" }
  ];

  function chatAnswer(keyOrText) {
    const text = String(keyOrText || "").toLowerCase();
    const match = function (words) { return words.some(function (word) { return text.indexOf(word) !== -1; }); };

    if (keyOrText === "info" || match(["info", "kursus", "harga", "biaya", "program"])) {
      return "Kami punya " + COURSES.length + " kursus berbayar:\n" + COURSES.map(function (course) {
        return "• " + course.title + " — " + formatRupiah(course.price);
      }).join("\n") + "\n\nSemua kursus tersedia mode ONLINE dan OFFLINE.";
    }
    if (keyOrText === "bayar" || match(["bayar", "transfer", "pembayaran", "rekening"])) {
      return "Semua kursus berbayar. Cara bayar:\n1. Isi form pendaftaran di halaman ini.\n2. Buka Google Form Pendaftaran resmi.\n3. Transfer biaya kursus sesuai petunjuk di form.\n4. Kirim bukti transfer lewat Google Form Bukti Pembayaran.\nAdmin akan mengonfirmasi via WhatsApp " + CONTACT.waDisplay + ".";
    }
    if (keyOrText === "jadwal" || match(["jadwal", "jam", "waktu", "kapan"])) {
      return "Jadwal kelas OFFLINE: Senin–Sabtu, 09.00–20.00 WIB (pilihan pagi, sore, atau Sabtu).\nKelas ONLINE: belajar kapan saja lewat dashboard siswa, tanya jawab dengan instruktur via WhatsApp.\nLayanan admin: Senin–Sabtu, 08.00–20.00 WIB.";
    }
    if (keyOrText === "mode" || match(["online", "offline", "mode", "beda", "perbedaan"])) {
      return "ONLINE: materi video dan modul di dashboard siswa, kuis via Google Form, bisa belajar dari rumah.\nOFFLINE: tatap muka di kelas LKP Binar Komputer Tegal, praktik langsung didampingi instruktur.\nMateri, kuis, dan sertifikat sama untuk kedua mode. Biaya kursus juga sama.";
    }
    if (match(["daftar", "registrasi", "mendaftar"])) {
      return "Cara daftar: isi form Pendaftaran di bagian bawah halaman ini, pilih kursus dan mode belajar. Setelah dikirim, Anda diarahkan ke Google Form Pendaftaran resmi dan form bukti pembayaran.";
    }
    if (match(["sertifikat", "lulus", "selesai"])) {
      return "Sertifikat diunggah oleh guru. Setelah guru mengunggah sertifikat Anda, file bisa diunduh di Dashboard Siswa bagian \"Sertifikat Saya\".";
    }
    if (match(["kontak", "whatsapp", "wa", "alamat", "admin"])) {
      return "Kontak LKP Binar Komputer Tegal:\nWhatsApp: " + CONTACT.waDisplay + "\nEmail: halo@binarkomputer.sch.id\nAlamat: Jl. Pemuda No. 45, Tegal Timur, Kota Tegal.";
    }
    return "Maaf, saya belum paham pertanyaan itu. Coba tanya: Info Kursus, Cara Bayar, Jadwal Kelas, atau Online vs Offline. Anda juga bisa menghubungi WhatsApp " + CONTACT.waDisplay + ".";
  }

  function initChat() {
    const toggle = document.getElementById("chatToggle");
    const panel = document.getElementById("chatPanel");
    const closeBtn = document.getElementById("chatClose");
    const body = document.getElementById("chatBody");
    const chips = document.getElementById("chatChips");
    const form = document.getElementById("chatForm");
    const input = document.getElementById("chatInput");
    if (!toggle || !panel || !body || !chips || !form) return;

    initModalDismiss();

    let started = false;

    function openChat() {
      panel.classList.remove("hidden");
      panel.classList.add("flex");
      if (!started) {
        started = true;
        addMessage("bot", "Halo! Saya Binar Assistant. Silakan pilih topik di bawah atau ketik pertanyaan Anda.");
      }
      if (input) input.focus();
    }
    function closeChat() {
      panel.classList.add("hidden");
      panel.classList.remove("flex");
    }

    toggle.addEventListener("click", function () {
      if (panel.classList.contains("hidden")) openChat(); else closeChat();
    });
    if (closeBtn) closeBtn.addEventListener("click", closeChat);
    document.querySelectorAll("[data-open-chat]").forEach(function (button) {
      button.addEventListener("click", function () {
        const mobileMenu = document.getElementById("mobileMenu");
        if (mobileMenu) mobileMenu.classList.add("hidden");
        openChat();
      });
    });

    function addMessage(sender, text) {
      const bubble = document.createElement("div");
      bubble.className = sender === "user"
        ? "ml-auto max-w-[85%] whitespace-pre-line rounded-2xl rounded-br-sm bg-navy px-4 py-2.5 text-sm text-white"
        : "mr-auto max-w-[85%] whitespace-pre-line rounded-2xl rounded-bl-sm bg-white px-4 py-2.5 text-sm text-slate-700 shadow-sm ring-1 ring-slate-200";
      bubble.textContent = text;
      body.appendChild(bubble);
      body.scrollTop = body.scrollHeight;
      return bubble;
    }

    function botReply(keyOrText) {
      const typing = addMessage("bot", "Sedang mengetik...");
      setTimeout(function () {
        typing.textContent = chatAnswer(keyOrText);
        body.scrollTop = body.scrollHeight;
      }, 350);
    }

    function sendUserText(text) {
      const clean = String(text || "").trim();
      if (!clean) return;
      addMessage("user", clean);
      botReply(clean);
    }

    CHAT_QUICK.forEach(function (item) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.textContent = item.label;
      chip.className = "mb-0 rounded-full border border-navy/20 bg-blue-50 px-3 py-1.5 text-xs font-bold text-navy transition hover:bg-navy hover:text-white";
      chip.addEventListener("click", function () { sendUserText(item.key + " " + item.label); });
      chips.appendChild(chip);
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const value = input ? input.value : "";
      if (!value.trim()) return;
      sendUserText(value);
      input.value = "";
    });
  }

  /* ============================================================
   * 7. DASHBOARD SISWA (dashboard.html)
   * ============================================================ */
  function initDashboard() {
    const root = document.getElementById("dashRoot");
    if (!root) return;

    refreshCourses().then(function () {
      let state = loadState();
      /* Lengkapi state jika kursus tersimpan tidak ada di daftar kursus. */
      state.enrollments = state.enrollments.filter(function (item) { return !!findCourse(item.courseId); });
      if (!state.enrollments.length) {
        const first = COURSES[0];
        if (first) {
          state.enrollments.push({ courseId: first.id, mode: "ONLINE", completed: [] });
          state.activeCourseId = first.id;
        }
      }
      if (!state.enrollments.some(function (item) { return item.courseId === state.activeCourseId; })) {
        state.activeCourseId = state.enrollments[0] ? state.enrollments[0].courseId : "";
      }
      saveState(state);
      renderDashboard(root, state);

      root.addEventListener("click", async function (event) {
        const tabBtn = event.target.closest("[data-course-tab]");
        if (tabBtn) {
          state.activeCourseId = tabBtn.getAttribute("data-course-tab");
          saveState(state);
          renderDashboard(root, state);
          return;
        }
        const toggleBtn = event.target.closest("[data-toggle-module]");
        if (toggleBtn) {
          const moduleId = toggleBtn.getAttribute("data-toggle-module");
          const enrollment = currentEnrollment(state);
          if (!enrollment) return;
          const index = enrollment.completed.indexOf(moduleId);
          if (index === -1) enrollment.completed.push(moduleId);
          else enrollment.completed.splice(index, 1);
          saveState(state);
          updateStudentProgress(state.student.email, enrollment.courseId, enrollment.completed);
          if (window.BinarSupabase && window.BinarSupabase.isConfigured) {
            await window.BinarSupabase.saveStudentProgressToSupabase(state.student.email, enrollment.courseId, enrollment.completed);
          }
          renderDashboard(root, state);
          return;
        }
        const quizBtn = event.target.closest("[data-quiz]");
        if (quizBtn) {
          const url = quizBtn.getAttribute("data-quiz");
          window.open(url, "_blank");
          return;
        }
        const openLink = event.target.closest("[data-open-link]");
        if (openLink) {
          const url = openLink.getAttribute("data-open-link");
          if (url) window.open(url, "_blank");
          return;
        }
        const certBtn = event.target.closest("[data-download-cert]");
        if (certBtn) {
          downloadGuruCertificate(certBtn.getAttribute("data-download-cert"));
          return;
        }
      });
    });
  }

  function dataUrlToBlob(dataUrl) {
    const parts = String(dataUrl || "").split(",");
    if (parts.length < 2) return null;
    const meta = parts[0];
    const isBase64 = meta.indexOf(";base64") !== -1;
    const mime = meta.replace(/^data:/, "").replace(/;base64/, "") || "application/octet-stream";
    const raw = isBase64 ? window.atob(parts[1]) : decodeURIComponent(parts[1]);
    const bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    return new Blob([bytes], { type: mime });
  }

  function downloadGuruCertificate(certId) {
    const content = loadContent();
    const cert = content.certificates.find(function (item) { return item.id === certId; });
    if (!cert || !cert.fileData) {
      alert("File sertifikat belum tersedia. Hubungi guru.");
      return;
    }
    const state = loadState();
    const course = findCourse(cert.courseId);
    const enrollment = state.enrollments.find(function (item) { return item.courseId === cert.courseId; });
    const progress = course && enrollment ? progressOf(course, enrollment) : 0;
    if (progress < 100) {
      alert("Sertifikat bisa diunduh setelah progress belajar mencapai 100%. Progress saat ini " + progress + "%.");
      return;
    }
    try {
      const blob = dataUrlToBlob(cert.fileData);
      if (!blob) throw new Error("Data tidak valid");
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = cert.fileName || "Sertifikat";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    } catch (error) {
      alert("Gagal mengunduh sertifikat. Coba lagi atau hubungi guru.");
    }
  }

  function currentEnrollment(state) {
    return state.enrollments.find(function (item) { return item.courseId === state.activeCourseId; }) || null;
  }

  function progressOf(course, enrollment) {
    const total = course && course.modules ? course.modules.length : 0;
    if (!total || !enrollment) return 0;
    const done = course.modules.filter(function (mod) {
      return enrollment.completed.indexOf(mod.id) !== -1;
    }).length;
    return Math.round((done / total) * 100);
  }

  function renderDashboard(root, state) {
    const enrollment = currentEnrollment(state);
    if (!enrollment) {
      root.innerHTML = '<div class="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Belum ada kursus aktif. <a href="index.html#pendaftaran" class="font-bold text-navy underline">Daftar kursus</a></div>';
      return;
    }
    const course = findCourse(enrollment.courseId);
    const progress = progressOf(course, enrollment);
    const totalModules = course.modules.length;
    const doneModules = course.modules.filter(function (mod) { return enrollment.completed.indexOf(mod.id) !== -1; }).length;

    /* --- Ringkasan siswa --- */
    const summary =
      '<section class="rounded-2xl bg-gradient-to-br from-navy-dark via-navy to-blue-800 p-6 text-white shadow-lg sm:p-8">' +
        '<div class="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">' +
          "<div>" +
            '<p class="text-xs font-bold uppercase tracking-widest text-sky-300">Selamat belajar,</p>' +
            '<h2 class="mt-1 text-2xl font-extrabold">' + escapeHtml(state.student.name) + "</h2>" +
            '<p class="mt-1 text-sm text-blue-200">' + escapeHtml(state.student.email) + " · " + escapeHtml(state.student.whatsapp) + "</p>" +
            '<div class="mt-4 flex flex-wrap items-center gap-2">' +
              '<span class="rounded-lg bg-white/15 px-3 py-1 text-sm font-bold">' + escapeHtml(course.title) + "</span>" +
              modeBadge(enrollment.mode) +
            "</div>" +
          "</div>" +
          '<div class="sm:min-w-[220px]">' +
            '<div class="flex items-end justify-between gap-4">' +
              '<span class="text-xs font-bold uppercase tracking-widest text-sky-300">Progress belajar</span>' +
              '<span class="text-3xl font-extrabold">' + progress + "%</span>" +
            "</div>" +
            '<div class="mt-2 h-3 w-full overflow-hidden rounded-full bg-white/20">' +
              '<div class="h-full rounded-full bg-sky-400 transition-all duration-500" style="width:' + progress + '%"></div>' +
            "</div>" +
            '<p class="mt-2 text-xs text-blue-200">' + doneModules + " dari " + totalModules + " modul selesai</p>" +
            '<p class="mt-3 text-sm font-semibold">' + (progress >= 100 ? "Semua modul selesai. Sertifikat bisa diunduh jika guru sudah mengunggahnya." : "Lanjutkan belajar sampai 100%.") + "</p>" +
          "</div>" +
        "</div>" +
      "</section>";

    /* --- Tab kursus (jika lebih dari satu) --- */
    const tabs = state.enrollments.length > 1
      ? '<div class="flex flex-wrap gap-2">' + state.enrollments.map(function (item) {
          const c = findCourse(item.courseId);
          const active = item.courseId === state.activeCourseId;
          return '<button type="button" data-course-tab="' + escapeHtml(item.courseId) + '" class="rounded-full px-4 py-2 text-sm font-bold transition ' +
            (active ? "bg-navy text-white" : "border border-slate-200 bg-white text-slate-600 hover:border-navy hover:text-navy") + '">' +
            escapeHtml(c ? c.title : item.courseId) + "</button>";
        }).join("") + "</div>"
      : "";

    /* --- Daftar modul --- */
    const modules = course.modules.map(function (mod, index) {
      const done = enrollment.completed.indexOf(mod.id) !== -1;
      return '<li class="flex flex-col gap-3 rounded-xl border ' + (done ? "border-emerald-200 bg-emerald-50/60" : "border-slate-200 bg-white") + ' p-4 sm:flex-row sm:items-center">' +
        '<div class="flex min-w-0 flex-1 items-start gap-3">' +
          '<span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-extrabold ' + (done ? "bg-emerald-500 text-white" : "bg-blue-50 text-navy") + '">' +
            (done ? "✓" : index + 1) + "</span>" +
          "<div class=\"min-w-0\">" +
            '<p class="font-bold text-slate-900">' + escapeHtml(mod.title) + "</p>" +
            '<p class="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">' +
              '<span class="rounded bg-slate-100 px-1.5 py-0.5 font-bold text-slate-600">' + escapeHtml(mod.type || "Video") + "</span>" +
              "<span>" + escapeHtml(mod.duration || "") + "</span>" +
              (done ? '<span class="font-bold text-emerald-600">· Selesai</span>' : "") +
            "</p>" +
          "</div>" +
        "</div>" +
        '<div class="flex shrink-0 flex-wrap gap-2">' +
          '<button type="button" data-quiz="' + escapeHtml(mod.quizUrl) + '" class="inline-flex items-center gap-1.5 rounded-lg border border-navy px-3 py-2 text-xs font-extrabold text-navy transition hover:bg-blue-50">' +
            "Kerjakan Kuis Modul" +
            '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>' +
          "</button>" +
          '<button type="button" data-toggle-module="' + escapeHtml(mod.id) + '" class="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-extrabold transition ' +
            (done ? "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100" : "bg-navy text-white hover:bg-navy-dark") + '">' +
            (done ? "Batalkan" : "Selesai") +
          "</button>" +
        "</div>" +
      "</li>";
    }).join("");

    const moduleSection =
      '<section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">' +
        '<div class="flex flex-wrap items-end justify-between gap-2">' +
          "<div>" +
            '<h3 class="text-lg font-extrabold text-slate-900">Modul Belajar</h3>' +
            '<p class="text-sm text-slate-500">' + escapeHtml(course.title) + " · " + escapeHtml(course.duration || "") + "</p>" +
          "</div>" +
          '<span class="rounded-full bg-blue-50 px-3 py-1 text-xs font-extrabold text-navy">' + doneModules + "/" + totalModules + " selesai</span>" +
        "</div>" +
        '<ul class="mt-5 space-y-3">' + modules + "</ul>" +
        '<p class="mt-4 rounded-xl bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-500">Kuis dikerjakan di Google Form (tab baru). Tekan "Selesai" pada modul setelah video materi dipelajari. Admin memverifikasi nilai kuis dan pembayaran.</p>' +
      "</section>";

    /* --- Evaluasi & Kuis (ringkasan link) --- */
    const quizSection =
      '<section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">' +
        '<h3 class="text-lg font-extrabold text-slate-900">Evaluasi &amp; Kuis</h3>' +
        '<p class="mt-1 text-sm text-slate-500">Setiap modul memiliki kuis di Google Form. Klik tombol di bawah untuk membuka di tab baru.</p>' +
        '<div class="mt-4 grid gap-2.5 sm:grid-cols-2">' +
          course.modules.map(function (mod, index) {
            return '<button type="button" data-quiz="' + escapeHtml(mod.quizUrl) + '" class="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-left text-sm font-bold text-slate-700 transition hover:border-navy hover:bg-blue-50 hover:text-navy">' +
              "<span>Kuis Modul " + (index + 1) + "</span>" +
              '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>' +
            "</button>";
          }).join("") +
        "</div>" +
      "</section>";

    /* --- Sertifikat (hanya diunggah oleh guru) --- */
    const certSection =
      '<section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">' +
        '<h3 class="text-lg font-extrabold text-slate-900">Sertifikat</h3>' +
        '<p class="mt-1 max-w-xl text-sm text-slate-600">Sertifikat diterbitkan dan diunggah oleh guru setelah progress belajar mencapai 100%. Progress saat ini ' + progress + "%.</p>" +
        '<p class="mt-1 max-w-xl text-xs text-slate-400">Siswa tidak dapat membuat sertifikat sendiri. Sertifikat yang sudah diunggah guru muncul di bagian "Sertifikat Saya" di bawah.</p>' +
      "</section>";

    /* --- Materi & tugas dari guru (berdasarkan kursus aktif) --- */
    const content = loadContent();
    const guruMaterials = content.materials.filter(function (item) { return item.courseId === course.id; });
    const guruAssignments = content.assignments.filter(function (item) { return item.courseId === course.id; });
    const studentEmailKey = String(state.student.email || "").toLowerCase();
    const studentNameKey = String(state.student.name || "").toLowerCase();
    const guruCerts = content.certificates.filter(function (item) {
      return String(item.studentEmail || "").toLowerCase() === studentEmailKey ||
        String(item.studentName || "").toLowerCase() === studentNameKey;
    });

    const materialSection =
      '<section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">' +
        '<h3 class="text-lg font-extrabold text-slate-900">Materi dari Guru</h3>' +
        '<p class="mt-1 text-sm text-slate-500">Materi tambahan dari instruktur untuk kursus ini.</p>' +
        (guruMaterials.length
          ? '<ul class="mt-4 space-y-2.5">' + guruMaterials.map(function (item) {
              return '<li class="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">' +
                '<div class="min-w-0">' +
                  '<p class="font-bold text-slate-900">' + escapeHtml(item.title) + "</p>" +
                  '<p class="mt-0.5 text-xs text-slate-500"><span class="rounded bg-slate-200 px-1.5 py-0.5 font-bold text-slate-600">' + escapeHtml(item.type || "Materi") + "</span>" +
                  (item.note ? " · " + escapeHtml(item.note) : "") + "</p>" +
                "</div>" +
                (item.link ? '<button type="button" data-open-link="' + escapeHtml(item.link) + '" class="inline-flex shrink-0 items-center justify-center rounded-lg bg-navy px-3 py-2 text-xs font-extrabold text-white transition hover:bg-navy-dark">Buka Materi</button>' : "") +
              "</li>";
            }).join("") + "</ul>"
          : '<p class="mt-4 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-500">Belum ada materi tambahan dari guru.</p>') +
      "</section>";

    const taskSection =
      '<section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">' +
        '<h3 class="text-lg font-extrabold text-slate-900">Tugas dari Guru</h3>' +
        '<p class="mt-1 text-sm text-slate-500">Kerjakan tugas berikut, lalu kirim hasilnya ke guru via WhatsApp.</p>' +
        (guruAssignments.length
          ? '<ul class="mt-4 space-y-2.5">' + guruAssignments.map(function (item) {
              return '<li class="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">' +
                '<div class="min-w-0">' +
                  '<p class="font-bold text-slate-900">' + escapeHtml(item.title) + "</p>" +
                  '<p class="mt-0.5 text-xs text-slate-500">' +
                    (item.deadline ? '<span class="font-bold text-amber-600">Tenggat ' + escapeHtml(formatDateId(item.deadline)) + "</span> · " : "") +
                    escapeHtml(item.note || "") +
                  "</p>" +
                "</div>" +
                '<div class="flex shrink-0 flex-wrap gap-2">' +
                  (item.link ? '<button type="button" data-open-link="' + escapeHtml(item.link) + '" class="rounded-lg border border-navy px-3 py-2 text-xs font-extrabold text-navy transition hover:bg-blue-50">Buka Tugas</button>' : "") +
                  '<a href="' + escapeHtml(CONTACT.waLink) + '" target="_blank" rel="noopener" class="rounded-lg bg-emerald-500 px-3 py-2 text-xs font-extrabold text-white transition hover:bg-emerald-600">Kirim via WhatsApp</a>' +
                "</div>" +
              "</li>";
            }).join("") + "</ul>"
          : '<p class="mt-4 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-500">Belum ada tugas dari guru.</p>') +
      "</section>";

    const guruCertSection = guruCerts.length
      ? '<section class="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm sm:p-6">' +
          '<h3 class="text-lg font-extrabold text-slate-900">Sertifikat Saya</h3>' +
          '<p class="mt-1 text-sm text-slate-600">Sertifikat diunggah oleh guru. Sertifikat bisa diunduh setelah progress kursus mencapai 100%.</p>' +
          '<ul class="mt-4 space-y-2.5">' + guruCerts.map(function (cert) {
            const certCourse = findCourse(cert.courseId);
            const certEnrollment = state.enrollments.find(function (item) { return item.courseId === cert.courseId; });
            const certProgress = certCourse && certEnrollment ? progressOf(certCourse, certEnrollment) : 0;
            const unlocked = certProgress >= 100;
            let actionHtml;
            if (!cert.fileData) {
              actionHtml = '<span class="shrink-0 text-xs font-semibold text-slate-400">File belum diunggah guru</span>';
            } else if (unlocked) {
              actionHtml = '<button type="button" data-download-cert="' + escapeHtml(cert.id) + '" class="inline-flex shrink-0 items-center justify-center rounded-lg bg-navy px-3 py-2 text-xs font-extrabold text-white transition hover:bg-navy-dark">Unduh Sertifikat</button>';
            } else {
              actionHtml = '<span class="shrink-0 rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-slate-500">Terkunci · progress ' + certProgress + "%</span>";
            }
            return '<li class="flex flex-col gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">' +
              '<div class="min-w-0">' +
                '<p class="font-bold text-slate-900">' + escapeHtml(certCourse ? certCourse.title : cert.courseId) + " (" + escapeHtml(cert.mode || "ONLINE") + ")</p>" +
                '<p class="mt-0.5 text-xs text-slate-500">No. ' + escapeHtml(cert.certNo || "-") + (cert.note ? " · " + escapeHtml(cert.note) : "") + "</p>" +
              "</div>" +
              actionHtml +
            "</li>";
          }).join("") + "</ul>" +
        "</section>"
      : "";

    root.innerHTML = summary + tabs + moduleSection + materialSection + taskSection + quizSection + certSection + guruCertSection;
  }

  /* ============================================================
   * 8. NOMOR SERTIFIKAT
   *    File sertifikat hanya diunggah oleh guru di guru-dashboard.html.
   * ============================================================ */
  function certificateNumber() {
    const now = new Date();
    const seq = String(Math.floor(Math.random() * 900) + 100);
    return seq + "/BKT/LMS/" + (now.getMonth() + 1) + "/" + now.getFullYear();
  }

  /* ============================================================
   * 8b. LOGIN GURU & DASHBOARD GURU (login-guru.html, guru-dashboard.html)
   * ============================================================ */
  function initGuruLogin() {
    const form = document.getElementById("guruLoginForm");
    if (!form) return;
    if (isGuruLoggedIn()) {
      window.location.replace("guru-dashboard.html");
      return;
    }
    const errorBox = document.getElementById("guruLoginError");
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const email = document.getElementById("guruEmail").value.trim().toLowerCase();
      const password = document.getElementById("guruPassword").value;
      const ok = (email === GURU_ACCOUNT.email || email === "guru") && password === GURU_ACCOUNT.password;
      if (!ok) {
        errorBox.textContent = "Email atau kata sandi salah. Gunakan akun demo yang tertera di bawah form.";
        errorBox.classList.remove("hidden");
        return;
      }
      errorBox.classList.add("hidden");
      try {
        window.localStorage.setItem(GURU_SESSION_KEY, JSON.stringify({
          email: GURU_ACCOUNT.email,
          name: GURU_ACCOUNT.name,
          loginAt: new Date().toISOString()
        }));
      } catch (error) {
        /* LocalStorage tidak tersedia */
      }
      window.location.href = "guru-dashboard.html";
    });
  }

  function initGuruDashboard() {
    const root = document.getElementById("guruRoot");
    if (!root) return;
    if (!isGuruLoggedIn()) {
      window.location.replace("login-guru.html");
      return;
    }

    refreshCourses().then(function () {
      renderGuruDashboard(root);

      root.addEventListener("click", function (event) {
        const logoutBtn = event.target.closest("[data-guru-logout]");
        if (logoutBtn) {
          try { window.localStorage.removeItem(GURU_SESSION_KEY); } catch (error) { /* abaikan */ }
          window.location.href = "login-guru.html";
          return;
        }

        const deleteBtn = event.target.closest("[data-delete-item]");
        if (deleteBtn) {
          const type = deleteBtn.getAttribute("data-delete-item");
          const id = deleteBtn.getAttribute("data-id");
          const content = loadContent();
          if (Array.isArray(content[type])) {
            content[type] = content[type].filter(function (item) { return item.id !== id; });
            saveContent(content);
            renderGuruDashboard(root);
          }
          return;
        }

      });

      root.addEventListener("submit", function (event) {
        const form = event.target;

        if (form.id === "matForm") {
          event.preventDefault();
          const title = document.getElementById("matTitle").value.trim();
          if (!title) { alert("Judul materi wajib diisi."); return; }
          const content = loadContent();
          content.materials.unshift({
            id: "mat-" + Date.now(),
            courseId: document.getElementById("matCourse").value,
            title: title,
            type: document.getElementById("matType").value,
            link: document.getElementById("matLink").value.trim(),
            note: document.getElementById("matNote").value.trim()
          });
          saveContent(content);
          renderGuruDashboard(root);
          return;
        }

        if (form.id === "asgForm") {
          event.preventDefault();
          const title = document.getElementById("asgTitle").value.trim();
          if (!title) { alert("Judul tugas wajib diisi."); return; }
          const content = loadContent();
          content.assignments.unshift({
            id: "asg-" + Date.now(),
            courseId: document.getElementById("asgCourse").value,
            title: title,
            deadline: document.getElementById("asgDeadline").value,
            link: document.getElementById("asgLink").value.trim(),
            note: document.getElementById("asgNote").value.trim()
          });
          saveContent(content);
          renderGuruDashboard(root);
          return;
        }

        if (form.id === "certForm") {
          event.preventDefault();
          const select = document.getElementById("certStudent");
          const email = select ? select.value : "";
          const student = loadStudents().find(function (item) {
            return String(item.email || "").toLowerCase() === String(email || "").toLowerCase();
          });
          if (!student) { alert("Pilih siswa terlebih dahulu."); return; }
          const fileInput = document.getElementById("certFile");
          const file = fileInput && fileInput.files ? fileInput.files[0] : null;
          if (!file) { alert("Pilih file sertifikat (PDF atau gambar) yang akan diunggah."); return; }
          if (file.size > 1.5 * 1024 * 1024) { alert("Ukuran file maksimal 1,5 MB agar tersimpan di browser."); return; }
          const reader = new FileReader();
          reader.onload = function () {
            const content = loadContent();
            content.certificates.unshift({
              id: "cert-" + Date.now(),
              studentEmail: student.email,
              studentName: student.name,
              courseId: student.courseId,
              mode: student.mode || "ONLINE",
              certNo: certificateNumber(),
              note: document.getElementById("certNote").value.trim(),
              fileName: file.name,
              fileType: file.type,
              fileData: String(reader.result || ""),
              createdAt: new Date().toISOString()
            });
            if (!saveContent(content)) {
              alert("Penyimpanan browser penuh. Hapus sertifikat lama atau gunakan file yang lebih kecil.");
              return;
            }
            renderGuruDashboard(root);
          };
          reader.onerror = function () { alert("Gagal membaca file. Coba lagi."); };
          reader.readAsDataURL(file);
          return;
        }
      });
    });
  }

  function courseOptionsHtml(selectedId) {
    return COURSES.map(function (course) {
      return '<option value="' + escapeHtml(course.id) + '"' + (course.id === selectedId ? " selected" : "") + ">" + escapeHtml(course.title) + "</option>";
    }).join("");
  }

  function renderGuruDashboard(root) {
    const students = loadStudents();
    const content = loadContent();
    const session = guruSession();

    const inputClass = "w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-navy focus:ring-2 focus:ring-navy/20";
    const labelClass = "mb-1 block text-xs font-bold text-slate-600";

    /* --- Kartu header guru --- */
    const stats = [
      { label: "Siswa bimbingan", value: students.length },
      { label: "Materi", value: content.materials.length },
      { label: "Tugas", value: content.assignments.length },
      { label: "Sertifikat terbit", value: content.certificates.length }
    ];
    const header =
      '<section class="rounded-2xl bg-gradient-to-br from-navy-dark via-navy to-blue-800 p-6 text-white shadow-lg sm:p-8">' +
        '<div class="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">' +
          "<div>" +
            '<p class="text-xs font-bold uppercase tracking-widest text-sky-300">Dashboard Guru</p>' +
            '<h2 class="mt-1 text-2xl font-extrabold">' + escapeHtml(session.name || GURU_ACCOUNT.name) + "</h2>" +
            '<p class="mt-1 text-sm text-blue-200">' + escapeHtml(GURU_ACCOUNT.email) + "</p>" +
          "</div>" +
          '<div class="flex flex-wrap gap-2">' +
            '<a href="' + escapeHtml(CONTACT.waLink) + '" target="_blank" rel="noopener" class="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-emerald-600">WhatsApp ' + escapeHtml(CONTACT.waDisplay) + "</a>" +
            '<button type="button" data-guru-logout class="rounded-xl bg-white/15 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-white/25">Keluar</button>' +
          "</div>" +
        "</div>" +
        '<div class="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">' +
          stats.map(function (item) {
            return '<div class="rounded-xl bg-white/10 px-4 py-3"><p class="text-2xl font-extrabold">' + item.value + '</p><p class="text-xs text-blue-100">' + escapeHtml(item.label) + "</p></div>";
          }).join("") +
        "</div>" +
      "</section>";

    /* --- Pantau siswa --- */
    const studentRows = students.map(function (student) {
      const course = findCourse(student.courseId);
      const progress = studentProgress(student);
      const waLink = waChatLink(student.whatsapp, "Halo " + student.name + ", ini guru LKP Binar Komputer Tegal. Saya ingin menanyakan progress belajar Anda.");
      return '<li class="rounded-xl border border-slate-200 bg-white p-4">' +
        '<div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">' +
          '<div class="min-w-0">' +
            '<p class="font-extrabold text-slate-900">' + escapeHtml(student.name) + "</p>" +
            '<p class="mt-0.5 text-xs text-slate-500">' + escapeHtml(student.email || "-") + " · " + escapeHtml(student.whatsapp || "-") + "</p>" +
            '<div class="mt-2 flex flex-wrap items-center gap-2">' +
              '<span class="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-navy">' + escapeHtml(course ? course.title : student.courseId) + "</span>" +
              modeBadge(student.mode || "ONLINE") +
            "</div>" +
          "</div>" +
          '<div class="w-full lg:w-64">' +
            '<div class="flex items-center justify-between text-xs font-bold text-slate-500"><span>Progress belajar</span><span class="text-navy">' + progress + "%</span></div>" +
            '<div class="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100"><div class="h-full rounded-full ' + (progress >= 100 ? "bg-emerald-500" : "bg-navy") + '" style="width:' + progress + '%"></div></div>' +
            (waLink ? '<a href="' + escapeHtml(waLink) + '" target="_blank" rel="noopener" class="mt-3 inline-flex w-full items-center justify-center rounded-lg border border-emerald-500 px-3 py-1.5 text-xs font-extrabold text-emerald-600 transition hover:bg-emerald-50">Hubungi via WhatsApp</a>' : "") +
          "</div>" +
        "</div>" +
      "</li>";
    }).join("");

    const monitorSection =
      '<section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">' +
        '<div class="flex flex-wrap items-end justify-between gap-2">' +
          "<div>" +
            '<h3 class="text-lg font-extrabold text-slate-900">Pantau Siswa</h3>' +
            '<p class="text-sm text-slate-500">Lihat progress belajar siswa dan hubungi mereka lewat WhatsApp.</p>' +
          "</div>" +
          '<span class="rounded-full bg-blue-50 px-3 py-1 text-xs font-extrabold text-navy">' + students.length + " siswa</span>" +
        "</div>" +
        (students.length
          ? '<ul class="mt-5 space-y-3">' + studentRows + "</ul>"
          : '<p class="mt-4 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-500">Belum ada siswa terdaftar.</p>') +
      "</section>";

    /* --- Daftar materi, tugas, sertifikat --- */
    function contentList(type, emptyText, renderItem, extraAction) {
      const items = content[type] || [];
      if (!items.length) return '<p class="mt-3 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-500">' + escapeHtml(emptyText) + "</p>";
      return '<ul class="mt-3 space-y-2.5">' + items.map(function (item) {
        return '<li class="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">' +
          '<div class="min-w-0">' + renderItem(item) + "</div>" +
          '<div class="flex shrink-0 items-center gap-1">' +
            (extraAction ? extraAction(item) : "") +
            '<button type="button" data-delete-item="' + type + '" data-id="' + escapeHtml(item.id) + '" class="rounded-lg px-2.5 py-1.5 text-xs font-extrabold text-red-600 transition hover:bg-red-50">Hapus</button>' +
          "</div>" +
        "</li>";
      }).join("") + "</ul>";
    }

    /* --- Form tambah materi --- */
    const materiForm =
      '<form id="matForm" class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">' +
        '<h3 class="text-lg font-extrabold text-slate-900">Tambah Materi</h3>' +
        '<p class="mt-1 text-sm text-slate-500">Materi tampil di Dashboard Siswa untuk kursus yang dipilih.</p>' +
        '<div class="mt-4 space-y-3">' +
          '<div><label for="matTitle" class="' + labelClass + '">Judul materi</label><input id="matTitle" type="text" placeholder="Contoh: Modul PDF Excel Dasar" class="' + inputClass + '"></div>' +
          '<div class="grid gap-3 sm:grid-cols-2">' +
            '<div><label for="matCourse" class="' + labelClass + '">Kursus</label><select id="matCourse" class="' + inputClass + '">' + courseOptionsHtml("") + "</select></div>" +
            '<div><label for="matType" class="' + labelClass + '">Jenis</label><select id="matType" class="' + inputClass + '"><option>PDF</option><option>Video</option><option>Link</option></select></div>' +
          "</div>" +
          '<div><label for="matLink" class="' + labelClass + '">Link materi (opsional)</label><input id="matLink" type="url" placeholder="https://drive.google.com/..." class="' + inputClass + '"></div>' +
          '<div><label for="matNote" class="' + labelClass + '">Catatan (opsional)</label><textarea id="matNote" rows="2" class="' + inputClass + '"></textarea></div>' +
        "</div>" +
        '<button type="submit" class="mt-4 w-full rounded-xl bg-navy px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-navy-dark">Simpan Materi</button>' +
      "</form>";

    const materiList =
      '<section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">' +
        '<h3 class="text-base font-extrabold text-slate-900">Daftar Materi</h3>' +
        contentList("materials", "Belum ada materi.", function (item) {
          const c = findCourse(item.courseId);
          return '<p class="text-sm font-bold text-slate-900">' + escapeHtml(item.title) + "</p>" +
            '<p class="mt-0.5 text-xs text-slate-500">' + escapeHtml(c ? c.title : item.courseId) + " · " + escapeHtml(item.type || "Materi") +
            (item.link ? ' · <a href="' + escapeHtml(item.link) + '" target="_blank" rel="noopener" class="font-bold text-navy underline">Buka link</a>' : "") + "</p>" +
            (item.note ? '<p class="mt-1 text-xs text-slate-500">' + escapeHtml(item.note) + "</p>" : "");
        }) +
      "</section>";

    /* --- Form tambah tugas --- */
    const tugasForm =
      '<form id="asgForm" class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">' +
        '<h3 class="text-lg font-extrabold text-slate-900">Tambah Tugas</h3>' +
        '<p class="mt-1 text-sm text-slate-500">Tugas tampil di Dashboard Siswa untuk kursus yang dipilih.</p>' +
        '<div class="mt-4 space-y-3">' +
          '<div><label for="asgTitle" class="' + labelClass + '">Judul tugas</label><input id="asgTitle" type="text" placeholder="Contoh: Latihan Membuat Surat Resmi" class="' + inputClass + '"></div>' +
          '<div class="grid gap-3 sm:grid-cols-2">' +
            '<div><label for="asgCourse" class="' + labelClass + '">Kursus</label><select id="asgCourse" class="' + inputClass + '">' + courseOptionsHtml("") + "</select></div>" +
            '<div><label for="asgDeadline" class="' + labelClass + '">Tenggat (opsional)</label><input id="asgDeadline" type="date" class="' + inputClass + '"></div>' +
          "</div>" +
          '<div><label for="asgLink" class="' + labelClass + '">Link tugas (opsional)</label><input id="asgLink" type="url" placeholder="https://docs.google.com/..." class="' + inputClass + '"></div>' +
          '<div><label for="asgNote" class="' + labelClass + '">Instruksi (opsional)</label><textarea id="asgNote" rows="2" class="' + inputClass + '"></textarea></div>' +
        "</div>" +
        '<button type="submit" class="mt-4 w-full rounded-xl bg-navy px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-navy-dark">Simpan Tugas</button>' +
      "</form>";

    const tugasList =
      '<section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">' +
        '<h3 class="text-base font-extrabold text-slate-900">Daftar Tugas</h3>' +
        contentList("assignments", "Belum ada tugas.", function (item) {
          const c = findCourse(item.courseId);
          return '<p class="text-sm font-bold text-slate-900">' + escapeHtml(item.title) + "</p>" +
            '<p class="mt-0.5 text-xs text-slate-500">' + escapeHtml(c ? c.title : item.courseId) +
            (item.deadline ? " · Tenggat " + escapeHtml(formatDateId(item.deadline)) : "") + "</p>" +
            (item.note ? '<p class="mt-1 text-xs text-slate-500">' + escapeHtml(item.note) + "</p>" : "");
        }) +
      "</section>";

    /* --- Form upload sertifikat (khusus guru) --- */
    const certForm =
      '<form id="certForm" class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">' +
        '<h3 class="text-lg font-extrabold text-slate-900">Upload Sertifikat</h3>' +
        '<p class="mt-1 text-sm text-slate-500">Hanya guru yang dapat mengunggah sertifikat. Sertifikat tampil di Dashboard Siswa dan bisa diunduh.</p>' +
        '<div class="mt-4 grid gap-3 sm:grid-cols-2">' +
          '<div><label for="certStudent" class="' + labelClass + '">Pilih siswa</label><select id="certStudent" class="' + inputClass + '">' +
            students.map(function (s) {
              const c = findCourse(s.courseId);
              return '<option value="' + escapeHtml(s.email) + '">' + escapeHtml(s.name) + " — " + escapeHtml(c ? c.title : s.courseId) + "</option>";
            }).join("") +
          "</select></div>" +
          '<div><label for="certNote" class="' + labelClass + '">Catatan (opsional)</label><input id="certNote" type="text" placeholder="Contoh: Lulus dengan nilai baik" class="' + inputClass + '"></div>' +
        "</div>" +
        '<div class="mt-3"><label for="certFile" class="' + labelClass + '">File sertifikat (PDF atau gambar, maks. 1,5 MB)</label><input id="certFile" type="file" accept=".pdf,.png,.jpg,.jpeg" class="' + inputClass + '"></div>' +
        '<button type="submit" class="mt-4 w-full rounded-xl bg-navy px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-navy-dark">Upload Sertifikat</button>' +
      "</form>";

    const certList =
      '<section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">' +
        '<h3 class="text-base font-extrabold text-slate-900">Daftar Sertifikat</h3>' +
        contentList("certificates", "Belum ada sertifikat.", function (item) {
          const c = findCourse(item.courseId);
          return '<p class="text-sm font-bold text-slate-900">' + escapeHtml(item.studentName || "-") + " — " + escapeHtml(c ? c.title : item.courseId) + "</p>" +
            '<p class="mt-0.5 text-xs text-slate-500">No. ' + escapeHtml(item.certNo || "-") + " · " + escapeHtml(item.mode || "ONLINE") + (item.note ? " · " + escapeHtml(item.note) : "") + " · " + (item.fileName ? "File: " + escapeHtml(item.fileName) : "Belum ada file") + "</p>";
        }, function (item) {
          if (!item.fileData) return "";
          return '<a href="' + item.fileData + '" download="' + escapeHtml(item.fileName || "Sertifikat") + '" class="rounded-lg border border-navy px-2.5 py-1.5 text-xs font-extrabold text-navy transition hover:bg-blue-50">Unduh</a>';
        }) +
      "</section>";

    root.innerHTML =
      header + monitorSection +
      '<div class="grid gap-6 lg:grid-cols-2">' +
        '<div class="space-y-4">' + materiForm + materiList + "</div>" +
        '<div class="space-y-4">' + tugasForm + tugasList + "</div>" +
      "</div>" +
      certForm + certList;
  }

  /* ============================================================
   * 9. INISIALISASI
   * ============================================================ */
  document.addEventListener("DOMContentLoaded", function () {
    const page = document.body.getAttribute("data-page");
    if (page === "home") initHome();
    if (page === "dashboard") initDashboard();
    if (page === "guru-login") initGuruLogin();
    if (page === "guru") initGuruDashboard();

    const menuBtn = document.getElementById("menuBtn");
    const mobileMenu = document.getElementById("mobileMenu");
    if (menuBtn && mobileMenu) {
      menuBtn.addEventListener("click", function () {
        const open = mobileMenu.classList.toggle("hidden") === false;
        menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }
  });
})();
