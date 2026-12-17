# TrueOnline Home Next

Interactive prototype — mock data only. The approved latest ChatGPT Site source has not yet been imported.

## Source import
- Preserve the latest approved UI, assets, questionnaire and recommendation logic.
- For a static export, put the website in `site/` with `site/index.html` and relative asset URLs.
- For a React/Vite export, put the complete project at the repository root, including package.json, lockfile and Vite configuration. Use base `/trueonline/` and Pages-compatible navigation.
- Exclude credentials, real customer data, real OTP or identity verification, and production order integrations. Review source and assets for authorization before public deployment.

## GitHub Pages
- Import the approved source.
- Select GitHub Actions in Settings → Pages (private repositories require a supporting GitHub plan).
- Run the prototype deployment workflow manually after reviewing the site for publication.
- Verify the production build and demo journeys.

Expected URL: https://pppclp.github.io/trueonline/

Private repository visibility does not make a GitHub Pages site private. Use authenticated hosting if restricted access is required. No backend is needed for the mock-only prototype.
