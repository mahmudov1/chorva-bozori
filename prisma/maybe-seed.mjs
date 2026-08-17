// Deploy vaqtida: baza boʻsh boʻlsa (0 foydalanuvchi) seed qiladi, aks holda
// oʻtkazib yuboradi — shunda restart/redeploy foydalanuvchi kiritgan maʼlumotni oʻchirmaydi.
// `prisma db push` shu skriptdan OLDIN ishga tushirilishi kerak (jadval mavjud boʻlishi uchun).
import { PrismaClient } from "@prisma/client";
import { execSync } from "node:child_process";

const prisma = new PrismaClient();
try {
  const users = await prisma.user.count();
  if (users === 0) {
    console.log("Baza boʻsh — seed qilinmoqda…");
    execSync("npx tsx prisma/seed.ts", { stdio: "inherit" });
  } else {
    console.log(`Bazada ${users} foydalanuvchi bor — seed oʻtkazib yuborildi.`);
  }
} catch (e) {
  console.error("maybe-seed xatosi:", e?.message ?? e);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
