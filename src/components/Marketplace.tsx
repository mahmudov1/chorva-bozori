"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { CATS, REGIONS, type CategoryId } from "@/lib/constants";
import type { ListingDTO, ListingDetailDTO, MeDTO, UiSettings } from "@/lib/types";
import Header from "./Header";
import ListingCard from "./ListingCard";
import FilterModal, { EMPTY_FILTERS, activeFilterCount, type Filters } from "./FilterModal";
import DetailModal from "./DetailModal";
import PostModal from "./PostModal";
import ProfileView from "./ProfileView";
import ServicesView from "./ServicesView";
import ChatView, { type ChatDraft } from "./ChatView";
import WalletModal from "./WalletModal";
import SettingsModal from "./SettingsModal";
import BottomNav, { type Tab } from "./BottomNav";

const SETTINGS_KEY = "cb-settings";
const DEFAULT_SETTINGS: UiSettings = { view: "grid", currency: "soʻm" };

type Props = {
  initialQ?: string;
  initialCat?: CategoryId;
  initialRegion?: string;
  initialListingId?: string;
};

export default function Marketplace({
  initialQ = "",
  initialCat = "all",
  initialRegion = REGIONS[0],
  initialListingId,
}: Props) {
  const [q, setQ] = useState(initialQ);
  const [dq, setDq] = useState(initialQ);
  const [cat, setCat] = useState<CategoryId>(initialCat);
  const [region, setRegion] = useState<string>(initialRegion);
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [tab, setTab] = useState<Tab>("home");
  const [listings, setListings] = useState<ListingDTO[] | null>(null);
  const [me, setMe] = useState<MeDTO | null>(null);
  const [favs, setFavs] = useState<Set<string>>(new Set());
  const [sel, setSel] = useState<ListingDetailDTO | null>(null);
  const [filtOpen, setFiltOpen] = useState(false);
  const [postOpen, setPostOpen] = useState(false);
  const [walletOpen, setWalletOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<UiSettings>(DEFAULT_SETTINGS);
  const [chatDraft, setChatDraft] = useState<ChatDraft | null>(null);
  const [unread, setUnread] = useState(0);
  const [toast, setToast] = useState("");

  const [reloadTick, setReloadTick] = useState(0);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fetchSeq = useRef(0);
  const detailSeq = useRef(0);
  const favGen = useRef(0);
  const pushedCount = useRef(0);
  const prevSavedMode = useRef(false);
  const favsRef = useRef(favs);

  useEffect(() => {
    favsRef.current = favs;
  }, [favs]);

  const flash = useCallback((m: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(m);
    toastTimer.current = setTimeout(() => setToast(""), 2300);
  }, []);

  // ---- data: me + favorites ----
  const refreshMe = useCallback(async () => {
    // gen: soʻrov davomida optimistik toggle boʻlsa, eskirgan favorites bilan ustidan yozmaymiz
    const gen = favGen.current;
    try {
      const res = await fetch("/api/me");
      if (!res.ok) return;
      const j: MeDTO = await res.json();
      setMe(j);
      if (gen === favGen.current) setFavs(new Set(j.favoriteIds));
    } catch {
      /* offline demo */
    }
  }, []);

  useEffect(() => {
    // async fetch: setState soʻrov javobidan keyin chaqiriladi, kaskad render boʻlmaydi
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refreshMe();
  }, [refreshMe]);

  // ---- UI sozlamalari (localStorage) ----
  useEffect(() => {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return;
      const s = JSON.parse(raw);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSettings({
        view: s.view === "list" ? "list" : "grid",
        currency: s.currency === "UZS" ? "UZS" : "soʻm",
      });
    } catch {
      /* buzilgan qiymat — standart sozlamalar */
    }
  }, []);

  const updateSettings = useCallback((s: UiSettings) => {
    setSettings(s);
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
    } catch {
      /* private mode */
    }
  }, []);

  // ---- oʻqilmagan xabarlar soni (global badge) ----
  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const res = await fetch("/api/chats");
        if (!res.ok) return;
        const j = await res.json();
        if (alive) setUnread(j.unreadTotal ?? 0);
      } catch {
        /* offline */
      }
    };
    load();
    const t = setInterval(load, 30000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);

  // ---- data: listings (server-side filter + sort) ----
  const savedMode = tab === "saved";
  const onFeed = tab === "home" || tab === "saved";
  useEffect(() => {
    // Xizmatlar (yoki msg/prof) tabida e'lonlar roʻyxati koʻrsatilmaydi —
    // qidiruv/hudud oʻzgarsa ham keraksiz /api/listings soʻrovini yubormaymiz.
    if (!onFeed) return;
    const seq = ++fetchSeq.current;
    // Saqlangan ↔ Asosiy almashganda eski roʻyxatni koʻrsatmaslik uchun skeletga qaytamiz
    if (prevSavedMode.current !== savedMode) {
      prevSavedMode.current = savedMode;
      setListings(null);
    }
    const sp = new URLSearchParams();
    if (dq.trim()) sp.set("q", dq.trim());
    if (cat !== "all") sp.set("cat", cat);
    if (region !== REGIONS[0]) sp.set("region", region);
    if (filters.min) sp.set("min", filters.min);
    if (filters.max) sp.set("max", filters.max);
    if (filters.gender !== "all") sp.set("gender", filters.gender);
    if (filters.vaccinatedOnly) sp.set("vaccinated", "1");
    if (savedMode) sp.set("saved", "1");
    fetch(`/api/listings?${sp.toString()}`)
      .then((r) => r.json())
      .then((j) => {
        if (seq === fetchSeq.current) setListings(j.listings);
      })
      .catch(() => {});
  }, [dq, cat, region, filters, savedMode, reloadTick, onFeed]);

  // qidiruv debounce
  useEffect(() => {
    const t = setTimeout(() => setDq(q), 250);
    return () => clearTimeout(t);
  }, [q]);

  // ---- URL sinxron: ?q=&cat=&region= ----
  const feedUrl = useCallback(() => {
    const sp = new URLSearchParams();
    if (q.trim()) sp.set("q", q.trim());
    if (cat !== "all") sp.set("cat", cat);
    if (region !== REGIONS[0]) sp.set("region", region);
    const qs = sp.toString();
    return qs ? `/?${qs}` : "/";
  }, [q, cat, region]);

  useEffect(() => {
    if (sel || window.location.pathname.startsWith("/listing")) return;
    window.history.replaceState(null, "", feedUrl());
  }, [feedUrl, sel]);

  // ---- detal modal (URL: /listing/[id]) ----
  const openListing = useCallback(
    async (id: string, push = true) => {
      // seq: foydalanuvchi kutish paytida modalni yopsa, kechikkan javob uni qayta ochmasin
      const seq = ++detailSeq.current;
      try {
        const res = await fetch(`/api/listings/${encodeURIComponent(id)}`);
        if (seq !== detailSeq.current) return;
        if (!res.ok) {
          flash("Eʼlon topilmadi");
          return;
        }
        const j = await res.json();
        if (seq !== detailSeq.current) return;
        setSel(j.listing);
        document.body.style.overflow = "hidden";
        if (push) {
          window.history.pushState(null, "", `/listing/${encodeURIComponent(id)}`);
          pushedCount.current += 1;
        }
        setListings((prev) =>
          prev ? prev.map((l) => (l.id === id ? { ...l, views: j.listing.views } : l)) : prev
        );
      } catch {
        flash("Xatolik yuz berdi");
      }
    },
    [flash]
  );

  const closeListing = useCallback(() => {
    if (pushedCount.current > 0) {
      const n = pushedCount.current;
      pushedCount.current = 0;
      window.history.go(-n); // popstate modalni yopadi
    } else {
      detailSeq.current++;
      setSel(null);
      document.body.style.overflow = "";
      window.history.replaceState(null, "", feedUrl());
    }
  }, [feedUrl]);

  useEffect(() => {
    const onPop = () => {
      const m = window.location.pathname.match(/^\/listing\/([^/]+)$/);
      if (m) {
        pushedCount.current = Math.max(0, pushedCount.current - 1);
        openListing(decodeURIComponent(m[1]), false);
      } else {
        pushedCount.current = 0;
        detailSeq.current++;
        setSel(null);
        document.body.style.overflow = "";
      }
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [openListing]);

  useEffect(() => {
    // async fetch: setState soʻrov javobidan keyin chaqiriladi
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (initialListingId) openListing(initialListingId, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Esc — filtr modali uchun (detal va post modallari oʻzi ushlaydi)
  useEffect(() => {
    if (!filtOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFiltOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [filtOpen]);

  // ---- sevimlilar (optimistik) ----
  const toggleFav = useCallback(
    (id: string) => {
      const wasSaved = favsRef.current.has(id);
      favGen.current++;
      // refni darhol yangilaymiz — render kutmasdan ketma-ket bosishlar ham toʻgʻri ishlaydi
      const next = new Set(favsRef.current);
      if (wasSaved) next.delete(id);
      else next.add(id);
      favsRef.current = next;
      setFavs(next);
      if (savedMode && wasSaved) {
        setListings((prev) => (prev ? prev.filter((l) => l.id !== id) : prev));
      }
      const rollback = () => {
        setFavs((prev) => {
          const n = new Set(prev);
          if (wasSaved) n.add(id);
          else n.delete(id);
          return n;
        });
        // olib tashlangan kartani qaytarish uchun saqlanganlarni qayta yuklaymiz
        if (savedMode && wasSaved) setReloadTick((v) => v + 1);
      };
      fetch("/api/favorites/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId: id }),
      })
        .then(async (res) => {
          if (!res.ok) throw new Error();
          const j = await res.json();
          // server haqiqati bilan yakuniy moslashuv (tez ikki bosishda ham)
          setFavs((prev) => {
            const n = new Set(prev);
            if (j.saved) n.add(id);
            else n.delete(id);
            return n;
          });
          if (savedMode && j.saved) setReloadTick((v) => v + 1);
        })
        .catch(rollback);
    },
    [savedMode]
  );

  // ---- eʼlondan chat boshlash ----
  const startChat = useCallback(
    (l: ListingDetailDTO) => {
      setChatDraft({
        sellerTg: l.seller.tgUsername,
        sellerName: l.seller.name,
        verified: l.seller.verified,
        listing: { id: l.id, title: l.title, category: l.category, images: l.images },
      });
      closeListing();
      setTab("msg");
      window.scrollTo({ top: 0 });
    },
    [closeListing]
  );

  const favCount = favs.size;
  const fCount = activeFilterCount(filters);
  const showFeed = tab === "home" || tab === "saved";
  const feedish = showFeed || tab === "services";
  const catObj = CATS.find((c) => c.id === cat);

  const nav = (t: Tab) => {
    setTab(t);
    window.scrollTo({ top: 0 });
  };

  const clearAll = () => {
    setQ("");
    setDq("");
    setRegion(REGIONS[0]);
    setCat("all");
    setFilters(EMPTY_FILTERS);
    setTab("home");
  };

  const viewTitle =
    tab === "saved" ? "Saqlangan eʼlonlar" : cat === "all" ? "Barcha eʼlonlar" : catObj?.label ?? "";

  const emptyIsSavedHint = tab === "saved" && favCount === 0;

  return (
    <>
      <Header
        q={q}
        onQ={(v) => {
          setQ(v);
          if (tab === "msg" || tab === "prof") setTab("home");
        }}
        region={region}
        onRegion={setRegion}
        cat={cat}
        onCat={(c) => {
          setCat(c);
          setTab("home");
        }}
        favCount={favCount}
        unread={unread}
        savedActive={tab === "saved"}
        msgActive={tab === "msg"}
        profActive={tab === "prof"}
        onLogo={() => nav("home")}
        onSaved={() => setTab(tab === "saved" ? "home" : "saved")}
        onMsg={() => nav("msg")}
        onProf={() => nav("prof")}
        onPost={() => setPostOpen(true)}
        hideCats={tab === "services"}
      />

      <main className="mx-auto min-h-[60vh] max-w-[1200px] px-[10px] pt-[14px] md:px-5">
        {feedish && (
          <div className="mb-[14px] inline-flex rounded-[12px] border border-line2 bg-white p-[3px]">
            <button
              onClick={() => nav("home")}
              className={`rounded-[9px] px-[18px] py-[7px] text-[13.5px] font-bold transition-all duration-150 ${
                showFeed ? "bg-primary text-white shadow-[0_3px_8px_-3px_rgba(24,120,172,.5)]" : "text-body hover:text-primary"
              }`}
            >
              Eʼlonlar
            </button>
            <button
              onClick={() => nav("services")}
              className={`rounded-[9px] px-[18px] py-[7px] text-[13.5px] font-bold transition-all duration-150 ${
                tab === "services" ? "bg-primary text-white shadow-[0_3px_8px_-3px_rgba(24,120,172,.5)]" : "text-body hover:text-primary"
              }`}
            >
              Xizmatlar
            </button>
          </div>
        )}

        {tab === "services" && (
          <ServicesView
            q={dq}
            region={region}
            currency={settings.currency}
            view={settings.view}
            flash={flash}
          />
        )}

        {showFeed && (
          <div className="mb-[14px] mt-[2px] flex flex-wrap items-center justify-between gap-2">
            <h1 className="m-0 text-[21px] font-extrabold tracking-[-.3px]">{viewTitle}</h1>
            <div className="flex items-center gap-[10px]">
              <span className="text-[13px] font-semibold text-muted">
                {listings ? `${listings.length} ta eʼlon` : "…"}
              </span>
              <button
                onClick={() => setFiltOpen(true)}
                className={`flex h-9 items-center gap-[7px] whitespace-nowrap rounded-[10px] border-[1.5px] px-[13px] text-[13.5px] font-bold transition-all duration-150 hover:border-primary active:scale-[.97] ${
                  fCount > 0 ? "border-primary bg-primary-soft" : "border-line2 bg-white"
                }`}
              >
                <SlidersHorizontal size={15} strokeWidth={2} />
                Filtr
                {fCount > 0 && (
                  <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-[9px] bg-primary px-[5px] text-[11px] font-extrabold text-white">
                    {fCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        )}

        {showFeed && listings === null && (
          <div
            className={
              settings.view === "list"
                ? "flex flex-col gap-[10px]"
                : "grid grid-cols-2 gap-[10px] md:gap-[14px] md:[grid-template-columns:repeat(auto-fill,minmax(228px,1fr))]"
            }
          >
            {Array.from({ length: settings.view === "list" ? 6 : 8 }, (_, i) =>
              settings.view === "list" ? (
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

        {showFeed && listings && listings.length > 0 && (
          <div
            className={
              settings.view === "list"
                ? "flex flex-col gap-[10px]"
                : "grid grid-cols-2 gap-[10px] md:gap-[14px] md:[grid-template-columns:repeat(auto-fill,minmax(228px,1fr))]"
            }
          >
            {listings.map((l) => (
              <ListingCard
                key={l.id}
                listing={l}
                saved={favs.has(l.id)}
                view={settings.view}
                currency={settings.currency}
                onOpen={() => openListing(l.id)}
                onFav={() => toggleFav(l.id)}
              />
            ))}
          </div>
        )}

        {showFeed && listings && listings.length === 0 && (
          <div className="flex flex-col items-center gap-[10px] px-5 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-input">
              <Search size={26} strokeWidth={2} className="text-muted2" />
            </div>
            <div className="text-base font-extrabold">
              {emptyIsSavedHint ? "Hali hech narsa saqlanmagan" : "Hech narsa topilmadi"}
            </div>
            <p className="m-0 max-w-[340px] text-[13.5px] text-muted">
              {emptyIsSavedHint
                ? "Yoqqan eʼlon ustidagi yurakcha belgisini bosing — u shu yerda saqlanadi."
                : "Qidiruv soʻzini oʻzgartirib yoki filtrlarni tozalab koʻring."}
            </p>
            <button
              onClick={clearAll}
              className="mt-[6px] rounded-[10px] bg-primary px-4 py-[10px] text-[13.5px] font-bold text-white transition-all duration-150 hover:bg-primary-dark active:scale-[.97]"
            >
              Filtrlarni tozalash
            </button>
          </div>
        )}

        {tab === "msg" && (
          <ChatView
            draft={chatDraft}
            onDraftConsumed={() => setChatDraft(null)}
            onUnread={setUnread}
            onOpenListing={(id) => openListing(id)}
            flash={flash}
          />
        )}

        {tab === "prof" && (
          <ProfileView
            me={me}
            favCount={favCount}
            unread={unread}
            currency={settings.currency}
            onSaved={() => nav("saved")}
            onMsg={() => nav("msg")}
            onWallet={() => setWalletOpen(true)}
            onSettings={() => setSettingsOpen(true)}
            onRefresh={() => {
              refreshMe();
              setReloadTick((v) => v + 1);
            }}
            flash={flash}
          />
        )}

        <div className="h-[78px] md:hidden" />
        <footer className="mt-[34px] flex flex-wrap justify-between gap-[14px] border-t border-[#E5E2D9] pb-[26px] pt-4 text-[12.5px] text-muted2">
          <span>© 2026 Chorva Bozori — chorva va uy hayvonlari bozori</span>
          <span className="flex gap-4">
            <a href="#" className="no-underline hover:underline">Yordam</a>
            <a href="#" className="no-underline hover:underline">Qoidalar</a>
            <a href="#" className="no-underline hover:underline">Aloqa</a>
          </span>
        </footer>
      </main>

      {filtOpen && (
        <FilterModal
          filters={filters}
          onChange={setFilters}
          resultCount={listings?.length ?? 0}
          currency={settings.currency}
          onClose={() => setFiltOpen(false)}
        />
      )}

      {postOpen && (
        <PostModal
          currency={settings.currency}
          onClose={() => setPostOpen(false)}
          onPosted={() => refreshMe()}
        />
      )}

      {sel && (
        <DetailModal
          key={sel.id}
          listing={sel}
          saved={favs.has(sel.id)}
          onFav={() => toggleFav(sel.id)}
          onClose={closeListing}
          onOpenSimilar={(id) => openListing(id)}
          onChat={
            // fail-closed: me yuklanmagunicha tugma koʻrinmaydi (oʻz eʼloniga yozib boʻlmaydi)
            me && sel.seller.tgUsername !== me.user.tgUsername ? () => startChat(sel) : undefined
          }
          currency={settings.currency}
          flash={flash}
        />
      )}

      {walletOpen && (
        <WalletModal
          currency={settings.currency}
          onClose={() => setWalletOpen(false)}
          onBalanceChange={() => refreshMe()}
          flash={flash}
        />
      )}

      {settingsOpen && (
        <SettingsModal
          settings={settings}
          onChange={updateSettings}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      <BottomNav
        tab={tab}
        favCount={favCount}
        unread={unread}
        onTab={nav}
        onPost={() => setPostOpen(true)}
      />

      {toast && (
        <div className="anim-up-med fixed bottom-[92px] left-1/2 z-[90] -translate-x-1/2 whitespace-nowrap rounded-xl bg-ink px-4 py-[10px] text-[13px] font-semibold text-[#FBFAF6] shadow-[0_10px_26px_-8px_rgba(0,0,0,.4)]">
          {toast}
        </div>
      )}
    </>
  );
}
