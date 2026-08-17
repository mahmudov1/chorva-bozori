// Media (rasm/video) yordamchilari — e'lon va xizmatlar bir xil `media` massividan
// foydalanadi. Har element `/uploads/...` URL; turi kengaytma boʻyicha aniqlanadi.

const VIDEO_EXT = /\.(mp4|webm|mov|m4v)$/i;

// URL video faylga ishora qiladimi? (mp4, webm, mov, m4v)
export function isVideo(url: string): boolean {
  return VIDEO_EXT.test(url);
}
