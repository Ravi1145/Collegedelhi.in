"use client"

import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend,
  CartesianGrid, Cell, PieChart, Pie,
} from "recharts"
import type { CollegeDetails } from "@/lib/db"

const L = (n?: number) => (n && n > 0 ? +(n / 100000).toFixed(2) : 0) // rupees → LPA
const SECTOR_COLORS = ["#F4551E", "#2563EB", "#16A34A", "#7C3AED", "#0891B2", "#DB2777", "#D97706", "#4F46E5"]

/**
 * Placement charts (KollegeApply-style) driven entirely by admin-entered data.
 * Renders whatever is available: program-wise package bars + sector-wise split.
 * Falls back to the college's headline avg/highest when no per-program stats
 * have been added yet — so the chart is never empty on a live college.
 */
export default function PlacementCharts({
  details,
  avgPlacement,
  highestPlacement,
}: {
  details?: CollegeDetails
  avgPlacement: number
  highestPlacement: number
}) {
  const stats = details?.placement_stats ?? []
  const sectors = details?.placement_by_sector ?? []

  // Program-wise package data (fallback to headline numbers)
  const packageData = stats.length
    ? stats.map(s => ({
        name: s.program,
        Average: L(s.avg_package),
        Highest: L(s.highest_package),
      }))
    : (avgPlacement > 0 || highestPlacement > 0)
      ? [{ name: "Overall", Average: L(avgPlacement), Highest: L(highestPlacement) }]
      : []

  if (packageData.length === 0 && sectors.length === 0) return null

  return (
    <div className="space-y-6">
      {/* Package by programme */}
      {packageData.length > 0 && (
        <div>
          <h3 className="text-sm font-bold text-gray-800 mb-3">Package by Programme (₹ LPA)</h3>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={packageData} margin={{ top: 8, right: 8, left: -12, bottom: 4 }} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748b" }} interval={0} />
                <YAxis tick={{ fontSize: 11, fill: "#64748b" }} />
                <Tooltip
                  formatter={(v) => [`₹${v} LPA`, ""] as [string, string]}
                  contentStyle={{ borderRadius: 12, border: "1px solid #e5e7eb", fontSize: 12 }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Average" fill="#2563EB" radius={[4, 4, 0, 0]} maxBarSize={46} />
                <Bar dataKey="Highest" fill="#F4551E" radius={[4, 4, 0, 0]} maxBarSize={46} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Sector-wise placement split */}
      {sectors.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
          <div>
            <h3 className="text-sm font-bold text-gray-800 mb-3">Sector-wise Placement</h3>
            <div className="w-full h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={sectors} dataKey="percentage" nameKey="sector" cx="50%" cy="50%" outerRadius={80} innerRadius={44} paddingAngle={2}>
                    {sectors.map((_, i) => <Cell key={i} fill={SECTOR_COLORS[i % SECTOR_COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v, n) => [`${v}%`, n] as [string, string]} contentStyle={{ borderRadius: 12, border: "1px solid #e5e7eb", fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="space-y-2">
            {sectors.map((s, i) => (
              <div key={s.sector} className="flex items-center gap-2 text-sm">
                <span className="w-3 h-3 rounded-sm shrink-0" style={{ background: SECTOR_COLORS[i % SECTOR_COLORS.length] }} />
                <span className="flex-1 text-gray-700">{s.sector}</span>
                <span className="font-semibold text-gray-900">{s.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
