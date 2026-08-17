import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function at(daysAgo: number, h: number, m: number) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(h, m, 0, 0);
  return d;
}

// Har doim oʻtmishda boʻlishi kafolatlangan vaqt — seed ertalab ishga tushirilsa
// ham xabarlar tartibi buzilmaydi va avto-javob mantigʻi ishlayveradi
function minsAgo(m: number) {
  return new Date(Date.now() - m * 60 * 1000);
}

const sellers = [
  { key: "aziz", name: "Aziz Karimov", tgUsername: "aziz_fermer", phone: "+998 97 700-11-22", verified: true, rating: 4.9, reviews: 14, memberSince: 2024, isMe: true, balance: 200000 },
  { key: "akmal", name: "Akmal Tursunov", tgUsername: "akmal_chorva", phone: "+998 90 123-45-67", verified: true, rating: 4.8, reviews: 26, memberSince: 2023, isMe: false },
  { key: "dilshod", name: "Dilshod Ergashev", tgUsername: "dilshod_agro", phone: "+998 91 234-56-78", verified: true, rating: 4.9, reviews: 41, memberSince: 2022, isMe: false },
  { key: "bahodir", name: "Bahodir Qodirov", tgUsername: "bahodir_otlar", phone: "+998 93 345-67-89", verified: false, rating: 4.6, reviews: 12, memberSince: 2024, isMe: false },
  { key: "gulnora", name: "Gulnora Karimova", tgUsername: "gulnora_parranda", phone: "+998 94 456-78-90", verified: true, rating: 4.7, reviews: 33, memberSince: 2023, isMe: false },
  { key: "sardor", name: "Sardor Raximov", tgUsername: "sardor_ferma", phone: "+998 88 567-89-01", verified: false, rating: 4.5, reviews: 9, memberSince: 2025, isMe: false },
];

type SeedListing = {
  id: string; title: string; price: number; category: string; region: string;
  description: string; params: [string, string][]; badge: string | null;
  status?: string; views: number; seller: string; createdAt: Date;
};

