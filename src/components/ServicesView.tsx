"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Plus, Search } from "lucide-react";
import { SERVICE_CATS, REGIONS, type ServiceCatId } from "@/lib/constants";
import type { ServiceDTO, ServiceDetailDTO } from "@/lib/types";
import ServiceIcon from "./ServiceIcon";
import ServicesCard from "./ServicesCard";
import ServiceDetailModal from "./ServiceDetailModal";
import ServiceForm from "./ServiceForm";

type ServiceCat = ServiceCatId | "all";

export default function ServicesView({
  q,
  region,
  currency,
  view,
  flash,
}: {
  q: string;
  region: string;
  currency?: string;
  view: "grid" | "list";
  flash: (msg: string) => void;
}) {
  const [cat, setCat] = useState<ServiceCat>("all");
  const [services, setServices] = useState<ServiceDTO[] | null>(null);
  const [sel, setSel] = useState<ServiceDetailDTO | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);
  const fetchSeq = useRef(0);
  const detailSeq = useRef(0);

  useEffect(() => {
    // Filtr oʻzgarganda eski roʻyxatni koʻrsatib turamiz (skeletga sakramaymiz);
    // dastlabki yuklashda services=null boʻlgani uchun skelet oʻzi chiqadi.
    const seq = ++fetchSeq.current;
    const sp = new URLSearchParams();
    if (q.trim()) sp.set("q", q.trim());
    if (cat !== "all") sp.set("cat", cat);
    if (region !== REGIONS[0]) sp.set("region", region);
    fetch(`/api/services?${sp.toString()}`)
      .then((r) => r.json())
      .then((j) => {
        if (seq === fetchSeq.current) setServices(j.services);
      })
      .catch(() => {
        if (seq === fetchSeq.current) setServices([]);
      });
  }, [q, cat, region, reloadTick]);

  const openService = useCallback(async (id: string) => {
    const seq = ++detailSeq.current;
    try {
      const res = await fetch(`/api/services/${encodeURIComponent(id)}`);
      if (seq !== detailSeq.current) return;
      if (!res.ok) {
        flash("Xizmat topilmadi");
        return;
      }
      const j = await res.json();
      if (seq !== detailSeq.current) return;
      setSel(j.service);
      document.body.style.overflow = "hidden";
      setServices((prev) =>
        prev ? prev.map((s) => (s.id === id ? { ...s, views: j.service.views } : s)) : prev
      );
    } catch {
      flash("Xatolik yuz berdi");
    }
  }, [flash]);

  const closeService = useCallback(() => {
    detailSeq.current++;
    setSel(null);
    document.body.style.overflow = "";
  }, []);

  useEffect(() => {
    // Komponent yechilganda body scroll qulfini tiklaymiz
    return () => {
      if (document.body.style.overflow === "hidden") document.body.style.overflow = "";
    };
  }, []);

  return (
    <>
      <div className="no-scrollbar mb-[14px] flex gap-2 overflow-x-auto pb-[2px]">
        <button
          onClick={() => setCat("all")}
          className={`flex h-[35px] flex-none items-center gap-[6px] whitespace-nowrap rounded-full border-[1.5px] px-[13px] text-[13px] transition-all duration-150 hover:border-primary active:scale-[.96] ${
            cat === "all"
              ? "border-primary bg-primary font-extrabold text-white"
              : "border-line2 bg-white font-semibold text-body"
          }`}
        >
          Barchasi
        </button>
        {SERVICE_CATS.map((c) => {
          const on = c.id === cat;
          return (
            <button
              key={c.id}
              onClick={() => setCat(c.id)}
              className={`flex h-[35px] flex-none items-center gap-[6px] whitespace-nowrap rounded-full border-[1.5px] px-[13px] text-[13px] transition-all duration-150 hover:border-primary active:scale-[.96] ${
                on
                  ? "border-primary bg-primary font-extrabold text-white"
                  : "border-line2 bg-white font-semibold text-body"
              }`}
            >
              <ServiceIcon cat={c.id} size={15} color={on ? "#fff" : "#1878AC"} />
              {c.label}
            </button>
          );
        })}
      </div>

      <div className="mb-[14px] flex flex-wrap items-center justify-between gap-2">
        <h1 className="m-0 text-[21px] font-extrabold tracking-[-.3px]">Xizmatlar</h1>
        <div className="flex items-center gap-[10px]">
          <span className="text-[13px] font-semibold text-muted">
            {services ? `${services.length} ta xizmat` : "…"}
          </span>
          <button
            onClick={() => setFormOpen(true)}
            className="flex h-9 items-center gap-[6px] whitespace-nowrap rounded-[10px] bg-primary px-[13px] text-[13.5px] font-bold text-white transition-all duration-150 hover:bg-primary-dark active:scale-[.97]"
          >
            <Plus size={16} strokeWidth={2.4} />
            Xizmat qoʻshish
          </button>
        </div>
      </div>

      {services === null && (
        <div
          className={
            view === "list"
              ? "flex flex-col gap-[10px]"
              : "grid grid-cols-2 gap-[10px] md:gap-[14px] md:[grid-template-columns:repeat(auto-fill,minmax(228px,1fr))]"
          }
        >
          {Array.from({ length: view === "list" ? 6 : 8 }, (_, i) =>
            view === "list" ? (
              <div key={i} className="flex animate-pulse overflow-hidden rounded-[14px] border border-line bg-white">
                <div className="h-[104px] w-[130px] bg-[#ECEAE2] md:h-[128px] md:w-[176px]" />
                <div className="flex-1 p-[13px]">
                  <div className="h-4 w-1/3 rounded bg-[#ECEAE2]" />
                  <div className="mt-2 h-3 w-2/3 rounded bg-[#F1EFE8]" />
                  <div className="mt-2 h-3 w-1/3 rounded bg-[#F1EFE8]" />
                </div>
              </div>
            ) : (
              <div key={i} className="animate-pulse overflow-hidden rounded-[14px] border border-line bg-white">
                <div className="aspect-[4/3] bg-[#ECEAE2]" />
                <div className="p-[13px]">
                  <div className="h-4 w-2/3 rounded bg-[#ECEAE2]" />
                  <div className="mt-2 h-3 w-full rounded bg-[#F1EFE8]" />
                  <div className="mt-2 h-3 w-1/2 rounded bg-[#F1EFE8]" />
                </div>
              </div>
            )
          )}
        </div>
      )}

      {services && services.length > 0 && (
        <div
          className={
            view === "list"
              ? "flex flex-col gap-[10px]"
              : "grid grid-cols-2 gap-[10px] md:gap-[14px] md:[grid-template-columns:repeat(auto-fill,minmax(228px,1fr))]"
          }
        >
          {services.map((s) => (
            <ServicesCard
              key={s.id}
              service={s}
              view={view}
              currency={currency}
              onOpen={() => openService(s.id)}
            />
          ))}
        </div>
      )}

      {services && services.length === 0 && (
        <div className="flex flex-col items-center gap-[10px] px-5 py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-input">
            <Search size={26} strokeWidth={2} className="text-muted2" />
          </div>
          <div className="text-base font-extrabold">Xizmat topilmadi</div>
          <p className="m-0 max-w-[340px] text-[13.5px] text-muted">
            Bu boʻlim boʻyicha hozircha xizmat yoʻq. Birinchi boʻlib oʻz xizmatingizni qoʻshing.
          </p>
          <button
            onClick={() => setFormOpen(true)}
            className="mt-[6px] flex items-center gap-[6px] rounded-[10px] bg-primary px-4 py-[10px] text-[13.5px] font-bold text-white transition-all duration-150 hover:bg-primary-dark active:scale-[.97]"
          >
            <Plus size={16} strokeWidth={2.4} />
            Xizmat qoʻshish
          </button>
        </div>
      )}

      {sel && (
        <ServiceDetailModal
          key={sel.id}
          service={sel}
          onClose={closeService}
          onOpenSimilar={(id) => openService(id)}
          currency={currency}
          flash={flash}
        />
      )}

      {formOpen && (
        <ServiceForm
          currency={currency}
          onClose={() => setFormOpen(false)}
          onPosted={() => setReloadTick((v) => v + 1)}
        />
      )}
    </>
  );
}
