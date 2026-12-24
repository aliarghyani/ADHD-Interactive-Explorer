# ADHD Interactive Explorer

ADHD Interactive Explorer is a bilingual educational application. It explores ADHD-related concepts and research through the System Map, Behaviour Explorer, Context and Feedback, formal presentations, and Evidence and Sources. Home, Methodology, and About explain how to use the model and where interpretation stops. The app provides education and evidence context. It does not diagnose ADHD or offer individualized medical advice.

## Development

Use Node.js `>=22.19.0 <23` (see `.node-version`) and pnpm `9.12.1`. The app uses Nuxt 4.5.2, Vue 3.5.43, Nuxt UI 4.11.1, Nuxt i18n 10.6.0, and TypeScript 5.9.3.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm typecheck
pnpm lint
pnpm test
```

Reuse installed dependencies when available. `/en` and `/fa` are the English LTR and Persian RTL entry points. `/` redirects to `/en`. Locale switching preserves canonical entity IDs. The System Map includes a semantic relationship browser, keyboard navigation, and a focused path for narrow screens. The shell and feature interactions support focus management, bidirectional text isolation, and reduced motion.

## Knowledge and architecture

- [Knowledge contract](knowledge/README.md) explains the approved Markdown input, Git-versioned production JSON in `knowledge/source/`, and validation workflow. Run `pnpm knowledge:validate` and `pnpm test:contract` to check the data and negative cases. `pnpm knowledge:ingest` writes source JSON from the approved pack.
- [Domain query layer](domain/README.md) exposes the read-only `KnowledgeRepository` to feature models in `features/`. Canonical IDs connect routes, concepts, citations, and safety text. Shared localization and safety logic resolve the corresponding records.
- The desktop map uses HTML controls and SVG with versioned geometry. ELK runs offline for the production layout and the historical experiment. Use `pnpm layout:validate` to check the committed geometry.
- Nuxt prerenders product pages, then the browser hydrates their interactive components. See [static release contract](deployment/README.md) for generation, verification, and hosting.

## Experimental Spike

To open the historical Spike at `/en/spike/map/BEH1` or `/fa/spike/map/BEH1`, opt into the development server. To run its locale-switch test, stop any existing server on port 3000 and use the same opt-in with Playwright.

```powershell
$env:ADHD_ENABLE_SPIKE = '1'
pnpm dev
# In a clean terminal, with the development server stopped:
$env:ADHD_ENABLE_SPIKE = '1'
pnpm test:e2e tests/e2e/wp05-localization.spec.ts
```

For a POSIX shell, prefix either command with `ADHD_ENABLE_SPIKE=1`. The opt-in applies to Nuxt development mode. Production builds omit the experimental page from the router and static output. Old localized Spike map URLs recover to the product map in the same language. [Spike evaluation](VALIDATION_SPIKE_EVALUATION.md) records the historical findings.

## Release and acceptance

`pnpm generate` creates `.output/public`. Run `pnpm release:artifact` to verify the canonical routes, reject Spike output, and generate the release manifest. Serve the result with `pnpm release:serve`. The full CI-style gate, `pnpm release:verify`, includes a frozen dependency install. The [static release contract](deployment/README.md) describes the checks and provides a static Playwright command.

Phase 1 features and the static release path are implemented. WP-13 automated checks cover keyboard and focus behavior, RTL, reduced motion, and selected axe scans. WP-14A covers the critical functional journeys. Tracked review screenshots provide visual evidence for manual review. Owner acceptance for WP-13 and WP-14, approval of visual baselines, and production host verification remain pending.
