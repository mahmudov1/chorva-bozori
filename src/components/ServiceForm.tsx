"use client";

import { useEffect, useRef, useState } from "react";
import { X, Film, Check } from "lucide-react";
import { SERVICE_CATS, REGIONS, PRICE_UNITS, type ServiceCatId } from "@/lib/constants";
import ServiceIcon from "./ServiceIcon";

const digits = (v: string) => v.replace(/[^\d]/g, "");
const MAX_MEDIA = 8;

type Picked = { file: File; url: string; video: boolean };

const UNIT_LABEL: Record<string, string> = {
  "": "Qatʼiy narx",
  km: "km uchun",
  soat: "soat uchun",
  kun: "kun uchun",
  bosh: "bosh uchun",
  oy: "oy uchun",
};

export default function ServiceForm({
  onClose,
  onPosted,
  currency,
}: {
  onClose: () => void;
  onPosted: () => void;
  currency?: string;
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [cat, setCat] = useState<ServiceCatId | null>(null);
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [priceUnit, setPriceUnit] = useState<string>("");
  const [region, setRegion] = useState<string>(REGIONS[1]);
  const [desc, setDesc] = useState("");
  const [err, setErr] = useState("");
  const [picked, setPicked] = useState<Picked[]>([]);
  const [busy, setBusy] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const pickedRef = useRef<Picked[]>([]);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    pickedRef.current = picked;
  }, [picked]);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", onKey);
    const pickedAtMount = pickedRef;
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      pickedAtMount.current.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, []);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const room = MAX_MEDIA - picked.length;
    const next = Array.from(list)
      .filter((f) => f.type.startsWith("image/") || f.type.startsWith("video/"))
      .slice(0, room)
      .map((f) => ({ file: f, url: URL.createObjectURL(f), video: f.type.startsWith("video/") }));
    setPicked((p) => [...p, ...next]);
  };

  const removeAt = (i: number) => {
    setPicked((p) => {
      URL.revokeObjectURL(p[i].url);
      return p.filter((_, j) => j !== i);
    });
  };

  const submit = async () => {
    if (!title.trim()) {
      setErr("Xizmat nomini kiriting");
      return;
    }
    setErr("");
    setBusy(true);
    try {
      let media: string[] = [];
      if (picked.length > 0) {
        const fd = new FormData();
        picked.forEach((p) => fd.append("files", p.file));
        const up = await fetch("/api/upload", { method: "POST", body: fd });
        const upJson = await up.json();
        if (!up.ok) throw new Error(upJson.error ?? "Media yuklashda xatolik");
        media = upJson.urls;
      }
      const res = await fetch("/api/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          price: Number(price) || 0,
          priceUnit,
          category: cat,
          region,
          description: desc.trim(),
          media,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Xatolik yuz berdi");
      setStep(3);
      onPosted();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Xatolik yuz berdi");
    } finally {
      setBusy(false);
    }
  };

  const catObj = cat ? SERVICE_CATS.find((c) => c.id === cat) : null;

  return (
    <div className="anim-fade-fast fixed inset-0 z-[85] flex items-end justify-center overflow-y-auto bg-[rgba(20,26,22,.55)] p-0 backdrop-blur-[3px] md:items-center md:p-5">
      <div className="anim-up-med max-h-[92vh] w-full max-w-[470px] overflow-y-auto rounded-t-[18px] bg-white p-[18px] md:rounded-[18px]">
        <div className="mb-[14px] flex items-center justify-between">
          <span className="flex items-baseline gap-2">
            <span className="text-base font-extrabold">Xizmat qoʻshish</span>
            {step < 3 && <span className="text-xs font-bold text-muted2">{step}/2</span>}
          </span>
          <button
            onClick={onClose}
            aria-label="Yopish"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-input2 hover:bg-[#E5E2D6]"
          >
            <X size={14} strokeWidth={2.4} className="text-body" />
          </button>
        </div>

        {step === 1 && (
          <>
            <div className="mb-[11px] text-sm font-semibold text-body2">
              Qanday xizmat koʻrsatasiz? Turini tanlang:
            </div>
            <div className="grid grid-cols-2 gap-2">
              {SERVICE_CATS.map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    setCat(c.id);
                    setStep(2);
                  }}
                  className="flex items-center gap-[10px] rounded-xl border-[1.5px] border-line2 bg-white px-3 py-[13px] text-left text-[13.5px] font-bold transition-all duration-150 hover:border-primary hover:bg-primary-soft2 active:scale-[.97]"
                >
                  <ServiceIcon cat={c.id} size={20} color="#1878AC" />
                  {c.label}
                </button>
              ))}
            </div>
          </>
        )}

        {step === 2 && catObj && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2 rounded-[10px] bg-primary-soft px-3 py-[9px] text-[13px] font-bold text-primary">
              <ServiceIcon cat={catObj.id} size={16} color="#1878AC" />
              {catObj.label}
              <button
                onClick={() => setStep(1)}
                className="ml-auto text-xs font-bold text-primary underline"
              >
                Oʻzgartirish
              </button>
            </div>
            <div>
              <div className="mb-[5px] text-xs font-bold text-body">
                Xizmat nomi <span className="text-[#B4574A]">*</span>
              </div>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Masalan: Chorva mol tashish, izotermik furgon"
                className="h-[42px] w-full rounded-[10px] border-[1.5px] border-transparent bg-input2 px-3 outline-none transition-all duration-150 focus:border-primary focus:bg-white"
              />
            </div>
            <div className="flex gap-2">
              <div className="flex-[1_1_0]">
                <div className="mb-[5px] text-xs font-bold text-body">Narx ({currency ?? "soʻm"})</div>
                <input
                  value={price}
                  onChange={(e) => setPrice(digits(e.target.value))}
                  placeholder="0 = kelishiladi"
                  inputMode="numeric"
                  className="h-[42px] w-full rounded-[10px] border-[1.5px] border-transparent bg-input2 px-3 outline-none transition-all duration-150 focus:border-primary focus:bg-white"
                />
              </div>
              <div className="flex-none">
                <div className="mb-[5px] text-xs font-bold text-body">Tarif</div>
                <select
                  value={priceUnit}
                  onChange={(e) => setPriceUnit(e.target.value)}
                  className="h-[42px] w-full rounded-[10px] border-[1.5px] border-transparent bg-input2 px-[9px] font-semibold outline-none"
                >
                  {PRICE_UNITS.map((u) => (
                    <option key={u} value={u}>
                      {UNIT_LABEL[u]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <div className="mb-[5px] text-xs font-bold text-body">Hudud</div>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="h-[42px] w-full rounded-[10px] border-[1.5px] border-transparent bg-input2 px-[9px] font-semibold outline-none"
              >
                {REGIONS.slice(1).map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <div className="mb-[5px] text-xs font-bold text-body">Tavsif</div>
              <textarea
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                rows={3}
                placeholder="Xizmat hududi, shartlar, tajriba haqida yozing..."
                className="w-full resize-none rounded-[10px] border-[1.5px] border-transparent bg-input2 px-3 py-[10px] outline-none transition-all duration-150 focus:border-primary focus:bg-white"
              />
            </div>

            <input
              ref={fileInput}
              type="file"
              accept="image/*,video/*"
              multiple
              hidden
              onChange={(e) => {
                addFiles(e.target.files);
                e.target.value = "";
              }}
            />
            {picked.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {picked.map((p, i) => (
                  <div key={p.url} className="relative h-[62px] w-[82px] overflow-hidden rounded-[9px] bg-black">
                    {p.video ? (
                      <video src={p.url} muted playsInline className="h-full w-full object-cover" />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.url} alt="" className="h-full w-full object-cover" />
                    )}
                    {p.video && (
                      <span className="absolute bottom-1 left-1 flex items-center gap-[3px] rounded bg-[rgba(20,26,22,.7)] px-[5px] py-[1px] text-[9px] font-bold text-white">
                        <Film size={9} strokeWidth={2.4} /> video
                      </span>
                    )}
                    <button
                      onClick={() => removeAt(i)}
                      aria-label="Olib tashlash"
                      className="absolute right-1 top-1 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[rgba(20,26,22,.65)] text-white"
                    >
                      <X size={11} strokeWidth={2.6} />
                    </button>
                  </div>
                ))}
              </div>
            )}
            {picked.length < MAX_MEDIA && (
              <button
                onClick={() => fileInput.current?.click()}
                className="flex flex-col items-center gap-[6px] rounded-xl border-[1.5px] border-dashed border-[#C9C5B8] p-[15px] transition-all duration-150 hover:border-primary hover:bg-primary-soft2"
              >
                <Film size={22} strokeWidth={1.8} className="text-muted" />
                <span className="text-[12.5px] font-bold text-muted">
                  Rasm yoki video yuklash ({MAX_MEDIA} tagacha)
                </span>
              </button>
            )}

            {err && <div className="text-[12.5px] font-bold text-[#B4574A]">{err}</div>}
            <button
              onClick={submit}
              disabled={busy}
              className="h-[46px] rounded-xl bg-primary text-[14.5px] font-bold text-white transition-all duration-150 hover:bg-primary-dark active:scale-[.98] disabled:opacity-60"
            >
              {busy ? "Yuborilmoqda..." : "Xizmatni joylash"}
            </button>
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col items-center gap-[10px] px-[6px] py-[14px] text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-soft">
              <Check size={28} strokeWidth={2.4} className="text-primary" />
            </div>
            <div className="text-[17px] font-extrabold">Xizmatingiz joylandi!</div>
            <p className="m-0 max-w-[300px] text-[13px] leading-[1.55] text-muted">
              Xizmatlar roʻyxatida darhol koʻrinadi. Uni <b>Xizmatlar</b> boʻlimida topasiz.
            </p>
            <button
              onClick={onClose}
              className="mt-[6px] h-[42px] rounded-xl bg-primary px-[22px] text-sm font-bold text-white transition-all duration-150 hover:bg-primary-dark"
            >
              Yopish
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