const listings: SeedListing[] = [
  {
    id: "CH-1042", title: "Golshtin zotli sogʻin sigir, 2-tugʻim, kuniga 18–20 litr sut",
    price: 21500000, category: "cow", region: "Toshkent vil.", badge: "top", views: 214, seller: "aziz",
    createdAt: at(0, 14, 20),
    description: "Ikkinchi tugʻimdagi sogʻin sigir. Kuniga 18–20 litr sut beradi, parvarishi yaxshi, barcha emlashlari oʻz vaqtida qilingan. Veterinar hujjatlari joyida, koʻrib olish mumkin.",
    params: [["Zoti", "Golshtin"], ["Yoshi", "4 yosh"], ["Jinsi", "Urgʻochi"], ["Vazni", "520 kg"], ["Emlangan", "Ha"], ["Sut", "18–20 l/kun"]],
  },
  {
    id: "CH-1038", title: "Hisori qoʻchqorlar, 55–70 kg, 8 bosh",
    price: 6800000, category: "sheep", region: "Samarqand", badge: "zot", views: 156, seller: "dilshod",
    createdAt: at(0, 11, 5),
    description: "Toza qonli hisori qoʻchqorlar, semirtirishga va nasl uchun juda mos. Narx bir bosh uchun, koʻtarasiga kelishiladi.",
    params: [["Zoti", "Hisori"], ["Yoshi", "1.5 yosh"], ["Jinsi", "Erkak"], ["Vazni", "55–70 kg"], ["Soni", "8 bosh"], ["Emlangan", "Ha"]],
  },
  {
    id: "CH-1029", title: "Axaltake zotli aygʻir, 5 yosh, pasporti bilan",
    price: 95000000, category: "horse", region: "Buxoro", badge: "top", views: 890, seller: "bahodir",
    createdAt: at(1, 18, 40),
    description: "Nasldor axaltake aygʻir, koʻrgazmalarda qatnashgan. Xarakteri yuvosh, egarga oʻrgatilgan. Zot pasporti va veterinar xulosasi bor.",
    params: [["Zoti", "Axaltake"], ["Yoshi", "5 yosh"], ["Jinsi", "Aygʻir"], ["Boʻyi", "1.62 m"], ["Hujjat", "Pasport bor"], ["Emlangan", "Ha"]],
  },
  {
    id: "CH-1051", title: "Brama joʻjalari, 1 oylik (donasi)",
    price: 85000, category: "bird", region: "Andijon", badge: null, views: 98, seller: "gulnora",
    createdAt: at(0, 9, 12),
    description: "Sof zotli brama joʻjalari, 1 oylik, baquvvat va sogʻlom. 40 dona bor, kamida 5 donadan sotiladi.",
    params: [["Zoti", "Brama"], ["Yoshi", "1 oylik"], ["Soni", "40 dona"], ["Emlangan", "Ha"]],
  },
  {
    id: "CH-1047", title: "Kaliforniya quyonlari, juftlik, 4 oylik",
    price: 260000, category: "rabbit", region: "Fargʻona", badge: null, views: 73, seller: "sardor",
    createdAt: at(1, 16, 25),
    description: "Kaliforniya zotli quyonlar juftligi, 4 oylik. Tez semiradi, goʻshti sifatli. Katak bilan birga berish ham mumkin.",
    params: [["Zoti", "Kaliforniya"], ["Yoshi", "4 oy"], ["Jinsi", "Juftlik"], ["Vazni", "3.2 kg"]],
  },
  {
    id: "CH-1033", title: "Simmental buqa, 480 kg, semirtirishga",
    price: 28000000, category: "cow", region: "Qashqadaryo", badge: "zot", views: 342, seller: "dilshod",
    createdAt: at(3, 13, 40),
    description: "Simmental zotli yosh buqa, vazni 480 kg. Yemga toʻq, sogʻlom, soʻyimga ham naslga ham mos.",
    params: [["Zoti", "Simmental"], ["Yoshi", "2 yosh"], ["Jinsi", "Erkak"], ["Vazni", "480 kg"], ["Emlangan", "Ha"]],
  },
  {
    id: "CH-1055", title: "Alabay kuchuklari, hujjatli, 2 oylik",
    price: 2500000, category: "pet", region: "Toshkent sh.", badge: "top", views: 421, seller: "aziz",
    createdAt: at(0, 8, 30),
    description: "Toza qonli alabay kuchuklari, ota-onasi koʻrsatiladi. Birinchi emlashlari qilingan, hujjatlari bor. 5 ta kuchuk qoldi.",
    params: [["Zoti", "Alabay (SAO)"], ["Yoshi", "2 oy"], ["Soni", "5 ta"], ["Emlangan", "Birinchi emlash"], ["Hujjat", "Bor"]],
  },
  {
    id: "CH-1026", title: "Karnika asalari oilalari, 4 ramkali paket",
    price: 1100000, category: "bee", region: "Namangan", badge: null, views: 187, seller: "sardor",
    createdAt: at(4, 10, 15),
    description: "Karnika zotli kuchli asalari oilalari. Ona arilar 2026-yilgi, tinch va mahsuldor. 12 ta oila mavjud.",
    params: [["Zoti", "Karnika"], ["Turi", "4 ramkali paket"], ["Soni", "12 oila"], ["Holati", "Kuchli"]],
  },
  {
    id: "CH-1019", title: "Merinos qoʻylar, 30 bosh, jun uchun",
    price: 4200000, category: "sheep", region: "Jizzax", badge: null, views: 129, seller: "dilshod",
    createdAt: at(1, 12, 10),
    description: "Merinos zotli qoʻylar, juni sifatli. Narx bir bosh uchun, hammasini olganga chegirma bor.",
    params: [["Zoti", "Merinos"], ["Yoshi", "1–3 yosh"], ["Soni", "30 bosh"], ["Emlangan", "Ha"]],
  },
  {
    id: "CH-1060", title: "Beda pichani, press (25 kg), yetkazib berish bor",
    price: 30000, category: "feed", region: "Sirdaryo", badge: null, views: 264, seller: "aziz",
    createdAt: at(5, 9, 0),
    description: "Yangi oʻrilgan beda pichani, press qilingan, har biri 25 kg. 500 dona mavjud, viloyatlarga yetkazib beramiz.",
    params: [["Turi", "Beda (press)"], ["Vazni", "25 kg/dona"], ["Miqdori", "500 dona"], ["Yetkazish", "Bor"]],
  },
  {
    id: "CH-1058", title: "Kurka (indyuk), katta, goʻshtga",
    price: 450000, category: "bird", region: "Xorazm", badge: null, views: 54, seller: "gulnora",
    createdAt: at(0, 10, 45),
    description: "Katta kurkalar, vazni 12–15 kg. Uy sharoitida boqilgan, goʻshti toza. 10 dona bor.",
    params: [["Turi", "Kurka"], ["Yoshi", "8 oy"], ["Vazni", "12–15 kg"], ["Soni", "10 dona"]],
  },
  {
    id: "CH-1012", title: "Qorabayir ot, arava va ish uchun, yuvosh",
    price: 32000000, category: "horse", region: "Surxondaryo", badge: null, views: 176, seller: "bahodir",
    createdAt: at(6, 15, 30),
    description: "Qorabayir zotli ish oti, 6 yosh. Aravaga va yukka oʻrgatilgan, juda yuvosh. Taqalari yangi.",
    params: [["Zoti", "Qorabayir"], ["Yoshi", "6 yosh"], ["Jinsi", "Aygʻir"], ["Boʻyi", "1.48 m"], ["Emlangan", "Ha"]],
  },
  {
    id: "CH-1066", title: "Hisori qoʻzilar, 6 oylik, 12 bosh",
    price: 3900000, category: "sheep", region: "Toshkent vil.", badge: null, views: 0, seller: "aziz",
    status: "moderation", createdAt: at(0, 7, 50),
    description: "Hisori zotli qoʻzilar, 6 oylik, baquvvat. Narx bir bosh uchun.",
    params: [["Zoti", "Hisori"], ["Yoshi", "6 oy"], ["Soni", "12 bosh"], ["Emlangan", "Ha"]],
  },
];

