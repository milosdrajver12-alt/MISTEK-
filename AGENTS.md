# MISTEK DIGITAL WEB — project notes

- Vite + React + TS site. Dev: `npm run dev` (needs Node at `C:\Program Files\nodejs` on PATH). Build: `npm run build`. Typecheck: `npm run typecheck`.
- After every file update the user wants a NEW versioned copy: folder `C:\Users\milos\Downloads\mistek X.0` (next number after the highest existing, e.g. 9.0 → 10.0) plus `mistek X.0.zip` in Downloads, excluding `node_modules` and `dist` (robocopy `/XD node_modules dist`, then Compress-Archive).
- Pricing content lives in `src/siteData.ts` (buildPlans, maintenancePlans, buildTopics, maintenanceTopics); pricing page JSX in `src/App.tsx` (`PricingPage`), contact form two-selector logic also in `App.tsx`.
