# Inventory Management App

Aplikasi ini adalah sistem manajemen inventaris berbasis web yang dibangun dengan Next.js dan React. Anda dapat menambah, mengedit, menghapus, serta mencari barang berdasarkan kategori dan memantau stok minimum. Terdapat fitur khusus untuk user gudang dan admin.

## Cara Menjalankan Aplikasi

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Jalankan server pengembangan**

   ```bash
   npm run dev
   ```

3. **Build & start**

   ```bash
   npm run build
   npm start
   ```

...existing code... 4. **Jalankan Aplikasi Backend**

- Clone repo backend:
  ```bash
  git clone https://github.com/yudha-Dlesmana/inventory-management-BE-fastAPI.git
  cd backend-repo
  ```
- Ikuti petunjuk di README repository backend (setup .env, database, dan dependencies).
- Jalankan server sesuai instruksi repository dan pastikan port sesuai konfigurasi frontend.

...existing code...

5. **Buka aplikasi di browser**
   - [http://localhost:3000](http://localhost:3000)

## ✨ Fitur Utama

- CRUD data inventaris (tambah, edit, hapus barang)
- Pencarian barang berdasarkan kategori
- Filter barang dengan stok di bawah minimum
- Dialog konfirmasi hapus dan form edit/tambah
- Tampilan responsif dan modern

## 📁 Struktur Utama

- `app/inventory/page.tsx` — Halaman utama inventaris
- `app/login/page.tsx` — Halaman Login
- `app/register/page.tsx` — Halaman Register
- `components/` — Kumpulan komponen yang digunakan

## ⚙️ Kebutuhan

- Node.js v20.9+
- Paket manager (npm)

---
