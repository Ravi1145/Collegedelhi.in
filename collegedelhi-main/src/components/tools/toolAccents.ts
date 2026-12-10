// Distinct visual accents so each tool looks different (header tint, icon, badge).
// Full class strings (no dynamic Tailwind) so JIT keeps them.
export const TOOL_ACCENTS: Record<string, { header: string; icon: string; badge: string; btn: string; ring: string }> = {
  orange: { header: "from-orange-50", icon: "text-orange-500", badge: "text-orange-700 bg-orange-100", btn: "bg-orange-500 hover:bg-orange-600 shadow-orange-200/50", ring: "border-orange-100" },
  blue:   { header: "from-blue-50",   icon: "text-blue-500",   badge: "text-blue-700 bg-blue-100",     btn: "bg-blue-600 hover:bg-blue-700 shadow-blue-200/50",     ring: "border-blue-100" },
  green:  { header: "from-green-50",  icon: "text-green-600",  badge: "text-green-700 bg-green-100",   btn: "bg-green-600 hover:bg-green-700 shadow-green-200/50",   ring: "border-green-100" },
  purple: { header: "from-purple-50", icon: "text-purple-500", badge: "text-purple-700 bg-purple-100", btn: "bg-purple-600 hover:bg-purple-700 shadow-purple-200/50", ring: "border-purple-100" },
  teal:   { header: "from-teal-50",   icon: "text-teal-600",   badge: "text-teal-700 bg-teal-100",     btn: "bg-teal-600 hover:bg-teal-700 shadow-teal-200/50",     ring: "border-teal-100" },
  rose:   { header: "from-rose-50",   icon: "text-rose-500",   badge: "text-rose-700 bg-rose-100",     btn: "bg-rose-500 hover:bg-rose-600 shadow-rose-200/50",     ring: "border-rose-100" },
  indigo: { header: "from-indigo-50", icon: "text-indigo-500", badge: "text-indigo-700 bg-indigo-100", btn: "bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200/50", ring: "border-indigo-100" },
  amber:  { header: "from-amber-50",  icon: "text-amber-600",  badge: "text-amber-700 bg-amber-100",   btn: "bg-amber-500 hover:bg-amber-600 shadow-amber-200/50",   ring: "border-amber-100" },
}
export type ToolAccent = keyof typeof TOOL_ACCENTS
