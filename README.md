# Dashboard Rekap Nilai — Kelas VI SD Negeri 1 Katobengke

Dashboard rekap nilai dengan **penyimpanan di server**. Sebelumnya data hanya
tersimpan di browser (localStorage) sehingga setiap perangkat punya data sendiri
dan bisa hilang. Sekarang semua nilai disimpan di **Netlify Blobs**, jadi data
yang sama bisa dibuka dan diedit dari komputer atau HP mana pun.

## Isi proyek

```
rekap-nilai/
├── index.html              ← dashboard (sudah terhubung ke backend)
├── netlify.toml            ← konfigurasi Netlify
├── package.json            ← daftar dependency (@netlify/blobs)
└── netlify/
    └── functions/
        └── data.js         ← backend: API simpan & baca data
```

## Cara kerja singkat

- Saat halaman dibuka, semua data diambil sekali dari server (`GET /.netlify/functions/data`).
- Setiap kali Anda mengedit nilai/siswa/mapel/tahun, perubahan langsung dikirim
  ke server (`POST`) dan disimpan permanen.
- Jika server tidak terjangkau (mis. file dibuka langsung tanpa Netlify),
  dashboard tetap jalan memakai data cadangan di browser dan menampilkan
  peringatan "Mode offline".

---

## Cara hosting ke Netlify (TANPA terminal — direkomendasikan)

Karena backend memakai paket `@netlify/blobs`, Netlify perlu menjalankan langkah
build untuk memasang paket itu. Cara paling mudah dan andal adalah lewat GitHub
(semua bisa dilakukan dari browser, tidak perlu menginstal apa pun):

### 1. Siapkan akun
- Buat akun gratis di **https://github.com** dan **https://netlify.com**.

### 2. Unggah proyek ke GitHub
1. Di GitHub klik **New repository** → beri nama (mis. `rekap-nilai`) → **Create**.
2. Di halaman repo kosong, klik **uploading an existing file**.
3. **Seret seluruh isi folder ini** (file `index.html`, `netlify.toml`,
   `package.json`, dan folder `netlify/`) ke area unggah, lalu **Commit changes**.
   > Penting: jaga struktur folder — `data.js` harus tetap berada di dalam
   > `netlify/functions/`.

### 3. Hubungkan ke Netlify
1. Di Netlify klik **Add new site → Import an existing project**.
2. Pilih **GitHub**, izinkan akses, lalu pilih repo `rekap-nilai`.
3. Biarkan pengaturan apa adanya (tidak perlu mengisi build command),
   klik **Deploy site**.
4. Tunggu hingga selesai. Netlify otomatis memasang `@netlify/blobs` dan
   mengaktifkan backend. Situs Anda siap di alamat seperti
   `https://nama-acak.netlify.app`.

Selesai. Setiap kali Anda mengubah file di GitHub, Netlify akan otomatis
men-deploy ulang.

---

## Alternatif: lewat terminal (Netlify CLI)

Jika Anda nyaman dengan terminal dan sudah memasang **Node.js**:

```bash
cd rekap-nilai
npm install                 # memasang @netlify/blobs
npx netlify-cli deploy --prod
```

Ikuti perintah login/buat-situs yang muncul. CLI akan mengunggah situs beserta
backend-nya.

### Menguji di komputer sendiri (opsional)
```bash
npm install
npx netlify-cli dev
```
Lalu buka alamat lokal yang ditampilkan (mis. `http://localhost:8888`).
Saat memakai `netlify dev`, data disimpan di penyimpanan lokal terpisah —
tidak memengaruhi data produksi.

> Catatan: **menyeret folder langsung** ke app.netlify.com/drop **tidak
> disarankan** untuk proyek ini. Cara itu melewati langkah build, sehingga
> paket `@netlify/blobs` tidak terpasang dan backend tidak akan berfungsi.
> Gunakan metode GitHub atau CLI di atas.

---

## Catatan privasi (penting)

Data nilai siswa adalah informasi pribadi. Dengan pengaturan default, alamat
situs bisa diakses siapa saja yang tahu URL-nya. Untuk melindunginya, di
dashboard Netlify Anda dapat mengaktifkan **Site protection** (proteksi kata
sandi) atau **Netlify Identity** agar hanya orang berwenang yang bisa membuka:
buka **Site configuration → Access & security**. Sangat disarankan mengaktifkan
ini sebelum mengisi data asli.

## Backup data

Karena tiap perubahan juga disimpan sebagai cadangan di browser, dan Anda bisa
mengekspor data kapan saja lewat tombol **⬇ Export CSV** di dashboard, sebaiknya
ekspor CSV secara berkala sebagai arsip tambahan.
