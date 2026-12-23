# Explore Malaysia — Initial Technical Audit V1.0
Date: 23 December 2026
Scope: GitHub repository paths inspected through connected GitHub access. This is not a full source-tree, deployment, penetration or mobile-device audit.

## Observed
- Repository: fiQoGithub/shafiq-community-hub; public; default branch main; write access available.
- Root index.html exists; property-talk.html exists.
- README.md exists but describes an earlier, narrower site; documentation needs alignment.
- No package.json, CNAME, _config.yml or .github/workflows/deploy.yml at checked paths. This does not establish that no other workflow or Pages configuration exists.
- Static HTML pages include embedded styles and scripts; useful for a prototype but duplication will increase maintenance cost.
- Property Talk includes browser-side budget/yield calculators and a mailto-based feedback path. Mailto requires a configured email client; it is not a persistent, moderated comment service.
- Live GitHub Pages availability, Pages source configuration, HTTP headers, mobile rendering, keyboard accessibility, broken links, and external dependencies were NOT verified by this audit.

## Risks and corrective priorities
P0: Verify GitHub Pages settings, actual public URL, deployment status, and HTTPS response. Do not promote links until verified.
P0: Verify ownership of GitHub account, recovery method and MFA; assess backup/export of repository.
P1: Test mobile navigation, readable text, focus order, contrast, calculator input edge cases and feedback mailto behavior.
P1: Align homepage navigation and product identity; retain existing community material without making it flagship.
P1: Remove stale/inconsistent README claims and add release checklist.
P1: Record privacy/feedback limitations; do not claim anonymous submissions if emails disclose sender identity.
P2: Extract common header/footer/styles to reusable architecture only when maintainability benefits exceed complexity.
P2: Establish structured content metadata and citation register.
P3: Introduce backend, accounts or CRM only after product and compliance gates.

## Definition of done for launch
- Correct public URL opens on Android and desktop.
- All top-level links and anchors work; no blank/404 pages.
- Keyboard navigation, labels and screen reader announcements tested.
- Feedback works as described, including privacy expectations.
- Content reviewed for factual accuracy and source dating.
- Owner can revert a bad release.
- Site analytics and personal data processing documented.
