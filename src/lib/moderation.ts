import { prisma } from "./db";

// Demo moderatsiya: 60 soniyadan keyin eʼlonlar avtomatik tasdiqlanadi
// (haqiqiy loyihada bu admin-panel yoki navbat orqali boʻladi)
export const MODERATION_SECONDS = 60;

export async function approvePendingListings() {
  const cutoff = new Date(Date.now() - MODERATION_SECONDS * 1000);
  await prisma.listing.updateMany({
    where: { status: "moderation", createdAt: { lt: cutoff } },
    data: { status: "active" },
  });
}
