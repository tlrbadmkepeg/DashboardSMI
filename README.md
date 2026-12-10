# Dashboard SMI BPSDMP

Dashboard Sistem Manajemen Integrasi BPSDMP dalam bentuk **situs statis**. Tidak perlu `npm install` atau proses build.

## Isi folder

| Berkas/folder | Fungsi |
|---|---|
| `index.html` | Halaman utama |
| `assets/app.js` | Aplikasi dashboard |
| `assets/smi.css` | Stylesheet hasil kompilasi Tailwind CSS 3.4.17 (tidak lagi memakai cdn.tailwindcss.com) |
| `assets/icons.js` | Ikon Lucide yang disimpan lokal (pengganti lucide-react dari CDN) |
| `data/*.json`, `data/data.js` | Data SMI, Panduan, dan Lampiran (`data.js` dipakai bila dibuka langsung dari komputer) |
| `brand/`, `diagram/` | Logo dan bagan resmi |
| `dokumen/` | Kebijakan SMI bertanda tangan, SK Kepala BPSDMP Nomor 36.1 Tahun 2026 tentang Tim SMI (PDF dan gambar halaman `dokumen/sk-tim/`) |
| `kanal/` | Gambar profil kanal konsultasi dan pelaporan (SANDRA, UPG, Lapor Gratifikasi, WBS, SP4N-LAPOR!) |
| `pelatihan/` | Gambar sampul lima pelatihan e-learning |
| `tools/tailwind/` | Konfigurasi untuk menyusun ulang `assets/smi.css` bila kelas tampilan di `app.js` berubah |
| `lampiran/` | Gambar setiap halaman Lampiran 1–14 dan PDF per lampiran, dirender dari PDF resmi Panduan SMI BPSDMP dengan watermark merah “DOKUMEN TERKENDALI” |
| `.github/workflows/deploy.yml` | Publikasi otomatis ke GitHub Pages |
| `.nojekyll` | Mencegah GitHub memproses ulang berkas |

## Memperbarui repository yang sudah berjalan

Bila repository sudah berisi versi statis sebelumnya, cukup unggah **isi** paket pembaruan (`DashboardSMI-pembaruan.zip`) ke akar repository lewat *Add file → Upload files*, lalu *Commit changes*. Berkas dengan nama yang sama akan tergantikan; folder baru (`kanal/`, `pelatihan/`, `fonts/`, `dokumen/sk-tim/`) ikut ditambahkan. GitHub Actions akan memublikasikan ulang secara otomatis.

## Mengunggah ke GitHub (repository `DashboardSMI`)

1. **Kosongkan repository lama.** Isi repository sekarang adalah proyek lama (folder `src`, `components`, `pages`, `vite.config.ts`, dsb.) yang memerlukan build dan tidak akan tampil. Cara termudah dengan GitHub Desktop: clone repository, hapus semua isinya **kecuali folder `.git`**, lalu salin seluruh isi folder ini.
   Lewat browser: hapus berkas/folder lama satu per satu, lalu *Add file → Upload files* dan seret **isi** folder ini (bukan foldernya).
2. Pastikan `.github/workflows/deploy.yml` dan `.nojekyll` ikut terunggah (keduanya tersembunyi di Windows/Mac). Bila tidak, buat lewat *Add file → Create new file* dan tempel isinya.
3. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
4. Buka tab **Actions** dan tunggu "Publikasikan Dashboard SMI ke GitHub Pages" bercentang hijau (± 1 menit).
5. Buka `https://tlrbadmkepeg.github.io/DashboardSMI/`.

Alternatif tanpa Actions: **Settings → Pages → Source: Deploy from a branch → `main` / `(root)`**, lalu hapus folder `.github`.

## Membuka langsung di komputer

Klik dua kali `index.html`. Komputer harus terhubung ke internet karena pustaka tampilan (React, Recharts, Tailwind, ikon) dimuat dari CDN.

## Memperbarui data

Ubah `data/smi.json`, `data/panduan.json`, atau `data/lampiran.json`. Bila dashboard juga dibuka langsung dari komputer, perbarui `data/data.js` dengan isi yang sama.

## Menyusun ulang stylesheet

`assets/smi.css` disusun dari konfigurasi di `tools/tailwind/`. Bila `assets/app.js` diubah dan memakai kelas Tailwind baru, jalankan dari folder `tools/tailwind/`:

```
npx tailwindcss@3.4.17 -c tailwind.config.js -i input.css -o ../../assets/smi.css --minify
```

## Halaman login

Dashboard menampilkan halaman login sebelum isi dibuka (username dan password ditetapkan BPSDMP). Kode hanya menyimpan nilai hash SHA-256 kredensial, bukan password-nya. Sesi berakhir saat tombol **Keluar** ditekan atau tab browser ditutup.

Login ini adalah login tampilan di browser. GitHub Pages tidak menyediakan pemeriksaan di server, sehingga berkas data dan dokumen tetap dapat diakses melalui alamat berkasnya secara langsung. Untuk perlindungan penuh, dashboard perlu dipindahkan ke layanan hosting yang mendukung pemeriksaan login di server dan repository dijadikan privat.

Untuk mengganti kredensial, hitung hash baru dari teks `smi-bpsdmp|USERNAME|PASSWORD`, misalnya `printf 'smi-bpsdmp|USERNAME|PASSWORD' | sha256sum`, lalu ganti nilai `SMI_LOGIN_HASH` di `assets/app.js`.

