# Deploy — Chorva Bozori

Ilova to'liq server (Node) sifatida ishlaydi: **Next.js 16 + Prisma + SQLite**, media
fayllar diskka yuklanadi. Ma'lumot saqlanishi uchun **doimiy disk/volume** kerak.

Ma'lumot va yuklashlar joyi ikkita muhit o'zgaruvchisi bilan boshqariladi:

| O'zgaruvchi     | Lokal (default)        | Production (disk /var/data)   |
| --------------- | ---------------------- | ----------------------------- |
| `DATABASE_URL`  | `file:./dev.db`        | `file:/var/data/prod.db`      |
| `UPLOADS_DIR`   | `public/uploads`       | `/var/data/uploads`           |

Media `/media/<fayl>` route orqali diskdan beriladi (video seek uchun HTTP Range bor).

---

## Variant A — Render (render.yaml bilan, tavsiya etiladi)

1. Kodni GitHub'ga joylang (pastdagi "GitHub'ga yuklash" bo'limiga qarang).
2. https://dashboard.render.com → **New +** → **Blueprint**.
3. Repozitoriyingizni tanlang. Render `render.yaml` ni o'qib, web service + 1 GB disk
   (`/var/data`) + kerakli env o'zgaruvchilarni avtomatik sozlaydi.
4. **Apply** → build (`npm ci --include=dev && prisma generate && next build`) va
   start (`start:prod`: `prisma db push` → bo'sh bo'lsa seed → `next start`).
5. Birinchi deploy'da baza avtomatik seed qilinadi (6 foydalanuvchi, 13 e'lon, 6 xizmat).

> Eslatma: doimiy disk **Starter** (pullik, ~$7/oy) rejasini talab qiladi. Bepul demo
> uchun `render.yaml`dagi `plan: free` qiling va `disk:` blokini hamda `/var/data`
> yo'llarini olib tashlang — lekin unda restartda ma'lumot va yuklashlar o'chadi.

## Variant B — Railway (volume bilan)

1. Kodni GitHub'ga joylang.
2. https://railway.app → **New Project** → **Deploy from GitHub repo** → repo tanlang.
3. Service → **Variables**: `NODE_ENV=production`, `DATABASE_URL=file:/data/prod.db`,
   `UPLOADS_DIR=/data/uploads`.
4. Service → **Settings** → **Volumes**: yangi volume, mount path `/data`.
5. **Settings** → **Deploy**:
   - Build: `npm ci --include=dev && npx prisma generate && npm run build`
   - Start: `npm run start:prod`
6. Deploy. Birinchi ishga tushishda baza seed qilinadi.

---

## GitHub'ga yuklash (ikkala variant uchun ham kerak)

```bash
# gh CLI bilan (oson):
gh repo create chorva-bozori --private --source=. --remote=origin --push

# yoki qo'lda:
git remote add origin https://github.com/<foydalanuvchi>/chorva-bozori.git
git push -u origin master
```

`prisma/dev.db`, `public/uploads/`, `.env` git'ga kirmaydi (`.gitignore`da) — bu to'g'ri,
production o'z diskidan foydalanadi.
