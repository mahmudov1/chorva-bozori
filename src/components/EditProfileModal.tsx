"use client";

import { useState } from "react";
import type { SellerDTO } from "@/lib/types";
import ModalShell from "./ModalShell";

export default function EditProfileModal({
  user,
  onSaved,
  onClose,
  flash,
}: {
  user: SellerDTO;
  onSaved: () => void;
  onClose: () => void;
  flash: (m: string) => void;
}) {
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [tg, setTg] = useState(user.tgUsername);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, tgUsername: tg }),
      });
      const j = await res.json();
      if (!res.ok) {
        flash(j.error ?? "Xatolik yuz berdi");
        return;
      }
      flash("Profil maʼlumotlari yangilandi");
      onSaved();
      onClose();
    } catch {
      flash("Tarmoq xatosi");
    } finally {
      setBusy(false);
    }
  };

  const field =
    "h-[42px] w-full rounded-[10px] border-[1.5px] border-transparent bg-input2 px-3 text-[14px] outline-none transition-all duration-150 focus:border-primary focus:bg-white";
  const label = "mb-[6px] mt-[12px] block text-[11.5px] font-extrabold tracking-[.07em] text-muted";

  return (
    <ModalShell title="Profilni tahrirlash" onClose={onClose}>
      <form onSubmit={submit}>
        <label className={`${label} mt-0`}>ISM-FAMILIYA</label>
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} className={field} />

        <label className={label}>TELEFON RAQAM</label>
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          inputMode="tel"
          placeholder="+998 90 123-45-67"
          className={field}
        />

        <label className={label}>TELEGRAM USERNAME</label>
        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[14px] font-bold text-muted">
            @
          </span>
          <input
            value={tg}
            onChange={(e) => setTg(e.target.value.replace(/^@/, ""))}
            maxLength={32}
            className={`${field} pl-[26px]`}
          />
        </div>

        <button
          type="submit"
          disabled={busy}
          className="mt-4 h-[44px] w-full rounded-xl bg-primary text-[14px] font-bold text-white transition-all duration-150 hover:bg-primary-dark active:scale-[.98] disabled:opacity-60"
        >
          {busy ? "Saqlanmoqda…" : "Saqlash"}
        </button>
      </form>
    </ModalShell>
  );
}
