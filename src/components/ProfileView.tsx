"use client";

import { useState } from "react";
import { BadgeCheck, Heart, MessageCircle, Wallet, Sliders, CircleHelp, LogOut, ChevronRight, Zap } from "lucide-react";
import type { MeDTO } from "@/lib/types";
import { fmtPrice, fmtSum } from "@/lib/format";
import MediaFill from "./MediaFill";
import EditProfileModal from "./EditProfileModal";

const STATUS = {
  active: { label: "Faol", bg: "#E3F1F9", color: "#1878AC" },
  moderation: { label: "Moderatsiyada", bg: "#FFF3D6", color: "#8A6A12" },
} as const;

export default function ProfileView({
  me,
  favCount,
  unread,
  currency,
  onSaved,
  onMsg,
  onWallet,
  onSettings,
  onRefresh,
  flash,
}: {
  me: MeDTO | null;
  favCount: number;
  unread: number;
  currency?: string;
  onSaved: () => void;
  onMsg: () => void;
  onWallet: () => void;
  onSettings: () => void;
  onRefresh: () => void;
  flash: (m: string) => void;
}) {
  const [editOpen, setEditOpen] = useState(false);
  const [boosting, setBoosting] = useState<string | null>(null);

  if (!me)
    return (
      <div className="mx-auto flex max-w-[640px] flex-col gap-[14px] pt-[2px]">
        <div className="animate-pulse overflow-hidden rounded-2xl border border-line bg-white">
          <div className="h-[74px] bg-[#ECEAE2]" />
          <div className="px-[18px] pb-4">
            <div className="-mt-[30px] h-[76px] w-[76px] rounded-full border-4 border-white bg-[#ECEAE2]" />
            <div className="mt-3 h-4 w-1/3 rounded bg-[#ECEAE2]" />
            <div className="mt-2 h-3 w-2/3 rounded bg-[#F1EFE8]" />
          </div>
        </div>
        <div className="h-[120px] animate-pulse rounded-2xl border border-line bg-white" />
        <div className="h-[180px] animate-pulse rounded-2xl border border-line bg-white" />
      </div>
    );
  const u = me.user;

  const boost = async (id: string) => {
    if (boosting) return;
    setBoosting(id);
    try {
      const res = await fetch(`/api/listings/${encodeURIComponent(id)}/boost`, { method: "POST" });
      const j = await res.json();
      if (res.ok) {
        flash("Eʼlon TOPga chiqarildi ⚡");
        onRefresh();
      } else if (res.status === 402) {
        flash(j.error ?? "Balans yetarli emas");
        onWallet();
      } else {
        flash(j.error ?? "Xatolik yuz berdi");
      }
    } catch {
      flash("Tarmoq xatosi");
    } finally {
      setBoosting(null);
    }
  };

  const menu = [
    { label: "Saqlangan eʼlonlar", Icon: Heart, go: onSaved, badge: favCount > 0 ? favCount : 0 },
    { label: "Xabarlar", Icon: MessageCircle, go: onMsg, badge: unread > 0 ? unread : 0 },
    { label: "Toʻlovlar va tariflar", Icon: Wallet, go: onWallet, badge: 0, trail: `${fmtSum(me.balance)} ${currency ?? "soʻm"}` },
    { label: "Sozlamalar", Icon: Sliders, go: onSettings, badge: 0 },
    { label: "Yordam markazi", Icon: CircleHelp, go: () => flash("Yordam: @chorvachi_support"), badge: 0 },
    { label: "Chiqish", Icon: LogOut, go: () => flash("Hisobdan chiqildi (demo)"), badge: 0, out: true },
  ];

  return (
    <div className="mx-auto flex max-w-[640px] flex-col gap-[14px] pt-[2px]">
      {/* Shaxsiy karta */}
      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        <div className="h-[74px] bg-[linear-gradient(135deg,#12925A,#135E88)]" />
        <div className="px-[18px] pb-4">
          <div className="-mt-[30px] flex flex-wrap items-end justify-between gap-[10px]">
            <div className="flex h-[76px] w-[76px] items-center justify-center rounded-full border-4 border-white bg-primary-soft text-[28px] font-extrabold text-primary shadow-[0_2px_8px_rgba(23,36,32,.14)]">
              {u.name[0]}
            </div>
            <button
              onClick={() => setEditOpen(true)}
              className="h-9 rounded-[10px] border-[1.5px] border-line2 bg-white px-[14px] text-[13px] font-bold transition-all duration-150 hover:border-primary hover:text-primary active:scale-[.97]"
            >
              Tahrirlash
            </button>
          </div>
          <div className="mt-[9px] flex items-center gap-[6px] text-lg font-extrabold">
            {u.name}
            {u.verified && <BadgeCheck size={16} fill="#1878AC" stroke="#FFFFFF" strokeWidth={2} />}
          </div>
          <div className="mt-[2px] text-[12.5px] font-semibold text-muted2">
            @{u.tgUsername} • {u.phone} • {u.memberSince}-yildan
          </div>
          <div className="mt-[14px] grid grid-cols-3 gap-2">
            <div className="rounded-[10px] bg-cell p-[10px] text-center">
              <div className="text-[17px] font-extrabold">{me.stats.active}</div>
              <div className="mt-[1px] text-[11px] font-semibold text-muted2">Faol eʼlon</div>
            </div>
            <div className="rounded-[10px] bg-cell p-[10px] text-center">
              <div className="text-[17px] font-extrabold">{me.stats.views}</div>
              <div className="mt-[1px] text-[11px] font-semibold text-muted2">Koʻrishlar</div>
            </div>
            <div className="rounded-[10px] bg-cell p-[10px] text-center">
              <div className="text-[17px] font-extrabold text-primary">{me.stats.rating.toFixed(1)}</div>
              <div className="mt-[1px] text-[11px] font-semibold text-muted2">Reyting</div>
            </div>
          </div>
        </div>
      </div>

      {/* Mening eʼlonlarim */}
      <div className="rounded-2xl border border-line bg-white px-[18px] py-4">
        <h3 className="mb-3 mt-0 text-xs font-extrabold tracking-[.07em] text-muted">
          MENING EʼLONLARIM
        </h3>
        <div className="flex flex-col gap-[10px]">
          {me.myAds.map((m) => {
            const st = STATUS[m.status] ?? STATUS.active;
            const inTop = m.badge === "top";
            return (
              <div
                key={m.id}
                className="flex items-center gap-[11px] rounded-xl border border-[#F0EDE4] p-[10px]"
              >
                <div className="relative h-12 w-16 flex-none overflow-hidden rounded-[9px]">
                  <MediaFill category={m.category} images={m.images} iconSize={26} strokeWidth={1.5} iconOpacity={0.6} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="overflow-hidden text-ellipsis whitespace-nowrap text-[13.5px] font-semibold">
                    {m.title}
                  </div>
                  <div className="mt-[2px] text-[13px] font-extrabold">{fmtPrice(m.price, currency)}</div>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <span
                      className="rounded-md px-2 py-[2px] text-[10.5px] font-extrabold"
                      style={{ background: st.bg, color: st.color }}
                    >
                      {st.label}
                    </span>
                    <span className="text-[11px] font-semibold text-muted2">{m.views} koʻrish</span>
                  </div>
                </div>
                <div className="flex flex-none flex-col gap-[6px]">
                  {inTop ? (
                    <span className="flex h-[30px] items-center justify-center gap-1 rounded-lg bg-[#FFF3D6] px-3 text-[11.5px] font-extrabold text-[#8A6A12]">
                      <Zap size={12} strokeWidth={2.4} />
                      TOPda
                    </span>
                  ) : (
                    <button
                      onClick={() => boost(m.id)}
                      disabled={boosting === m.id}
                      className="h-[30px] rounded-lg bg-[#FFF3D6] px-3 text-[11.5px] font-extrabold text-[#8A6A12] transition-all duration-150 active:scale-[.95] disabled:opacity-60"
                    >
                      {boosting === m.id ? "…" : "TOPga"}
                    </button>
                  )}
                  <button
                    onClick={() => flash("Tahrirlash tez orada")}
                    className="h-[30px] rounded-lg bg-input2 px-3 text-[11.5px] font-bold text-body transition-all duration-150 active:scale-[.95]"
                  >
                    Tahrir
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Menyu */}
      <div className="rounded-2xl border border-line bg-white p-[6px]">
        {menu.map(({ label, Icon, go, badge, trail, out }) => (
          <button
            key={label}
            onClick={go}
            className="flex w-full items-center gap-3 rounded-[11px] px-3 py-[11px] text-left transition-colors duration-150 hover:bg-[#F6F4EE] active:scale-[.99]"
          >
            <span
              className="flex h-9 w-9 flex-none items-center justify-center rounded-[10px]"
              style={{ background: out ? "#FDECEC" : "#F1EFE8" }}
            >
              <Icon size={18} strokeWidth={2} color={out ? "#E5484D" : "#4A554E"} />
            </span>
            <span className="flex-1 text-sm font-bold" style={{ color: out ? "#E5484D" : "#2A342E" }}>
              {label}
            </span>
            {trail && <span className="text-[12.5px] font-extrabold text-muted">{trail}</span>}
            {badge > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-[10px] bg-danger px-[6px] text-[11px] font-extrabold text-white">
                {badge}
              </span>
            )}
            <ChevronRight size={16} strokeWidth={2.2} color="#B9BFB9" />
          </button>
        ))}
      </div>

      {editOpen && (
        <EditProfileModal
          user={u}
          onSaved={onRefresh}
          onClose={() => setEditOpen(false)}
          flash={flash}
        />
      )}
    </div>
  );
}
