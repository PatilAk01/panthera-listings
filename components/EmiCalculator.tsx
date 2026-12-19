"use client";

import { useState } from "react";
import { calculateEmi } from "@/lib/emi";
import { formatPrice, formatRupees } from "@/lib/format";

// Runs entirely in the browser; nothing is saved.
export function EmiCalculator({ price }: { price: number }) {
  const [downPct, setDownPct] = useState(20);
  const [rate, setRate] = useState(8.5);
  const [years, setYears] = useState(20);

  const loan = price * (1 - downPct / 100);
  const emi = calculateEmi(loan, rate, years);
  const totalInterest = emi * years * 12 - loan;
  const principalShare = loan + totalInterest > 0 ? (loan / (loan + totalInterest)) * 100 : 100;

  return (
    <section className="space-y-4 rounded-2xl border bg-white p-5 shadow-sm">
      <div>
        <h2 className="text-lg font-semibold">EMI calculator</h2>
        <p className="text-sm text-slate-500">Move the sliders to see your monthly payment.</p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-4">
          <Slider label="Down payment" value={downPct} display={`${downPct}% · ${formatPrice(price - loan)}`} min={10} max={90} step={5} onChange={setDownPct} />
          <Slider label="Interest rate" value={rate} display={`${rate.toFixed(1)}%`} min={6} max={15} step={0.1} onChange={setRate} />
          <Slider label="Tenure" value={years} display={`${years} years`} min={5} max={30} step={1} onChange={setYears} />
        </div>
        <div className="flex flex-col justify-between rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 p-4 text-white">
          <div>
            <p className="text-sm text-indigo-100">Monthly EMI</p>
            <p className="text-3xl font-bold tabular-nums">{formatRupees(emi)}</p>
          </div>
          <div className="mt-4">
            <div className="flex h-2.5 overflow-hidden rounded-full bg-white/25" aria-hidden="true">
              <div className="bg-white transition-all" style={{ width: `${principalShare}%` }} />
            </div>
            <div className="mt-2 flex justify-between text-xs">
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-white" /> Loan {formatPrice(loan)}
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-white/40" /> Interest {formatPrice(totalInterest)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

type SliderProps = {
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
};

function Slider({ label, value, display, min, max, step, onChange }: SliderProps) {
  return (
    <label className="block text-sm">
      <span className="flex justify-between text-slate-600">
        {label} <span className="font-semibold text-slate-900">{display}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 w-full accent-indigo-600"
      />
    </label>
  );
}
