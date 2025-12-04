"use client";
import React from 'react';

type BarDatum = { label: string; value: number };

function BarChart({ data, title }: { data: BarDatum[]; title: string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="card">
      <div className="card__body">
        <h3 style={{ marginTop: 0 }}>{title}</h3>
        <div style={{ display: 'grid', gap: 8 }}>
          {data.map((d) => (
            <div key={d.label} style={{ display: 'grid', gridTemplateColumns: '140px 1fr', alignItems: 'center', gap: 12 }}>
              <div style={{ color: 'var(--muted)' }}>{d.label}</div>
              <div style={{ background: 'var(--nav-bg)', border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
                <div style={{ width: `${(d.value / max) * 100}%`, background: 'var(--button-bg)', color: 'var(--button-fg)', padding: '6px 10px' }}>{d.value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Donut({ value, total, label }: { value: number; total: number; label: string }) {
  const size = 140;
  const stroke = 16;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = total ? value / total : 0;
  const dash = pct * circumference;
  const rest = circumference - dash;
  return (
    <div className="card">
      <div className="card__body" style={{ display: 'grid', placeItems: 'center' }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
          style={{ display: 'block' }}>
          <circle cx={size/2} cy={size/2} r={radius} stroke="var(--border)" strokeWidth={stroke} fill="none" />
          <circle cx={size/2} cy={size/2} r={radius} stroke="var(--button-bg)" strokeWidth={stroke} fill="none" strokeDasharray={`${dash} ${rest}`} transform={`rotate(-90 ${size/2} ${size/2})`} />
          <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle" fill="var(--fg)" fontSize="16" fontWeight={700}>{Math.round(pct*100)}%</text>
        </svg>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontWeight: 700 }}>{label}</div>
          <div style={{ color: 'var(--muted)' }}>{value} / {total}</div>
        </div>
      </div>
    </div>
  );
}

export default function ReportsCharts({
  statusCounts,
  monthly
}: {
  statusCounts: { available: number; borrowed: number; overdue: number };
  monthly: BarDatum[];
}) {
  const total = statusCounts.available + statusCounts.borrowed + statusCounts.overdue;
  return (
    <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
      <Donut value={statusCounts.available} total={total} label="Available" />
      <Donut value={statusCounts.borrowed} total={total} label="Borrowed" />
      <Donut value={statusCounts.overdue} total={total} label="Overdue" />
      <BarChart data={monthly} title="Monthly Transactions" />
    </div>
  );
}

