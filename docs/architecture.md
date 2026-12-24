# Architecture — administrator assessment authoring

Updated 2026-10-07 for [004 MVVM refactor](../specs/004-mvvm-refactor/spec.md).

Angular 21.1 standalone, zoneless remote for catalog filtering and a three-step
assessment-definition wizard. Signals expose synchronous view state; RxJS controls
asynchronous requests and lifetimes. No additional state framework is used.

## Ownership and source map

| Layer | Source | Responsibility |
| --- | --- | --- |
| Model | `features/assessment-tests/models/assessment-test.ts` | DTO-derived subject and explicit create/update payload types; no forms, state or HTTP dependencies |
| Data access | `features/assessment-tests/api/assessment-tests-api.service.ts` | Stateless, cold assessment HTTP observables |
| Singleton state | `features/assessment-tests/state/assessment-catalog.store.ts` | Server catalog, pending/error state, refresh/delete orchestration and success-only row removal |
| Singleton state | `features/assessment-tests/state/assessment-editor.store.ts` | Current server definition/ID/version, load/save orchestration, pending/error state and mutation guards |
| Local view model | `features/assessment-tests/pages/catalog/assessment-catalog.view-model.ts` | Search/subject/level/sort, seven-row pagination, clamping and derived catalog rows |
| Local view model | `features/assessment-tests/pages/wizard/assessment-wizard.view-model.ts` | Unsaved typed form, steps, validation targets and ten-question review pages |
| Local view model | `features/assessment-tests/components/question-workspace/question-workspace.view-model.ts` | Selection, outline filters/pages, structural edits and undo with stable FormGroup identity |
| Form factory | `features/assessment-tests/forms/assessment-test-form.service.ts` | Stateless typed form creation, validators, structural operations and explicit raw-value payload mapping |
| Journey orchestration | `features/assessment-tests/pages/catalog/assessment-test-list.component.ts`, `features/assessment-tests/pages/wizard/assessment-test-wizard.component.ts` | Store commands/subscriptions, route/navigation, confirmation, success feedback and unsaved guards |
| Nested orchestration | `features/assessment-tests/components/question-workspace/question-workspace.component.ts` | Connects local workspace view model to outline, fields and toolbar; handles DOM focus and choice intents |
| Presentation | `assessment-catalog-view`, catalog filters/rows/empty state; wizard heading/basics/review; question outline/actions/fields | Typed inputs and intent outputs; no data access, singleton-store injection, navigation or snackbars |

All paths above are relative to `src/app`. Every component uses OnPush and owns
inline HTML/SCSS. Owned classes use component-specific BEM blocks/elements/modifiers.
The outline and workspace are modest exceptions to the approximate 230-line target:
keeping their cohesive accessible markup and responsive styles together avoids
fragmenting a single responsibility. Do not externalize their HTML/SCSS to reduce size.

## Directory organization

Follow [the shared source convention](source-organization.md). All assessment code
lives in `src/app/features/assessment-tests`: catalog and wizard views/models under
`pages/`, the reusable question workspace under `components/`, HTTP under `api/`,
form construction under `forms/`, stores under `state/`, types under `models/` and
error helpers under `utils/`. Specs mirror these folders in `testing/app/features/assessment-tests`.
There are no spec files under `src/`; the test target discovers the external tree.

## Data flow and lifetime

Components never inject the HTTP adapter. Stores expose readonly computed signals
backed by private writable state. Store operation observables are lazy: subscribing
starts a request, and finalize clears pending state on completion, failure or
cancellation. A failed operation completes without a success emission, preserving
catalog rows or unsaved edits. Guards in the stores suppress concurrent mutations;
components disable conflicting interactions as a user experience measure.

Stores are root-provided; one mounted editor journey owns the current editor
session. Forms, step state, filters, outline selection and undo are instantiated
locally and are not cached in singleton state. Catalog state can survive navigation;
returning to the catalog refreshes it. The wizard merges distinct route IDs and
explicit retry intent, then switchMaps to the editor store: obsolete loads are
unsubscribed before a new session starts. Store subscriptions are terminated with
an explicitly injected DestroyRef when the orchestrator is destroyed. The workspace
bridges merged form value/status streams into computed outline snapshots with an
effect-owned subscription, cleaned up when the form changes or the workspace is
destroyed. This bridge stays in the shared Angular core context: interop helpers
resolved a duplicate core instance in hosted testing (NG0203/NG0201).

