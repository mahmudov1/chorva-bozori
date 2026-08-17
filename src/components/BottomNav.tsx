"use client";

import { Home, Heart, Plus, MessageCircle, User } from "lucide-react";

export type Tab = "home" | "saved" | "msg" | "prof" | "services";

export default function BottomNav({
  tab,
  favCount,
  unread,
  onTab,
  onPost,
}: {
  tab: Tab;
  favCount: number;
  unread: number;
  onTab: (t: Tab) => void;
  onPost: () => void;
}) {
  const color = (t: Tab) => (tab === t ? "#1878AC" : "#8B948E");
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-[70] border-t border-[#E5E2D9] bg-[rgba(252,251,248,.92)] pb-[env(safe-area-inset-bottom)] backdrop-blur-[16px] md:hidden">
      <div className="flex h-[60px] items-center justify-around px-[6px]">
        <button
          onClick={() => onTab("home")}
          className="flex flex-1 flex-col items-center gap-[3px] py-[6px] transition-transform duration-[120ms] active:scale-[.92]"
        >
          <Home size={22} strokeWidth={2} color={color("home")} />
          <span className="text-[10px] font-bold" style={{ color: color("home") }}>
            Asosiy
          </span>
        </button>
        <button
          onClick={() => onTab("saved")}
          className="relative flex flex-1 flex-col items-center gap-[3px] py-[6px] transition-transform duration-[120ms] active:scale-[.92]"
        >
          <span className="relative">
            <Heart
              size={22}
              strokeWidth={2}
              color={color("saved")}
              fill={tab === "saved" ? "#1878AC" : "none"}
            />
            {favCount > 0 && (
              <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-lg bg-danger px-1 text-[10px] font-extrabold text-white">
                {favCount}
              </span>
            )}
          </span>
          <span className="text-[10px] font-bold" style={{ color: color("saved") }}>
            Saqlangan
          </span>
        </button>
        <button
          onClick={onPost}
          aria-label="Eʼlon berish"
          className="flex h-[52px] w-[52px] flex-none -translate-y-[14px] items-center justify-center rounded-full bg-[linear-gradient(135deg,#54B948,#1878AC)] shadow-[0_8px_18px_-4px_rgba(24,120,172,.55)] transition-transform duration-[120ms] active:-translate-y-[14px] active:scale-[.92]"
        >
          <Plus size={24} strokeWidth={2.4} color="#FFFFFF" />
        </button>
        <button
          onClick={() => onTab("msg")}
          className="flex flex-1 flex-col items-center gap-[3px] py-[6px] transition-transform duration-[120ms] active:scale-[.92]"
        >
          <span className="relative">
            <MessageCircle size={22} strokeWidth={2} color={color("msg")} />
            {unread > 0 && (
              <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-lg bg-danger px-1 text-[10px] font-extrabold text-white">
                {unread}
              </span>
            )}
          </span>
          <span className="text-[10px] font-bold" style={{ color: color("msg") }}>
            Xabarlar
          </span>
        </button>
        <button
          onClick={() => onTab("prof")}
          className="flex flex-1 flex-col items-center gap-[3px] py-[6px] transition-transform duration-[120ms] active:scale-[.92]"
        >
          <User size={22} strokeWidth={2} color={color("prof")} />
          <span className="text-[10px] font-bold" style={{ color: color("prof") }}>
            Profil
          </span>
        </button>
      </div>
    </nav>
  );
}