type SeedService = {
  id: string; title: string; category: string; region: string;
  price: number; priceUnit: string; description: string;
  badge?: string | null; views: number; provider: string; createdAt: Date;
};

const services: SeedService[] = [
  {
    id: "XZ-2001", title: "Chorva mol tashish — izotermik furgon, butun Oʻzbekiston",
    category: "transport", region: "Toshkent vil.", price: 4000, priceUnit: "km", badge: "top", views: 132, provider: "bahodir",
    createdAt: at(0, 12, 10),
    description: "Yirik va mayda shoxli mollarni xavfsiz tashiymiz. Furgon ventilyatsiyali, poli notekis emas. Yuklash-tushirishda yordam beramiz. Narx masofaga qarab kelishiladi.",
  },
  {
    id: "XZ-2002", title: "Beda, silos va omixta yem yetkazib berish",
    category: "delivery", region: "Sirdaryo", price: 0, priceUnit: "", views: 87, provider: "aziz",
    createdAt: at(0, 9, 40),
    description: "Fermangizga toʻgʻridan-toʻgʻri yem-xashak yetkazamiz: beda pichani, makkajoʻxori silosi, omixta yem. Katta hajmga chegirma. Narx buyurtma hajmiga qarab.",
  },
  {
    id: "XZ-2003", title: "Veterinar shifokor — emlash, tugʻruq, jarrohlik",
    category: "vet", region: "Samarqand", price: 150000, priceUnit: "", badge: null, views: 156, provider: "dilshod",
    createdAt: at(1, 15, 20),
    description: "10 yillik tajribaga ega veterinar. Emlash, sunʼiy urugʻlantirish, tugʻruqqa yordam, oddiy jarrohlik. Chaqiruv boʻyicha xizmat, hujjatlar rasmiylashtiriladi.",
  },
  {
    id: "XZ-2004", title: "Qoʻy-echki junini qirqish (mashina bilan)",
    category: "shear", region: "Qashqadaryo", price: 8000, priceUnit: "bosh", views: 64, provider: "sardor",
    createdAt: at(2, 11, 0),
    description: "Professional qirqish mashinasi bilan tez va shikastsiz jun olamiz. Katta poda uchun brigada chiqamiz. Narx bir bosh uchun, kelishiladi.",
  },
  {
    id: "XZ-2005", title: "Naslchilik — sunʼiy urugʻlantirish xizmati (zotli buqa urugʻi)",
    category: "breeding", region: "Andijon", price: 250000, priceUnit: "bosh", views: 98, provider: "dilshod",
    createdAt: at(1, 10, 30),
    description: "Golshtin, Simmental zotli buqalar urugʻi bilan sunʼiy urugʻlantirish. Naslni yaxshilash, sut mahsuldorligini oshirish. Kafolatli natija, tajribali mutaxassis.",
  },
  {
    id: "XZ-2006", title: "Traktor va yem maydalagich ijarasi",
    category: "equipment", region: "Namangan", price: 300000, priceUnit: "kun", views: 41, provider: "akmal",
    createdAt: at(3, 14, 15),
    description: "MTZ traktori, yem maydalagich, ot-arava jihozlari ijaraga beriladi. Operator bilan yoki operatorsiz. Kunlik va soatlik tariflar mavjud.",
  },
];

