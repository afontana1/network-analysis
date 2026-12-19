# Build verification

Verified with Node.js and the checked-in npm lockfile:

- `npm ci`: dependencies installed successfully.
- `npm run export:data`: generated the ontology, CSV and GraphML downloads from
  the canonical dataset.
- `npm run validate`: verified all 603 entity IDs, 982 relationship IDs, 214 source
  records, source and attribute-source references, endpoints, predicates, evidence
  status totals, layout coordinates, structural component sets and export synchronization.
- `npm test`: all nine graph unit tests passed (unfiltered coverage, evidence-status
  filtering, ego radius, structural component, aggregate conservation, structural
  dyads, mixing, zero weighting and person projection).
- `npm run build`: Vite production build succeeded.
- Parsed GraphML independently and checked its node and edge identifiers, endpoints
  and direction flags against the full dataset. Parsed all three CSVs and checked
  their row counts.

Browser smoke testing was attempted but could not run because the Chromium
executable was unavailable in the test environment. A live GitHub Pages deployment
has not been performed. No remote repository was created or changed.
