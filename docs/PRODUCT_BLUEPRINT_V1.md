# Explore Malaysia — Product Architecture & Ownership Blueprint V1.0
Date: 23 December 2026
Status: Working architecture; not a legal or security certification.

## Vision and product ownership
Explore Malaysia Community Hub is an independently owned, AI-assisted, Singapore–Malaysia cross-border living knowledge platform. Property Talk is the flagship. Build small, architect properly, test thoroughly, scale deliberately.
Public positioning: practical, sourced education, not property sales or claims of professional registration.
Audience order: (1) Singaporeans considering Johor living, (2) Malaysians working in Singapore and living in Johor, (3) Malaysians considering Singapore employment, (4) wider Johor local buyers later.
Singapore employment remains a separate primary career track; this is a sustainable side project.

## Product boundaries
Now: mobile-first guides, dated research, source citations, simple client-side calculators, anonymous feedback/topic suggestions, editorial review.
Later: moderated community, verified expert perspectives, opt-in subscriptions, member services, consent-based educational relationship management, compliant professional integrations.
Not now: buyer qualification, agent referrals, property matching, viewings, deposits, personalized regulated advice, payments, self-built authentication or a commercial CRM.

## Architecture
Phase 1: versioned static site with semantic HTML, CSS, progressive enhancement, GitHub Pages or other managed static hosting. Reusable content templates, canonical URLs, accessibility and SEO. No secret keys in client code.
Phase 2: add managed backend/API only for validated needs; isolated data access layer, server-side validation, moderation and spam controls. Prefer managed authentication, PostgreSQL, audit logs and automated backups when required.
Phase 3: consent-based educational CRM integration via documented API. Keep property transaction data and agency-owned records separate, with independent permissions and legal review.
Future modules: content, source register, feedback, editorial moderation, expert directory, subscription preferences, professional verification, CRM adapter, analytics, administration. Modules must not directly depend on one CRM vendor.

## Data classification and ownership
Public: articles, project research, approved contributions, official links.
Internal: drafts, editorial notes, supplier/professional verification, risk logs.
Personal: feedback sender details, subscriptions, contact history (only if knowingly collected with appropriate notice).
Restricted: potential regulated property enquiries, agency client data, immigration/financial details; do not collect in current release.
Platform repository and hosting accounts should remain under owner-controlled credentials. Establish domain ownership, copyright, licenses, contributor agreements, contracts and agency/IP boundaries before commercial activity.
Owning code does not automatically confer ownership or portability of personal data, client lists or agency-generated leads.

## Regulatory gates
Review current Singapore CEA requirements, Malaysian LPPEH/BOVAEP rules, Singapore PDPA, Malaysia PDPA, cross-border transfers, advertising, referral fees, professional claims and agency contract restrictions before implementing commercial workflows.
Educational disclaimers do not legalize regulated activities. Verify the agency's exact name and legal entity before naming it externally.

## Content and trust standards
Mark each assertion as official verified source, developer claim, listing/asking price, field observation, calculation, opinion or hypothesis. Date substantive research; link to primary sources; review changing rules before publishing.
Professional contributors: verify credentials and scope, disclose material interests, obtain publication permission, distinguish commentary from regulated advice; retain correction and removal procedures.

## Quality gates per release
Requirement -> design -> threat/privacy review -> implementation on branch -> automated checks -> mobile/accessibility test -> editorial/source review -> peer/security review where warranted -> deployment -> live verification -> monitoring -> rollback plan.
No claim of successful deployment until the live URL is tested.
Keep a changelog and record known limitations.

## Technical decisions to defer
Do not choose an application framework, database, CRM vendor or authentication service until a concrete feature justifies it. Prefer simple exportable formats and documented interfaces. Test migration and restore before committing sensitive user data.
