import path from "path";

// Yuklangan media (rasm/video) qayerga saqlanadi.
// Lokalda: public/uploads. Prod (Render/Railway)da: doimiy disk, masalan /var/data/uploads
// — UPLOADS_DIR muhit oʻzgaruvchisi orqali beriladi.
export const UPLOADS_DIR = process.env.UPLOADS_DIR
  ? path.resolve(process.env.UPLOADS_DIR)
  : path.join(process.cwd(), "public", "uploads");

// Media fayllar shu URL prefiksi orqali beriladi (statik emas — /media/[...path] route).
export const MEDIA_PREFIX = "/media/";
