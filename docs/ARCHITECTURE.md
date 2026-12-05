# Curio — reader and editorial architecture (2026-11-30)

## Purpose and boundaries
A personal discovery medium, not a database dashboard. Reader navigation exposes intentions, not internal systems. Preserve the static Astro build, the existing canonical My Portal saved corpus, publication rules, private feedback boundary and manual-only production. No new scheduled task, access grant, cost or external synchronization.

| Reader intent | Route | Responsibility |
|---|---|---|
| See what is new | / | One post-led stream, latest edition first; original X post and concrete expansion; no competing archive stream |
| Explore old discoveries | /archive/ | Rediscovery station, magazine, themes and random |
| Find something specific | /browse/ | Shared catalog search and filters |
| Keep or revisit | /saved/, /history/ | Device-local state; optional explicit export |
| Read or inspect a source | /p/:id/, /from-posts/ | Same canonical published entry, source and branches |

Keep primary navigation small. Secondary intents are links, not another autoplay module. Preserve keyboard focus, reduced motion, media playback behavior and real source links. Do not expose inventory scores, classification or personal history on public pages.

## Production responsibilities and handoff
1. Intake: My Portal is canonical for saved posts; private Context is the cross-session checkpoint. Local export is optional, not required. Distinguish likes/bookmarks, missing content and cursor coverage.
2. Interest interpretation: versioned evidence and hypotheses separate from raw posts and explicit feedback. Uncertain signal is not a preference.
3. Discovery: record route, candidate, verification scope and disposition privately. Compare two routes; do not publish weak stock to hit counts.
4. Editing: compare original material and final entry independently, with source/rights/real viewing boundaries. Selected public materials alone become Markdown.
5. Delivery: existing schema, catalog, publication ledger, CI and deployment. Public feed and archive are views of the same content collection.
6. Learning: local reader state controls browsing; owner-provided export only for editorial use. Compare actual next-batch choices, not merely tags or counts. Keep method revisions in existing logs.

Run `npm run build && npm run editorial -- plan` to prepare an optional private snapshot of available local artifacts and public inventory. This is a preparation aid, not an automatic taste model, scheduler, or proof of source coverage. For connector-only inputs use the existing private Context and run log as the durable handoff. Missing local data is not missing canonical data. No private file is published.

## Acceptance
- Home does not mount the archive player or magazine; archive has no second post feed.
- Each route stays reachable by ordinary links, desktop/mobile, and existing state and catalog tests remain meaningful.
- Preserve old articles, source URLs, latest order, explicit feedback and no-schedule policy.
- Separately validate a real manual cycle from canonical input through independent editorial review to publication; owner feedback to next selection is not complete until demonstrated. Do not mark these open tracker items DONE based on navigation changes.

## Executable private handoff
`editorial -- plan [catalog.json]` separates unpublished saved origins into source-review, annotation-needed and ready-for-editorial-review, includes candidate disposition and exact overlap with explicitly imported recent feedback. These are preparation statuses, not quality judgments. `editorial -- review-run <private-run.json> [catalog.json]` stores a versioned run receipt: schemaVersion, id, sourceCheckpoint, editor, reviewer, routes, candidates (url, route, sourceEvidence, reviewReason, decision; selected requires rightsScope, inspectionScope, comparison; optional entryId must match a cited origin-led catalog entry), feedbackStatus, nextExperiment. No selected entry is published by this command. Use the existing private My Portal Context for connector-only runs; local receipts do not replace it. No automated quality or owner-preference claim.

## Reader surfaces
`ReaderCard` is the lightweight index/library/shelf/related projection of the canonical entry. It intentionally has no external iframe, image or playable media; the detail and main stream remain the real-work surfaces. Explicit links and save/feedback controls remain. Shared reader tokens govern typography, spacing, focus and touch targets.

## Private executable queue (batch 2)
`makeDiscoveryQueue` is a deterministic projection over supplied saved rows, versioned annotations, catalog, actual candidate history, review receipts and explicit feedback. It excludes published origins and published/rejected/selected source URLs; carries holds forward; separates text, origin and media verification blockers; emits distinct creator/entity/topic tasks and discovered links. Label matches use the original rating timestamp at planning time. Review receipts feed later candidate exclusion and route outcome history. The engine provides a work queue, not automated source reading or editorial taste. Private writes use atomic replacement; My Portal Context remains the connector-only canonical handoff.

Batch 3: search uses the complete catalog with progressive 24-item display, URL-persisted limits and no-JS all-items fallback; category shelves are secondary. In the main stream the work action precedes additional sources and optional feedback. Detail source action is not repeated.

The private `curio-editorial-workflow` Context is the connector-only operational checkpoint: run, source checkpoint, candidate disposition, evidence, review status, publication match and next experiment. `curio-interest-research` remains the interest-research checkpoint; saved corpus remains canonical for post content. Read back the workflow state before new work, record failures, do not infer approval. Local queue and review receipts are optional tools, not a second canonical store.

Batch 4: `npm run editorial -- plan dist/catalog.json /private/exported-context.json` reads an explicit private copy of the canonical editorial Context (wrapper with `currentState`, or the state object). Prior holds/rejections and next experiments are projected without a second canonical store. Context-only provisional selections are review-pending, not independent approvals. Local explicit review evidence is preserved. The data-quality counts refer only to supplied rows and do not establish corpus coverage.

## Evidence loop
`review-packet <entry-id> <editor> [catalog]` creates a private packet containing only the published article Markdown and whitelisted public catalog fields, bound to a SHA-256 digest. A separate reviewer receives the packet, not producer self-scores or private history. `review-result <response.json> [catalog]` checks digest/current revision, distinct reviewer, actual run reference, inspection of origin and primary source for approval, and explicit limits. Receipt provenance remains externally supplied/unverified; neither names nor CI certify reviewer independence. `plan` persists dated explicit-rating actions (expand, compare, unfamiliar angle, better source, different topic, or conflict comparison). `learn-link <action-id> <new-entry-id> <rationale> [catalog]` links a later published, distinct-source article. Subsequent plan reports actual timestamped target ratings or awaiting feedback, never a causal-effect assertion. No rating means no new action. All state remains under .private/curio; manual execution only.
