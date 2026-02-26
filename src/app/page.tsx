"use client";

import React, { useEffect, useMemo, useState } from "react";

type Role = "COOL" | "DEPTH" | "STRUCTURE" | "ACCENT";

type PlantItem = {
  id: string;
  name: string;
  role: Role;
  notes?: string;
  zone?: string;
  priority: "Now" | "Soon" | "Later";
  purchased?: boolean;
};

const STORAGE_KEY = "claire-woodland-os:v1";

const DEFAULTS: PlantItem[] = [
  { id: cryptoId(), name: "Heuchera (plum/wine)", role: "DEPTH", priority: "Soon", notes: "Depth + evergreen-ish presence in mild winters" },
  { id: cryptoId(), name: "Leucothoe ‘Scarletta’", role: "DEPTH", priority: "Later", notes: "Evergreen accent, ties zones together" },
  { id: cryptoId(), name: "Blue hosta (blue-leaf)", role: "COOL", priority: "Later", notes: "Cool backbone, shade staple" },
  { id: cryptoId(), name: "Ajuga (dark leaf)", role: "DEPTH", priority: "Soon", notes: "Carpet + depth, edge softener" },
  { id: cryptoId(), name: "Lobelia (blue)", role: "COOL", priority: "Now", notes: "Seasonal cool filler near containers" }
];

