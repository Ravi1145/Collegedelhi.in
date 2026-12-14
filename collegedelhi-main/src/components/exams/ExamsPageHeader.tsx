"use client"
// Follows the URL filter (?category=, ?type=, ?mode=, ?stream=) to update title and description.
import { useSearchParams } from "next/navigation"
import ExamsHeaderView from "./ExamsHeaderView"

export default function ExamsPageHeader() {
  const sp = useSearchParams()
  return <ExamsHeaderView params={new URLSearchParams(sp?.toString() ?? "")} />
}
