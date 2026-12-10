import { RESOURCES } from "@/lib/resources"

// Known sections only: lets the admin be exported as static files.
export const dynamicParams = false
export function generateStaticParams() { return Object.keys(RESOURCES).map((res) => ({ res })) }

export default function Layout({ children }: { children: React.ReactNode }) { return children }
