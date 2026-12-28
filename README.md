# LMS LKP Binar Komputer Tegal — Prototipe Statis

Prototipe **Learning Management System (LMS)** statis untuk **LKP Binar Komputer Tegal**.
Dibuat dengan HTML5, Tailwind CSS (via CDN), dan Vanilla JavaScript. Tanpa backend, tanpa Node.js, tanpa npm.

Prototipe ini siap diintegrasikan ke **Supabase** (auth & database) dan **Google Form** (pendaftaran, pembayaran, kuis).

> **Catatan:** Folder `pages/`, `js/`, `css/` berisi prototipe lama (dengan login dan kuis internal) dan tidak dipakai oleh halaman utama baru. Halaman baru hanya memakai 4 file di root.

## Struktur File (Prototipe Baru)

```
.
├── index.html            # Halaman utama, katalog kursus, form pendaftaran, floating AI assistant
├── dashboard.html        # Dashboard siswa, progress modul, materi/tugas dari guru, kuis Google Form, sertifikat PDF
├── login-guru.html       # Halaman login guru
├── guru-dashboard.html   # Dashboard guru: pantau siswa, tambah materi, tugas, dan sertifikat
├── app.js                # Logika UI, data dummy kursus, local state, chatbot statis, generator sertifikat
├── supabase-config.js    # Templat koneksi Supabase & helper (fetchCourses, registerStudent, getStudentProgress)
├── assets/images/logo-binar.png
└── README.md
```

## Aturan Bisnis

1. **Semua kursus berbayar.** Setiap kursus punya harga dan pilihan mode belajar **ONLINE** atau **OFFLINE**.
2. **Tanpa kuis internal.** Setiap modul punya tombol "Kerjakan Kuis Modul" yang membuka Google Form di tab baru.
3. **Sertifikat hanya diunggah oleh guru.** Siswa tidak dapat membuat sertifikat sendiri. Guru mengunggah file sertifikat (PDF atau gambar) di Dashboard Guru, lalu siswa dapat mengunduhnya di bagian "Sertifikat Saya" pada Dashboard Siswa setelah progress kursus mencapai 100%.

## Kursus (Data Dummy)

| Kursus | Biaya | Mode | Modul |
|---|---|---|---|
| Office Suite (Komputer Kantor) | Rp 350.000 | ONLINE, OFFLINE | 4 |
| Desain Grafis | Rp 450.000 | ONLINE, OFFLINE | 4 |
| Teknik Komputer & Jaringan (TKJ) | Rp 550.000 | ONLINE, OFFLINE | 4 |
| Web Development | Rp 650.000 | ONLINE, OFFLINE | 4 |

## Cara Menjalankan

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

Buka **http://127.0.0.1:8765/index.html**

- Dashboard siswa demo tersedia di **http://127.0.0.1:8765/dashboard.html**.
- Dashboard guru: login di **http://127.0.0.1:8765/login-guru.html**.
  - Akun demo: `guru@binarkomputer.sch.id` / `binar123`.
- Data siswa demo: Raka Pratama, kursus Office Suite (mode ONLINE), 2 dari 4 modul selesai.

## Fitur Guru

- **Login guru** (`login-guru.html`). Sesi disimpan di `localStorage` dengan kunci `binar_guru_session`.
- **Pantau siswa**: daftar siswa, kursus, mode, progress %, dan tombol WhatsApp ke siswa.
- **Tambah materi** (kursus, jenis, link, catatan) — tampil di Dashboard Siswa.
- **Tambah tugas** (kursus, tenggat, link, instruksi) — tampil di Dashboard Siswa.
- **Upload sertifikat**: pilih siswa, unggah file sertifikat (PDF/gambar, maks. 1,5 MB), isi catatan. Nomor sertifikat dibuat otomatis. Sertifikat tampil di Dashboard Siswa (bagian "Sertifikat Saya") dan bisa diunduh siswa. File disimpan sebagai data URL di `localStorage`.
- **Tombol WhatsApp guru**: 0857-2573-7285 (`https://wa.me/6285725737285`), juga dipakai sebagai kontak admin di halaman utama.
- Data materi, tugas, dan sertifikat disimpan di `localStorage` dengan kunci `binar_lms_guru_content_v1`.
- Data siswa bimbingan disimpan di `localStorage` dengan kunci `binar_lms_students_v1`.
- Saat Supabase aktif, login guru sebaiknya diganti dengan Supabase Auth (role guru).

