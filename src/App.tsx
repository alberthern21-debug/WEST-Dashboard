import { useState, useEffect } from "react";

// ─── PWA SERVICE WORKER ───────────────────────────────────────────────────────
if (typeof window !== "undefined" && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}

// ─── FORMATTERS ───────────────────────────────────────────────────────────────
const f$ = (n) => "$" + Number(n).toLocaleString("en-US", { maximumFractionDigits: 0 });
const fK = (n) => "$" + (n / 1000).toFixed(1) + "K";
const fPct = (n) => (n * 100).toFixed(1) + "%";
const MEDALS = ["🥇", "🥈", "🥉"];

// ─── DATA ─────────────────────────────────────────────────────────────────────
const DATA = {
  west: {
    label: "WEST", color: "#6366f1",
    curMonthPayout: 46498,
    mtd: { buyerClosings: 8, sellerClosings: 1, openings: 8, pendingDeals: 14, cancelRate: 0.2464, pacing: 123, dealGoal: 120 },
    gci: 761818.75, payout: 240631.44, coDollar: 235045.56,
    pending: 59779.35, pendingDeals: 14, cancelRate: 0.2464, cancels: 17,
    closedDeals: 38, volume: 29794480, projAnnualGCI: 1912427,
    buyerPct: 71, sellerPct: 29, activeAgents: 15,
    monthlyPayouts: [38508.13, 59031, 60271.54, 36322.78, 46498, 0, 0, 0, 0, 0, 0, 0],
    goal: 2000000, goalLabel: "$2M Combined Goal",
    note: "WERE Zillow data only · NEST data coming soon",
  },
  were: {
    label: "WERE", color: "#3b82f6",
    curMonthPayout: 46498,
    mtd: { buyerClosings: 8, sellerClosings: 1, openings: 8, pendingDeals: 14, cancelRate: 0.2464, pacing: 123, dealGoal: 120 },
    gci: 761818.75, payout: 240631.44, coDollar: 235045.56,
    pending: 59779.35, pendingDeals: 14, cancelRate: 0.2464, cancels: 17,
    closedDeals: 38, volume: 29794480, projAnnualGCI: 1912427,
    buyerPct: 71, sellerPct: 29, activeAgents: 15,
    monthlyPayouts: [38508.13, 59031, 60271.54, 36322.78, 46498, 0, 0, 0, 0, 0, 0, 0],
    goal: 1000000, goalLabel: "$1M Monthly Goal",
    note: "Zillow data only · Homelight, SOI coming soon",
    sources: ["zillow", "homelight"],
  },
  nest: {
    label: "NEST", color: "#8b5cf6",
    curMonthPayout: 0,
    mtd: { buyerClosings: 0, sellerClosings: 0, openings: 0, pendingDeals: 0, cancelRate: 0, pacing: 0, dealGoal: 120 },
    gci: 0, payout: 0, coDollar: 0,
    pending: 0, pendingDeals: 0, cancelRate: 0, cancels: 0,
    closedDeals: 0, volume: 0, projAnnualGCI: 0,
    buyerPct: 0, sellerPct: 0, activeAgents: 0,
    monthlyPayouts: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    goal: 1000000, goalLabel: "$1M Monthly Goal",
    note: "Data not yet connected — coming soon",
    sources: ["zillow", "homelight"],
    empty: true,
  },
  zillow: {
    label: "Zillow", color: "#06b6d4", parent: "WERE",
    flex: { deals: 30, gci: 573351.75, coDollar: 178505.46, volume: 23393580 },
    seller: { deals: 8, gci: 188467, coDollar: 56540.1, volume: 6400900 },
    gci: 761818.75, payout: 240631.44, coDollar: 235045.56,
    pending: 59779.35, pendingDeals: 14, cancelRate: 0.2464, cancels: 17,
    closedDeals: 38, volume: 29794480,
    dealGoal: 120, dealsClosed: 38, dealsPending: 14, dealsProjected: 49, dealsPacing: 123,
    dealsVsGoal: 3,
    mtd: { buyerClosings: 8, sellerClosings: 1, flexOpenings: 5, sellerOpenings: 3 },
    monthlyPayouts: [38508.13, 59031, 60271.54, 36322.78, 46498, 0, 0, 0, 0, 0, 0, 0],
    scenarios: [
      { label: "Conservative (closed pace only)", value: 95, delta: -25, status: "behind" },
      { label: "Realistic (current rate + pending)", value: 123, delta: 3, status: "on" },
      { label: "Stretch (best case +10% uplift)", value: 135, delta: 15, status: "on" },
    ],
    yoy: [
      ["Flex Closings", "66", "30", "95", "▲ 43.9%"],
      ["Seller Closings", "13", "8", "28", "▲ 115.4%"],
      ["Total Closings", "79", "38", "123", "▲ 55.7%"],
      ["Flex Volume", "$55.97M", "$23.39M", "$74.08M", "▲ 32.4%"],
      ["Seller Volume", "$7.27M", "$6.40M", "$22.40M", "▲ 208.1%"],
      ["Total Volume", "$63.24M", "$29.79M", "$96.48M", "▲ 52.6%"],
    ],
    leaderGCI: [
      { name: "Judy Beserra", value: 140419.75 },
      { name: "Sam Elsherif", value: 116635 },
      { name: "Alex / Tina", value: 92350 },
    ],
    leaderDeals: [
      { name: "Judy Beserra", value: 6 },
      { name: "Alex / Tina", value: 6 },
      { name: "Sam Elsherif", value: 4 },
    ],
    leaderPayout: [
      { name: "Judy Beserra", value: 47034.87 },
      { name: "Sam Elsherif", value: 35914.5 },
      { name: "Alex / Tina", value: 28091.25 },
    ],
    leaderCoDollar: [
      { name: "Judy Beserra", value: 41448.98 },
      { name: "Sam Elsherif", value: 35914.5 },
      { name: "Alex / Tina", value: 28091.25 },
    ],
    bySourceDeals: [
      { source: "Zillow Seller", leaders: [{ name: "Alex / Tina", deals: 3 }, { name: "Travis Jackson", deals: 2 }, { name: "Regina Cuervo", deals: 1 }] },
      { source: "Flex", leaders: [{ name: "Judy Beserra", deals: 6 }, { name: "Sam Elsherif", deals: 4 }, { name: "Alex / Tina", deals: 3 }] },
      { source: "Homelight", leaders: [{ name: "—", deals: "N/A" }, { name: "—", deals: "N/A" }, { name: "—", deals: "N/A" }] },
    ],
    note: "WERE Zillow · Flex + Seller combined",
  },
  homelight: {
    label: "Homelight", color: "#f59e0b", parent: "WERE",
    empty: true,
    note: "No Homelight transactions yet — data will appear here once added",
    gci: 0, payout: 0, coDollar: 0, closedDeals: 0,
  },
};