The wizard guards unsaved navigation and browser reload, prevents pending saves
from leaving, validates skipped steps, and targets the first invalid question.
The heading receives primitive name/dirty inputs so changes in a separate OnPush
form child update it. Review receives raw display values, not mutable form controls.
Review maps only the current ten controls; the outline shows twelve questions and
only the selected question mounts a form. Duplication uses independent controls;
movement and one-level removal undo preserve identity and answer associations.

## Shell and compatibility

`app.ts` remains the federation route shell with scoped design tokens and a router outlet.
`bootstrap.ts` keeps its RouterOutlet-only standalone root. Default `App`, exported
`Routes`, `remoteEntry.js`, exposures and shared dependency versions are preserved.
The empty child route is the catalog; `tests/new` and `tests/:id` mount the guarded
wizard. Learner attempts and scoring remain service-owned. The wizard saves mutable
definitions directly; no publication lifecycle is implied.

Assessment contract package: generated `@tmdjr/service-nestjs-assessment-test-contracts`
0.0.20, vendored locally pending publication. Document section types use published
`@tmdjr/document-contracts` 0.0.34. Payloads remain explicitly mapped. PATCH goes to
the collection URL and includes route `_id` and the loaded `__v`. DELETE uses `/:id`.
Production uses `/api/assessment-test`; development replacement uses
`http://localhost:3005/assessment-test`. Do not publish development assets. The shell
supplies theme and authentication; hosted rendering remains the visual integration
boundary. Pass DestroyRef explicitly to takeUntilDestroyed for federation compatibility.

The server rejects edits/deletions after learner attempts and stale versions.
Sibling definitions at the same level are supported. Errors retain the draft.

## Uniform admin source layout — 2026-10-07

Follow [the shared source convention](source-organization.md). Feature code lives
under `src/app/features/assessment-tests`; page-only views/models stay beside their
page, reusable views live under `components`, stateless adapters under `api`, and
singleton orchestration under `state`. Tests mirror the responsibility folders.
The app entry files and external integration contracts are preserved.

## Document section subjects — 2026-10-09

## Contract and rollout

Definitions save `subject` as the document section `_id` and `sectionTitle` as
its display title snapshot. New authoring reads document GET /navigation/sections
(map wrapper); production /api/documents, development localhost:3007. New forms
require selection. Existing subjects absent from the catalog retain their identity
and remain editable; they are not silently reassigned by matching a title.

Legacy persisted strings and attempts are unchanged. Missing display titles fall
back to the old subject. Titles refresh from current document sections when the
admin opens a definition, then save explicitly; used-definition protection still
applies. No background title synchronization or bulk migration is performed.
The service validates string shape, not section existence through a foreign DB.
Duplicate levels, eligibility and starts compare IDs. Subjects with no definitions
or attempts no longer create empty fixed-enum learner cards.

Generated contract 0.0.20 is built locally and vendored in both consumers. Release
owners deploy the service, publish/adopt the reviewed contract and release both
consumers together before enabling new subjects. Verify real Admin creation,
section load/error states and learner start/resume/history through hosted gateways.
No publication, deployment or production data changes were performed here.

## Assessment authoring design

The shell supplies navigation. The routed remote uses Academy and Rewind tokens
and loads the two assessment illustrations from the remote bundle. The catalog
keeps a selected row and exposes all its prompts. Above 940px, the inspector
sits beside the list. Narrow screens stack it below the list.

Admin definition GETs return optional `hasAttempts`. Older servers omit the flag
and retain their server-side write checks. Used definitions expose preview and
copy. The guarded `tests/:copyId/copy` route loads the source and posts a fresh
definition without identifiers or version. A rejected edit can become a copy
without discarding the local form. Query parameter `step=1` opens Questions and
`step=2` opens Review after validation. The default is Basics.

The outline supports drag within an unfiltered page and keyboard movement across
pages. The selected choice updates the answer string as it is edited. Removing
that choice clears the answer. Preview renders the definition or normalized form
locally and never calls the learner attempt APIs. Saving returns to the catalog
with the saved ID and confirmation in router state.


## Entry assessments

Entry assessment in Basics sets Level 1. Choose an existing subject or New subject. For the latter, omit subject on save so the assessment service reserves an ID. Link the test in Document Editor before learners start it. Existing attempt locks still apply.
