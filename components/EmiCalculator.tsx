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

  return (
    <section className="space-y-3 rounded-lg border bg-white p-4">
      <h2 className="text-lg font-semibold">EMI calculator</h2>
      <Slider label="Down payment" value={downPct} display={`${downPct}%`} min={10} max={90} step={5} onChange={setDownPct} />
      <Slider label="Interest rate" value={rate} display={`${rate}%`} min={6} max={15} step={0.1} onChange={setRate} />
      <Slider label="Tenure" value={years} display={`${years} years`} min={5} max={30} step={1} onChange={setYears} />
      <div className="rounded-md bg-emerald-50 p-3">
        <p className="text-sm text-gray-600">Monthly EMI</p>
        <p className="text-2xl font-bold text-emerald-800">{formatRupees(emi)}</p>
        <p className="text-xs text-gray-600">
          Loan {formatPrice(loan)} · Total interest {formatPrice(totalInterest)}
        </p>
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
      <span className="flex justify-between">
        {label} <span className="font-semibold">{display}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-emerald-700"
      />
    </label>
  );
}