function cryptoId() {
  // safe fallback for older browsers
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

function loadItems(): PlantItem[] {
  if (typeof window === "undefined") return DEFAULTS;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return DEFAULTS;
  try {
    const parsed = JSON.parse(raw) as PlantItem[];
    return Array.isArray(parsed) ? parsed : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

function saveItems(items: PlantItem[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export default function Home() {
  const [items, setItems] = useState<PlantItem[]>([]);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<Role | "ALL">("ALL");
  const [priorityFilter, setPriorityFilter] = useState<PlantItem["priority"] | "ALL">("ALL");
  const [hidePurchased, setHidePurchased] = useState(true);

  // form state
  const [name, setName] = useState("");
  const [role, setRole] = useState<Role>("COOL");
  const [priority, setPriority] = useState<PlantItem["priority"]>("Soon");
  const [zone, setZone] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    const loaded = loadItems();
    setItems(loaded);
  }, []);

  useEffect(() => {
    if (items.length) saveItems(items);
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((it) => (hidePurchased ? !it.purchased : true))
      .filter((it) => (roleFilter === "ALL" ? true : it.role === roleFilter))
      .filter((it) => (priorityFilter === "ALL" ? true : it.priority === priorityFilter))
      .filter((it) => {
        if (!q) return true;
        const hay = `${it.name} ${it.role} ${it.priority} ${it.zone ?? ""} ${it.notes ?? ""}`.toLowerCase();
        return hay.includes(q);
      })
      .sort((a, b) => {
        // "Now" first, then "Soon", then "Later"
        const rank = (p: PlantItem["priority"]) => (p === "Now" ? 0 : p === "Soon" ? 1 : 2);
        const r = rank(a.priority) - rank(b.priority);
        if (r !== 0) return r;
        return a.name.localeCompare(b.name);
      });
  }, [items, query, roleFilter, priorityFilter, hidePurchased]);

  function addItem() {
    const trimmed = name.trim();
    if (!trimmed) return;
    const newItem: PlantItem = {
      id: cryptoId(),
      name: trimmed,
      role,
      priority,
      zone: zone.trim() || undefined,
      notes: notes.trim() || undefined,
      purchased: false,
    };
    setItems((prev) => [newItem, ...prev]);
    setName("");
    setZone("");
    setNotes("");
    setRole("COOL");
    setPriority("Soon");
  }

  function togglePurchased(id: string) {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, purchased: !it.purchased } : it)));
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((it) => it.id !== id));
  }

  function resetDefaults() {
    setItems(DEFAULTS);
  }

  return (
    <main style={styles.main}>
      <header style={styles.header}>
        <div>
          <h1 style={styles.h1}>Claire’s Woodland OS</h1>
          <p style={styles.sub}>Cool + Depth first. Accents later. No Pepto-Bismol permitted. 🚫💗</p>
        </div>
        <button style={styles.secondaryBtn} onClick={resetDefaults} title="Reset to starter list">
          Reset
        </button>
      </header>

      <section style={styles.card}>
        <h2 style={styles.h2}>Add to Nursery List</h2>
        <div style={styles.grid}>
          <input style={styles.input} value={name} onChange={(e) => setName(e.target.value)} placeholder="Plant name (e.g., ‘Dark ajuga’, ‘Browallia’)"/>
          <select style={styles.input} value={role} onChange={(e) => setRole(e.target.value as Role)}>
            <option value="COOL">COOL</option>
            <option value="DEPTH">DEPTH</option>
            <option value="STRUCTURE">STRUCTURE</option>
            <option value="ACCENT">ACCENT</option>
          </select>
          <select style={styles.input} value={priority} onChange={(e) => setPriority(e.target.value as PlantItem["priority"])}>
            <option value="Now">Now</option>
            <option value="Soon">Soon</option>
            <option value="Later">Later</option>
          </select>
          <input style={styles.input} value={zone} onChange={(e) => setZone(e.target.value)} placeholder="Zone (optional)"/>
          <input style={{ ...styles.input, gridColumn: "1 / -1" }} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notes (optional)"/>
        </div>
        <button style={styles.primaryBtn} onClick={addItem}>Add</button>
      </section>

      <section style={styles.card}>
        <h2 style={styles.h2}>Filter</h2>
        <div style={styles.grid}>
          <input style={styles.input} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search…"/>
          <select style={styles.input} value={roleFilter} onChange={(e) => setRoleFilter(e.target.value as any)}>
            <option value="ALL">All roles</option>
            <option value="COOL">COOL</option>
            <option value="DEPTH">DEPTH</option>
            <option value="STRUCTURE">STRUCTURE</option>
            <option value="ACCENT">ACCENT</option>
          </select>
          <select style={styles.input} value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value as any)}>
            <option value="ALL">All priorities</option>
            <option value="Now">Now</option>
            <option value="Soon">Soon</option>
            <option value="Later">Later</option>
          </select>
          <label style={styles.checkboxRow}>
            <input type="checkbox" checked={hidePurchased} onChange={(e) => setHidePurchased(e.target.checked)} />
            Hide purchased
          </label>
        </div>
      </section>

      <section style={styles.card}>
        <h2 style={styles.h2}>List ({filtered.length})</h2>
        <ul style={styles.list}>
          {filtered.map((it) => (
            <li key={it.id} style={styles.item}>
              <div style={styles.itemLeft}>
                <div style={styles.itemTitleRow}>
                  <strong style={styles.itemTitle}>{it.name}</strong>
                  <span style={badge(it.role)}>{it.role}</span>
                  <span style={badgePriority(it.priority)}>{it.priority}</span>
                  {it.zone ? <span style={styles.zonePill}>{it.zone}</span> : null}
                </div>
                {it.notes ? <div style={styles.notes}>{it.notes}</div> : null}
              </div>
              <div style={styles.itemActions}>
                <button style={styles.secondaryBtn} onClick={() => togglePurchased(it.id)}>
                  {it.purchased ? "Unbuy" : "Bought"}
                </button>
                <button style={styles.dangerBtn} onClick={() => removeItem(it.id)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
        {!filtered.length && <p style={styles.sub}>No matches. The garden approves of your restraint. 😌</p>}
      </section>
    </main>
  );
}

const styles: Record<string, React.CSSProperties> = {
  main: { maxWidth: 920, margin: "0 auto", padding: 16, fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial" },
  header: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 12 },
  h1: { margin: 0, fontSize: 28 },
  h2: { margin: "0 0 10px 0", fontSize: 18 },
  sub: { margin: "6px 0 0 0", opacity: 0.8 },
  card: { border: "1px solid rgba(0,0,0,0.12)", borderRadius: 16, padding: 14, marginTop: 12 },
  grid: { display: "grid", gap: 10, gridTemplateColumns: "2fr 1fr 1fr 1fr" },
  input: { padding: "10px 12px", borderRadius: 12, border: "1px solid rgba(0,0,0,0.2)", width: "100%" },
  primaryBtn: { marginTop: 10, padding: "10px 12px", borderRadius: 12, border: "none", cursor: "pointer", fontWeight: 600 },
  secondaryBtn: { padding: "8px 10px", borderRadius: 12, border: "1px solid rgba(0,0,0,0.2)", background: "transparent", cursor: "pointer" },
  dangerBtn: { padding: "8px 10px", borderRadius: 12, border: "1px solid rgba(0,0,0,0.2)", background: "transparent", cursor: "pointer" },
  list: { listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 10 },
  item: { display: "flex", justifyContent: "space-between", gap: 12, border: "1px solid rgba(0,0,0,0.12)", borderRadius: 16, padding: 12 },
  itemLeft: { minWidth: 0 },
  itemTitleRow: { display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" },
  itemTitle: { fontSize: 16 },
  notes: { marginTop: 6, opacity: 0.85 },
  itemActions: { display: "flex", gap: 8, alignItems: "center" },
  checkboxRow: { display: "flex", gap: 8, alignItems: "center" },
  zonePill: { fontSize: 12, padding: "2px 8px", borderRadius: 999, border: "1px dashed rgba(0,0,0,0.25)", opacity: 0.9 },
};

function badge(role: string): React.CSSProperties {
  return { fontSize: 12, padding: "2px 8px", borderRadius: 999, border: "1px solid rgba(0,0,0,0.2)" };
}
function badgePriority(p: string): React.CSSProperties {
  return { fontSize: 12, padding: "2px 8px", borderRadius: 999, border: "1px solid rgba(0,0,0,0.2)", opacity: 0.9 };
}
