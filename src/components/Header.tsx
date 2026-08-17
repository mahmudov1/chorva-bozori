"use client";

import { useRef, useState } from "react";
import { Search, MapPin, ChevronDown, Heart, User, Plus, X, Check, MessageCircle } from "lucide-react";
import { REGIONS, CATS, type CategoryId } from "@/lib/constants";
import AnimalIcon from "./AnimalIcon";

type Props = {
  q: string;
  onQ: (v: string) => void;
  region: string;
  onRegion: (r: string) => void;
  cat: CategoryId;
  onCat: (c: CategoryId) => void;
  favCount: number;
  unread: number;
  savedActive: boolean;
  msgActive: boolean;
  profActive: boolean;
  onLogo: () => void;
  onSaved: () => void;
  onMsg: () => void;
  onProf: () => void;
  onPost: () => void;
  hideCats?: boolean;
};

export default function Header({
  q, onQ, region, onRegion, cat, onCat,
  favCount, unread, savedActive, msgActive, profActive,
  onLogo, onSaved, onMsg, onProf, onPost, hideCats = false,
}: Props) {
  const [regOpen, setRegOpen] = useState(false);
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  return (
    <header className="sticky top-0 z-50 border-b border-[#E7E4DA] bg-[rgba(250,249,245,.86)] backdrop-blur-[14px] backdrop-saturate-150">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-3 gap-y-2 px-[10px] py-[10px] md:px-5">
        <button onClick={onLogo} className="flex flex-none cursor-pointer items-center gap-[9px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-mark.png" alt="Chorva Bozori" className="block h-[37px] w-[46px] object-contain" />
          <span className="text-left">
            <span className="block text-[17px] font-extrabold leading-[1.05] tracking-[-.2px] text-[#155E8C]">
              CHORVA BOZORI
            </span>
            <span className="block text-[9px] font-bold tracking-[.16em] text-[#3E9ACB]">
              ZAMONAVIY SAVDO
            </span>
          </span>
        </button>

        <div className="relative min-w-[190px] flex-[1_1_230px]">
          <Search size={18} className="pointer-events-none absolute left-[13px] top-1/2 -translate-y-1/2 text-muted" strokeWidth={2} />
          <input
            value={q}
            onChange={(e) => onQ(e.target.value)}
            placeholder="Qidirish: sigir, qoʻchqor, ot..."
            className="h-[42px] w-full rounded-xl border-[1.5px] border-transparent bg-input py-[10px] pl-10 pr-[38px] outline-none transition-all duration-[180ms] focus:border-primary focus:bg-white focus:shadow-[0_0_0_3px_rgba(24,120,172,0.13)]"
          />
          {q && (
            <button
              onClick={() => onQ("")}
              aria-label="Tozalash"
              className="absolute right-2 top-1/2 flex h-[26px] w-[26px] -translate-y-1/2 items-center justify-center rounded-full bg-[#DFDCD2] transition-colors hover:bg-[#D2CEC1]"
            >
              <X size={13} strokeWidth={2.4} className="text-body" />
            </button>
          )}
        </div>

        <div className="relative flex-none">
          <button
            onClick={() => setRegOpen((o) => !o)}
            onBlur={() => {
              blurTimer.current = setTimeout(() => setRegOpen(false), 140);
            }}
            className="flex h-[42px] items-center gap-[7px] rounded-xl border-[1.5px] border-line2 bg-white px-3 transition-colors duration-150 hover:border-primary"
          >
            <MapPin size={16} strokeWidth={2} className="text-primary" />
            <span className="max-w-[132px] overflow-hidden text-ellipsis whitespace-nowrap text-[13.5px] font-semibold">
              {region}
            </span>
            <ChevronDown size={14} strokeWidth={2.2} className="text-muted" />
          </button>
          {regOpen && (
            <div className="anim-up-fast absolute right-0 top-[47px] z-40 max-h-[320px] w-[232px] overflow-y-auto rounded-[14px] border border-line bg-white p-[6px] shadow-[0_14px_34px_-8px_rgba(23,36,32,.24)]">
              {REGIONS.map((r) => {
                const on = r === region;
                return (
                  <button
                    key={r}
                    onMouseDown={() => {
                      onRegion(r);
                      setRegOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-2 whitespace-nowrap rounded-[9px] px-[11px] py-[9px] text-left text-[13.5px] hover:bg-[#F2F0E9] ${
                      on ? "bg-primary-soft font-extrabold text-primary" : "font-medium text-[#2A342E]"
                    }`}
                  >
                    <span>{r}</span>
                    {on && <Check size={15} strokeWidth={2.6} className="text-primary" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <button
          onClick={onSaved}
          aria-label="Saqlangan eʼlonlar"
          className={`relative hidden h-[42px] w-[42px] flex-none items-center justify-center rounded-xl border-[1.5px] border-line2 transition-all duration-150 hover:border-danger md:flex ${
            savedActive ? "bg-[#FDECEC]" : "bg-white"
          }`}
        >
          <Heart
            size={19}
            strokeWidth={2}
            className={savedActive ? "text-danger" : "text-[#3A453E]"}
            fill={savedActive ? "#E5484D" : "none"}
          />
          {favCount > 0 && (
            <span className="absolute -right-[5px] -top-[5px] flex h-[17px] min-w-[17px] items-center justify-center rounded-[9px] bg-danger px-1 text-[10.5px] font-extrabold text-white">
              {favCount}
            </span>
          )}
        </button>
        <button
          onClick={onMsg}
          aria-label="Xabarlar"
          className={`relative hidden h-[42px] w-[42px] flex-none items-center justify-center rounded-xl border-[1.5px] border-line2 transition-all duration-150 hover:border-primary md:flex ${
            msgActive ? "bg-primary-soft" : "bg-white"
          }`}
        >
          <MessageCircle
            size={19}
            strokeWidth={2}
            className={msgActive ? "text-primary" : "text-[#3A453E]"}
          />
          {unread > 0 && (
            <span className="absolute -right-[5px] -top-[5px] flex h-[17px] min-w-[17px] items-center justify-center rounded-[9px] bg-danger px-1 text-[10.5px] font-extrabold text-white">
              {unread}
            </span>
          )}
        </button>
        <button
          onClick={onProf}
          aria-label="Profil"
          className={`hidden h-[42px] w-[42px] flex-none items-center justify-center rounded-xl border-[1.5px] border-line2 transition-all duration-150 hover:border-primary md:flex ${
            profActive ? "bg-primary-soft" : "bg-white"
          }`}
        >
          <User size={19} strokeWidth={2} className={profActive ? "text-primary" : "text-[#3A453E]"} />
        </button>
        <button
          onClick={onPost}
          className="hidden h-[42px] flex-none items-center gap-[7px] rounded-xl bg-primary px-4 text-[14px] font-bold text-white shadow-[0_3px_8px_-2px_rgba(24,120,172,.4)] transition-all duration-150 hover:bg-primary-dark active:scale-[.97] md:flex"
        >
          <Plus size={16} strokeWidth={2.4} />
          Eʼlon berish
        </button>
      </div>

      <div className={`mx-auto max-w-[1200px] px-[10px] pt-[2px] md:px-5 ${hideCats ? "hidden" : ""}`}>
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-[10px]">
          {CATS.map((c) => {
            const on = c.id === cat;
            return (
              <button
                key={c.id}
                onClick={() => onCat(c.id)}
                className={`flex h-[37px] flex-none items-center gap-[7px] whitespace-nowrap rounded-full border-[1.5px] px-[14px] text-[13.5px] transition-all duration-[180ms] hover:border-primary active:scale-[.96] ${
                  on
                    ? "border-primary bg-primary font-extrabold text-white"
                    : "border-line2 bg-white font-semibold text-body"
                }`}
              >
                <AnimalIcon cat={c.id} size={16} />
                {c.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
