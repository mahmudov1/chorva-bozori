"use client";

import { useCallback, useEffect, useState } from "react";
import { Wallet, Zap } from "lucide-react";
import type { TransactionDTO } from "@/lib/types";
import { BOOST_PRICE, TOPUP_MIN } from "@/lib/constants";
import { fmtAmount, fmtSum } from "@/lib/format";
import ModalShell from "./ModalShell";

const digits = (v: string) => v.replace(/[^\d]/g, "");
const QUICK = [50_000, 100_000, 500_000];

export default function WalletModal({
  currency,
  onClose,
  onBalanceChange,
  flash,
}: {
  currency?: string;
  onClose: () => void;
  onBalanceChange: (balance: number) => void;
  flash: (m: string) => void;
}) {
  const cur = currency ?? "soʻm";
  const [balance, setBalance] = useState<number | null>(null);
  const [transactions, setTransactions] = useState<TransactionDTO[]>([]);
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/wallet");
      if (!res.ok) return;
      const j = await res.json();
      setBalance(j.balance);
      setTransactions(j.transactions);
    } catch {
      /* offline */
    }
  }, []);

  useEffect(() => {
    // async fetch: setState soʻrov javobidan keyin chaqiriladi, kaskad render boʻlmaydi
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const topup = async (sum: number) => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/wallet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: sum }),
      });
      const j = await res.json();
      if (!res.ok) {
        flash(j.error ?? "Xatolik yuz berdi");
        return;
      }
      setBalance(j.balance);
      onBalanceChange(j.balance);
      setAmount("");
      flash(`Balans toʻldirildi: +${fmtSum(sum)} ${cur}`);
      load();
    } catch {
      flash("Tarmoq xatosi");
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalShell title="Toʻlovlar va tariflar" onClose={onClose} maxWidth={470}>
      {/* Balans */}
      <div className="flex items-center gap-3 rounded-2xl bg-[linear-gradient(135deg,#12925A,#135E88)] p-4 text-white">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[rgba(255,255,255,.18)]">
          <Wallet size={20} strokeWidth={2} />
        </span>
        <div>
          <div className="text-[11.5px] font-bold uppercase tracking-[.07em] opacity-80">
            Balans
          </div>
          <div className="text-[22px] font-extrabold leading-tight">
            {balance === null ? "…" : `${fmtSum(balance)} ${cur}`}
          </div>
        </div>
      </div>

      {/* Toʻldirish */}
      <div className="mb-[7px] mt-4 text-[11.5px] font-extrabold tracking-[.07em] text-muted">
        BALANSNI TOʻLDIRISH (DEMO)
      </div>
      <div className="flex gap-[6px]">
        {QUICK.map((s) => (
          <button
            key={s}
            onClick={() => topup(s)}
            disabled={busy}
            className="h-9 flex-1 rounded-full border-[1.5px] border-line2 bg-white text-[12.5px] font-bold text-body transition-all duration-150 hover:border-primary hover:text-primary active:scale-[.96] disabled:opacity-60"
          >
            +{fmtSum(s)}
          </button>
        ))}
      </div>
      <div className="mt-2 flex gap-2">
        <input
          value={amount}
          onChange={(e) => setAmount(digits(e.target.value))}
          placeholder={`Boshqa summa (kamida ${fmtSum(TOPUP_MIN)})`}
          inputMode="numeric"
          className="h-[42px] min-w-0 flex-1 rounded-[10px] border-[1.5px] border-transparent bg-input2 px-3 outline-none transition-all duration-150 focus:border-primary focus:bg-white"
        />
        <button
          onClick={() => amount && topup(Number(amount))}
          disabled={busy || !amount}
          className="h-[42px] rounded-[10px] bg-primary px-4 text-[13.5px] font-bold text-white transition-all duration-150 hover:bg-primary-dark active:scale-[.97] disabled:opacity-60"
        >
          Toʻldirish
        </button>
      </div>

      {/* Tariflar */}
      <div className="mb-[7px] mt-4 text-[11.5px] font-extrabold tracking-[.07em] text-muted">
        TARIFLAR
      </div>
      <div className="flex items-center gap-3 rounded-xl border border-[#F0E2B6] bg-[#FFF7E2] p-3">
        <span className="flex h-9 w-9 flex-none items-center justify-center rounded-[10px] bg-[#FFB020]">
          <Zap size={17} strokeWidth={2.2} color="#2A1D00" />
        </span>
        <div className="flex-1">
          <div className="text-[13.5px] font-extrabold text-[#5C4A10]">TOP eʼlon</div>
          <div className="text-[12px] font-semibold text-[#8A6A12]">
            Roʻyxat boshida amber badge bilan koʻrinadi
          </div>
        </div>
        <div className="text-[14px] font-extrabold text-[#5C4A10]">
          {fmtSum(BOOST_PRICE)} {cur}
        </div>
      </div>
      <p className="mb-0 mt-2 text-[11.5px] leading-[1.5] text-muted">
        TOPga chiqarish: Profil → Mening eʼlonlarim → «TOPga» tugmasi.
      </p>

      {/* Tarix */}
      {transactions.length > 0 && (
        <>
          <div className="mb-[7px] mt-4 text-[11.5px] font-extrabold tracking-[.07em] text-muted">
            TOʻLOVLAR TARIXI
          </div>
          <div className="flex flex-col gap-[6px]">
            {transactions.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between gap-2 rounded-[10px] bg-cell px-3 py-2"
              >
                <div className="min-w-0">
                  <div className="truncate text-[12.5px] font-semibold">
                    {t.type === "topup" ? "Balans toʻldirildi" : t.note}
                  </div>
                  <div className="text-[11px] font-semibold text-muted2">
                    {new Date(t.createdAt).toLocaleString("uz-UZ", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                </div>
                <span
                  className={`text-[13px] font-extrabold ${
                    t.amount > 0 ? "text-[#12925A]" : "text-danger"
                  }`}
                >
                  {fmtAmount(t.amount)}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </ModalShell>
  );
}
