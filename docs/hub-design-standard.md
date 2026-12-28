# SHAFIQ Community Hub — interface standard v1.1

27 December 2026 · Existing GitHub Pages website · Mobile first

## Identity and common shell

- Use the shared stylesheet `assets/hub-standard.css` after page-specific CSS, and the small deferred `assets/hub-standard.js`. Relative paths must account for nested directories.
- Use the `hub-standard` body class and the exact `hub-shell-header` and `hub-shell-footer` markup used by the homepage; adjust relative paths and aria-current for the relevant collection. The mobile menu is native HTML details/summary, usable even when JS is disabled.
- Shafiq wordmark: shAfIq (uppercase A and I in gold). Forest #143d35, emerald #276b58, gold #d9b06c, cream #faf8f2, mint #eaf4ee, ink #172922, muted #54655e and line #d9e5dc.
- Typography: system sans-serif, readable responsive headings, consistent rounding (14px), accessible focus and tap targets. Preserve meaningful page-specific content layouts, charts, videos, calculators and forms.
- Primary navigation, in order: Explore Malaysia, Second Link (an Explore Malaysia campaign with a direct shortcut), Property Talk (a separate learning resource). Menu contains the remaining Hub sections. Footer includes core destinations, contact, privacy and the current TikTok profile.
- Homepage prioritizes Explore Malaysia, including Misi Makan, local business discovery, and the Second Link campaign. Property Talk remains accessible through its own navigation and library collection, without a featured homepage campaign card. Content Library links to the campaign.
- Keep historical TikTok video URLs intact and use @shafiq.mysg for the current profile. Do not invent video links or publish private research responses.

## Release checklist
1. Preserve existing public URLs, IDs/deep links, scripts, working forms, calculators, educational disclaimers and privacy notices. Exclude only the legacy redirect from the common shell, and preserve noindex on internal/preview pages.
2. Run `python3 scripts/check_hub_standard.py` in the repository root.
3. Test main mobile and desktop views, keyboard/menu interaction, search, saved places, calculator and survey link. Check browser console for errors.
4. Confirm GitHub Pages deployment from the existing active branch, then open the live homepage and representative internal pages. Do not treat a commit alone as a successful deployment.
5. Publish actual figures only when verified; use clearly labelled illustrative data for examples. Keep private data and credentials out of the public repository.
6. Social publishing should link to the relevant direct Hub page where it adds value.

Page-specific content and integration logic remain the responsibility of the individual modules. The common design standard is not a reason to replace working tools or change research data.


28 December 2026 · Ask Shafiq is the common enquiry centre with an online request form and optional tailored email fallback. Keep enquiry links and legacy redirects working; verify the public form and stored test response separately. Avoid implying bookings, payments, provider confirmation or automatic follow-up. Never expose the private response workbook or contact details in public source.

## Personal brand portrait — 28 December 2026
Use the approved navy, gold and white ShAfIQ branded portrait (`assets/shafiq-brand-avatar-20261228.webp`) at trust-focused touchpoints: homepage service entry, Ask Shafiq and Meet Shafiq. Preserve the existing compact wordmark and common navigation; do not replace destination-specific share graphics. Reuse the same unmodified supplied image across these placements, with explicit alt text and responsive sizes. Ask Shafiq and Meet Shafiq use the portrait as page-specific share metadata; platform caches/rendering may vary.
