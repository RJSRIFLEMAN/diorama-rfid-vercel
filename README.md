# Diorama Rumah Adat RFID (Siap Deploy ke Vercel)

Proyek Next.js 15 + React 19 + Tailwind 4 + MQTT.js (WSS) yang sudah lengkap dan siap langsung di-deploy ke Vercel.

## Cara Menjalankan Lokal
1. Salin `.env.example` menjadi `.env.local` (opsional, karena nilai bawaan sudah mengarah ke `wss://broker.hivemq.com:8884/mqtt` dan prefix `diorama-ganti-kode-unik-8x2k`).
2. Jalankan:
   ```bash
   npm install
   npm run typecheck
   npm run dev
   ```
3. Buka `http://localhost:3000`.

## Cara Deploy ke Vercel
1. Ekstrak folder `diorama-rfid-vercel` ini ke dalam repository GitHub kamu.
2. Push ke GitHub (`git add . && git commit -m "init diorama rfid" && git push`).
3. Buka dashboard Vercel → **Add New Project** → pilih repository tersebut.
4. (Opsional) Di **Environment Variables**, masukkan isi dari `.env.example` jika ingin mengganti prefix topic atau URL broker WSS.
5. Klik **Deploy**.
