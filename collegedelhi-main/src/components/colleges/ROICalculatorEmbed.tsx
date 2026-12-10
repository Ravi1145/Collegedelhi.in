"use client"

import { useMemo, useState } from "react"
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine, Legend,
} from "recharts"
import { IndianRupee, TrendingUp, Calculator } from "lucide-react"

const fmtL = (n: number) => `₹${(n / 100000).toFixed(1)}L`

/**
 * Embedded ROI + Break-even calculator (KollegeApply-style) — pure client-side.
 * Prefilled from the college's fees and average package; the user can tweak.
 */
export default function ROICalculatorEmbed({
  feesMin, feesMax, avgPackage, hostelFee = 80000,
}: {
  feesMin: number; feesMax: number; avgPackage: number; hostelFee?: number
}) {
  const defaultFee = feesMin > 0 ? Math.round((feesMin + (feesMax || feesMin)) / 2) : 150000
  const [annualFee, setAnnualFee] = useState(defaultFee)
  const [years, setYears] = useState(4)
  const [pkg, setPkg] = useState(avgPackage > 0 ? avgPackage : 600000)
  const [hostel, setHostel] = useState(false)

  const { totalCost, netSalary, payback, roi, grade, chartData, breakEvenYear } = useMemo(() => {
    const totalCost = annualFee * years + (hostel ? hostelFee * years : 0)
    const netSalary = pkg * 0.75 // approx take-home
    const payback = netSalary > 0 ? totalCost / netSalary : 0
    // 5-year cumulative earnings, salary growing 10%/yr
    let cum = 0, sal = netSalary
    const fiveYr = Array.from({ length: 5 }).reduce((s: number) => { const r = s + sal; sal *= 1.1; return r }, 0)
    const roi = totalCost > 0 ? ((fiveYr - totalCost) / totalCost) * 100 : 0
    const grade = payback <= 0 ? "—" : payback < 1.5 ? "A+" : payback < 2.5 ? "A" : payback < 4 ? "B" : "C"

    // Break-even chart: cumulative net earnings vs total cost over 6 years post-course
    let e = 0, s2 = netSalary, be = 0
    const chartData = Array.from({ length: 6 }).map((_, i) => {
      e += s2; s2 *= 1.1
      if (be === 0 && e >= totalCost) be = i + 1
      return { year: `Yr ${i + 1}`, Earnings: +(e / 100000).toFixed(1), Cost: +(totalCost / 100000).toFixed(1) }
    })
    return { totalCost, netSalary, payback, roi, grade, chartData, breakEvenYear: be }
  }, [annualFee, years, pkg, hostel, hostelFee])

  const gradeColor = grade === "A+" || grade === "A" ? "text-green-600" : grade === "B" ? "text-amber-600" : "text-red-600"

  return (
    <div className="bg-gradient-to-br from-orange-50 to-blue-50 rounded-2xl border border-orange-100 p-4 sm:p-5">
      <div className="flex items-center gap-2 mb-4">
        <Calculator className="w-4 h-4 text-orange-600" />
        <h3 className="font-bold text-gray-900 text-sm">ROI & Break-even Calculator</h3>
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <label className="block">
          <span className="text-[11px] text-gray-500">Annual Fees (₹)</span>
          <input type="number" value={annualFee} onChange={e => setAnnualFee(+e.target.value)}
            className="w-full mt-1 px-2 py-1.5 text-sm rounded-lg border border-gray-200 bg-white outline-none focus:border-orange-400" />
        </label>
        <label className="block">
          <span className="text-[11px] text-gray-500">Duration (yrs)</span>
          <input type="number" value={years} min={1} max={6} onChange={e => setYears(+e.target.value)}
            className="w-full mt-1 px-2 py-1.5 text-sm rounded-lg border border-gray-200 bg-white outline-none focus:border-orange-400" />
        </label>
        <label className="block">
          <span className="text-[11px] text-gray-500">Expected Package (₹/yr)</span>
          <input type="number" value={pkg} onChange={e => setPkg(+e.target.value)}
            className="w-full mt-1 px-2 py-1.5 text-sm rounded-lg border border-gray-200 bg-white outline-none focus:border-orange-400" />
        </label>
        <label className="flex items-end gap-2 pb-1.5">
          <input type="checkbox" checked={hostel} onChange={e => setHostel(e.target.checked)} className="w-4 h-4 accent-orange-500" />
          <span className="text-[11px] text-gray-600">Include hostel</span>
        </label>
      </div>

      {/* Results */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-4">
        <Result icon={<IndianRupee className="w-3 h-3" />} label="Total Cost" value={fmtL(totalCost)} />
        <Result icon={<TrendingUp className="w-3 h-3" />} label="Payback" value={payback > 0 ? `${payback.toFixed(1)} yrs` : "—"} />
        <Result label="5-yr ROI" value={`${roi.toFixed(0)}%`} />
        <div className="bg-white rounded-xl p-2.5 border border-gray-100 text-center">
          <p className="text-[9px] text-gray-500 uppercase tracking-wide">ROI Grade</p>
          <p className={`text-lg font-extrabold ${gradeColor}`}>{grade}</p>
        </div>
      </div>

      {/* Break-even chart */}
      <div className="bg-white rounded-xl p-3 border border-gray-100">
        <p className="text-[11px] font-semibold text-gray-600 mb-2">
          Break-even {breakEvenYear > 0 ? `— recovered by Year ${breakEvenYear}` : ""} (₹ LPA cumulative)
        </p>
        <div className="w-full h-52">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 6, right: 8, left: -14, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
              <XAxis dataKey="year" tick={{ fontSize: 11, fill: "#64748b" }} />
              <YAxis tick={{ fontSize: 11, fill: "#64748b" }} />
              <Tooltip formatter={(v) => [`₹${v}L`, ""] as [string, string]} contentStyle={{ borderRadius: 12, border: "1px solid #e5e7eb", fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <ReferenceLine y={+(totalCost / 100000).toFixed(1)} stroke="#F4551E" strokeDasharray="4 4" />
              <Line type="monotone" dataKey="Earnings" stroke="#16A34A" strokeWidth={2.5} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="Cost" stroke="#F4551E" strokeWidth={1.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      <p className="text-[10px] text-gray-400 mt-2">Estimates only. Take-home assumed ~75% of CTC; salary growth ~10%/yr.</p>
    </div>
  )
}

function Result({ icon, label, value }: { icon?: React.ReactNode; label: string; value: string }) {
  return (
    <div className="bg-white rounded-xl p-2.5 border border-gray-100 text-center">
      <p className="text-[9px] text-gray-500 uppercase tracking-wide flex items-center justify-center gap-1">{icon}{label}</p>
      <p className="text-sm font-extrabold text-gray-900">{value}</p>
    </div>
  )
}
