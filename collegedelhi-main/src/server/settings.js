// Settings the admin can edit. `public: true` ones are served to the website at /api/site-settings.
// Secrets (SMTP password, database password, JWT secret) are NOT settings: they stay in api/.env.
export const SETTING_DEFS = [
  { group: "Contact", key: "contact_phone", label: "Phone number", type: "text", public: true },
  { group: "Contact", key: "whatsapp_number", label: "WhatsApp number (with country code, digits only)", type: "text", public: true, hint: "Example: 919999999999. Used for the WhatsApp chat button." },
  { group: "Contact", key: "contact_email", label: "Contact email", type: "text", public: true },
  { group: "Contact", key: "contact_address", label: "Office address", type: "textarea", public: true },
  { group: "Contact", key: "office_hours", label: "Counsellor hours", type: "text", public: true, hint: "Example: Mon–Sat, 10am–7pm. Only promise a call-back time you can keep." },
  { group: "Website", key: "site_name", label: "Site name", type: "text", public: true },
  { group: "Website", key: "announcement_enabled", label: "Show announcement bar", type: "bool", public: true },
  { group: "Website", key: "announcement_text", label: "Announcement text", type: "text", public: true },
  { group: "Website", key: "announcement_link", label: "Announcement link", type: "text", public: true },
  { group: "Website", key: "lead_thanks_message", label: "Message shown after a lead form is sent", type: "text", public: true },
  { group: "Social", key: "social_facebook", label: "Facebook URL", type: "text", public: true },
  { group: "Social", key: "social_instagram", label: "Instagram URL", type: "text", public: true },
  { group: "Social", key: "social_youtube", label: "YouTube URL", type: "text", public: true },
  { group: "Social", key: "social_linkedin", label: "LinkedIn URL", type: "text", public: true },
  { group: "Social", key: "social_x", label: "X (Twitter) URL", type: "text", public: true },
  { group: "Tracking", key: "ga_id", label: "Google Analytics ID (G-XXXX)", type: "text", public: true },
  { group: "Tracking", key: "gtm_id", label: "Google Tag Manager ID (GTM-XXXX)", type: "text", public: true },
  { group: "Tracking", key: "gsc_verification", label: "Search Console verification code", type: "text", public: true },
  { group: "Tracking", key: "meta_pixel_id", label: "Meta Pixel ID", type: "text", public: true },
  { group: "Leads", key: "lead_notify_emails", label: "Email new leads to (comma separated)", type: "text", public: false, hint: "Needs SMTP set in api/.env. Used by the 'New lead alert' automation." },
  { group: "Leads", key: "digest_emails", label: "Daily summary emails to (comma separated)", type: "text", public: false },
]

export const SETTING_KEYS = new Map(SETTING_DEFS.map((d) => [d.key, d]))
