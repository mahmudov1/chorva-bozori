import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { UPLOADS_DIR, MEDIA_PREFIX } from "@/lib/paths";

export const runtime = "nodejs";

const MAX_IMAGE_SIZE = 8 * 1024 * 1024; // 8 MB
const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50 MB
const MAX_FILES = 8;

const VIDEO_EXTS = new Set(["mp4", "webm", "mov"]);

// Fayl turini client aytgan MIME emas, haqiqiy baytlar (magic bytes) boʻyicha aniqlaymiz
function sniffMediaExt(buf: Buffer): string | null {
  if (buf.length < 12) return null;

  // ---- Rasmlar ----
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])))
    return "png";
  const head6 = buf.subarray(0, 6).toString("latin1");
  if (head6 === "GIF87a" || head6 === "GIF89a") return "gif";
  if (
    buf.subarray(0, 4).toString("latin1") === "RIFF" &&
    buf.subarray(8, 12).toString("latin1") === "WEBP"
  )
    return "webp";

  // ---- Video: WebM/Matroska (EBML magic) ----
  if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) return "webm";

  // ---- ISO-BMFF konteyner: ftyp qutisi (avif/heic rasm yoki mp4/mov video) ----
  if (buf.subarray(4, 8).toString("latin1") === "ftyp") {
    const major = buf.subarray(8, 12).toString("latin1");
    // major_brand + compatible_brands (ftyp qutisi ichida, 16-baytdan boshlab).
    // AVIF ba'zan major_brand="mif1" bo'lib, "avif" faqat compatible ro'yxatida bo'ladi —
    // shuning uchun butun ro'yxatni skanerlaymiz, aks holda rasm mp4 deb saqlanib qoladi.
    const boxSize = buf.readUInt32BE(0);
    const end = Math.min(boxSize > 16 ? boxSize : buf.length, buf.length);
    const brands = new Set<string>([major.trim()]);
    for (let off = 16; off + 4 <= end; off += 4) {
      brands.add(buf.subarray(off, off + 4).toString("latin1").trim());
    }
    const has = (...bs: string[]) => bs.some((b) => brands.has(b));
    // Rasm (HEIF/AVIF konteyner) — video sifatida saqlamaymiz
    if (has("avif", "avis")) return "avif";
    if (has("heic", "heix", "heif", "hevc", "hevx", "mif1", "msf1")) return "heic";
    // Video
    if (major.startsWith("qt")) return "mov"; // QuickTime
    // isom, iso2, mp41, mp42, mmp4, M4V, dash, avc1, ... → mp4
    return "mp4";
  }

  return null;
}

export async function POST(req: NextRequest) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Notoʻgʻri soʻrov" }, { status: 400 });
  }
  const files = form.getAll("files").filter((f): f is File => f instanceof File);

  if (files.length === 0) {
    return NextResponse.json({ error: "Fayl tanlanmagan" }, { status: 400 });
  }
  if (files.length > MAX_FILES) {
    return NextResponse.json({ error: `Koʻpi bilan ${MAX_FILES} ta fayl` }, { status: 400 });
  }

  // Avval hammasini tekshiramiz, keyin yozamiz — xatoda diskda yetim fayl qolmaydi
  const prepared: { buf: Buffer; ext: string }[] = [];
  for (const file of files) {
    const buf = Buffer.from(await file.arrayBuffer());
    const ext = sniffMediaExt(buf);
    if (!ext) {
      return NextResponse.json(
        { error: "Faqat rasm yoki video fayllar qabul qilinadi" },
        { status: 400 }
      );
    }
    const isVid = VIDEO_EXTS.has(ext);
    const limit = isVid ? MAX_VIDEO_SIZE : MAX_IMAGE_SIZE;
    if (file.size > limit) {
      return NextResponse.json(
        { error: isVid ? "Video 50 MB dan oshmasligi kerak" : "Rasm 8 MB dan oshmasligi kerak" },
        { status: 400 }
      );
    }
    prepared.push({ buf, ext });
  }

  await mkdir(UPLOADS_DIR, { recursive: true });

  const urls: string[] = [];
  for (const { buf, ext } of prepared) {
    const name = `${crypto.randomUUID()}.${ext}`;
    await writeFile(path.join(UPLOADS_DIR, name), buf);
    urls.push(`${MEDIA_PREFIX}${name}`);
  }

  return NextResponse.json({ urls });
}
