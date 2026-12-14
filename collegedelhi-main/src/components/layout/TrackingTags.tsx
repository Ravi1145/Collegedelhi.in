// Search Console, Analytics, Tag Manager and Meta Pixel from Admin > Settings. Nothing renders while empty.
import Script from "next/script"
import { getPublicSettings } from "@/lib/cms"

export default async function TrackingTags() {
  const s = await getPublicSettings()
  const value = (key: string, shape: RegExp) => String(s[key] ?? "").match(shape)?.[0]
  // the Search Console field accepts the bare code or the whole <meta> tag
  const gsc = value("gsc_verification", /(?<=content=["'])[\w-]+|^[\w-]{20,}$/)
  const gtm = value("gtm_id", /GTM-[A-Z0-9]+/)
  const ga = value("ga_id", /G-[A-Z0-9]+/)
  const pixel = value("meta_pixel_id", /^\d{6,20}$/)

  return (
    <>
      {gsc && <meta name="google-site-verification" content={gsc} />}
      {gtm && <Script id="gtm" strategy="afterInteractive">{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');`}</Script>}
      {ga && <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />}
      {ga && <Script id="ga" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga}');`}</Script>}
      {pixel && <Script id="meta-pixel" strategy="afterInteractive">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixel}');fbq('track','PageView');`}</Script>}
    </>
  )
}