const AGENTS = [
  { name: "Judy Beserra", deals: 6, gci: 140419.75, payout: 47034.87, coDollar: 41448.98, flex: 6, seller: 0, curMonth: 10860, avgGCI: 23403 },
  { name: "Sam Elsherif", deals: 4, gci: 116635, payout: 35914.5, coDollar: 35914.5, flex: 4, seller: 0, curMonth: 34750, avgGCI: 29159 },
  { name: "Alex / Tina", deals: 6, gci: 92350, payout: 28091.25, coDollar: 28091.25, flex: 3, seller: 3, curMonth: 34090, avgGCI: 15392 },
  { name: "Jodi Crane", deals: 3, gci: 74850, payout: 23155, coDollar: 23155, flex: 3, seller: 0, curMonth: 0, avgGCI: 24950 },
  { name: "Regina Cuervo", deals: 2, gci: 70535, payout: 21160.5, coDollar: 21160.5, flex: 1, seller: 1, curMonth: 0, avgGCI: 35268 },
  { name: "Wally", deals: 1, gci: 37197, payout: 11159.1, coDollar: 11159.1, flex: 0, seller: 1, curMonth: 0, avgGCI: 37197 },
  { name: "Shaline Heng", deals: 3, gci: 36375, payout: 12953.13, coDollar: 12953.13, flex: 3, seller: 0, curMonth: 27500, avgGCI: 12125 },
  { name: "Travis Jackson", deals: 2, gci: 35250, payout: 10575, coDollar: 10575, flex: 0, seller: 2, curMonth: 0, avgGCI: 17625 },
  { name: "Valentino Miranda", deals: 2, gci: 34600, payout: 10380, coDollar: 10380, flex: 1, seller: 1, curMonth: 21600, avgGCI: 17300 },
  { name: "Anthony Soto", deals: 2, gci: 32775, payout: 10588.75, coDollar: 10588.75, flex: 2, seller: 0, curMonth: 0, avgGCI: 16388 },
  { name: "Michelle Wu", deals: 2, gci: 30800, payout: 10010, coDollar: 10010, flex: 2, seller: 0, curMonth: 15000, avgGCI: 15400 },
  { name: "Anthony Quezada", deals: 1, gci: 22000, payout: 6600, coDollar: 6600, flex: 1, seller: 0, curMonth: 0, avgGCI: 22000 },
  { name: "Janet Wai", deals: 1, gci: 15000, payout: 4500, coDollar: 4500, flex: 1, seller: 0, curMonth: 0, avgGCI: 15000 },
  { name: "Richard Mayan", deals: 2, gci: 18265, payout: 6483.38, coDollar: 6483.38, flex: 2, seller: 0, curMonth: 0, avgGCI: 9133 },
  { name: "Ivanna Valenzuela", deals: 1, gci: 4767, payout: 2025.98, coDollar: 2025.98, flex: 1, seller: 0, curMonth: 0, avgGCI: 4767 },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// ─── SHARED COMPONENTS ────────────────────────────────────────────────────────
function Pill({ label, color, active, onClick }) {
  return (
    <button onClick={onClick} style={{
      padding: "6px 14px", borderRadius: 99, fontSize: 12, fontWeight: 700, cursor: "pointer",
      background: active ? color : "transparent",
      color: active ? "#fff" : "#64748b",
      border: `1.5px solid ${active ? color : "#1e293b"}`,
      transition: "all 0.18s", letterSpacing: "0.03em",
    }}>{label}</button>
  );
}

function KpiCard({ label, value, sub, accent = "#3b82f6", icon, wide }) {
  return (
    <div style={{
      background: "linear-gradient(145deg, #0d1829, #162032)",
      border: `1px solid ${accent}28`,
      borderRadius: 14, padding: "18px 20px",
      display: "flex", flexDirection: "column", gap: 5,
      boxShadow: `0 0 24px ${accent}0d`,
      flex: wide ? 2 : 1, minWidth: 140,
    }}>
      <div style={{ fontSize: 18 }}>{icon}</div>
      <div style={{ fontSize: 22, fontWeight: 800, color: "#f1f5f9", fontFamily: "monospace", letterSpacing: "-0.02em" }}>{value}</div>
      <div style={{ fontSize: 11, color: "#475569", textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</div>
      {sub && <div style={{ fontSize: 11, color: accent, marginTop: 1 }}>{sub}</div>}
    </div>
  );
}

const fM = (n) => n >= 1000000 ? "$" + (n / 1000000).toFixed(2) + "M" : fK(n);
const fGoal = (n) => n >= 1000000 ? "$1 MILLION" : fK(n);
const fNum = (n) => String(n);

function RadialGauge({ value, goal, label, color = "#3b82f6", size = 110, fmt = fM, goalFmt }) {
  const pct = Math.min(value / goal, 1);
  const r = 42, circ = 2 * Math.PI * r, dash = pct * circ;
  const gc = pct >= 1 ? "#22c55e" : pct >= 0.6 ? "#f59e0b" : "#ef4444";
  const gf = goalFmt || fmt;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
      <svg width={size} height={size} viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={r} fill="none" stroke="#1e293b" strokeWidth="9" />
        <circle cx="50" cy="50" r={r} fill="none" stroke={gc} strokeWidth="9"
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
          transform="rotate(-90 50 50)" style={{ transition: "stroke-dasharray 1s ease" }} />
        <text x="50" y="45" textAnchor="middle" fill="#f1f5f9" fontSize="10" fontWeight="800">{fmt(value)}</text>
        <text x="50" y="58" textAnchor="middle" fill="#475569" fontSize="7">/ {gf(goal)}</text>
        <text x="50" y="69" textAnchor="middle" fill={gc} fontSize="7" fontWeight="700">{Math.round(pct * 100)}%</text>
      </svg>
      <span style={{ fontSize: 10, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</span>
    </div>
  );
}

function MiniBar({ value, max, color }) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  return (
    <div style={{ height: 5, background: "#1e293b", borderRadius: 99, flex: 1 }}>
      <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 99, transition: "width 0.6s" }} />
    </div>
  );
}

function MonthChart({ data, color = "#3b82f6" }) {
  const max = Math.max(...data, 1);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 90 }}>
      {MONTHS.map((m, i) => {
        const v = data[i] || 0;
        const h = v > 0 ? Math.max((v / max) * 74, 4) : 3;
        return (
          <div key={m} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
            {v > 0 && <div style={{ fontSize: 8, color: "#64748b", fontFamily: "monospace" }}>{fK(v)}</div>}
            <div style={{
              width: "100%", height: h, borderRadius: "3px 3px 0 0",
              background: v > 0 ? color : "#0f1c2e",
              border: v > 0 ? `1px solid ${color}44` : "none",
            }} />
            <div style={{ fontSize: 8, color: i < 5 ? "#475569" : "#1e3a5f" }}>{m}</div>
          </div>
        );
      })}
    </div>
  );
}

