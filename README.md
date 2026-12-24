# Which Bin?

[Sort a Toronto waste list](https://coolcode.ca/whichbin/) in a browser. Paste a list, look up an item to add, or read printed words from a photo. Answer questions about materials and food residue. Copy or print the groups once you have checked the matches. Toronto households using City garbage and organics services and Circular Materials recycling are the reference.

<!-- coolcode:guide -->
Try Pizza night and choose Clean lid + greasy base to see one box split between recycling and organics. If you use a private collector or are unsure, switch the collection setting to flag the items to confirm with your building.
Try the separate Calgary challenge. Applying the 2025 sample mix to a 10 kg bag gives 2.84 kg of food. Sort a material using Calgary’s recorded destinations.
<!-- /coolcode:guide -->

## Coverage and interpretation

- [Coffee cup](https://coolcode.ca/whichbin/coffee-cup/) separates an ordinary disposable cup, detached plastic lid, dry sleeve, paper napkin and leftovers. A cup marked compostable takes a different route. [Pizza box](https://coolcode.ca/whichbin/pizza-box/) asks how much is greasy.
- [Batteries and electronics](https://coolcode.ca/whichbin/batteries-and-electronics/) keeps drop-offs separate. [Depot Finder](https://coolcode.ca/depotfinder/?example=toronto-electronics#overlap) opens the Toronto comparison for both services. Confirm hours, accepted items, handling and fees with the provider before travelling.
- Each occurrence counts as one entry unless you choose to split it. A question still awaiting a choice is separate from the number of listed pieces. Uncertain results stay marked for confirmation. This guide does not predict collection dates, building participation or depot availability. Current provider directions take priority.
- Type one item per line or separate items with commas or semicolons. The list accepts up to 5,000 characters. Search includes some French, Chinese and Spanish synonyms. Answers and the optional photo reader use English. Review all photo text, including any warning or material labels, before sorting.

## Data and licence

The checked-in snapshot was collected on **2026-12-21**. The date describes our review and retrieval. There is no scheduled refresh.

The [Toronto open Waste Wizard lookup table](https://open.toronto.ca/dataset/waste-wizard-lookup-table/) dated 2023-11-27 supplies 2,206 item names and IDs. Contains information licensed under the [Open Government Licence – Toronto](https://open.toronto.ca/open-data-licence/). We excluded the older table’s disposal advice. [Recycling changed in January 2026](https://www.toronto.ca/services-payments/recycling-organics-garbage/houses/changes-to-recycling-program/).

The separate [City Waste Wizard feed](https://www.toronto.ca/data/swms/wastewizard/data.json) supplies group matches. The importer normalizes case and whitespace and requires one exact keyword group. The [downloadable snapshot](https://coolcode.ca/whichbin/catalogue.json) records the source URLs, SHA-256 checksums and five fields per item. These are the City ID, item name, matching group ID, stream code and whether its group is eligible for straightforward guidance. It contains 1,545 unambiguous group matches, including 479 in those simpler groups. For example, A0870 is an ordinary paper coffee cup in a recycling group. Group matches count links to source data, including groups whose full conditions still need checking.

Reviewed names, material choices and caveats in `web/rules.mjs` take precedence. The itemAliases table connects specific synonyms to a City ID only when the captured group has the expected stream. Search suggestions are selectable and cannot silently route a partial match. Ambiguous matches and conditional groups direct people to [Waste Wizard](https://www.toronto.ca/services-payments/recycling-organics-garbage/waste-wizard/). Household hazardous waste and electronics have their own instructions. Coffee pods require confirmation because the broad feed category and compostable product guidance differ.

Review [Circular Materials Toronto](https://www.circularmaterials.ca/resident-communities/toronto/) for recycling and the City's [Green Bin](https://www.toronto.ca/services-payments/recycling-organics-garbage/houses/what-goes-in-my-green-bin/), [garbage](https://www.toronto.ca/services-payments/recycling-organics-garbage/houses/what-goes-in-my-garbage-bin/), [hazardous waste](https://www.toronto.ca/services-payments/recycling-organics-garbage/household-hazardous-waste/) and [electronics](https://www.toronto.ca/services-payments/recycling-organics-garbage/electronic-waste/) pages before updating rules. This is an independent guide.

## Privacy and local text recognition

Lists, searches, choices and photos are processed in memory. The app does not upload them, add them to links or save them in browser storage. Clear all resets the items and photo reader. Copy and Print send the output to your device’s clipboard or print dialog. The shared CoolCode counter records aggregate opens by public tool ID. Opening a reference visits its linked website. The Depot Finder handoff passes only a fixed public example.

Read a label accepts JPEG, PNG or WebP up to 24 MB. Selecting Read selected text loads about 6 MB of bundled English OCR resources on first use. It reads text and leaves the material decision to the user. See [Tesseract.js credits and reproduction steps](web/cc-lens/NOTICE.txt). Verify the bundled files with `(cd web/cc-lens && sha256sum -c checksums.txt)`.

## Expand or customize

1. Edit `web/rules.mjs` for terms, citations, questions, bundles and example lists. A rule has a short code, name, stream, preparation note, pipe-separated aliases and an optional second source key. Questions reference rule or bundle codes. Add a reviewed term and a regression in `tests/model.test.mjs`. For an indexable example include a slug, preset key, title, description and short answer in `web/examples.json`. Keep the homepage example text in `scripts/pages.py` aligned.
2. For a new capture, inspect the publisher's current resources. If the terms edition changed, update `TERMS`, its edition label in `scripts/catalogue.py` and the date shown in `web/index.html`. Review `KINDS` and `SIMPLE` against every relevant group and its full conditions. Write a candidate outside the repository, replacing the date with the actual retrieval date.

   ```sh
   python3 scripts/catalogue.py --retrieved 2026-12-21 --out /tmp/whichbin-candidate.json
   ```

   To reprocess saved raw files, append `--terms /path/to/terms.json --routes /path/to/feed.json`. Compare input hashes, IDs, match counts and streams with `web/catalogue.json`. Check exceptional items manually. Leave the working snapshot in place on any failed download, unexpected category, missing ID or unexplained change. Preserve old captures in Git history.
3. After review, copy the candidate into `web/catalogue.json`, set `reviewed` in `web/rules.mjs` to the same ISO date and update source notes, tests and any affected examples. The browser checks the review date before displaying results. Run the commands below from the repository root. The build uses Python's standard library and works offline. Only browser test setup downloads dependencies.

   ```sh
   node --test tests/*.test.mjs
   python3 -m unittest discover -s tests -v
   python3 scripts/build.py
   python3 -m pip install -r tests/browser-requirements.txt
   python3 -m playwright install chromium
   python3 tests/browser_smoke.py
   python3 -m http.server --directory dist 8000
   ```

4. Check desktop, narrow phone, keyboard navigation and print. Keep public assets relative, `{{VISIT_COUNTER}}` in the head and `{{ISSUE_LINK}}` in the footer. Run page generators before `finish_navigation(stage)` so the shared finder is available on each public page. Preserve any opt-out for isolated content. Exclude `dist/` and browser screenshots from commits.
5. With Pages set to GitHub Actions, push the tested source to `main`. The check and publish workflow deploys only after the checks succeed. Verify the public root, all three question pages, the finder, local label reader, JSON download, and Depot Finder handoff. No custom domain belongs in this project.
6. Follow the [CoolCode lifecycle](https://github.com/jsdyer/jsdyer.github.io/blob/main/docs/tool-lifecycle.md). In the hub update the record from `tool.json`, review unscheduled source coverage and sitemap routes, run `python3 scripts/sync_guides.py --with-manifests --tool whichbin` then `python3 scripts/sync_readme.py`. Audit the registry, watchdog and generated Worker. Verify the deployed receipt and live integration before closing the release.

## [Calgary · Residential black cart study · 2025](https://coolcode.ca/whichbin/#audit)

Contains information licensed under the [Open Government Licence – City of Calgary](https://data.calgary.ca/stories/s/Open-Calgary-Terms-of-Use/u45n-7awa).

The City of Calgary pooled 80 samples in 20 communities across four seasons in 2025. The game retains all 75 material subcategories. Weight percentages total 99.97% due to rounding. The model multiplies the chosen bag weight by each published fraction without rescaling. The two Food Waste rows sum to 28.39% (21.64% avoidable and 6.75% unavoidable). A simulated 10 kg bag therefore has 2.839 kg of food, shown as 2.84 kg. Your bag can differ.

Score one first choice per material, using Proper Disposal Location, even when Recoverable differs. Other means outside the three carts. The classifications describe the study and do not replace [current Calgary guidance](https://www.calgary.ca/waste/what-goes-where/default.html). The game does not modify Toronto sorting or printouts. Check for a newer waste study before replacing the capture. Confirm category definitions and destination changes first.

Original [publisher record](https://data.calgary.ca/d/srfq-uy2x) and [download](https://data.calgary.ca/api/v3/views/srfq-uy2x/export.csv). This is a separate, reviewed edition, with no change to the primary tool's refresh cadence. Selections stay in this tab unless you share the generated link.

### Expand or customize the audit view

Run `python3 scripts/audit.py` or pass a saved download as the first argument. For a new edition, review the fields, coverage, publication terms, and methodology. Pin a newly reviewed SHA-256, captured date and expected row count in `scripts/audit.json` and adjust its defaults if desired. Rerun the importer and keep prior files. Update the dated URL in `web/audit.mjs`, the linked HTML and guide, then check the anchors in `tests/test_audit.py`. Use the normal test, build, browser and main-branch Pages steps before resyncing the CoolCode guide and manifest.
