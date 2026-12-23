# GitHub Pages deployment verification — Owner checklist

## Current status
The automated static quality workflow passed on commit e7e57eb19b003310de5406dd1e4edc91ddb96350 (GitHub Actions run 51339845894).
The homepage and Property Talk URLs could not be accessed by the external web checker on 23 December 2026. This does not prove the site is down; actual deployment and user-device access remain unverified.

## Confirm GitHub Pages settings
1. Sign in to GitHub as the repository owner.
2. Open https://github.com/fiQoGithub/shafiq-community-hub/settings/pages
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Select branch **main** and folder **/(root)**; save.
5. Wait for the Pages deployment to finish. Inspect the repository **Actions** tab for a Pages build/deploy run and errors.
6. Open https://fiqogithub.github.io/shafiq-community-hub/ in a private browser tab and on an Android phone.
7. Open https://fiqogithub.github.io/shafiq-community-hub/property-talk.html and test all top navigation.
8. Record actual HTTP status, screenshot, tested date, device and browser. Do not claim the site is live until confirmed.

## If Pages is already configured
- Check whether GitHub reports a published site URL in Settings → Pages.
- Check the Pages deployment history, whether the source is main/root, and any build failures.
- Confirm that index.html exists at the publishing root.
- If the published URL differs, use the actual GitHub-provided URL rather than guessing.
- Do not change DNS or custom-domain settings without first recording current configuration.

## Release gate
No public social promotion, feedback campaign or CRM collection until live site, privacy and user experience have been tested.

## Manual smoke tests
- Homepage loads without login.
- Property Talk opens from homepage and returns home.
- No broken images or layout overflow on mobile.
- All calculators handle empty/zero/negative input safely.
- Feedback link explains that it opens an email client, not a public comment.
- Navigation works with keyboard and screen reader.
- HTTPS works; no mixed-content warnings.
- Page content is accurate, dated and appropriately sourced.
