# Chorva Bozori 🐄

O'zbekiston uchun chorva mollari, parrandalar va uy hayvonlari savdosi marketplace'i (OLX/Avito uslubida). Dizayn-prototipdan to'liq fullstack ilovaga ko'chirilgan.

## Texnologiyalar

- **Frontend**: Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS v4 + Lucide Icons
- **Backend**: Next.js API Routes + Prisma ORM
- **Baza**: SQLite (PostgreSQL'ga oson o'tkaziladi — `prisma/schema.prisma` da provider almashtiriladi)
- **Font**: Manrope (Google Fonts, next/font orqali)

## Ishga tushirish

```bash
npm install          # paketlarni o'rnatish
npm run db:setup     # bazani yaratish + demo-data (13 e'lon, 6 foydalanuvchi, 1 demo suhbat)
npm run dev          # http://localhost:3000
```

Production uchun:

```bash
npm run build
npm start
```

## Imkoniyatlar

- 🔍 Real-time qidiruv (250ms debounce), viloyat + kategoriya + narx + jins + emlangan filtrlari (hammasi server-side, AND rejimda)
- 🏷️ TOP / ZOTDOR badge'lar, premiumFirst saralash
- ❤️ Saqlangan e'lonlar (optimistik toggle, bazada saqlanadi, jonli counterlar)
- 📄 E'lon detali: galereya (←/→ klaviatura, thumbnaillar), xususiyatlar grid, o'xshash e'lonlar, Telegram deeplink, telefon raqamni 2 bosqichda ko'rsatish, ko'rishlar hisoblagichi
- 💬 Ilova ichida chat: e'lon sahifasidan «Xabar yozish», suhbatlar ro'yxati + yozishmalar oynasi (mobil: bir panel, desktop: ikki panel), o'qilmagan xabarlar badge'i (header, pastki navbar, profil), demo sotuvchi avto-javob beradi
- 💳 Hamyon: balans, to'ldirish (demo), to'lovlar tarixi; TOP tarifi ko'rsatilgan
- ⚡ TOPga chiqarish: profil → «TOPga» → balansdan 50 000 so'm yechiladi (atomik tranzaksiya), balans yetmasa hamyon ochiladi
- 🛡️ Shikoyat qilish: sabab (5 variant) + izoh bilan, bazaga yoziladi
- ⚙️ Sozlamalar: e'lonlar ko'rinishi (katakcha/ro'yxat) va valyuta belgisi (so'm/UZS) — localStorage'da saqlanadi
- ➕ E'lon berish: 2 qadamli forma + haqiqiy rasm yuklash (8 tagacha, `public/uploads`ga saqlanadi) → moderatsiya statusi bilan profilga tushadi
- 👤 Profil: statistika, mening e'lonlarim (Faol / Moderatsiyada), ma'lumotlarni tahrirlash, menyu
- 📱 To'liq responsive: 768px breakpoint, mobil pastki navbar, bottom-sheet modallar
- 🔗 URL sinxronizatsiya: `/listing/CH-1042` (ulashiladigan havolalar, SSR metadata), `/?cat=cow&region=Buxoro&q=sigir`

## API

| Endpoint | Tavsif |
|---|---|
| `GET /api/listings` | Filtrlash + qidiruv + saralash + pagination (`q, cat, region, min, max, gender, vaccinated, saved, limit, offset`) |
| `POST /api/listings` | Yangi e'lon (moderatsiya statusi bilan) |
| `GET /api/listings/:id` | Detal + o'xshash e'lonlar (+ko'rishlar hisobi; `?peek=1` — hisoblamasdan) |
| `POST /api/listings/:id/boost` | E'lonni TOPga chiqarish (balansdan yechiladi, 402 — balans yetarli emas) |
| `POST /api/favorites/toggle` | Saqlash/olib tashlash |
| `GET /api/me` | Joriy foydalanuvchi, saqlanganlar, mening e'lonlarim, statistika |
| `PUT /api/me` | Profil ma'lumotlarini yangilash (ism, telefon, username) |
| `GET /api/chats` | Suhbatlar ro'yxati + o'qilmaganlar soni |
| `POST /api/chats` | Yangi suhbat + birinchi xabar (`sellerTg, listingId, text`) |
| `GET /api/chats/:id` | Suhbat xabarlari (o'qildi deb belgilaydi; demo avto-javob) |
| `POST /api/chats/:id` | Xabar yuborish |
| `GET /api/wallet` | Balans + so'nggi 30 tranzaksiya |
| `POST /api/wallet` | Balansni to'ldirish (demo) |
| `POST /api/reports` | E'lon ustidan shikoyat (sabab + izoh) |
| `POST /api/upload` | Rasm yuklash (multipart, 8 tagacha, 8 MB gacha) |

## Struktura

```
prisma/            # sxema (User, Listing, Favorite, Conversation, Message,
                   # Transaction, Report) + seed
src/app/           # sahifalar + API route'lar
src/components/    # Marketplace (orkestrator), Header, ListingCard, ChatView,
                   # FilterModal, DetailModal, PostModal, ProfileView, BottomNav,
                   # WalletModal, SettingsModal, ReportModal, EditProfileModal
src/lib/           # konstantalar (dizayn tokenlari, ikonkalar, gradientlar),
                   # format, serialize, prisma client
```

## Eslatmalar

- Auth yo'q — dizaynda login ekrani bo'lmagani uchun bitta demo foydalanuvchi (Aziz Karimov) bilan ishlaydi. Keyinchalik NextAuth/Clerk ulash oson.
- Rasmsiz e'lonlar kategoriya-rangli gradient placeholder bilan ko'rsatiladi (prototipdagidek).
- Bazani qayta to'ldirish: `npm run db:seed`.
