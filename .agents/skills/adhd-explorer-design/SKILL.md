---
name: adhd-explorer-design
description: Design, implement, and review the ADHD Interactive Explorer interface in E:/personal/adhd-project. Use for bilingual home, system-map, explorer, evidence, navigation, responsive, icon, and accessibility changes. Preserves the educational scientific model while improving visual hierarchy and interaction.
---

# ADHD Explorer interface

Read the current implementation and relevant tests before changing a view. Use this skill for this project only. Adapt the task-first workflow of Artemis CRM frontend; do not import its authentication, permissions, business workflows, or visual components.

## Establish the design contract

State the affected user task, routes, locales, breakpoints, interaction states, and acceptance evidence. The owner may authorize a new visual direction; historical audit or release freezes are not permanent restrictions.

- Keep educational claims, knowledge identifiers, evidence levels, and source provenance intact. Interface improvements do not authorize new scientific interpretations.
- Clinical Anchors remain separate from the explanatory network. Preserve graph category shapes, semantic edge types, qualitative evidence, safety notices, and the many-to-many explanation. Do not invent progress scores, percentages, diagnostic badges, or causal arrows.
- Preserve canonical routes, source-query filters, safe return links, and browser history. The deployed application is static. Do not introduce a runtime service or external font/icon fetch.

## Trace the relevant view

| Area | Source and contracts |
| --- | --- |
| Shell and direction | `app/app.vue`, `app/components/AppShell.vue`; `UApp` direction must match the document, including portaled menus |
| Shared visual language | `app/assets/main.css`, `app/components/ui`; use existing tokens, `AppPanel`, `AppPageHeader`, `SafetyNotice`, `EvidenceBadge` |
| Home | `app/components/home/HomeExperience.vue`, `LibraryExample.vue`, `features/home/home-content.ts`; preserve bookmark interaction and four route entries |
| Desktop map | `DesktopSystemMap.client.vue`, `VisualGraph.client.vue` under `app/components/system-map`, `app/assets/system-map.css`, `features/system-map/copy.ts` |
| Graph semantics | `features/system-map`, `visualization/system-map`; reviewed geometry in `knowledge/layouts/production-layout.v1.json` is not a styling knob |
| Mobile map | `FocusedPathNavigator.vue`; preserve its text-first path and deferred desktop renderer |
| Evidence | `app/components/evidence/EvidenceIndex.vue`, `features/evidence`; search and qualitative level combine, URL source filtering initializes after mount |

Use current graph coverage where available, then directly read stale or uncovered source. Reconcile actual callers and tests rather than assuming a Vue module graph is complete.

## Compose the interface

- Use navy headings, teal actions, soft neutral surfaces, subtle depth, and category-related pastel icon tiles. Give interactive cards hover and focus states; keep explanatory cards quiet.
- Prefer content-sized sections and clear entry points near the top. Avoid repeated labels, oversized gaps, decorative numbering, and uniform walls of cards. On narrow screens retain readable text and natural wrapping.
- Use the original local outline icons in `app/assets/icons` through `AppIcon`. Add only task-relevant SVGs to this collection. Nuxt Icon bundles the collection locally with remote provider disabled. Decorative icons are hidden from assistive technology; controls keep textual accessible names.
- Reuse installed Nuxt UI controls and consult version-matched docs/source for new APIs. `USelect` handles keyboard/typeahead, selection, dismissal, and focus. Maintain a visible label, correct RTL portal direction, clear selected state, and a touch target of at least 44px.
- Keep scientific English strings and identifiers isolated with `lang`, `dir`, or `bdi`; Persian interface copy follows RTL. Never mirror scientific graph coordinates or directionality to match the interface.

## Interactive shorts

Start with a recognizable everyday scene and one clear action. Let the reader explore an alternative outcome, then ask what might explain the difference. Keep the scientific detail optional and label draft content pending human review. Avoid scores, inferred traits and causal conclusions.

