// One API instance per server process, created on first use (never at build time).
import { buildApp } from "./app.js"

export function getApi() {
  const g = globalThis
  g.__cdApi ||= buildApp({ scheduler: false }).catch((e) => { g.__cdApi = undefined; throw e })
  return g.__cdApi
}