function genderOf(params: [string, string][]) {
  const p = params.find((x) => x[0] === "Jinsi");
  if (!p) return null;
  if (p[1].includes("Urg")) return "u";
  if (p[1].includes("Erkak") || p[1].includes("Ayg")) return "e";
  return null;
}
function vaccinatedOf(params: [string, string][]) {
  const p = params.find((x) => x[0] === "Emlangan");
  return !!p && p[1] !== "Yoʻq";
}

async function main() {
  await prisma.message.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.report.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.service.deleteMany();
  await prisma.listing.deleteMany();
  await prisma.user.deleteMany();

  const userIds: Record<string, string> = {};
  for (const s of sellers) {
    const { key, ...data } = s;
    const u = await prisma.user.create({ data });
    userIds[key] = u.id;
  }

  for (const l of listings) {
    await prisma.listing.create({
      data: {
        id: l.id,
        title: l.title,
        price: l.price,
        category: l.category,
        region: l.region,
        description: l.description,
        params: JSON.stringify(l.params),
        images: "[]",
        badge: l.badge,
        status: l.status ?? "active",
        views: l.views,
        gender: genderOf(l.params),
        vaccinated: vaccinatedOf(l.params),
        createdAt: l.createdAt,
        sellerId: userIds[l.seller],
      },
    });
  }

  for (const s of services) {
    await prisma.service.create({
      data: {
        id: s.id,
        title: s.title,
        category: s.category,
        region: s.region,
        price: s.price,
        priceUnit: s.priceUnit,
        description: s.description,
        media: "[]",
        badge: s.badge ?? null,
        status: "active",
        views: s.views,
        createdAt: s.createdAt,
        providerId: userIds[s.provider],
      },
    });
  }

  // Demo suhbat: men (aziz) — dilshod, CH-1038 (hisori qoʻchqorlar) haqida
  const convo = await prisma.conversation.create({
    data: {
      buyerId: userIds.aziz,
      sellerId: userIds.dilshod,
      listingId: "CH-1038",
      createdAt: at(1, 10, 0),
      updatedAt: minsAgo(30),
    },
  });
  await prisma.message.createMany({
    data: [
      { conversationId: convo.id, fromMe: true, text: "Assalomu alaykum! Qoʻchqorlar hali sotuvda bormi?", read: true, createdAt: at(1, 10, 0) },
      { conversationId: convo.id, fromMe: false, text: "Assalomu alaykum! Ha, eʼlon dolzarb, 6 bosh qoldi.", read: true, createdAt: at(1, 10, 4) },
      { conversationId: convo.id, fromMe: true, text: "Koʻtarasiga olsam, narxda kelishamizmi?", read: true, createdAt: minsAgo(35) },
      { conversationId: convo.id, fromMe: false, text: "Koʻtarasiga har boshiga 6.5 mln kelishamiz. Qachon koʻrgani kelasiz?", read: false, createdAt: minsAgo(30) },
    ],
  });

  // Boshlangʻich balans tranzaksiyasi (aziz balance=200000 bilan mos)
  await prisma.transaction.create({
    data: {
      userId: userIds.aziz,
      amount: 200000,
      type: "topup",
      note: "Balansni toʻldirish (demo)",
      createdAt: at(2, 12, 0),
    },
  });

  console.log(
    `Seeded ${sellers.length} users, ${listings.length} listings, ${services.length} services, 1 conversation, 1 transaction`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