Use the approved local artwork and a localized live caption. Preserve the active path when switching language. Keep replay, previous step and keyboard focus predictable. Check both outcomes with reduced motion and narrow screens.

Use a contextual link after the outcome. Name the concept and destination, verify the canonical ID in knowledge and follow the localized route in the browser. The conversation pilot uses REG2. Use VisualStoryPlayer for both stories. For the social-feedback comparison, pass one sequence with two selectable stills and provide the controls slot. Keep direct selection, the unchanged quote and the optional explanation in the social story. Switch the image and context together after decoding and retain the explanation until replay. Use the two-path controls for the conversation.

Enable the conversation review with ADHD_REVIEW_SHORTS=1 for development or a dedicated static review build. The build-time #home-example alias selects ReviewShorts in the hero for review and LibraryExample otherwise. Keep the hero actions, navigation, safety copy and four knowledge entries. Use one localized link per short with the shared artwork, everyday question and clear action.

Keep Conversation-03C.html as the standalone reference with its embedded original. Share the opening WebP between the homepage and the conversation player. Verify the bilingual path from Home through both outcomes to the selected REG2 node. Check the ordinary artifact for draft copy, links, routes and artwork, and exercise the bookmark there.

## Interactive visual stories

Keep the story order, dialogue, descriptions, provenance and scientific copy in the feature. Pass two localized sequences to VisualStoryPlayer and supply the ending through its slot. Keep path and step stable across language switches. Repeated images may have different dialogue. Compare by returning to the last shared step reached. Replay the selected path from its first step.

Use the supplied WebPs under app/assets/shorts. Verify byte hashes, dimensions and dialogue against the handoff and readable reference. Resolve corrupted text against the reference before shipping. Keep full art in a fixed-size stage with object-fit contain and a separate live caption. Preserve the previous picture until the target decodes, then update the image, caption and progress together. Disable fades for reduced motion.

Check generated HTML for automatic image prefetch hints. Let the player request adjacent frames and use browser resource timings to measure actual bytes and request counts. Test a delayed response, failed decode and replay. Capture screenshots from the top of the document and compare stage bounds in document coordinates so scrolling does not look like layout shift.

Verify both directions with keyboard and touch, including native vertical scrolling. Exercise both endings and language switches at 360, 390, 900 and 1440 px. Use the existing review-only gate and verify production isolation by route, draft text and artwork hash. Keep scientific review pending until explicitly accepted.

## Map interaction contract

The initial viewport should show useful explanatory concepts, while preserving the unselected state. Reset retains an active selection. Arrow navigation, one roving tab target, history, layer filtering, and the semantic browser must remain usable.

Dragging starts on the background with the primary mouse button, not on a concept. Keep native touch scrolling. Zoom must retain readable labels and visible focus. Layer shortcuts move the viewport without silently selecting a concept.

Full screen belongs to the desktop workspace so concept details remain available. Handle unsupported/rejected requests visibly, synchronize browser-initiated exits, restore focus to the trigger, and keep Escape from clearing the selected concept during exit. Clean up document listeners. Check short-height and tablet layouts as well as a large screen.

## Validate and hand off

Run lint/typecheck and relevant component contracts. Use real browser tests for portaled controls, fullscreen, focus, history, failure paths, and interaction changes. Build/prerender before static acceptance. Keep output stable while static tests run.

Inspect fresh FA and EN screenshots at desktop, tablet, and 360–390px mobile widths. Check menu open/selected/empty states, horizontal overflow, text contrast, keyboard focus, reduced motion, and offline icon loading. Run the existing accessibility suite for shared visual changes.

Write new screenshots to a new review folder or test output. Existing `wp*` browser suites can write tracked screenshots; run them from an isolated working directory when retaining historical evidence. Never overwrite audit baselines accidentally.

Report implemented scope, commands actually run, visual evidence, known limitations, and owner visual acceptance separately. Do not claim a static test or screenshot provides human acceptance. Keep publication decisions within the user's authorization.
