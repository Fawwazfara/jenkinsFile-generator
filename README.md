# Self-Service Jenkinsfile Generator

Aplikasi web statis **zero-dependency** (tanpa backend dan tanpa `npm install`) dengan antarmuka wizard 4 langkah bergaya **Claymorphism** untuk menghasilkan `Jenkinsfile` siap pakai berbasis Jenkins Shared Library (`../shared-library`).

## Alur 4 Halaman Wizard

1. **Halaman 1 — Landing Page**: Penjelasan singkat tujuan aplikasi dan tombol **Mulai**.
2. **Halaman 2 — Prasyarat Jenkins**: Panduan mendaftarkan repo ke *Global Pipeline Libraries*, prasyarat agent Docker (`HOST_JENKINS_HOME`), dan penyiapan `Jenkinsfile` di root project.
3. **Halaman 3 — Pilih Stack & Skala Project**: Pilih stack (**Laravel / PHP**, **Node.js**, atau **Go**) serta rekomendasi skala (**Sederhana / MVP**, **Menengah / Tim**, atau **Skala Besar / Enterprise**).
4. **Halaman 4 — Konfigurator & Live Output (Split 2 Kolom)**:
   - **Kiri**: Tab konfigurasi yang ringkas dan lega (`Dasar & Test`, `Keamanan`, `Docker & Trivy`, `Deploy & Notif`).
   - **Kanan**: Live `Jenkinsfile` (Ringkas / Modular), template `Dockerfile` & `gitleaks.toml`, stage flow, serta tombol **Copy** & **Download**.

## Cara Menjalankan (Tanpa `npm install`)

1. **Via server lokal (direkomendasikan):**

```bash
cd jenkinsfile-generator
python3 -m http.server 4173
```

Lalu buka `http://localhost:4173` di browser.

2. **Atau langsung buka file:**

Klik dua kali [index.html](file:///home/phaethon/Documents/kumpulan%20web/CI-CD/jenkinsfile-generator/index.html) langsung di browser.
