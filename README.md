# Christian Right · Network Atlas

A static, client-side React application for exploring a cross-sectional, heterogeneous,
attributed, multiplex and partially signed research network. The complete dataset
contains 603 entities, 982 distinct relationship records, 258 predicates, 214 source
records, 19 curated milieus and seven relationship layers.

## Quick start

Requirements: Node.js 22.12+ and npm.

```sh
npm ci
npm rn build
npm run dev
```

Open the local address printed by Vite. To build and inspect the production version:

```sh
npm run validate
npm test
npm run build
npm run preview
```

`dist/` is the complete deployable static site. Serve with HTTP; do not double-click
index.html from a file browser, because the app fetches static JSON and uses ES modules.
No backend, API key, database, account, telemetry, or runtime CDN is needed. MathJax
is copied from the installed package into the build. External research-source links
require internet access.

## Deploy on GitHub Pages

1. Create a GitHub repository (public for GitHub Free Pages). Use `main` as the default branch.
2. Copy the contents of this project folder into the repository, including the hidden
   `.github/workflows/deploy.yml` and `package-lock.json`. Do not commit `node_modules/`,
   `dist/` or generated `public/vendor/`; the workflow builds those.
3. Commit and push:

   ```sh
   git init
   git add .
   git commit -m "Initialize network atlas"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
   git push -u origin main
   ```

4. On GitHub go to **Settings → Pages → Build and deployment → Source → GitHub Actions**.
5. In **Actions**, run “Deploy atlas to GitHub Pages” if the first push did not trigger it.
   Subsequent pushes to main run validation, tests, build and deployment automatically.
6. After the deployment succeeds, open the URL displayed in the workflow or Pages settings,
   normally `https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/`.

The Vite base is relative (`./`), so the same build works at a project subpath or root.
Hash navigation avoids requiring a server-side rewrite or 404 redirect. For instance,
`#tab=graph&view=micro&node=web` loads Joel Webbon's ego network. The application does
not automatically publish or configure any GitHub repository.

Official references: [Vite static deployment](https://vite.dev/guide/static-deploy.html#github-pages);
[GitHub Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Interface

- Eight linked perspectives: Macro, Meso, Structural, Micro, Matrix, Chord, Alluvial,
  Multiplex. Controls and evidence panels collapse independently; navigation uses
  persistent state, and selected evidence opens the inspector.
- Cytoscape.js for selectable, pannable, zoomable networks; D3 for chord and chart
  geometry. Node color and size and label display are configurable. PNG/SVG exports.
- Entity lookup opens a one-hop ego network; two hops are available. Search resets
  graph filters so an entity is not silently excluded. Relationship table inspection
  opens the record in its source entity's ego network.
- Relationship register and predicate catalogue; source links, direction, sign,
  evidence status, and descriptions. Filtered CSV and standalone graph downloads.
- Statistical analysis: stored structural metrics, live evidence-weighted dyads,
  categorical assortativity/mixing, direct and affiliation-projected person views,
  signed, QAP, pseudo-ERGM, and text-clustering pilots.
- Methodology with local MathJax; qualitative interpretation and literature;
  complete data and source registry.

## Project structure

```
.github/workflows/deploy.yml     GitHub Pages CI/CD
public/data/                   Canonical atlas JSON, derived exports, notes, layouts
public/favicon.svg
scripts/prepare-vendor.mjs      Copies local MathJax bundle and license
scripts/validate-data.mjs       Referential-integrity and export checks
scripts/export-data.mjs         Regenerates ontology, CSVs and GraphML
src/main.jsx                    Application, hash route and shared state
src/components/Workspace.jsx    Graph workspace and view switching
src/components/GraphCanvas.jsx  Cytoscape renderer
src/components/AlternativeViews.jsx  Matrix, chord, alluvial and layer charts
src/components/Filters.jsx      Shared graph filters
src/components/Evidence.jsx     Evidence inspection
src/components/ResearchPages.jsx   Edge register, ontology and statistics
src/components/Interpretation.jsx  Methods, qualitative context, data downloads
src/content/qualitative.js       Interpretation text
src/lib/graph.js                Pure filtering, aggregation, weighting, projection
src/lib/constants.js            Visual and methodological defaults
src/lib/data.js                 Static asset loading
src/styles.css                  Responsive interface
tests/graph.test.js             Node test runner unit tests
```

## Updating the data

Edit `public/data/atlas.json` as the canonical dataset. It contains every entity,
relationship, source, ontology definition and stored metric. The CSV, ontology and
GraphML files are derived downloads, not independent datasets. After edits, run
`npm run export:data` followed by `npm run validate` and `npm test`. Keep generated
exports committed so the workflow can verify them.

Use stable IDs. All edge endpoints, layer/predicate IDs and source IDs must exist.
Recompute stored
baseline metrics, curated and force layouts, and structural component sets when
changing topology; the website deliberately does not recompute baseline centrality,
community detection, QAP or ERGM pilots on view filters. Live weighted mixing and
projection are recomputed in the browser. Evidence summaries are researcher-coded;
independent audit coverage varies and the citations should be reviewed before reuse.

A relationship is not necessarily affiliation, ideological agreement or a shared
political objective. Curated groups are research strata. Missing records are not
verified absent ties. The purposive and unevenly covered sample is illustrative,
not a representative population sample. All analysis is cross-sectional.

## Dependencies and licenses

React, Cytoscape.js, D3, Lucide, Vite and MathJax are third-party open-source
dependencies; see their package licenses. Their licenses are not blanket licenses
for the public source material cited in the data. The data contains source references
and researcher-coded notes; do not redistribute third-party copyrighted material
or infer private identities from network positions. Review the evidence before
reusing scholarly or journalistic claims.