function ProgressBars({ bars }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {bars.map((bar) => {
        const { label, note } = bar;
        // Stacked bar: has segments array
        if (bar.segments) {
          const { segments, goal } = bar;
          const total = segments.reduce((s, seg) => s + seg.value, 0);
          return (
            <div key={label}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
                <div>
                  <span style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</span>
                  <div style={{ display: "flex", gap: 8, marginTop: 2 }}>
                    {segments.map(seg => (
                      <span key={seg.label} style={{ fontSize: 9, color: seg.color }}>
                        ▬ {seg.label}: {seg.value}
                      </span>
                    ))}
                  </div>
                  {note && <div style={{ fontSize: 9, color: "#334155", marginTop: 1 }}>{note}</div>}
                </div>
                <span style={{ fontSize: 14, fontWeight: 800, color: "#f1f5f9", fontFamily: "monospace", marginLeft: 12, whiteSpace: "nowrap" }}>
                  {total} <span style={{ fontSize: 10, color: "#334155", fontWeight: 400 }}>/ {goal}</span>
                </span>
              </div>
              <div style={{ height: 6, background: "#1e293b", borderRadius: 99, display: "flex", overflow: "hidden" }}>
                {segments.map((seg, i) => {
                  const w = Math.min((seg.value / Math.max(goal, 1)) * 100, 100);
                  return (
                    <div key={seg.label} style={{
                      width: `${w}%`, height: "100%", background: seg.color,
                      borderRadius: i === 0 ? "99px 0 0 99px" : i === segments.length - 1 ? "0 99px 99px 0" : 0,
                      transition: "width 0.6s ease",
                    }} />
                  );
                })}
              </div>
            </div>
          );
        }
        // Regular single bar
        const { value, goal, color } = bar;
        const pct = Math.min((value / Math.max(goal, 1)) * 100, 100);
        return (
          <div key={label}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
              <div>
                <span style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</span>
                {note && <div style={{ fontSize: 9, color: "#334155", marginTop: 1 }}>{note}</div>}
              </div>
              <span style={{ fontSize: 14, fontWeight: 800, color, fontFamily: "monospace", marginLeft: 12, whiteSpace: "nowrap" }}>
                {value} <span style={{ fontSize: 10, color: "#334155", fontWeight: 400 }}>/ {goal}</span>
              </span>
            </div>
            <div style={{ height: 6, background: "#1e293b", borderRadius: 99 }}>
              <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 99, transition: "width 0.6s ease" }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function buildBrokerageBars(mtd) {
  const { buyerClosings, sellerClosings, openings, pendingDeals, cancelRate, pacing, dealGoal } = mtd;
  const pendingGoal = Math.ceil(14 / (1 - (cancelRate || 0.001)));
  return [
    { label: "MTD Buyer Closings", value: buyerClosings, goal: 10, color: "#3b82f6", note: null },
    { label: "MTD Seller Closings", value: sellerClosings, goal: 4, color: "#06b6d4", note: null },
    { label: "MTD Openings", value: openings, goal: 14, color: "#a78bfa", note: null },
    { label: "Pending Escrows", value: pendingDeals, goal: pendingGoal, color: "#f59e0b", note: cancelRate > 0 ? `Need ${pendingGoal} to yield 14 closes @ ${(cancelRate * 100).toFixed(1)}% cancel rate` : null },
    { label: "Annual Pacing vs Goal", value: pacing, goal: dealGoal, color: "#22c55e", note: null },
  ];
}

function buildZillowBars(z) {
  const { cancelRate, pendingDeals, dealsPacing, dealGoal, mtd } = z;
  const pendingGoal = Math.ceil(14 / (1 - cancelRate));
  return [
    { label: "MTD Buyer Closings (Flex)", value: mtd.buyerClosings, goal: 10, color: "#3b82f6", note: null },
    { label: "MTD Seller Closings", value: mtd.sellerClosings, goal: 4, color: "#06b6d4", note: null },
    {
      label: "MTD Openings",
      goal: 20,
      note: null,
      segments: [
        { label: "Buyer (Flex)", value: mtd.flexOpenings, color: "#a78bfa" },
        { label: "Seller", value: mtd.sellerOpenings, color: "#818cf8" },
      ],
    },
    { label: "Pending Escrows", value: pendingDeals, goal: pendingGoal, color: "#f59e0b", note: `Need ${pendingGoal} to yield 14 closes @ ${(cancelRate * 100).toFixed(1)}% cancel rate` },
    { label: "Annual Pacing vs Goal", value: dealsPacing, goal: dealGoal, color: "#22c55e", note: null },
  ];
}

function LeaderRow({ rank, name, value, fmt, color, max }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "5px 0" }}>
      <span style={{ fontSize: 13, width: 22 }}>{MEDALS[rank] || `${rank + 1}.`}</span>
      <span style={{ fontSize: 12, color: "#cbd5e1", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{name}</span>
      <MiniBar value={value} max={max} color={color} />
      <span style={{ fontSize: 11, color, fontFamily: "monospace", minWidth: 68, textAlign: "right" }}>{fmt(value)}</span>
    </div>
  );
}

// ─── BROKERAGE / WEST OVERVIEW ────────────────────────────────────────────────
function OverviewPanel({ d, accentColor }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {d.empty ? (
        <EmptyState label={d.label} note={d.note} color={accentColor} />
      ) : (
        <>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <KpiCard icon="💰" label="Total GCI" value={f$(d.gci)} sub="YTD" accent="#3b82f6" />
            <KpiCard icon="💵" label="Agent Payout" value={f$(d.payout)} sub="YTD" accent="#22c55e" />
            <KpiCard icon="🏢" label="Company Dollar" value={f$(d.coDollar)} sub={fPct(d.coDollar / d.gci) + " margin"} accent="#8b5cf6" />
            <KpiCard icon="⏳" label="Pending GCI" value={f$(d.pending)} sub={`${d.pendingDeals} open escrows`} accent="#f59e0b" />
            <KpiCard icon="❌" label="Cancel Rate" value={fPct(d.cancelRate)} sub={`${d.cancels} cancels`} accent="#ef4444" />
            <KpiCard icon="🏠" label="Closed Deals" value={d.closedDeals} sub={`${d.buyerPct}% B · ${d.sellerPct}% S`} accent="#06b6d4" />
          </div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <div style={{ background: "#0d1829", border: "1px solid #1e293b", borderRadius: 14, padding: 18, flex: 2, minWidth: 260 }}>
              <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>Monthly Agent Payout — 2026 YTD</div>
              <MonthChart data={d.monthlyPayouts} color={accentColor} />
            </div>
            <div style={{ background: "#0d1829", border: "1px solid #1e293b", borderRadius: 14, padding: 18, flex: 1, minWidth: 200 }}>
              <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>Key Stats</div>
              {[
                ["Total Volume", "$" + (d.volume / 1e6).toFixed(2) + "M", "#3b82f6"],
                ["GCI / Deal", f$(d.gci / (d.closedDeals || 1)), "#8b5cf6"],
                ["Proj. Annual GCI", f$(d.projAnnualGCI), "#22c55e"],
                ["Active Agents", d.activeAgents, "#f59e0b"],
                ["Buyer / Seller", `${d.buyerPct}% / ${d.sellerPct}%`, "#94a3b8"],
              ].map(([l, v, c]) => (
                <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #0a1120" }}>
                  <span style={{ fontSize: 11, color: "#475569" }}>{l}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: c, fontFamily: "monospace" }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
          {d.note && (
            <div style={{ background: "#0a1a2e", border: "1px solid #1e3a5f", borderRadius: 10, padding: "10px 14px", fontSize: 11, color: "#3b82f6" }}>
              ℹ️ {d.note}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function EmptyState({ label, note, color }) {
  return (
    <div style={{ background: "#0d1829", border: `1px dashed ${color}44`, borderRadius: 14, padding: 48, textAlign: "center" }}>
      <div style={{ fontSize: 32, marginBottom: 12 }}>🔌</div>
      <div style={{ fontSize: 18, fontWeight: 700, color: "#475569", marginBottom: 8 }}>{label} — Not Yet Connected</div>
      <div style={{ fontSize: 13, color: "#334155" }}>{note}</div>
    </div>
  );
}

// ─── ZILLOW DETAIL VIEW ───────────────────────────────────────────────────────
function ZillowPanel() {
  const z = DATA.zillow;
  const [tab, setTab] = useState("summary");
  const tabs = [
    { id: "summary", label: "Summary" },
    { id: "leaderboards", label: "Leaderboards" },
    { id: "pipeline", label: "Pipeline & Goals" },
    { id: "agents", label: "All Agents" },
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* Sub-tabs */}
      <div style={{ display: "flex", gap: 4, background: "#0a1120", padding: 4, borderRadius: 10, width: "fit-content", border: "1px solid #1e293b" }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            padding: "6px 14px", borderRadius: 7, fontSize: 11, fontWeight: 600, cursor: "pointer",
            background: tab === t.id ? DATA.zillow.color : "transparent",
            color: tab === t.id ? "#fff" : "#475569",
            border: "none", transition: "all 0.18s",
          }}>{t.label}</button>
        ))}
      </div>

      {tab === "summary" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Flex vs Seller split */}
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            {[
              { label: "FLEX", d: z.flex, color: "#3b82f6" },
              { label: "ZILLOW SELLER", d: z.seller, color: "#06b6d4" },
            ].map(({ label, d, color }) => (
              <div key={label} style={{ background: "#0d1829", border: `1px solid ${color}28`, borderRadius: 14, padding: 18, flex: 1, minWidth: 180 }}>
                <div style={{ fontSize: 10, color, textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700, marginBottom: 12 }}>{label}</div>
                {[
                  ["Closed Deals", d.deals, "#f1f5f9"],
                  ["Total GCI", f$(d.gci), "#3b82f6"],
                  ["Company Dollar", f$(d.coDollar), "#8b5cf6"],
                  ["Volume", "$" + (d.volume / 1e6).toFixed(2) + "M", "#94a3b8"],
                ].map(([l, v, c]) => (
                  <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid #0a1120" }}>
                    <span style={{ fontSize: 11, color: "#475569" }}>{l}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: c, fontFamily: "monospace" }}>{v}</span>
                  </div>
                ))}
              </div>
            ))}
            <div style={{ background: "#0d1829", border: "1px solid #22c55e28", borderRadius: 14, padding: 18, flex: 1, minWidth: 180 }}>
              <div style={{ fontSize: 10, color: "#22c55e", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700, marginBottom: 12 }}>COMBINED</div>
              {[
                ["Total GCI", f$(z.gci), "#3b82f6"],
                ["Agent Payout", f$(z.payout), "#22c55e"],
                ["Co. Dollar", f$(z.coDollar), "#8b5cf6"],
                ["Pending GCI", f$(z.pending), "#f59e0b"],
                ["Cancel Rate", fPct(z.cancelRate), "#ef4444"],
              ].map(([l, v, c]) => (
                <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid #0a1120" }}>
                  <span style={{ fontSize: 11, color: "#475569" }}>{l}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: c, fontFamily: "monospace" }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
          <div style={{ background: "#0d1829", border: "1px solid #1e293b", borderRadius: 14, padding: 18 }}>
            <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>Monthly Agent Payout — 2026 YTD</div>
            <MonthChart data={z.monthlyPayouts} color={DATA.zillow.color} />
          </div>
        </div>
      )}

      {tab === "leaderboards" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            {[
              { title: "Total GCI", data: z.leaderGCI, fmt: f$, color: "#3b82f6" },
              { title: "Total Deals", data: z.leaderDeals, fmt: v => v + " deals", color: "#22c55e" },
              { title: "Agent Payout", data: z.leaderPayout, fmt: f$, color: "#f59e0b" },
              { title: "Company Dollar", data: z.leaderCoDollar, fmt: f$, color: "#8b5cf6" },
            ].map(({ title, data, fmt, color }) => (
              <div key={title} style={{ background: "#0d1829", border: "1px solid #1e293b", borderRadius: 14, padding: 18, flex: 1, minWidth: 180 }}>
                <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>{title}</div>
                {data.map((a, i) => (
                  <LeaderRow key={a.name} rank={i} name={a.name} value={a.value} fmt={fmt} color={color} max={data[0].value} />
                ))}
              </div>
            ))}
          </div>
          {/* By source */}
          <div style={{ background: "#0d1829", border: "1px solid #1e293b", borderRadius: 14, padding: 18 }}>
            <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>Top Agents by Lead Source</div>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              {z.bySourceDeals.map(({ source, leaders }) => (
                <div key={source} style={{ flex: 1, minWidth: 160 }}>
                  <div style={{ fontSize: 10, color: "#06b6d4", fontWeight: 700, marginBottom: 8, textTransform: "uppercase" }}>{source}</div>
                  {leaders.map((l, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 0", borderBottom: "1px solid #0a1120" }}>
                      <span style={{ fontSize: 12 }}>{MEDALS[i]}</span>
                      <span style={{ fontSize: 11, color: "#94a3b8", flex: 1 }}>{l.name}</span>
                      <span style={{ fontSize: 11, color: "#475569", fontFamily: "monospace" }}>{l.deals === "N/A" ? "—" : l.deals + " deals"}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "pipeline" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <KpiCard icon="📋" label="Pending Deals" value={z.pendingDeals} accent="#3b82f6" />
            <KpiCard icon="📈" label="Pipeline GCI" value={f$(z.pending)} accent="#8b5cf6" />
            <KpiCard icon="✅" label="Expected Close" value="11" sub="73% close rate" accent="#22c55e" />
            <KpiCard icon="🚫" label="Cancellations" value={z.cancels} sub={fPct(z.cancelRate) + " rate"} accent="#ef4444" />
          </div>
          {/* Goal tracker */}
          <div style={{ background: "#0d1829", border: "1px solid #1e293b", borderRadius: 14, padding: 18 }}>
            <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>2026 Deal Goal Tracker</div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 16 }}>
              {[
                { label: "Goal", v: z.dealGoal, c: "#475569" },
                { label: "Closed", v: z.dealsClosed, c: "#3b82f6" },
                { label: "Pending", v: z.dealsPending, c: "#f59e0b" },
                { label: "Projected", v: z.dealsProjected, c: "#22c55e" },
                { label: "Pacing", v: z.dealsPacing, c: "#8b5cf6" },
              ].map(({ label, v, c }) => (
                <div key={label} style={{ background: "#0a1120", borderRadius: 10, padding: "10px 16px", border: "1px solid #1e293b", textAlign: "center", flex: 1, minWidth: 70 }}>
                  <div style={{ fontSize: 22, fontWeight: 800, color: c, fontFamily: "monospace" }}>{v}</div>
                  <div style={{ fontSize: 9, color: "#475569", textTransform: "uppercase", marginTop: 2 }}>{label}</div>
                </div>
              ))}
            </div>
            {/* Progress bar */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#475569", marginBottom: 6 }}>
                <span>Closed: {z.dealsClosed}</span><span>Goal: {z.dealGoal}</span>
              </div>
              <div style={{ height: 8, background: "#0a1120", borderRadius: 99 }}>
                <div style={{ width: `${(z.dealsClosed / z.dealGoal) * 100}%`, height: "100%", background: "#3b82f6", borderRadius: 99 }} />
              </div>
            </div>
            <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>Projection Scenarios</div>
            {z.scenarios.map(s => (
              <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "1px solid #0a1120" }}>
                <span style={{ fontSize: 11, color: "#64748b", flex: 2 }}>{s.label}</span>
                <div style={{ flex: 2, height: 5, background: "#0a1120", borderRadius: 99 }}>
                  <div style={{ width: `${(s.value / 150) * 100}%`, height: "100%", background: s.status === "on" ? "#22c55e" : "#ef4444", borderRadius: 99 }} />
                </div>
                <span style={{ fontSize: 13, fontWeight: 800, color: s.status === "on" ? "#22c55e" : "#ef4444", fontFamily: "monospace", minWidth: 28 }}>{s.value}</span>
                <span style={{ fontSize: 10, color: s.status === "on" ? "#22c55e" : "#ef4444", minWidth: 100 }}>
                  {s.status === "on" ? `✓ On track +${s.delta}` : `⚠ Behind ${s.delta}`}
                </span>
              </div>
            ))}
          </div>
          {/* YoY */}
          <div style={{ background: "#0d1829", border: "1px solid #1e293b", borderRadius: 14, padding: 18 }}>
            <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>YoY Comparison — 2025 vs 2026</div>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
              <thead>
                <tr>{["Metric", "2025 Final", "2026 YTD", "2026 Proj.", "YoY"].map(h => (
                  <th key={h} style={{ textAlign: "left", padding: "5px 8px", color: "#334155", fontWeight: 600, borderBottom: "1px solid #0a1120", fontSize: 10 }}>{h}</th>
                ))}</tr>
              </thead>
              <tbody>
                {z.yoy.map((row, i) => (
                  <tr key={row[0]} style={{ background: i % 2 === 0 ? "transparent" : "#ffffff03" }}>
                    <td style={{ padding: "6px 8px", color: "#94a3b8", fontWeight: 600 }}>{row[0]}</td>
                    <td style={{ padding: "6px 8px", color: "#475569", fontFamily: "monospace" }}>{row[1]}</td>
                    <td style={{ padding: "6px 8px", color: "#3b82f6", fontFamily: "monospace" }}>{row[2]}</td>
                    <td style={{ padding: "6px 8px", color: "#8b5cf6", fontFamily: "monospace" }}>{row[3]}</td>
                    <td style={{ padding: "6px 8px", color: "#22c55e", fontWeight: 700 }}>{row[4]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "agents" && <AgentTable color={DATA.zillow.color} />}
    </div>
  );
}

// ─── AGENT TABLE ──────────────────────────────────────────────────────────────
function AgentTable({ color = "#3b82f6" }) {
  const [sort, setSort] = useState("gci");
  const sorted = [...AGENTS].sort((a, b) => b[sort] - a[sort]);
  return (
    <div style={{ background: "#0d1829", border: "1px solid #1e293b", borderRadius: 14, padding: 18 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
        <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em" }}>All Agents</div>
        <div style={{ display: "flex", gap: 5 }}>
          {[["gci", "GCI"], ["deals", "Deals"], ["payout", "Payout"], ["coDollar", "Co.$"], ["curMonth", "This Mo."]].map(([k, l]) => (
            <button key={k} onClick={() => setSort(k)} style={{
              padding: "3px 9px", borderRadius: 6, fontSize: 10, cursor: "pointer",
              background: sort === k ? color : "#0a1120",
              color: sort === k ? "#fff" : "#475569",
              border: sort === k ? `1px solid ${color}` : "1px solid #1e293b",
            }}>{l}</button>
          ))}
        </div>
      </div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
          <thead>
            <tr>{["#", "Agent", "Deals", "Total GCI", "Payout", "Co. Dollar", "Avg GCI", "Flex", "Seller", "This Month"].map(h => (
              <th key={h} style={{ textAlign: h === "Agent" || h === "#" ? "left" : "right", padding: "5px 8px", color: "#334155", fontWeight: 600, fontSize: 10, borderBottom: "1px solid #0a1120" }}>{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {sorted.map((a, i) => (
              <tr key={a.name} style={{ opacity: a.deals === 0 ? 0.3 : 1, background: i % 2 === 0 ? "transparent" : "#ffffff03" }}>
                <td style={{ padding: "6px 8px", color: "#334155", fontFamily: "monospace" }}>{i + 1}</td>
                <td style={{ padding: "6px 8px", color: "#f1f5f9", fontWeight: 600 }}>{i < 3 ? MEDALS[i] + " " : ""}{a.name}</td>
                <td style={{ padding: "6px 8px", textAlign: "right", color: "#94a3b8" }}>{a.deals}</td>
                <td style={{ padding: "6px 8px", textAlign: "right", color: "#3b82f6", fontFamily: "monospace" }}>{a.gci > 0 ? f$(a.gci) : "—"}</td>
                <td style={{ padding: "6px 8px", textAlign: "right", color: "#22c55e", fontFamily: "monospace" }}>{a.payout > 0 ? f$(a.payout) : "—"}</td>
                <td style={{ padding: "6px 8px", textAlign: "right", color: "#8b5cf6", fontFamily: "monospace" }}>{a.coDollar > 0 ? f$(a.coDollar) : "—"}</td>
                <td style={{ padding: "6px 8px", textAlign: "right", color: "#475569", fontFamily: "monospace" }}>{a.avgGCI > 0 ? f$(a.avgGCI) : "—"}</td>
                <td style={{ padding: "6px 8px", textAlign: "right", color: "#64748b" }}>{a.flex || "—"}</td>
                <td style={{ padding: "6px 8px", textAlign: "right", color: "#64748b" }}>{a.seller || "—"}</td>
                <td style={{ padding: "6px 8px", textAlign: "right", color: a.curMonth > 0 ? "#f59e0b" : "#334155", fontFamily: "monospace" }}>{a.curMonth > 0 ? f$(a.curMonth) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState("west");

  const nav = [
    { id: "west", label: "WEST", color: "#6366f1", type: "top" },
    { id: "were", label: "WERE", color: "#3b82f6", type: "brokerage" },
    { id: "nest", label: "NEST", color: "#8b5cf6", type: "brokerage", badge: "soon" },
    { id: "zillow", label: "Zillow", color: "#06b6d4", type: "source", parent: "were" },
    { id: "homelight", label: "Homelight", color: "#f59e0b", type: "source", parent: "were", badge: "soon" },
  ];

  const d = DATA[view];
  const accentColor = nav.find(n => n.id === view)?.color || "#3b82f6";

  return (
    <div style={{ background: "#060f1c", minHeight: "100vh", fontFamily: "-apple-system, 'Inter', sans-serif", color: "#f1f5f9" }}>
      {/* Top bar */}
      <div style={{ background: "#080f1d", borderBottom: "1px solid #0f1e35", padding: "14px 24px", display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#22c55e", boxShadow: "0 0 8px #22c55e" }} />
            <span style={{ fontSize: 18, fontWeight: 900, letterSpacing: "-0.02em", color: "#f1f5f9" }}>WEST</span>
            <span style={{ fontSize: 11, color: "#334155", marginLeft: 2 }}>Production Dashboard</span>
          </div>
          <div style={{ fontSize: 10, color: "#334155", marginTop: 1 }}>2026 YTD · WERE Zillow · NEST coming soon</div>
        </div>

        {/* Navigation */}
        <div style={{ display: "flex", alignItems: "center", gap: 4, flex: 1, flexWrap: "wrap" }}>
          {/* Top level */}
          <div style={{ display: "flex", gap: 4, marginRight: 8 }}>
            {nav.filter(n => n.type === "top").map(n => (
              <Pill key={n.id} label={n.label} color={n.color} active={view === n.id} onClick={() => setView(n.id)} />
            ))}
          </div>
          <div style={{ width: 1, height: 20, background: "#1e293b", marginRight: 4 }} />
          {/* Brokerages */}
          <div style={{ display: "flex", gap: 4, marginRight: 8 }}>
            {nav.filter(n => n.type === "brokerage").map(n => (
              <div key={n.id} style={{ position: "relative" }}>
                <Pill label={n.label} color={n.color} active={view === n.id} onClick={() => setView(n.id)} />
                {n.badge && <span style={{ position: "absolute", top: -4, right: -4, background: "#1e3a5f", color: "#3b82f6", fontSize: 7, padding: "1px 4px", borderRadius: 99, fontWeight: 700 }}>SOON</span>}
              </div>
            ))}
          </div>
          <div style={{ width: 1, height: 20, background: "#1e293b", marginRight: 4 }} />
          {/* Sources */}
          <div style={{ display: "flex", gap: 4 }}>
            {nav.filter(n => n.type === "source").map(n => (
              <div key={n.id} style={{ position: "relative" }}>
                <Pill label={n.label} color={n.color} active={view === n.id} onClick={() => setView(n.id)} />
                {n.badge && <span style={{ position: "absolute", top: -4, right: -4, background: "#1e3a5f", color: "#3b82f6", fontSize: 7, padding: "1px 4px", borderRadius: 99, fontWeight: 700 }}>SOON</span>}
              </div>
            ))}
          </div>
        </div>

        {/* Gauge + progress bars — context-aware */}
        {view === "west" && (
          <div style={{ display: "flex", gap: 12, alignItems: "flex-start", flexWrap: "wrap" }}>
            <div style={{ display: "flex", gap: 16, background: "#0a1120", border: "1px solid #1e293b", borderRadius: 12, padding: "12px 18px", alignItems: "center" }}>
              <RadialGauge value={DATA.were.curMonthPayout} goal={1000000} label="WERE · This Mo." color="#3b82f6" goalFmt={fGoal} />
              <div style={{ width: 1, height: 50, background: "#1e293b" }} />
              <RadialGauge value={DATA.nest.curMonthPayout} goal={1000000} label="NEST · This Mo." color="#8b5cf6" goalFmt={fGoal} />
            </div>
            <div style={{ background: "#0a1120", border: "1px solid #1e293b", borderRadius: 12, padding: "14px 20px", minWidth: 300, flex: 1 }}>
              <ProgressBars bars={buildBrokerageBars(DATA.west.mtd)} />
            </div>
          </div>
        )}
        {view === "were" && (
          <div style={{ display: "flex", gap: 12, alignItems: "flex-start", flexWrap: "wrap" }}>
            <div style={{ display: "flex", gap: 16, background: "#0a1120", border: "1px solid #1e293b", borderRadius: 12, padding: "12px 18px", alignItems: "center" }}>
              <RadialGauge value={d.curMonthPayout} goal={1000000} label="This Month" color={accentColor} goalFmt={fGoal} />
              <div style={{ width: 1, height: 50, background: "#1e293b" }} />
              <RadialGauge value={d.payout} goal={1000000} label="YTD Payout" color={accentColor} goalFmt={fGoal} />
            </div>
            <div style={{ background: "#0a1120", border: "1px solid #1e293b", borderRadius: 12, padding: "14px 20px", minWidth: 300, flex: 1 }}>
              <ProgressBars bars={buildBrokerageBars(DATA.were.mtd)} />
            </div>
          </div>
        )}
        {view === "nest" && (
          <div style={{ display: "flex", gap: 12, alignItems: "flex-start", flexWrap: "wrap" }}>
            <div style={{ background: "#0a1120", border: "1px dashed #8b5cf644", borderRadius: 12, padding: "12px 18px", display: "flex", alignItems: "center" }}>
              <span style={{ fontSize: 11, color: "#334155" }}>🔌 NEST data not yet connected</span>
            </div>
            <div style={{ background: "#0a1120", border: "1px solid #1e293b", borderRadius: 12, padding: "14px 20px", minWidth: 300, flex: 1, opacity: 0.35 }}>
              <ProgressBars bars={buildBrokerageBars(DATA.nest.mtd)} />
            </div>
          </div>
        )}
        {view === "zillow" && (
          <div style={{ background: "#0a1120", border: "1px solid #1e293b", borderRadius: 12, padding: "14px 20px", minWidth: 320 }}>
            <ProgressBars bars={buildZillowBars(DATA.zillow)} />
          </div>
        )}
        {view === "homelight" && (
          <div style={{ background: "#0a1120", border: "1px solid #1e293b", borderRadius: 12, padding: "14px 20px", minWidth: 320, opacity: 0.4 }}>
            <ProgressBars bars={[
              { label: "MTD Buyer Closings", value: 0, goal: 10, color: "#3b82f6", note: null },
              { label: "MTD Seller Closings", value: 0, goal: 4, color: "#06b6d4", note: null },
              { label: "MTD Openings", value: 0, goal: 14, color: "#a78bfa", note: null },
              { label: "Pending Escrows", value: 0, goal: 19, color: "#f59e0b", note: "No Homelight data yet" },
              { label: "Annual Pacing vs Goal", value: 0, goal: 120, color: "#22c55e", note: null },
            ]} />
          </div>
        )}
      </div>

      {/* Content */}
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 20px" }}>
        {/* Breadcrumb */}
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 20, fontSize: 11, color: "#334155" }}>
          <span style={{ color: accentColor, fontWeight: 700 }}>{view === "zillow" || view === "homelight" ? "WERE" : "WEST"}</span>
          {(view === "zillow" || view === "homelight") && <><span>›</span><span style={{ color: accentColor }}>{nav.find(n => n.id === view)?.label}</span></>}
          {(view === "were" || view === "nest") && <><span>›</span><span style={{ color: accentColor }}>{d.label}</span></>}
          {view === "west" && <><span>›</span><span style={{ color: accentColor }}>Combined</span></>}
        </div>

        {/* Page header */}
        <div style={{ marginBottom: 20 }}>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 900, color: accentColor, letterSpacing: "-0.02em" }}>
            {view === "west" ? "WEST Combined" : view === "were" ? "WERE Brokerage" : view === "nest" ? "NEST Brokerage" : view === "zillow" ? "Zillow · WERE" : "Homelight · WERE"}
          </h2>
          {d.note && <div style={{ fontSize: 11, color: "#334155", marginTop: 3 }}>{d.note}</div>}
        </div>

        {/* View content */}
        {view === "west" && <OverviewPanel d={DATA.west} accentColor="#6366f1" />}
        {view === "were" && <OverviewPanel d={DATA.were} accentColor="#3b82f6" />}
        {view === "nest" && <EmptyState label="NEST" note={DATA.nest.note} color="#8b5cf6" />}
        {view === "zillow" && <ZillowPanel />}
        {view === "homelight" && <EmptyState label="Homelight" note={DATA.homelight.note} color="#f59e0b" />}
      </div>
    </div>
  );
}
