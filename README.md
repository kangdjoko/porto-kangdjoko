# Portofolio Kang Djoko (versi Vercel)

Situs portofolio dengan dashboard admin sendiri: login username dan kata sandi, draf, sampah, unggah gambar dan video, tanpa akun Claude.

- **Situs publik:** `public/index.html` (hanya menampilkan proyek berstatus Terbit)
- **API:** `api/` (login, daftar proyek, kelola proyek, unggah)
- **Data proyek:** Redis (Upstash, lewat Vercel Marketplace)
- **Gambar dan video:** Vercel Blob (akses Public)

## Langkah pemasangan

1. **GitHub.** Buat repositori baru, lalu unggah seluruh isi folder ini ke dalamnya.
2. **Vercel.** Buka vercel.com, pilih *Add New > Project*, impor repositori tadi. Framework Preset biarkan *Other*. Pengaturan build sudah ada di `vercel.json`. Jangan klik Deploy dulu jika Anda ingin mengisi variabel lebih dulu (boleh deploy dulu, nanti redeploy).
3. **Blob.** Di proyek Vercel buka tab *Storage*, buat **Blob**, pilih akses **Public**, lalu sambungkan ke proyek ini. Variabel `BLOB_READ_WRITE_TOKEN` terisi otomatis.
4. **Redis.** Di tab *Storage* (atau Marketplace), tambahkan **Upstash Redis**, buat database, lalu sambungkan ke proyek ini. Variabel Redis terisi otomatis.
5. **Variabel admin.** Di *Settings > Environment Variables* tambahkan:
   - `ADMIN_USER`: username Anda
   - `ADMIN_PASSWORD`: kata sandi panjang dan unik
   - `SESSION_SECRET`: teks acak panjang, buat dengan `openssl rand -hex 32`
6. **Redeploy.** Buka tab *Deployments*, pilih deployment terakhir, lalu *Redeploy*.
7. **Domain sendiri (opsional).** *Settings > Domains*, tambahkan domain, lalu atur DNS sesuai petunjuk Vercel. HTTPS aktif otomatis.

## Cara memakai

- Buka situs Anda, tekan **Login**, masuk dengan `ADMIN_USER` dan `ADMIN_PASSWORD`.
- Di **Dashboard**: tambah proyek (status Draf atau Terbit), sunting, jadikan draf, pindah ke sampah, pulihkan, atau hapus permanen (berkas di Blob ikut terhapus).
- Sampul adalah satu gambar. Konten proyek boleh banyak gambar atau video MP4/WebM (maks. 50 MB per berkas di tampilan, batas server 100 MB).
- Sesi login berlaku 7 hari, dan logout otomatis setelah 30 menit tanpa aktivitas di peramban.

## Keamanan

- Sesi memakai cookie HttpOnly, Secure, SameSite=Strict yang ditandatangani. Semua perubahan data dicek di server, bukan hanya di tombol.
- Percobaan login dibatasi 8 kali per 15 menit per alamat IP.
- Draf dan sampah hanya dikirim server kepada admin yang login.
- Berkas gambar draf tetap berada di Blob dengan alamat acak yang sulit ditebak, tetapi bukan rahasia mutlak. Jangan unggah materi yang benar-benar rahasia.
- Anti-unduh dan watermark di tampilan karya hanya menyulitkan. Tangkap layar dan pengambilan lewat alat pengembang tidak bisa dicegah sepenuhnya.

## Pengembangan lokal (opsional)

```
npm install
npm i -g vercel
vercel link && vercel env pull .env.local
vercel dev
```

## Pindah dari versi Claude

Data dan berkas versi Claude tidak ikut terbawa. Unggah ulang proyek lewat Dashboard.

## Jika ada masalah

- *Login gagal "belum diisi"*: tiga variabel admin belum ada, atau belum redeploy setelah mengisinya.
- *Gagal terhubung ke Redis*: database Upstash belum disambungkan ke proyek ini.
- *Unggah gagal*: Blob belum disambungkan, atau dibuat dengan akses Private (harus Public).
- *Build gagal di langkah esbuild*: pastikan `npm install` berhasil dan `package.json` tidak berubah.
