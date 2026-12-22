"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CATALOG, GROUP_ORDER, searchCatalog, serviceDetail, serviceName } from "@/lib/catalog";
import {
  ALLERGENS,
  DIET_CHIPS,
  EMPTY_DIET,
  allergenLabel,
  allergyNoteFromDiet,
  cleanAllergyNote,
  dietActive,
  dietSummary,
  mergeDiet,
  parseDietQuery,
  type ActiveDiet,
  type DietChip,
} from "@/lib/diet";
import {
  addItem,
  applyVoice,
  cancelReservation,
  clearTable,
  emptyFloor,
  ensureFloor,
  moveItem,
  moveParty,
  pauseTimer,
  removeItem,
  reserveTable,
  reservedTables,
  resetTimer,
  resumeTimer,
  seatGuest,
  tableById,
  tableIsBusy,
  updateItem,
} from "@/lib/floor";
import {
  WEIGHT_PRESETS,
  elapsedMs,
  formatTimer,
  itemBody,
  newId,
  normalizePositions,
  quoteWeight,
  seatBadge,
  sortItems,
  trimNumber,
} from "@/lib/format";
import { buildHud } from "@/lib/hud";
import { parseOrder } from "@/lib/parser";
import { apiUrl, enqueue, forgetPasscode, passcodeHeaders, readQueue, rememberPasscode, rememberedPasscode, shouldQueue, syncBase, writeQueue } from "@/lib/remote";
import { COURSES, type CatalogItem, type CourseId, type FloorState, type Gesture, type OrderItem, type PaneFocus } from "@/lib/types";

const CACHE = "city-milano-floor";
const SEARCH_KEY = "city-milano-search";

type ServerFloor = FloorState & { serverNow: number };

function savedDiet(value: unknown): ActiveDiet {
  if (!value || typeof value !== "object") return EMPTY_DIET;
  const raw = value as { avoid?: unknown; vegan?: unknown; vegetarian?: unknown };
  const avoid = Array.isArray(raw.avoid)
    ? [...new Set(raw.avoid.map((item) => Math.trunc(Number(item))).filter((item) => item >= 1 && item <= 14))].sort((a, b) => a - b)
    : [];
  return { avoid, vegan: Boolean(raw.vegan), vegetarian: Boolean(raw.vegetarian) };
}

