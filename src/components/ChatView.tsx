"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BadgeCheck, ChevronLeft, MessageCircle, Send } from "lucide-react";
import type { ConversationDTO, MessageDTO } from "@/lib/types";
import { timeLabel } from "@/lib/format";
import MediaFill from "./MediaFill";

// Eʼlon sahifasidan kelgan "yangi suhbat" qoralamasi — birinchi xabar yuborilganda
// server suhbatni yaratadi (mavjud boʻlsa, oʻshanisini qaytaradi)
export type ChatDraft = {
  sellerTg: string;
  sellerName: string;
  verified: boolean;
  listing: { id: string; title: string; category: string; images: string[] } | null;
};

type ThreadInfo = {
  seller: { name: string; tgUsername: string; verified: boolean };
  listing: { id: string; title: string; category: string } | null;
};

const hm = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

export default function ChatView({
  draft,
  onDraftConsumed,
  onUnread,
  onOpenListing,
  flash,
}: {
  draft: ChatDraft | null;
  onDraftConsumed: () => void;
  onUnread: (n: number) => void;
  onOpenListing: (id: string) => void;
  flash: (m: string) => void;
}) {
  const [convos, setConvos] = useState<ConversationDTO[] | null>(null);
  const [openId, setOpenId] = useState<string | null>(null); // suhbat id yoki "draft"
  const [thread, setThread] = useState<{ info: ThreadInfo; messages: MessageDTO[] } | null>(null);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  const msgsRef = useRef<HTMLDivElement>(null);
  const threadSeq = useRef(0);
  const msgCount = useRef(-1);

  const loadList = useCallback(async (): Promise<ConversationDTO[] | null> => {
    try {
      const res = await fetch("/api/chats");
      if (!res.ok) return null;
      const j = await res.json();
      setConvos(j.conversations);
      onUnread(j.unreadTotal ?? 0);
      return j.conversations as ConversationDTO[];
    } catch {
      return null;
    }
  }, [onUnread]);

  const fetchThread = useCallback(
    async (id: string, seq: number) => {
      try {
        const res = await fetch(`/api/chats/${encodeURIComponent(id)}`);
        if (seq !== threadSeq.current) return;
        if (!res.ok) {
          flash("Suhbat topilmadi");
          setOpenId(null);
          setThread(null);
          return;
        }
        const j = await res.json();
        if (seq !== threadSeq.current) return;
        setThread({ info: j.conversation, messages: j.messages });
        // Yangi xabar kelganda (yoki oʻqilganda) roʻyxat va unread hisobini yangilaymiz
        if (j.messages.length !== msgCount.current) {
          msgCount.current = j.messages.length;
          loadList();
        }
      } catch {
        /* tarmoq — keyingi poll urinadi */
      }
    },
    [flash, loadList]
  );

  const openConvo = useCallback(
    (id: string) => {
      // Tashlab ketilgan qoralama keyin qayta ochilib qolmasin
      if (openId === "draft") onDraftConsumed();
      const seq = ++threadSeq.current;
      msgCount.current = -1;
      setOpenId(id);
      setThread(null);
      fetchThread(id, seq);
    },
    [fetchThread, openId, onDraftConsumed]
  );

  const closeThread = useCallback(() => {
    if (openId === "draft") onDraftConsumed();
    threadSeq.current++;
    setOpenId(null);
    setThread(null);
    loadList();
  }, [loadList, openId, onDraftConsumed]);

  // Roʻyxat: mountda + har 25 soniyada
  useEffect(() => {
    // async fetch: setState soʻrov javobidan keyin chaqiriladi
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadList();
    const t = setInterval(loadList, 25000);
    return () => clearInterval(t);
  }, [loadList]);

  // Qoralama kelganda: avval mavjud suhbatni qidiramiz (server ham xuddi shu
  // [buyer, seller, listing] kaliti boʻyicha dedup qiladi), boʻlmasa boʻsh oyna
  useEffect(() => {
    if (!draft) return;
    const match = (list: ConversationDTO[] | null | undefined) =>
      list?.find(
        (c) =>
          c.seller.tgUsername === draft.sellerTg &&
          (c.listing?.id ?? null) === (draft.listing?.id ?? null)
      );
    const existingNow = match(convos);
    if (existingNow) {
      onDraftConsumed();
      // bir martalik tab-navigatsiya javobi, kaskad render boʻlmaydi
      // eslint-disable-next-line react-hooks/set-state-in-effect
      openConvo(existingNow.id);
      return;
    }
    threadSeq.current++;
    msgCount.current = -1;
    setOpenId("draft");
    setThread({
      info: {
        seller: { name: draft.sellerName, tgUsername: draft.sellerTg, verified: draft.verified },
        listing: draft.listing
          ? { id: draft.listing.id, title: draft.listing.title, category: draft.listing.category }
          : null,
      },
      messages: [],
    });
    // Yangi mountda roʻyxat hali kelmagan boʻlishi mumkin — kelgach qayta tekshiramiz.
    // Qoralama yuborilib/yopilib null boʻlsa, cleanup kechikkan javobni bekor qiladi.
    let cancelled = false;
    (async () => {
      const list = await loadList();
      if (cancelled || !list) return;
      const existing = match(list);
      if (existing) {
        onDraftConsumed();
        openConvo(existing.id);
      }
    })();
    return () => {
      cancelled = true;
    };
    // faqat draft oʻzgarganda; convos/callback'lar atayin depsdan tashqarida
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft]);

  // Ochiq suhbatni har 3 soniyada yangilaymiz (sotuvchi javobi ~2 soniyada keladi)
  useEffect(() => {
    if (!openId || openId === "draft") return;
    const t = setInterval(() => fetchThread(openId, threadSeq.current), 3000);
    return () => clearInterval(t);
  }, [openId, fetchThread]);

  // Pastga aylantirish: suhbat ochilganda va oʻz xabarimizda har doim,
  // kelgan xabarda esa faqat foydalanuvchi allaqachon pastda boʻlsa
  const msgLen = thread?.messages.length ?? 0;
  const lastFromMe = msgLen > 0 && thread ? thread.messages[msgLen - 1].fromMe : false;
  const justOpened = useRef(true);
  useEffect(() => {
    justOpened.current = true;
  }, [openId]);
  useEffect(() => {
    const el = msgsRef.current;
    if (!el) return;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 150;
    if (justOpened.current || lastFromMe || nearBottom) el.scrollTop = el.scrollHeight;
    if (msgLen > 0) justOpened.current = false;
  }, [msgLen, openId, lastFromMe]);

  const send = async () => {
    const t = text.trim();
    if (!t || sending) return;
    setSending(true);
    try {
      if (openId === "draft" && draft) {
        const res = await fetch("/api/chats", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sellerTg: draft.sellerTg, listingId: draft.listing?.id, text: t }),
        });
        const j = await res.json();
        if (!res.ok) {
          flash(j.error ?? "Xatolik yuz berdi");
          // Qatʼiy rad (masalan, oʻzingizga yozish) — qoralamani tashlaymiz;
          // tarmoq/5xx xatolarida esa yozilgan matn saqlanib qoladi
          if (res.status === 400 || res.status === 404) {
            onDraftConsumed();
            closeThread();
          }
          return;
        }
        setText("");
        onDraftConsumed();
        msgCount.current = -1;
        const seq = ++threadSeq.current;
        setOpenId(j.conversationId);
        await fetchThread(j.conversationId, seq);
      } else if (openId) {
        const res = await fetch(`/api/chats/${encodeURIComponent(openId)}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: t }),
        });
        const j = await res.json();
        if (!res.ok) {
          flash(j.error ?? "Xatolik yuz berdi");
          return;
        }
        setText("");
        threadSeq.current++; // POSTdan oldin joʻnatilgan eski poll javoblarini bekor qilamiz
        setThread((prev) =>
          prev && !prev.messages.some((m) => m.id === j.message.id)
            ? { ...prev, messages: [...prev.messages, j.message] }
            : prev
        );
        msgCount.current += 1;
        loadList();
      }
    } catch {
      flash("Tarmoq xatosi");
    } finally {
      setSending(false);
    }
  };

  const info = thread?.info;

  return (
    <div className="mx-auto max-w-[960px]">
      <div className="flex h-[min(660px,calc(100dvh-245px))] min-h-[clamp(240px,calc(100dvh-290px),430px)] overflow-hidden rounded-2xl border border-line bg-white">
        {/* Chap: suhbatlar roʻyxati */}
        <div
          className={`w-full flex-col border-line md:w-[320px] md:flex-none md:border-r ${
            openId ? "hidden md:flex" : "flex"
          }`}
        >
          <div className="border-b border-line px-4 py-3 text-[15px] font-extrabold">Xabarlar</div>
          <div className="flex-1 overflow-y-auto p-[6px]">
            {convos === null &&
              Array.from({ length: 3 }, (_, i) => (
                <div key={i} className="flex animate-pulse items-center gap-[10px] p-[9px]">
                  <div className="h-[46px] w-[58px] rounded-[9px] bg-[#ECEAE2]" />
                  <div className="flex-1">
                    <div className="h-3 w-1/2 rounded bg-[#ECEAE2]" />
                    <div className="mt-2 h-3 w-4/5 rounded bg-[#F1EFE8]" />
                  </div>
                </div>
              ))}

            {convos && convos.length === 0 && (
              <div className="flex flex-col items-center gap-[10px] px-5 py-12 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-soft">
                  <MessageCircle size={24} strokeWidth={2} className="text-primary" />
                </div>
                <div className="text-[14.5px] font-extrabold">Suhbatlar hali yoʻq</div>
                <p className="m-0 text-[12.5px] leading-[1.55] text-muted">
                  Eʼlon sahifasidagi «Xabar yozish» tugmasi orqali sotuvchi bilan bogʻlaning.
                </p>
              </div>
            )}

            {convos?.map((c) => (
              <button
                key={c.id}
                onClick={() => openConvo(c.id)}
                className={`flex w-full items-center gap-[10px] rounded-xl p-[9px] text-left transition-colors duration-150 hover:bg-[#F6F4EE] ${
                  openId === c.id ? "bg-primary-soft2" : ""
                }`}
              >
                {c.listing ? (
                  <div className="relative h-[46px] w-[58px] flex-none overflow-hidden rounded-[9px]">
                    <MediaFill
                      category={c.listing.category}
                      images={c.listing.images}
                      iconSize={22}
                      strokeWidth={1.6}
                      iconOpacity={0.6}
                    />
                  </div>
                ) : (
                  <div className="flex h-[46px] w-[46px] flex-none items-center justify-center rounded-full bg-primary-soft text-[16px] font-extrabold text-primary">
                    {c.seller.name[0]}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-1 text-[13.5px] font-extrabold">
                      <span className="truncate">{c.seller.name}</span>
                      {c.seller.verified && (
                        <BadgeCheck size={14} fill="#1878AC" stroke="#FFFFFF" strokeWidth={2} className="flex-none" />
                      )}
                    </span>
                    <span className="flex-none text-[11px] font-semibold text-muted2">
                      {timeLabel(c.updatedAt)}
                    </span>
                  </div>
                  <div className="mt-[2px] flex items-center justify-between gap-2">
                    <span
                      className={`truncate text-[12.5px] ${
                        c.unread > 0 ? "font-bold text-ink" : "font-medium text-muted"
                      }`}
                    >
                      {c.lastMessage
                        ? (c.lastMessage.fromMe ? "Siz: " : "") + c.lastMessage.text
                        : "…"}
                    </span>
                    {c.unread > 0 && (
                      <span className="flex h-[18px] min-w-[18px] flex-none items-center justify-center rounded-[9px] bg-primary px-[5px] text-[10.5px] font-extrabold text-white">
                        {c.unread}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Oʻng: suhbat oynasi */}
        <div className={`min-w-0 flex-1 flex-col ${openId ? "flex" : "hidden md:flex"}`}>
          {!openId && (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
              <MessageCircle size={30} strokeWidth={1.8} className="text-muted2" />
              <div className="text-[13.5px] font-semibold text-muted">
                Suhbatni tanlang yoki eʼlondan yangi suhbat boshlang
              </div>
            </div>
          )}

          {openId && !thread && (
            <div className="flex flex-1 items-center justify-center text-[13.5px] font-semibold text-muted">
              Yuklanmoqda…
            </div>
          )}

          {openId && thread && info && (
            <>
              <div className="flex items-center gap-[10px] border-b border-line px-3 py-[10px]">
                <button
                  onClick={closeThread}
                  aria-label="Orqaga"
                  className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-input2 hover:bg-[#E5E2D6] md:hidden"
                >
                  <ChevronLeft size={17} strokeWidth={2.4} className="text-body" />
                </button>
                <div className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-primary-soft text-[14px] font-extrabold text-primary">
                  {info.seller.name[0]}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1 text-[13.5px] font-extrabold">
                    <span className="truncate">{info.seller.name}</span>
                    {info.seller.verified && (
                      <BadgeCheck size={14} fill="#1878AC" stroke="#FFFFFF" strokeWidth={2} className="flex-none" />
                    )}
                  </div>
                  <div className="truncate text-[11.5px] font-semibold text-muted2">
                    @{info.seller.tgUsername}
                  </div>
                </div>
                {info.listing && (
                  <button
                    onClick={() => onOpenListing(info.listing!.id)}
                    className="max-w-[190px] flex-none truncate rounded-lg bg-cell px-[10px] py-[6px] text-[11.5px] font-bold text-body transition-colors duration-150 hover:bg-input2"
                  >
                    {info.listing.title}
                  </button>
                )}
              </div>

              <div ref={msgsRef} className="flex-1 overflow-y-auto px-3 py-3">
                {thread.messages.length === 0 && (
                  <div className="flex h-full flex-col items-center justify-center gap-1 text-center">
                    <div className="text-[13.5px] font-bold">Yangi suhbat</div>
                    <div className="text-[12.5px] font-medium text-muted">
                      Sotuvchiga birinchi xabaringizni yozing
                    </div>
                  </div>
                )}
                <div className="flex flex-col gap-2">
                  {thread.messages.map((m) => (
                    <div key={m.id} className={`flex ${m.fromMe ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-[78%] rounded-2xl px-3 py-2 text-[13.5px] leading-[1.45] ${
                          m.fromMe
                            ? "rounded-br-[6px] bg-primary text-white"
                            : "rounded-bl-[6px] bg-input2 text-ink"
                        }`}
                      >
                        <div className="whitespace-pre-wrap break-words">{m.text}</div>
                        <div
                          className={`mt-[2px] text-right text-[10.5px] font-semibold ${
                            m.fromMe ? "text-white/70" : "text-muted2"
                          }`}
                        >
                          {hm(m.createdAt)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  send();
                }}
                className="flex items-center gap-2 border-t border-line p-[10px]"
              >
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  maxLength={1000}
                  placeholder="Xabar yozing…"
                  className="h-[42px] min-w-0 flex-1 rounded-xl border-[1.5px] border-transparent bg-input px-[13px] outline-none transition-all duration-150 focus:border-primary focus:bg-white"
                />
                <button
                  type="submit"
                  disabled={!text.trim() || sending}
                  aria-label="Yuborish"
                  className="flex h-[42px] w-[42px] flex-none items-center justify-center rounded-xl bg-primary text-white transition-all duration-150 hover:bg-primary-dark active:scale-[.95] disabled:opacity-50"
                >
                  <Send size={18} strokeWidth={2} />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