## Mengganti Tautan Google Form

Semua tautan Google Form ada di bagian atas `app.js`:

```js
const GOOGLE_FORMS = {
  pendaftaran: "https://docs.google.com/forms/d/e/.../viewform",
  pembayaran: "https://docs.google.com/forms/d/e/.../viewform"
};
```

Tautan kuis per modul ada di properti `quizUrl` pada setiap modul di array `COURSES`.
Ganti semua URL yang berisi `GANTI_LINK` / `GANTI_KUIS` dengan tautan Google Form resmi.

## Mengaktifkan Supabase

1. Buat proyek di https://supabase.com, buka **Project Settings > API**.
2. Edit `supabase-config.js`:
   - Ganti `SUPABASE_URL` dan `SUPABASE_ANON_KEY`.
   - Ganti komentar `// const supabase = supabase.createClient(...)` menjadi kode aktif
     (di file ini client disimpan di variabel `supabaseClient` agar tidak bentrok dengan objek global CDN).
3. Selama URL dan key masih berisi `YOUR_`, semua helper mengembalikan `{ ok: false, source: "dummy" }`
   dan `app.js` memakai data dummy lokal.

CDN Supabase sudah dimuat di `<head>` `index.html` dan `dashboard.html`:

```html
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
```

### Tabel Supabase yang Disarankan

```sql
create table courses (
  id text primary key,
  title text not null,
  category text,
  price integer not null,
  modes text[] not null default '{ONLINE,OFFLINE}',
  duration text,
  description text,
  modules jsonb not null default '[]',
  created_at timestamptz default now()
);

create table registrations (
  id bigint generated always as identity primary key,
  full_name text not null,
  whatsapp text not null,
  email text not null,
  course_id text not null,
  course_title text,
  mode text not null check (mode in ('ONLINE', 'OFFLINE')),
  created_at timestamptz default now()
);

create table student_progress (
  id bigint generated always as identity primary key,
  student_id text not null,
  course_id text not null,
  completed_modules text[] not null default '{}',
  updated_at timestamptz default now(),
  unique (student_id, course_id)
);
```

### Helper di `supabase-config.js` (`window.BinarSupabase`)

| Fungsi | Kegunaan |
|---|---|
| `fetchCoursesFromSupabase(fallback)` | Ambil data dari tabel `courses`; fallback ke data dummy |
| `registerStudentToSupabase(formData)` | Simpan pendaftaran ke tabel `registrations` |
| `getStudentProgressFromSupabase(userId)` | Ambil progress siswa dari tabel `student_progress` |
| `saveStudentProgressToSupabase(userId, courseId, modules)` | Simpan progress modul (dipanggil dari dashboard) |

## Sertifikat

Sertifikat hanya diunggah oleh guru lewat form **Upload Sertifikat** di `guru-dashboard.html`.
Siswa melihat semua sertifikat yang diunggah untuk dirinya (dari semua kursus) di bagian **Sertifikat Saya** pada `dashboard.html`. Tombol **Unduh Sertifikat** hanya aktif jika progress kursus terkait sudah 100%. Jika belum 100%, tombol diganti label "Terkunci · progress X%". Setelah 100%, tombol mengubah data file menjadi Blob dan menyimpan file ke komputer siswa dengan nama file asli dari guru.
Saat Supabase aktif, file sertifikat sebaiknya disimpan di Supabase Storage, bukan di `localStorage`.

## Catatan Prototipe

- Data pendaftaran dan progress disimpan di `localStorage` dengan kunci `binar_lms_state_v1`.
- Chatbot ("Binar Assistant") statis: menjawab berdasarkan kata kunci, bukan model AI.
- Reset data demo: jalankan `localStorage.removeItem('binar_lms_state_v1')` di konsol browser lalu muat ulang.
  Untuk data guru, hapus juga `binar_lms_guru_content_v1`, `binar_lms_students_v1`, dan `binar_guru_session`.
- Form pendaftaran hanya prototipe: validasi ada di sisi browser, data asli tetap diisi lewat Google Form.
