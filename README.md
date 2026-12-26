# Car Free Day Arjawinangun — Android APK & PWA

Aplikasi pemantau rute jalanan, jadwal kegiatan real-time, notifikasi penutupan jalan, navigasi titik parkir terdekat, direktori UMKM, check-in QR Doorprize, tips hidup sehat, dan berbagi momen **Car Free Day Arjawinangun**.

Proyek ini sudah dikonfigurasi dengan **Capacitor Android** dan **GitHub Actions** (`.github/workflows/build-apk.yml`) sehingga bisa langsung di-build menjadi file **`.apk`** di GitHub tanpa perlu instal Android Studio.

---

## Cara Build APK Otomatis di GitHub

1. **Upload / push** seluruh file proyek ini ke repository GitHub (branch `main` atau `master`).
2. Buka tab **Actions** di repository GitHub Anda.
3. Workflow **Build Android APK** akan berjalan otomatis setiap kali ada `push` ke `main` / `master`.
   - Anda juga bisa menjalankannya manual lewat tombol **Run workflow** lalu pilih `debug` (siap langsung dipasang di HP Android) atau `release`.
4. Setelah selesai (tanda centang hijau), klik hasil workflow tersebut lalu unduh artifact **`CFD-Arjawinangun-debug-apk`**.
5. Ekstrak file `.zip`, pindahkan **`CFD-Arjawinangun-debug.apk`** ke HP Android, lalu instal.

---

## Signed Release APK (Opsional untuk Play Store / Rilis Resmi)

Jika ingin menghasilkan APK release yang sudah ditandatangani (signed):

1. Tambahkan **Secrets** di GitHub: **Settings → Secrets and variables → Actions → New repository secret**:
   - `ANDROID_KEYSTORE_BASE64`: isi file `.jks` / `.keystore` yang sudah di-encode base64 (`base64 -w 0 release.keystore`).
   - `ANDROID_KEYSTORE_PASSWORD`: password keystore.
   - `ANDROID_KEY_ALIAS`: alias key.
   - `ANDROID_KEY_PASSWORD`: password key.
2. Jalankan workflow manual dengan memilih **`build_type: release`**.
3. Unduh artifact **`CFD-Arjawinangun-release-apk`**.

---

## Pengembangan & Build Lokal

```bash
# 1. Instal dependensi
npm install

# 2. Jalankan server pengembangan web
npm run dev

# 3. Cek TypeScript & build produksi
npm run lint
npm run build

# 4. Siapkan proyek Android lengkap (ikon, izin lokasi/notifikasi, & sync dist/)
npm run android:prepare

# 5. Buka di Android Studio (opsional)
npm run android:open
```

---

## Struktur Konfigurasi Android & PWA

- `.github/workflows/build-apk.yml` — Workflow otomatis GitHub Actions (Node 24, Java 21, Capacitor, Gradle).
- `capacitor.config.ts` — Konfigurasi aplikasi Android (`id.arjawinangun.cfd`, `CFD Arjawinangun`).
- `scripts/configure-android.mjs` — Script otomatis menambahkan izin (`INTERNET`, `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION`, `POST_NOTIFICATIONS`), menyalin ikon multi-resolusi, warna adaptif `#0E5A36`, dan auto-versioning dari `github.run_number`.
- `resources/android/` — Aset ikon launcher Android (`mdpi` hingga `xxxhdpi`) termasuk foreground & round icon.
- `public/manifest.webmanifest` & `public/sw.js` — Dukungan instalasi PWA dan mode offline.