async function request(path: string, method: string, body?: unknown): Promise<ServerFloor> {
  const remote = method !== "GET" && syncBase() !== "";
  if (remote && readQueue().length > 0) {
    enqueue({ method, path, body });
    throw new Error("queued");
  }
  if (remote) enqueue({ method, path, body });
  const response = await fetch(apiUrl(path), {
    method,
    headers: passcodeHeaders(body),
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) {
    if (remote && !shouldQueue(response.status)) writeQueue(readQueue().slice(0, -1));
    const error = new Error(await response.text()) as Error & { status?: number };
    error.status = response.status;
    throw error;
  }
  if (remote) writeQueue(readQueue().slice(0, -1));
  return response.json() as Promise<ServerFloor>;
}

function orderPayload(item: OrderItem) {
  return item;
}

export default function App() {
  const [floor, setFloor] = useState<FloorState>(emptyFloor);
  const [selected, setSelected] = useState(1);
  const [positions, setPositions] = useState<number[]>([1]);
  const [qty, setQty] = useState(1);
  const [query, setQuery] = useState("");
  const [diet, setDiet] = useState<ActiveDiet>(EMPTY_DIET);
  const [hideRed, setHideRed] = useState(false);
  const [browse, setBrowse] = useState<CourseId | "all">("all");
  const [weighing, setWeighing] = useState<CatalogItem | null>(null);
  const [amount, setAmount] = useState("10");
  const [unit, setUnit] = useState<"hg" | "kg">("hg");
  const [focus, setFocus] = useState<PaneFocus>("tables");
  const [orderScroll, setOrderScroll] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [offset, setOffset] = useState(0);
  const [battery, setBattery] = useState<number | null>(null);
  const [glassesOn, setGlassesOn] = useState(false);
  const [online, setOnline] = useState(() => syncBase() === "");
  const [searchReady, setSearchReady] = useState(false);
  const [gate, setGate] = useState<"checking" | "locked" | "open">("checking");
  const [passDraft, setPassDraft] = useState("");
  const [passError, setPassError] = useState("");
  const [badge, setBadge] = useState("");
  const [tab, setTab] = useState<"floor" | "glasses" | "install">("floor");
  const [settings, setSettings] = useState(false);
  const [guest, setGuest] = useState("");
  const [arrival, setArrival] = useState("");
  const [clearAsk, setClearAsk] = useState<number | null>(null);
  const clearCancelRef = useRef<HTMLButtonElement>(null);
  const [seatEditor, setSeatEditor] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [partyMove, setPartyMove] = useState(false);
  const [partyConfirm, setPartyConfirm] = useState<number | null>(null);
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState("");
  const [pageUrl, setPageUrl] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const qrRef = useRef<HTMLCanvasElement>(null);
  const inflight = useRef(0);
  const floorRef = useRef(floor);
  floorRef.current = floor;
  const gestureRef = useRef<(gesture: Gesture) => void>(() => undefined);
  const layoutRef = useRef(buildHud({ floor, selected, focus, orderScroll, now, battery }));

  const table = tableById(floor, selected) ?? floor.tables[0];
  const clock = now + offset;
  const typedDiet = parseDietQuery(query).diet;
  const effective = mergeDiet(typedDiet, diet);
  const filtering = dietActive(effective);
  const hits = useMemo(() => {
    if (!query.trim() && !filtering) return [];
    return searchCatalog(query, browse, diet);
  }, [query, browse, diet, filtering]);
  const visibleHits = hideRed && filtering ? hits.filter((hit) => hit.safe) : hits;
  const safeCount = hits.filter((hit) => hit.safe).length;
  const layout = useMemo(
    () => buildHud({ floor, selected, focus, orderScroll, now: clock, battery }),
    [floor, selected, focus, orderScroll, clock, battery],
  );
  layoutRef.current = layout;

  useEffect(() => {
    let stop = false;
    const saved = rememberedPasscode();
    if (!saved) {
      setGate("locked");
      return;
    }
    void fetch(apiUrl("/api/unlock"), { method: "POST", headers: { "x-app-passcode": saved } }).then((response) => {
      if (stop) return;
      if (response.ok) {
        setGate("open");
        return;
      }
      if (response.status === 503) {
        setPassError("Passcode is not configured on the server.");
        setGate("locked");
        return;
      }
      forgetPasscode();
      setPassError(response.status === 429 ? "Too many attempts. Try again later." : "Enter the passcode again.");
      setGate("locked");
    }).catch(() => {
      if (!stop) setGate("open");
    });
    return () => {
      stop = true;
    };
  }, []);

  useEffect(() => {
    try {
      const cached = localStorage.getItem(CACHE);
      if (cached) setFloor(ensureFloor(JSON.parse(cached) as FloorState));
    } catch {
      /* keep the empty floor */
    }
    const onMinute = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(onMinute);
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SEARCH_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as { query?: unknown; diet?: unknown; hideRed?: unknown; browse?: unknown; selected?: unknown };
        if (typeof saved.query === "string") setQuery(saved.query.slice(0, 200));
        if ("diet" in saved) setDiet(savedDiet(saved.diet));
        if (typeof saved.hideRed === "boolean") setHideRed(saved.hideRed);
        if (saved.browse === "all" || COURSES.some((course) => course.id === saved.browse)) setBrowse(saved.browse as CourseId | "all");
        const tableId = Math.trunc(Number(saved.selected));
        if (tableId >= 1 && tableId <= 30) setSelected(tableId);
      }
    } catch {
      /* keep the blank search */
    }
    setSearchReady(true);
  }, []);

  useEffect(() => {
    if (!searchReady) return;
    localStorage.setItem(SEARCH_KEY, JSON.stringify({ query, diet, hideRed, browse, selected }));
  }, [searchReady, query, diet, hideRed, browse, selected]);

  useEffect(() => {
    if (gate !== "open") return;
    let stop = false;
    const apply = (data: ServerFloor) => {
      if (stop) return;
      const next = ensureFloor(data);
      setFloor(next);
      setOffset(data.serverNow - Date.now());
      setOnline(true);
      localStorage.setItem(CACHE, JSON.stringify(next));
    };
    const pull = async () => {
      if (inflight.current > 0) return;
      const queued = syncBase() ? readQueue() : [];
      if (queued.length > 0) {
        const op = queued[0];
        try {
          const response = await fetch(apiUrl(op.path), {
            method: op.method,
            headers: passcodeHeaders(op.body),
            body: op.body === undefined ? undefined : JSON.stringify(op.body),
          });
          if (response.status === 401) {
            forgetPasscode();
            setGate("locked");
          }
          if (!response.ok) throw new Error(String(response.status));
          writeQueue(queued.slice(1));
          if (stop) return;
          if (queued.length > 1) {
            setOnline(true);
            return;
          }
          const fresh = await fetch(apiUrl("/api/tables"), { headers: passcodeHeaders() });
          if (fresh.status === 401) {
            forgetPasscode();
            setGate("locked");
          }
          if (!fresh.ok) throw new Error(String(fresh.status));
          apply((await fresh.json()) as ServerFloor);
        } catch {
          if (!stop) setOnline(false);
        }
        return;
      }
      try {
        const response = await fetch(apiUrl("/api/tables"), { headers: passcodeHeaders() });
        if (response.status === 401) {
          forgetPasscode();
          setGate("locked");
        }
        if (!response.ok) throw new Error(String(response.status));
        apply((await response.json()) as ServerFloor);
      } catch {
        if (!stop) setOnline(false);
      }
    };
    void pull();
    const timer = window.setInterval(pull, 1000);
    return () => {
      stop = true;
      window.clearInterval(timer);
    };
  }, [gate]);

  useEffect(() => {
    const current = tableById(floor, selected);
    setGuest(current?.reservation?.name ?? "");
    setArrival(current?.reservation?.arrival ?? "");
  }, [selected, floor.revision]);

  useEffect(() => {
    if (layout.scroll !== orderScroll) setOrderScroll(layout.scroll);
  }, [layout.scroll, orderScroll]);

  useEffect(() => {
    if (gate !== "open") return;
    let disconnect: () => void = () => undefined;
    let dead = false;
    void import("@/lib/glasses").then((mod) => {
      if (dead) return;
      disconnect = mod.connectGlasses({
        onGesture: (gesture) => gestureRef.current(gesture),
        onBattery: setBattery,
        onConnection: setGlassesOn,
        getLayout: () => layoutRef.current,
      });
      void mod.pushHud(layoutRef.current);
    }).catch(() => undefined);
    return () => {
      dead = true;
      disconnect();
    };
  }, [gate]);

  useEffect(() => {
    void import("@/lib/glasses").then((mod) => mod.pushHud(layout)).catch(() => undefined);
  }, [layout]);

  useEffect(() => {
    if (clearAsk == null) return;
    clearCancelRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setClearAsk(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [clearAsk]);

  useEffect(() => {
    if (!seatEditor && !partyMove) return;
    const close = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest(".popover, .seat-badge, .move-table")) return;
      setSeatEditor(null);
      setPartyMove(false);
      setPartyConfirm(null);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setSeatEditor(null);
      setPartyMove(false);
      setPartyConfirm(null);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [seatEditor, partyMove]);

  useEffect(() => {
    const url = window.location.origin + window.location.pathname;
    setPageUrl(url);
    if (!qrRef.current) return;
    void import("qrcode").then((QR) => {
      if (qrRef.current) void QR.toCanvas(qrRef.current, url, { width: 168, margin: 1, color: { dark: "#10210c", light: "#f4ffe8" } });
    });
  }, [tab]);

  function remember(next: FloorState) {
    floorRef.current = next;
    setFloor(next);
    localStorage.setItem(CACHE, JSON.stringify(next));
  }

  function moveDish(item: OrderItem, to: number) {
    if (to === selected) return;
    const from = selected;
    remember(moveItem(floorRef.current, from, item.id, to, Date.now()));
    setSeatEditor(null);
    void commit(() => request(`/api/tables/${from}/items/${item.id}`, "PATCH", { moveTo: to }));
    flash(`Moved to T${to}`);
  }

  function moveWhole(to: number, mode?: "merge" | "replace") {
    const dest = tableById(floorRef.current, to);
    if (!dest || to === selected) return;
    if (!mode && tableIsBusy(dest)) {
      setPartyConfirm(to);
      return;
    }
    const applied = mode ?? "replace";
    const from = selected;
    remember(moveParty(floorRef.current, from, to, applied));
    setSelected(to);
    setOrderScroll(0);
    setPartyMove(false);
    setPartyConfirm(null);
    setSeatEditor(null);
    void commit(() => request(`/api/tables/${from}`, "PUT", { action: "move", to, mode: applied }));
    flash(`T${from} → T${to}`);
  }

  async function commit(send: () => Promise<ServerFloor>) {
    inflight.current += 1;
    try {
      const data = await send();
      const next = ensureFloor(data);
      setFloor(next);
      setOffset(data.serverNow - Date.now());
      setOnline(true);
      localStorage.setItem(CACHE, JSON.stringify(next));
    } catch (error) {
      const status = error && typeof error === "object" && "status" in error ? Number((error as { status?: number }).status) : 0;
      if (status === 401) {
        forgetPasscode();
        setGate("locked");
      }
      setOnline(false);
    } finally {
      inflight.current -= 1;
    }
  }

  function flash(text: string) {
    setBadge(text);
  }

  function addCatalog(item: CatalogItem, weight?: { weightHg: number; linePrice: string }) {
    if (item.pricePerHg && !weight) {
      setWeighing(item);
      setAmount("10");
      setUnit("hg");
      return;
    }
    const order: OrderItem = {
      id: newId(),
      name: serviceName(item),
      course: item.course,
      qty,
      positions: normalizePositions(positions),
      detail: weight ? undefined : serviceDetail(item),
      catalogId: item.id,
      allergens: item.allergens,
      vegetarian: item.vegetarian,
      vegan: item.vegan,
      glutenFree: item.glutenFree,
      glutenFreeOption: item.glutenFreeOption,
      weightHg: weight?.weightHg,
      linePrice: weight?.linePrice,
      allergyNote: filtering ? cleanAllergyNote(allergyNoteFromDiet(effective)) : undefined,
    };
    remember(addItem(floor, selected, order, Date.now()));
    void commit(() => request(`/api/tables/${selected}/items`, "POST", orderPayload(order)));
    flash(`Table ${selected} ✓ updated`);
    setWeighing(null);
  }

  function quotedWeight() {
    if (!weighing?.pricePerHg) return null;
    const value = Number(amount.replace(",", "."));
    if (!Number.isFinite(value) || value <= 0) return null;
    const hg = unit === "kg" ? value * 10 : value;
    if (hg <= 0 || hg > 100) return null;
    return quoteWeight(hg, weighing.pricePerHg);
  }

  function toggleAvoid(id: number) {
    setDiet((current) => ({
      ...current,
      avoid: current.avoid.includes(id) ? current.avoid.filter((value) => value !== id) : [...current.avoid, id].sort((a, b) => a - b),
    }));
  }

  function toggleFlag(flag: "vegan" | "vegetarian") {
    setDiet((current) => ({ ...current, [flag]: !current[flag] }));
  }

  function clearFilters() {
    setDiet(EMPTY_DIET);
    setQuery(parseDietQuery(query).rest);
    setHideRed(false);
  }

  gestureRef.current = (gesture) => {
    if (gesture === "up") {
      if (focus === "tables") {
        setSelected((value) => Math.max(1, value - 1));
        setOrderScroll(0);
      } else setOrderScroll((value) => Math.max(0, value - 2));
    }
    if (gesture === "down") {
      if (focus === "tables") {
        setSelected((value) => Math.min(30, value + 1));
        setOrderScroll(0);
      } else setOrderScroll((value) => value + 2);
    }
    if (gesture === "tap" && focus === "tables") setFocus("order");
    if (gesture === "double") setFocus("tables");
  };

  async function onVoice(text: string) {
    const action = parseOrder(text);
    const tableId = action.type === "noop" ? selected : (action.table ?? selected);
    setSelected(tableId);
    if (action.type === "noop") {
      flash("Heard, no dish matched");
      return;
    }
    if (action.type === "clear") {
      setClearAsk(tableId);
      return;
    }
    if (action.type === "seat") {
      remember(seatGuest(floor, tableId, Date.now()));
      await commit(() => request(`/api/tables/${tableId}`, "PUT", { action: "seat" }));
      flash(`Table ${tableId} ✓ seated`);
      return;
    }
    if (action.type === "remove") {
      const next = applyVoice(floor, action, Date.now(), tableId, positions);
      remember(next);
      const before = tableById(floor, tableId);
      const after = tableById(next, tableId);
      inflight.current += 1;
      try {
        let latest: ServerFloor | null = null;
        for (const item of before?.items ?? []) {
          const kept = after?.items.find((candidate) => candidate.id === item.id);
          if (!kept) latest = await request(`/api/tables/${tableId}/items/${item.id}`, "DELETE");
          else if (kept.qty !== item.qty) latest = await request(`/api/tables/${tableId}/items/${item.id}`, "PATCH", { qty: kept.qty });
        }
        if (latest) {
          setFloor(ensureFloor(latest));
          localStorage.setItem(CACHE, JSON.stringify(latest));
        }
        setOnline(true);
      } catch {
        setOnline(false);
      } finally {
        inflight.current -= 1;
      }
      flash(`Table ${tableId} ✓ updated`);
      return;
    }
    const plain = action.items.filter((item) => !CATALOG.find((catalog) => catalog.id === item.catalogId)?.pricePerHg);
    const weighed = action.items.find((item) => CATALOG.find((catalog) => catalog.id === item.catalogId)?.pricePerHg);
    let working = floor;
    if (action.seat) working = seatGuest(working, tableId, Date.now());
    for (const item of plain) {
      working = addItem(working, tableId, {
        id: newId(),
        name: item.name,
        course: item.course,
        qty: item.qty,
        positions: item.positions ?? normalizePositions(positions),
        detail: item.detail,
        catalogId: item.catalogId,
      }, Date.now());
    }
    remember(working);
    inflight.current += 1;
    try {
      if (action.seat) await request(`/api/tables/${tableId}`, "PUT", { action: "seat" });
      let latest: ServerFloor | null = null;
      for (const item of tableById(working, tableId)?.items.filter((candidate) => !tableById(floor, tableId)?.items.some((existing) => existing.id === candidate.id)) ?? []) {
        latest = await request(`/api/tables/${tableId}/items`, "POST", item);
      }
      if (latest) {
        setFloor(ensureFloor(latest));
        localStorage.setItem(CACHE, JSON.stringify(latest));
      }
      setOnline(true);
    } catch {
      setOnline(false);
    } finally {
      inflight.current -= 1;
    }
    if (weighed?.catalogId) {
      const catalog = CATALOG.find((item) => item.id === weighed.catalogId);
      if (catalog) {
        if (weighed.positions) setPositions(weighed.positions);
        setWeighing(catalog);
        setAmount("10");
        setUnit("hg");
      }
    }
    flash(`Table ${tableId} ✓ updated`);
  }

  function startVoice() {
    const Speech = (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike }).SpeechRecognition
      ?? (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike }).webkitSpeechRecognition;
    if (!Speech) {
      flash("Voice needs Chrome speech recognition on this device");
      return;
    }
    const recognition = new Speech();
    recognition.continuous = false;
    recognition.interimResults = true;
    const lang = localStorage.getItem("cm-lang");
    if (lang) recognition.lang = lang;
    recognition.onresult = (event) => {
      let finalText = "";
      let interim = "";
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const piece = event.results[index][0].transcript;
        if (event.results[index].isFinal) finalText += piece;
        else interim += piece;
      }
      setHeard(finalText || interim);
      if (finalText.trim()) void onVoice(finalText.trim());
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    setListening(true);
    recognition.start();
    void import("@/lib/glasses").then((mod) => mod.setGlassesMic(true)).catch(() => undefined);
  }

  const reserved = reservedTables(floor.tables);
  const openTables = floor.tables.filter((entry) => entry.status !== "reserved");

  function openTable(id: number) {
    setSelected(id);
    setOrderScroll(0);
    setFocus("tables");
    setSeatEditor(null);
    setPartyMove(false);
    setPartyConfirm(null);
    setClearAsk(null);
  }

  const quote = quotedWeight();
  const grouped = COURSES.map((course) => ({
    ...course,
    items: sortItems(table.items.filter((item) => item.course === course.id)),
  })).filter((course) => course.items.length > 0);

  async function unlock(event: { preventDefault: () => void }) {
    event.preventDefault();
    const code = passDraft.trim();
    if (!code) {
      setPassError("Enter the passcode.");
      return;
    }
    setPassError("");
    try {
      const response = await fetch(apiUrl("/api/unlock"), { method: "POST", headers: { "x-app-passcode": code } });
      if (response.ok) {
        rememberPasscode(code);
        setPassDraft("");
        setGate("open");
        return;
      }
      if (response.status === 429) setPassError("Too many attempts. Try again later.");
      else if (response.status === 503) setPassError("Passcode is not configured on the server.");
      else setPassError("Wrong passcode.");
    } catch {
      setPassError("The live app must be reachable once to unlock this device.");
    }
  }

  if (gate !== "open") {
    return (
      <main className="lock">
        <form className="panel" onSubmit={(event) => { void unlock(event); }}>
          <h1>City Milano Tables</h1>
          <p>{gate === "checking" ? "Checking this device…" : "Enter the passcode once on this device."}</p>
          {gate === "locked" && (
            <>
              <input aria-label="Passcode" inputMode="numeric" autoComplete="off" type="password" value={passDraft} onChange={(event) => setPassDraft(event.target.value)} />
              <button className="solid" type="submit">Unlock</button>
            </>
          )}
          {passError && <p className="lock-error" role="alert">{passError}</p>}
        </form>
      </main>
    );
  }

  return (
    <div className="app">
      <header className="top">
        <div className="brand">
          <h1>City Milano Tables</h1>
          <p>Computer floor, live on Even G2</p>
        </div>
        <div className="top-actions">
          <span className={online ? "sync on" : "sync off"} role="status" title={online ? undefined : "Tables, orders and search stay in this browser"}>
            {online ? (syncBase() ? "Syncing" : "Live") : "Not syncing"}{glassesOn ? " · G2" : ""}
          </span>
          <button className={listening ? "solid" : "ghost"} onClick={startVoice}>{listening ? "Listening…" : "Voice"}</button>
          <button className="ghost" onClick={() => setSettings(true)}>Settings</button>
        </div>
      </header>
      <nav className="tabs">
        {(["floor", "glasses", "install"] as const).map((name) => (
          <button key={name} className={tab === name ? "on" : ""} onClick={() => setTab(name)}>
            {name === "floor" ? "Floor" : name === "glasses" ? "Glasses" : "Install on G2"}
          </button>
        ))}
      </nav>
      {tab === "floor" && (
        <main className="workspace">
          <aside className="panel floor-list">
            <section className="reserve-block" aria-labelledby="reservations-heading">
              <h2 id="reservations-heading">Reservations</h2>
              {reserved.length === 0 ? <p className="legend">No reservations</p> : (
                <div className="reservations">
                  {reserved.map((entry) => (
                    <button key={entry.id} className={`reserve-btn${entry.id === selected ? " on" : ""}`} onClick={() => openTable(entry.id)}>
                      <strong>❌ T{entry.id}</strong>
                      <span className="reserve-name">{entry.reservation?.name?.trim() || "No name"}</span>
                      <time>{entry.reservation?.arrival?.trim() || "—"}</time>
                    </button>
                  ))}
                </div>
              )}
            </section>
            <section aria-labelledby="tables-heading">
              <h2 id="tables-heading">Tables</h2>
              <div className="tables">
                {openTables.map((entry) => (
                  <button key={entry.id} className={`table-btn${entry.id === selected ? " on" : ""}${entry.status === "occupied" ? " occupied" : ""}`} onClick={() => openTable(entry.id)}>
                    <strong>T{entry.id} {entry.status === "occupied" ? "✅" : ""}</strong>
                    <small>{entry.status === "occupied" ? formatTimer(elapsedMs(entry, clock)) : ""}</small>
                  </button>
                ))}
              </div>
            </section>
          </aside>
          <section className="panel">
            <div className="hero">
              <div>
                <p className="hero-no">T{table.id}</p>
                <p className={`hero-meta${table.status === "occupied" ? " occupied" : table.status === "reserved" ? " reserved" : ""}`}>
                  {table.status === "occupied" ? "Seated ✅" : table.status === "reserved" ? `Reserved ❌ ${table.reservation?.name ?? ""}` : "Empty"}
                  {table.reservation?.name && table.status === "occupied" ? ` · ${table.reservation.name}` : ""}
                </p>
              </div>
              {table.status === "occupied" && <div className="timer">{formatTimer(elapsedMs(table, clock))}</div>}
            </div>
            {badge && <div className="badge">{badge}</div>}
            <div className="row">
              <button className="solid" onClick={() => { remember(seatGuest(floor, selected, Date.now())); void commit(() => request(`/api/tables/${selected}`, "PUT", { action: "seat" })); }}>Seat guest ✅</button>
              {table.timerRunning ? (
                <button className="ghost" onClick={() => { remember(pauseTimer(floor, selected, Date.now())); void commit(() => request(`/api/tables/${selected}`, "PUT", { action: "pause" })); }}>Pause</button>
              ) : (
                <button className="ghost" onClick={() => { remember(resumeTimer(floor, selected, Date.now())); void commit(() => request(`/api/tables/${selected}`, "PUT", { action: "resume" })); }}>Start</button>
              )}
              <button className="ghost" onClick={() => { remember(resetTimer(floor, selected, Date.now())); void commit(() => request(`/api/tables/${selected}`, "PUT", { action: "reset-timer" })); }}>Reset timer</button>
            </div>
            <div className="row">
              <input aria-label="Guest name" placeholder="Guest name" value={guest} onChange={(event) => setGuest(event.target.value)} />
              <input aria-label="Arrival time" type="time" value={arrival} onChange={(event) => setArrival(event.target.value)} />
              <button className="solid" onClick={() => { remember(reserveTable(floor, selected, { name: guest, arrival })); void commit(() => request(`/api/tables/${selected}`, "PUT", { action: "reserve", name: guest, arrival })); }}>Put reservation</button>
              {table.reservation && <button className="ghost" onClick={() => { remember(cancelReservation(floor, selected, Date.now())); void commit(() => request(`/api/tables/${selected}`, "PUT", { action: "cancel-reservation" })); }}>Cancel reservation</button>}
              <div className="move-anchor">
                <button className="move-table solid" aria-expanded={partyMove} onClick={() => { setPartyMove((open) => !open); setPartyConfirm(null); setSeatEditor(null); }}>Move table</button>
                {partyMove && (
                  <div className="popover party" role="dialog" aria-label={`Move table ${table.id}`}>
                    <h3>Move T{table.id}</h3>
                    <p className="legend">Orders, seats, reservation and the sitting timer move together.</p>
                    <div className="table-pick">
                      {floor.tables.map((entry) => (
                        <button key={entry.id} type="button" disabled={entry.id === table.id} className={entry.id === table.id ? "on" : tableIsBusy(entry) ? "busy" : ""} onClick={() => moveWhole(entry.id)}>
                          T{entry.id}{entry.status === "occupied" ? " ✅" : entry.status === "reserved" ? " ❌" : ""}
                        </button>
                      ))}
                    </div>
                    {partyConfirm != null && (
                      <div className="confirm-move">
                        <p>T{partyConfirm} already has guests. Adding dishes keeps T{partyConfirm}&apos;s timer. Replacing it moves T{table.id}&apos;s timer and reservation over.</p>
                        <div className="row">
                          <button type="button" className="solid" onClick={() => moveWhole(partyConfirm, "merge")}>Add dishes to T{partyConfirm}</button>
                          <button type="button" className="danger" onClick={() => moveWhole(partyConfirm, "replace")}>Replace T{partyConfirm}</button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <button className="danger" onClick={() => setClearAsk(selected)}>Clear table</button>
            </div>
            {grouped.map((course) => (
              <div key={course.id} className="course-block">
                <h3>{course.label}</h3>
                {course.items.map((item) => (
                  <div key={item.id} className="order-item">
                    <div>
                      <div className="item-line">
                        <button
                          type="button"
                          className="seat-badge"
                          aria-expanded={seatEditor === item.id}
                          aria-label={`Seats ${seatBadge(item.positions)}`}
                          onClick={() => {
                            setPartyMove(false);
                            if (seatEditor === item.id) setSeatEditor(null);
                            else {
                              setSeatEditor(item.id);
                              setNoteDraft(item.allergyNote ?? "");
                            }
                          }}
                        >{seatBadge(item.positions)}</button>
                        <strong>{itemBody(item)}</strong>
                      </div>
                      {seatEditor === item.id && (
                        <div className="popover" role="dialog" aria-label={`Edit ${item.name}`}>
                          <h3>Seats</h3>
                          <div className="positions">
                            <button type="button" className={item.positions.length === 0 ? "pos on" : "pos"} onClick={() => patchPositions(item, [])}>All</button>
                            {Array.from({ length: 20 }, (_, index) => index + 1).map((seat) => (
                              <button type="button" key={seat} className={item.positions.includes(seat) ? "pos on" : "pos"} onClick={() => patchPositions(item, item.positions.includes(seat) ? item.positions.filter((value) => value !== seat) : [...item.positions, seat])}>P{seat}</button>
                            ))}
                          </div>
                          <h3>Allergy note</h3>
                          <div className="note-edit">
                            <input
                              aria-label={`Allergy note for ${item.name}`}
                              value={noteDraft}
                              placeholder="senza glutine"
                              onChange={(event) => setNoteDraft(event.target.value)}
                              onBlur={() => saveAllergyNote(item, noteDraft)}
                              onKeyDown={(event) => {
                                if (event.key !== "Enter") return;
                                event.preventDefault();
                                saveAllergyNote(item, noteDraft);
                              }}
                            />
                            <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => { setNoteDraft(""); saveAllergyNote(item, ""); }}>Clear</button>
                          </div>
                          <h3>Move this dish</h3>
                          <div className="table-pick">
                            {floor.tables.map((entry) => (
                              <button type="button" key={entry.id} disabled={entry.id === selected} className={entry.id === selected ? "on" : tableIsBusy(entry) ? "busy" : ""} onClick={() => moveDish(item, entry.id)}>
                                T{entry.id}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                      <div className="tags">
                        {(item.allergens ?? []).map((id) => <em key={id}>{allergenLabel(id)}</em>)}
                      </div>
                    </div>
                    <div className="qty">
                      <button onClick={() => changeQty(item, item.qty - 1)}>-</button>
                      <span>{item.qty}</span>
                      <button onClick={() => changeQty(item, item.qty + 1)}>+</button>
                      <select aria-label="Course" value={item.course} onChange={(event) => patchCourse(item, event.target.value as CourseId)}>
                        {COURSES.map((courseOption) => <option key={courseOption.id} value={courseOption.id}>{courseOption.label}</option>)}
                      </select>
                      <button onClick={() => remove(item.id)}>Remove</button>
                    </div>
                  </div>
                ))}
              </div>
            ))}
            {!grouped.length && <p className="legend">{table.status === "reserved" ? "Reserved, no preorder yet." : "No dishes yet."}</p>}
            <p className="transcript">{heard}</p>
          </section>
          <aside className="panel">
            <h2>Add to T{selected}</h2>
            <div className="positions" aria-label="Seat positions">
              <button className={positions.length === 0 ? "pos on" : "pos"} onClick={() => setPositions([])}>All</button>
              {Array.from({ length: 20 }, (_, index) => index + 1).map((seat) => (
                <button key={seat} className={positions.includes(seat) ? "pos on" : "pos"} onClick={() => setPositions((current) => current.includes(seat) ? current.filter((value) => value !== seat) : normalizePositions([...current, seat]))}>P{seat}</button>
              ))}
            </div>
            <div className="row">
              <button onClick={() => setQty((value) => Math.max(1, value - 1))}>-</button>
              <strong>{qty}</strong>
              <button onClick={() => setQty((value) => Math.min(99, value + 1))}>+</button>
              <span className="legend">Qty for the next add · {seatBadge(positions)}</span>
            </div>
            <div className="search">
              <input
                ref={searchRef}
                aria-label="Search menu and wines"
                placeholder="Search menu & wines…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key !== "Enter") return;
                  const hit = visibleHits.find((candidate) => !filtering || candidate.safe) ?? visibleHits[0];
                  if (hit && (!filtering || hit.safe)) addCatalog(hit.item);
                  else if (query.trim() && !filtering) addCustom();
                }}
              />
            </div>
            <div className="filters">
              {DIET_CHIPS.map((chip) => (
                <button key={chip.id} className={chipOn(chip.id) ? "chip on" : "chip"} onClick={() => onChip(chip.id)}>{chip.label}</button>
              ))}
            </div>
            <div className="filters">
              {ALLERGENS.filter((allergen) => ![1, 7, 2, 8].includes(allergen.id)).map((allergen) => (
                <button key={allergen.id} className={effective.avoid.includes(allergen.id) ? "chip more on" : "chip more"} onClick={() => toggleAvoid(allergen.id)}>
                  Senza {allergen.it}
                </button>
              ))}
            </div>
            <div className="row">
              <label><input type="checkbox" checked={hideRed} onChange={(event) => setHideRed(event.target.checked)} /> Hide red</label>
              {filtering && <span className="legend">{safeCount} safe · {hits.length - safeCount} unsafe · safe first</span>}
              {filtering && <button className="ghost" onClick={clearFilters}>Clear filters</button>}
            </div>
            {filtering && <p className="legend">Green ✓ can eat. Red ✕ contains {dietSummary(effective)}. + Add tags ({allergyNoteFromDiet(effective)}).</p>}
            <div className="filters">
              <button className={browse === "all" ? "chip on" : "chip"} onClick={() => setBrowse("all")}>All</button>
              {COURSES.map((course) => (
                <button key={course.id} className={browse === course.id ? "chip on" : "chip"} onClick={() => setBrowse(course.id)}>{course.label}</button>
              ))}
            </div>
            {(query.trim() || filtering) ? (
              <ul className="hits">
                {visibleHits.map((hit) => (
                  <li key={hit.item.id} className={filtering ? (hit.safe ? "hit safe" : "hit unsafe") : "hit"}>
                    {filtering && <span className={hit.safe ? "mark ok" : "mark bad"}>{hit.safe ? "✓" : "✕"}</span>}
                    <button className="main" disabled={filtering && !hit.safe} onClick={() => addCatalog(hit.item)}>
                      <strong>{serviceName(hit.item)} {hit.item.pricePerHg ? hit.item.price : ""}</strong>
                      <div>{hit.item.group} · {hit.item.price}{hit.item.color ? ` · ${hit.item.color}` : ""}{hit.item.serve ? ` · ${hit.item.serve}` : ""}</div>
                      <span className="tags">
                        {hit.item.vegan && <em>Vegano</em>}
                        {hit.item.vegetarian && !hit.item.vegan && <em>Vegetariano</em>}
                        {hit.item.glutenFree && <em>Senza glutine</em>}
                        {hit.item.glutenFreeOption && <em>GF disponibile</em>}
                        {hit.item.allergens.map((id) => <em key={id}>{allergenLabel(id)}</em>)}
                      </span>
                      {hit.note && <div className="note">{hit.note}</div>}
                      {!hit.safe && <div className="conflict">{hit.conflicts.join(" · ")}</div>}
                    </button>
                    {!(filtering && !hit.safe) && <button className="add-btn" onClick={() => addCatalog(hit.item)}>+ Add</button>}
                    {filtering && !hit.safe && <button className="anyway" onClick={() => addCatalog(hit.item)}>+ Add anyway</button>}
                  </li>
                ))}
                {!visibleHits.length && <li className="legend">No matching dishes.</li>}
              </ul>
            ) : (
              <div>
                {GROUP_ORDER.map((group) => {
                  const items = CATALOG.filter((item) => item.group === group && (browse === "all" || item.course === browse));
                  if (!items.length) return null;
                  return (
                    <details key={group} className="group">
                      <summary>{group}</summary>
                      {items.map((item) => (
                        <button key={item.id} className="dish" onClick={() => addCatalog(item)}>
                          <strong>{serviceName(item)}</strong> · {item.price}
                          <span className="tags">{item.allergens.map((id) => <em key={id}>{allergenLabel(id)}</em>)}</span>
                        </button>
                      ))}
                    </details>
                  );
                })}
              </div>
            )}
          </aside>
        </main>
      )}
      {tab === "glasses" && (
        <main className="workspace" style={{ gridTemplateColumns: "1fr" }}>
          <section className="panel">
            <h2>Even G2 preview</h2>
            <HudPreview layout={layout} />
            <div className="row">
              <button className="ghost" onClick={() => gestureRef.current("up")}>Swipe up</button>
              <button className="ghost" onClick={() => gestureRef.current("down")}>Swipe down</button>
              <button className="ghost" onClick={() => gestureRef.current("tap")}>Tap</button>
              <button className="ghost" onClick={() => gestureRef.current("double")}>Double tap</button>
              <span className="legend">{focus === "tables" ? "Tables pane" : "Order pane"} · T{selected}</span>
            </div>
          </section>
        </main>
      )}
      {tab === "install" && (
        <main className="workspace" style={{ gridTemplateColumns: "1fr" }}>
          <section className="panel qr-card">
            <canvas ref={qrRef} width={168} height={168} />
            <div>
              <h2>Scan into Even Realities</h2>
              <p>Open the Even app, scan this code, and the same live floor loads on the G2.</p>
              <p><a href={pageUrl}>{pageUrl}</a></p>
              <p><a href="/city-milano-tables.ehpk">Download city-milano-tables.ehpk</a></p>
            </div>
          </section>
        </main>
      )}
      {tab === "floor" && (
        <div className="panel" style={{ margin: "0 16px 16px" }}>
          <h2>Live G2</h2>
          <HudPreview layout={layout} />
          <div className="row">
            <button className="ghost" onClick={() => gestureRef.current("up")}>Swipe up</button>
            <button className="ghost" onClick={() => gestureRef.current("down")}>Swipe down</button>
            <button className="ghost" onClick={() => gestureRef.current("tap")}>Tap</button>
            <button className="ghost" onClick={() => gestureRef.current("double")}>Double tap</button>
          </div>
        </div>
      )}
      {clearAsk != null && (
        <div className="modal" onMouseDown={() => setClearAsk(null)}>
          <div
            className="panel"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="clear-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <h2 id="clear-title">Sure you want to clear T{clearAsk}?</h2>
            <p>Orders, reservation and timer will be deleted.</p>
            <div className="row">
              <button ref={clearCancelRef} className="solid" type="button" onClick={() => setClearAsk(null)}>Cancel</button>
              <button className="danger yes-clear" type="button" onClick={() => confirmClearTable(clearAsk)}>Yes, clear</button>
            </div>
          </div>
        </div>
      )}
      {weighing?.pricePerHg && (
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="weight-title">
          <div className="panel">
            <h2 id="weight-title">How many hg?</h2>
            <p><strong>{serviceName(weighing)}</strong> · €{weighing.pricePerHg}/hg · T{selected} · {seatBadge(positions)}</p>
            <div className="filters">
              {WEIGHT_PRESETS.map((preset) => (
                <button key={preset} className={unit === "hg" && amount === String(preset) ? "chip on" : "chip"} onClick={() => { setUnit("hg"); setAmount(String(preset)); }}>{preset} hg</button>
              ))}
            </div>
            <div className="row">
              <input aria-label="Weight" inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} autoFocus />
              <div className="unit">
                <button className={unit === "hg" ? "on" : ""} onClick={() => switchUnit("hg")}>hg</button>
                <button className={unit === "kg" ? "on" : ""} onClick={() => switchUnit("kg")}>kg</button>
              </div>
            </div>
            <p className="quote">{quote ? quote.summary : "Enter a weight"}</p>
            <div className="row">
              <button className="solid" disabled={!quote} onClick={() => quote && addCatalog(weighing, { weightHg: quote.hg, linePrice: quote.linePrice })}>Add to T{selected}</button>
              <button className="ghost" onClick={() => setWeighing(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
      {settings && (
        <div className="modal">
          <form className="panel" onSubmit={(event) => { event.preventDefault(); const data = new FormData(event.currentTarget); localStorage.setItem("cm-groq", String(data.get("groq") ?? "")); localStorage.setItem("cm-openai", String(data.get("openai") ?? "")); localStorage.setItem("cm-lang", String(data.get("lang") ?? "")); setSettings(false); }}>
            <h2>Optional speech keys</h2>
            <p className="legend">Stored only in this browser. Voice works without them.</p>
            <input name="groq" placeholder="Groq API key" defaultValue={localStorage.getItem("cm-groq") ?? ""} />
            <input name="openai" placeholder="OpenAI API key" defaultValue={localStorage.getItem("cm-openai") ?? ""} />
            <select name="lang" defaultValue={localStorage.getItem("cm-lang") ?? ""}>
              <option value="">Browser language</option>
              <option value="it-IT">Italian</option>
              <option value="en-US">English</option>
            </select>
            <div className="row">
              <button className="solid" type="submit">Save</button>
              <button className="ghost" type="button" onClick={() => setSettings(false)}>Close</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );

  function confirmClearTable(id: number) {
    setClearAsk(null);
    remember(clearTable(floorRef.current, id));
    void commit(() => request(`/api/tables/${id}`, "DELETE"));
    flash(`Table ${id} cleared`);
  }
  function saveAllergyNote(item: OrderItem, raw: string) {
    const allergyNote = cleanAllergyNote(raw) ?? "";
    if ((item.allergyNote ?? "") === allergyNote) return;
    remember(updateItem(floorRef.current, selected, item.id, { allergyNote }));
    void commit(() => request(`/api/tables/${selected}/items/${item.id}`, "PATCH", { allergyNote }));
  }
  function patchPositions(item: OrderItem, next: number[]) {
    const positionsNext = normalizePositions(next);
    remember(updateItem(floorRef.current, selected, item.id, { positions: positionsNext }));
    void commit(() => request(`/api/tables/${selected}/items/${item.id}`, "PATCH", { positions: positionsNext }));
  }
  function changeQty(item: OrderItem, nextQty: number) {
    if (nextQty < 1) return remove(item.id);
    remember(updateItem(floorRef.current, selected, item.id, { qty: nextQty }));
    void commit(() => request(`/api/tables/${selected}/items/${item.id}`, "PATCH", { qty: nextQty }));
  }
  function patchCourse(item: OrderItem, course: CourseId) {
    remember(updateItem(floorRef.current, selected, item.id, { course }));
    void commit(() => request(`/api/tables/${selected}/items/${item.id}`, "PATCH", { course }));
  }
  function remove(itemId: string) {
    remember(removeItem(floorRef.current, selected, itemId));
    void commit(() => request(`/api/tables/${selected}/items/${itemId}`, "DELETE"));
  }
  function addCustom() {
    const name = parseDietQuery(query).rest.trim();
    if (!name) return;
    const order: OrderItem = { id: newId(), name, course: browse === "all" ? "antipasti" : browse, qty, positions: normalizePositions(positions) };
    remember(addItem(floor, selected, order, Date.now()));
    void commit(() => request(`/api/tables/${selected}/items`, "POST", order));
    flash(`Table ${selected} ✓ updated`);
    setQuery("");
  }
  function chipOn(id: DietChip) {
    if (id === "vegan") return effective.vegan;
    if (id === "vegetarian") return effective.vegetarian;
    const code = id === "gluten" ? 1 : id === "lactose" ? 7 : id === "crustaceans" ? 2 : 8;
    return effective.avoid.includes(code);
  }
  function onChip(id: DietChip) {
    if (id === "vegan" || id === "vegetarian") toggleFlag(id);
    else toggleAvoid(id === "gluten" ? 1 : id === "lactose" ? 7 : id === "crustaceans" ? 2 : 8);
  }
  function switchUnit(next: "hg" | "kg") {
    const value = Number(amount.replace(",", "."));
    if (Number.isFinite(value) && value > 0 && next !== unit) {
      setAmount(trimNumber(next === "kg" ? value / 10 : value * 10));
    }
    setUnit(next);
  }
}

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: (event: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void;
  onerror: () => void;
  onend: () => void;
  start: () => void;
};

function HudPreview({ layout }: { layout: ReturnType<typeof buildHud> }) {
  const frame = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const apply = () => setScale(Math.min(1, element.clientWidth / 576));
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="hud-frame" ref={frame}>
      <div className="hud" style={{ transform: `scale(${scale})`, transformOrigin: "top left", marginBottom: 288 * (scale - 1) }}>
        <div className="hud-status" style={{ left: 0, top: 0, width: 576, height: 28 }}>{layout.status}</div>
        <div className={layout.focus === "tables" ? "hud-col left focus" : "hud-col left"} style={{ left: 0, top: 30, width: 122, height: 258 }}>
          {layout.tables}
        </div>
        <div className={layout.focus === "order" ? "hud-col right focus" : "hud-col right"} style={{ left: 126, top: 30, width: 450, height: 258 }}>
          {layout.order}
        </div>
      </div>
    </div>
  );
}
