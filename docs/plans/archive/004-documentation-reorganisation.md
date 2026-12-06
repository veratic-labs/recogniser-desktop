> **Historical record — not maintained.** This is a finished plan, kept as evidence of
> what was decided, built, and accepted at the time. It describes the project as it stood
> then, not as it stands now. Where it contradicts current behaviour, the current document
> wins and this text is left as written.

| Field | Value |
| --- | --- |
| Plan number | 004 |
| Plan subject | Documentation reorganisation: structure, ownership, plan lifecycle, agent policy, and milestones M1-M5 |
| Archived | 6 December 2026, from the repository root `PLAN.md` |
| Completion | 6 December 2026. The user accepted M5 and approved the archival on that date. M1-M5 are the accepted commits `7a15563`, `953489c`, `5196a47`, `89333c9`, and `cd14cb4`, each reported and approved on its own, and nothing was pushed |
| Superseded by | [plans/README.md](../README.md) for the plan lifecycle, [WEBSITE.md](../../WEBSITE.md) for website facts, [AGENTS.md](../../../AGENTS.md) for the agent policy, and the respective `docs/*.md` for the content it assigns |
| Supersedes | None. The three plans this plan organises keep their own identity as 001, 002, and 003 |
| Left as written — stale statements | The status line still reads "complete (5 December 2026) ... awaiting the user's acceptance of M5 and approval of the self-archive", and Section 9.3 and Section 14 still describe M5 as uncommitted and the plan as not archived. Those statements were true when written and are superseded by this header and by the M5 commit `cd14cb4` |
| Relocation corrections | One, as Section 13.4 prescribes: the plan's only relative link, in the last sentence of Section 9.3, named `docs/plans/README.md` as a path from the repository root and now names `../README.md`, because the file moved one directory deeper. Every other mention of `PLAN.md` or `REORGANISATION_PLAN.md` in this body is a history note, not a link |
| Lifecycle and archive conventions | [docs/plans/README.md](../README.md) |

# Recogniser - Documentation Reorganisation Plan

Status: **complete (5 December 2026) - M1-M5 delivered, awaiting the user's acceptance of
M5 and approval of the self-archive.** The user approved v0.2 on 4 December 2026 and confirmed
decisions Q1-Q7, recorded in Section 11.3. M1-M4 are accepted and committed; M5 is delivered
in the working tree and is not yet committed (Sections 9.2, 9.3, and 14). Work proceeds one
milestone at a time, and no milestone starts before the user accepts the previous one
(Section 9).

Date of the inspection recorded below: 4 December 2026. Every fact in Section 2 was
produced by a command or an HTTP/API read during that inspection; unverified items are
listed separately in Section 2.6 and are not relied on. Section 2.1 also records the
repository synchronisation performed before M1, which brought the checkout to `36f3689`
and made `.github/workflows/static.yml` present locally.

This document is the one active plan and therefore lives at the repository root as
`PLAN.md`. It was written as `REORGANISATION_PLAN.md` and took the root name in M1, once
the historical product plan had been archived as
`docs/plans/archive/001-initial-development.md` (Section 7.5); the move is recorded in
Section 9. Section 13 describes how this document itself is archived, as 004, when the
work is finished.

---

## 1. Purpose, status, and constraints

### 1.1 What this document decides

1. Where documentation lives after the reorganisation, and what each file owns.
2. How a planning document moves from draft to approved to complete to archived.
3. What `AGENTS.md` gains, so future sessions keep documents in step with the code.
4. Which contradictions between the documents and the repository exist today, and
   which milestone resolves each one.
5. The milestone sequence, acceptance criteria, verification commands, and approval
   points for the reorganisation.

### 1.2 What this document does not do

- It changes no application code, model resource, packaging file, website file,
  `requirements.txt`, or `.gitignore`. The documentation edits it authorises are listed per
  milestone in Section 9.
- It does not create, edit, or validate a GitHub Actions workflow. It documents the
  workflow that exists and leaves it unchanged (Q4).
- It neither pushes nor publishes. Each milestone ends at an accepted local commit;
  `git push`, Pages settings, releases, and deployment stay with the user.
- It does not invent dates, versions, measurements, release notes, screenshots, or
  announcements. Where a fact is unknown, Section 2.6 says so.

### 1.3 How to read it

- Sections 2 and 3 are the evidence base: what exists today and what is wrong with it.
- Sections 4 to 8 are the design: structure, ownership, lifecycle, agent policy.
- Section 9 is the work, one milestone at a time, each with its own approval point.
- Sections 10 to 13 cover verification, risks, boundaries, and how this file ends up
  in the archive.

---

## 2. Verified current state

### 2.1 Repository and Git

| Item | Verified value | How it was verified |
| --- | --- | --- |
| Repository root | `C:\Users\Simon\veratic\recogniser` | working directory |
| Branch | `main`, tracking `origin/main` | `git status --porcelain -b`, `git branch -vv` |
| Local HEAD | `909ab9c` - `feat(website): add content checker, favicon, noscript fallbacks, and first release record` | `git log --oneline -12` |
| Remote | `origin` = `git@github.com:veratic-labs/recogniser-desktop.git` (fetch and push) | `git remote -v` |
| Working tree | Clean at the time of the evidence pass: `git status --porcelain -b` printed only the branch line, with no modified, staged, or untracked paths. This plan file was written after that pass, so it was the only untracked path then; the M1 changes are recorded in Section 9 | `git status --porcelain --untracked-files=normal` |
| Remote `main` | `36f3689` - `Update artifact upload path in static.yml`. The compare API reports exactly one file difference from `909ab9c`: `.github/workflows/static.yml` added (43 lines) | GitHub compare API `909ab9c...main` |
| Local `.github/` | Absent from the checkout (`Test-Path .github` = `False`; no `.github/*` path is tracked) | `Test-Path`, `git ls-files` |
| Local tracking ref | Stale: `origin/main` still resolves to `909ab9c`, so a plain `git status` does not report the one-commit gap | `git status` versus compare API |

Consequence for this plan: the deployment workflow is **not** in the local working
tree, yet the site is published. Deployment documentation written from the local
checkout alone would describe a repository that does not exist. Section 9 makes a
`git fetch` plus fast-forward pull an explicit precondition of M3, not an assumption.

Ignored, generated, or temporary directories present locally: `venv/`, `build/`,
`dist/`, `.tmp/` (which contains, among other things, an older copy of the website tree
under `.tmp\m4\base\recogniser-desktop\`), and Python caches. `.gitignore` covers
`__pycache__/`, `venv/`, `.venv/`, `.webview-data/`, `.tmp/`, `build/`, `dist/`, and
editor files.

**Synchronisation performed before M1 (4 December 2026).** The user authorised a
fast-forward-only synchronisation, and it was completed before any M1 change: `git fetch
origin`, then `git pull --ff-only origin main`. `HEAD` moved from `909ab9c` to `36f3689`,
and the only incoming change was the addition of `.github/workflows/static.yml` (43
lines), so `36f3689` is the baseline every milestone is measured against and M3 no longer
needs a network operation. `REORGANISATION_PLAN.md` was untracked and absent from the
remote tree, so the pull could not overwrite it. The workflow now in the checkout matches
Section 2.4 exactly - `push` to `main` and `workflow_dispatch`; permissions `contents:
read`, `pages: write`, `id-token: write`; concurrency group `pages` with
`cancel-in-progress: false`; one `deploy` job using `actions/checkout@v4`,
`actions/configure-pages@v5`, `actions/upload-pages-artifact@v3` with `path: './website'`,
and `actions/deploy-pages@v5` - so Section 2.4 needs no correction. The rows above that
describe a stale tracking ref and an absent `.github/` are kept as the inspection record.

### 2.2 Tracked documentation inventory

| File | Size | Role today | State |
| --- | --- | --- | --- |
| `AGENTS.md` | 7,178 B, 85 lines, 6 sections | Agent workflow policy: boundaries, Git, milestone approval, no push, implementation discipline, verification | Current in substance; two self-reference defects (Section 3) |
| `PLAN.md` | 34,217 B, 457 lines, 10 sections | Product requirements, architecture, milestones 1-4, open product decisions | Substantively complete; header status line stale; forward-looking sections stale |
| `PACKAGING_PLAN.md` | 66,863 B, 1,119 lines, 12 sections | Packaging track: design, stages 1-6 with evidence, completion criteria | Complete; Section 12 records that packaging is complete within its scope |
| `WEBPLAN.md` | 100,450 B, 1,203 lines, 17 sections | Website requirements, content model, milestones M1-M6, deployment plan | Implemented except the parts Section 3 records as unmet or deviated from |
| `README.md` | 24,096 B, 482 lines | Product summary, milestone narrative, requirements, install/launch/test, build pointer, current behaviour, project layout, extension guides, adapter and category-view contracts, limitations, manual UI checks | Authoritative in places (contracts, extension guides) and narrative in others (milestone history) |
| `docs/BUILDING.md` | 10,117 B, 220 lines | Build prerequisites, build and installer commands, outputs, version and icon changes, bundle contents, troubleshooting | Accurate against `build.ps1`, the `.spec`, and the `.iss`; one cross-reference into `PACKAGING_PLAN.md` at line 215 |
| `docs/INSTALL.md` | 5,641 B, 144 lines | End-user install, launch, data location, upgrade, uninstall, troubleshooting | Accurate except the checksum and filename claims (Section 3, P14) |
| `website/README.md` | 31,539 B, 600 lines | Website structure, content schema, maintenance checklist, deployment | Holds the largest body of stale and duplicated content (Section 3) |
| `LICENSE` | Apache License 2.0 | Licence | Unchanged by this plan |
| `website/.nojekyll` | - | Disables Jekyll on Pages | Unchanged |

There was no documentation index, no `docs/plans/` directory, and no
`docs/ARCHITECTURE.md`, `docs/MODELS.md`, `docs/WEBSITE.md`, `docs/DEVELOPMENT.md`, or
`docs/RELEASING.md`. `docs/` contained exactly two files. M1 created `docs/plans/` with its
`README.md` and archived the three plans there (Section 9); the sizes and line counts above
describe the files before their archive headers were added.

### 2.3 Application, packaging, and website inventory (context, not work)

- `backend/`: `__init__.py`, `api.py`, `diagnostics.py`, `main.py`, `model_registry.py`,
  `paths.py`, `adapters/__init__.py`, `adapters/numbers.py`.
- `frontend/`: `index.html`, `css/style.css`, `css/themes.css`,
  `js/bridge.js`, `js/main.js`, `js/settings.js`, `categories/numbers.js`.
- `models/0-numbers/`: `model_0_numbers.onnx`, `model_0_numbers.py`.
- `tests/`: `__init__.py`, `test_registry_and_api.py`, `test_paths_and_diagnostics.py`.
- `packaging/`: `build.ps1` (448 lines), `launcher.py`, `prepare_build.py` (163 lines),
  `recogniser.spec`, `recogniser.iss`, `version.txt`, `assets/recogniser.ico`.
- `website/`: seven pages (`index.html`, `404.html`, `models/index.html`,
  `models/model.html`, `updates/index.html`, `updates/article.html`,
  `download/index.html`), `assets/{css,js,images}`,
  `data/{models,releases,updates}.json`, `tools/check_content.py` (38,555 B),
  `.nojekyll`, `README.md`.
- `packaging/version.txt` contains `1.0.0`. `build.ps1` names the installer
  `recogniser-<version>-setup.exe`, i.e. `recogniser-1.0.0-setup.exe`, and writes a
  `<setup>.sha256` file beside it.
- `requirements.txt` pins `pywebview>=6.2,<7`, `numpy>=2.2,<3`,
  `onnxruntime>=1.23,<2`, `Pillow>=12.3,<13`. PyInstaller is deliberately not listed;
  `docs/BUILDING.md` documents installing it into `venv\` separately.

### 2.4 Published artefacts and deployment state (verified externally)

| Item | Verified value |
| --- | --- |
| Site | `https://veratic-labs.github.io/recogniser-desktop/` serves the website. `download/` returned the real page, including its `noscript` fallback and no version number |
| Deployment mechanism | `.github/workflows/static.yml` on remote `main` (`36f3689`): `push` to `main` and `workflow_dispatch`; permissions `contents: read`, `pages: write`, `id-token: write`; `concurrency` group `pages`, `cancel-in-progress: false`; one `deploy` job in the `github-pages` environment with `actions/checkout@v4`, `actions/configure-pages@v5`, `actions/upload-pages-artifact@v3` with `path: './website'`, `actions/deploy-pages@v5` |
| Development-only files | Both are published. `.../README.md` returned the maintenance README as `text/markdown` (30,939 B), and `.../tools/check_content.py` returned the checker source as `application/octet-stream` (38,555 B, identical to the committed size) |
| Release | Tag `v1.0`, name `Recogniser Desktop v1.0`, published `2026-11-26T13:14:33Z`, body `Original release.` |
| Release asset | One asset only: `recogniser-1.0-setup.exe`, 29,466,412 B (about 28.1 MB), digest `sha256:dddda0833dcaf96625648eb036de3fc1f4f540e4e655e18d77b35198a298715f`. No `.sha256` asset is attached |
| `website/data/releases.json` | One record: version `1.0.0`, date `2026-11-26`, `installer` = `.../download/v1.0/recogniser-1.0-setup.exe`, `installerSize` `28.1 MB`, the same `sha256` value as the GitHub asset digest, `sha256Url: null`, `notesSlug: null`, `current: true` |
| `website/data/models.json` | One record, `numbers-0`, with `published` and `updated` both `null`, empty `evaluation`, and a non-ASCII multiplication sign in `inputSize` |
| `website/data/updates.json` | `[]` - empty |

The `sha256` in `releases.json` matches the digest GitHub reports for the published
asset, so it is a real, verifiable value. It is the only published checksum, and there
is no checksum file to link to.

### 2.5 Functional baseline recorded today

| Check | Command | Result |
| --- | --- | --- |
| Backend tests | `.\venv\Scripts\python.exe -m unittest discover -s tests -v` | `Ran 36 tests in 0.058s`, `OK`, exit 0 |
| Website content checker | `.\venv\Scripts\python.exe website\tools\check_content.py` | `checked 1 model record(s), 0 update record(s), 1 release record(s), 7 page(s)`, `no findings`, exit 0 |

Both are read-only with respect to tracked files. The test run wrote into the ignored
`.tmp\` tree (a scratch log and `.tmp\path-tests\`) and Python caches; no tracked file
changed. The scratch log created for this planning session was removed afterwards, so the
only remaining evidence of it is this sentence.

These two commands are the regression baseline the reorganisation must not disturb: it
touches only Markdown, so both must keep passing unchanged at every milestone.

### 2.6 Facts this plan does not know

- Whether the deployed Pages artifact was built from `36f3689` or an earlier commit.
  The served README is 600 bytes smaller than the committed one, which is consistent
  with a lagged deployment or with transfer normalisation; it is not evidence either
  way. M3 records the deployed state as observed and never asserts its commit.
- Whether development-only files should actually be excluded from publication
  (Section 11, Q4). Fixing that means editing `.github/workflows/static.yml`, which is
  outside a documentation reorganisation.
- Model evaluation results. `evaluation` is empty and stays empty; no metric may be
  written anywhere by this plan.
- Windows 10 compatibility. Only Windows 11 x64 has been tested; every platform
  statement keeps the existing tested / documented-target distinction.
- Whether a release-notes article should exist for `v1.0`. `notesSlug` is `null`; this
  plan does not create one.

---

## 3. Problems and contradictions

Each row is a defect found in the current documentation, with the evidence that makes
it a defect, the milestone that resolves it, and what "resolved" means. Rows marked
*report-only* are recorded here but not fixed by this reorganisation, because fixing
them changes code, configuration, or product claims rather than documents.

A row that writes `PLAN.md` without a path means the historical product plan as it stood at
inspection: M1 archived it as `docs/plans/archive/001-initial-development.md`. Its header
there records the stale statements (P1, P3, P4, P5) rather than rewriting the plan, and the
rows below stay as the record of what was wrong and why it mattered.

| ID | Problem | Evidence | Milestone |
| --- | --- | --- | --- |
| P1 | `PLAN.md` still calls itself a requirements draft and points at a document that does not exist | Line 3: "Status: requirements draft v0.8 ... Agent workflow instructions will be maintained separately in `AGENT.md`". The file is `AGENTS.md`. Line 457 repeats it: "left for the separate `AGENT.md` document" | M1 |
| P2 | `AGENTS.md` misnames itself | Line 5: `the directory containing this "AGENT.md" and "PLAN.md"`. No `AGENT.md` exists anywhere in the repository | M1 (text) and M4 (policy) |
| P3 | `PLAN.md` understates the test suite | Lines 408 and 411 say the suite "passed all 13 checks"; the suite runs 36 tests today (Section 2.5). `WEBPLAN.md` line 224 already records the discrepancy: "`PLAN.md` §8 records 13 checks ... The suite now runs 36 checks" | M1 |
| P4 | `PLAN.md` Section 9 lists installer packaging as outside the first release, while it shipped | `PACKAGING_PLAN.md` was the authorised separate track and `docs/BUILDING.md`/`docs/INSTALL.md` describe the shipped installer. The statement is historically correct but reads as current | M1 |
| P5 | `PLAN.md` Section 7.2 describes a project structure the repository has outgrown | The proposed tree (lines 250-277) and its path table (lines 281-293) list only `PLAN.md`, `requirements.txt`, `backend/`, `frontend/`, and `models/`, so they omit `tests/`, `packaging/`, `docs/`, `website/`, and `LICENSE`. Line 246 calls the frontend category rename "pending" and line 279 places it "during the category-navigation refactor in Section 8", though the refactor is complete and `frontend/categories/numbers.js` exists | M1 |
| P6 | `README.md` carries milestone history that is not needed for a reader who wants to run the application | Lines 10-13 narrate Milestones 1-4 and the refactor; the same history lives in `PLAN.md` Section 8 | M2 |
| P7 | `README.md` project layout omits whole directories | The layout block lists `docs/`, `AGENTS.md`, `PLAN.md`, `PACKAGING_PLAN.md`, `README.md`, `requirements.txt` but no `website/`, no `docs/plans/`, no `.github/` | M2 |
| P8 | The project `README.md` never links the live website | No `github.io` string appears in `README.md`; `WEBPLAN.md` line 50 and its decision table line 350 (item 38) require exactly one link from the project `README.md` once the site is published, and the site is published (Section 2.4) | M3 |
| P9 | `website/README.md` says publishing is not configured | "Publishing is not configured yet. A later milestone adds the GitHub Actions workflow" - the workflow is committed on remote `main` and the site is served | M3 |
| P10 | `website/README.md` says the maintenance README and `tools/` are never published, and they are | "Development-only ... (never published)" and "the development-only files are excluded: this `README.md` and `tools/`" - both are served publicly (Section 2.4). `check_content.py` even describes itself as "Development-only tool" | M3 (text) plus report-only Q4 (configuration) |
| P11 | The deployed workflow does not match the confirmed deployment plan | `WEBPLAN.md` Section 12.2 (line 1107) specifies a staging step `rsync -a --exclude 'tools/' --exclude 'README.md' website/ _site/` and says the artifact is `_site/`, not `website/`; its M6 stage 1 acceptance criteria (line 1013) require the staged tree to contain no `tools/` and no `README.md`. The committed workflow is `.github/workflows/static.yml` and uploads `path: './website'` unchanged | M3 (document the actual) plus report-only Q4 |
| P12 | Two documents own the website content model | `website/README.md` (31,539 B) restates the schema, maintenance and deployment that `WEBPLAN.md` Section 9 also defines, so the same rule exists twice and drifts | M3 |
| P13 | A website milestone deliverable is unmet | `WEBPLAN.md` M3 requires `data/updates.json` "with at least the first real update article"; the file is `[]`. Rendering and empty-state behaviour do work, so this is an unmet content deliverable, not a broken page | report-only; recorded in `003-website.md` |
| P14 | `docs/INSTALL.md` promises a checksum file that was never published, and names a file that does not exist | "Each installer is distributed with a `.sha256` file next to it", example hashes `.\recogniser-1.0.0-setup.exe`, and "must equal the contents of `recogniser-1.0.0-setup.exe.sha256`". The `v1.0` release attaches one asset, `recogniser-1.0-setup.exe`, and no `.sha256` file | M3 |
| P15 | Model facts are recorded in three places | The 28 x 28 input, ink crop, polarity handling and the `0.90` threshold appear in `README.md` ("Model-owned input and result policies" and "Current behaviour"), in `PLAN.md` Sections 3, 5 and 6, and in `website/data/models.json` (`inputSize`, `resultPolicy`); the code that actually decides them is `backend/adapters/numbers.py` | M2 and M3 |
| P16 | Planning documents have no lifecycle and no archive | Three complete plans sit at the root beside `AGENTS.md`, `README.md` and `LICENSE`; `AGENTS.md` has no rule for a plan's status, completion, or retirement, so nothing tells a future session which plan is active | M1 and M4 |
| P17 | The site is live but no document records how it is published | `WEBPLAN.md` Section 12 is a plan, `website/README.md` says publishing is not configured, and no document names `.github/workflows/static.yml`, its permissions, its `./website` artifact, or the Pages source setting | M3 |
| P18 | Documentation navigation is ad hoc | There is no index; `README.md` links two documents, `docs/*` link each other and `README.md`, `docs/BUILDING.md` links `PACKAGING_PLAN.md`, and `WEBSITE`-level knowledge is reachable only through `website/README.md` | M4 |
| P19 | Local documentation work would be written against a checkout that is one commit behind | Section 2.1: `.github/` is absent locally and remote `main` is `36f3689` | Resolved before M1 by the fast-forward synchronisation recorded in Section 2.1 |
| P20 | The installer's published filename differs from the filename the current tooling produces | `build.ps1` produces `recogniser-1.0.0-setup.exe`; the release attaches `recogniser-1.0-setup.exe` under tag `v1.0`, while `releases.json` records version `1.0.0` | M3 (document the difference); the naming decision itself is Q6 |

Two properties of these rows matter for the milestone plan:

- None of P1-P20 can be fixed by moving files. P1-P7, P9, P10, P12, P14 and P15 are text
  corrections; P8, P11, P17 and P18 are missing documentation; P13 is a missing content
  entry; P16 needs a policy; P19 is a precondition on the checkout; P20 is a naming
  mismatch that only a decision can settle.
- P10, P11, P13, P19 and P20 have a code, configuration, product, or repository-state
  dimension that a documentation change must not silently resolve. They are recorded,
  and the documentation states what is true today.

---

## 4. Target documentation structure

### 4.1 Tree

```text
recogniser/
  README.md                        Entry point: what it is, how to run it, where to go next
  AGENTS.md                        Agent workflow policy (unchanged in purpose, extended in M4)
  LICENSE
  PLAN.md                          The one active plan; present only while a substantial task is under way
  docs/
    ARCHITECTURE.md                Components, boundaries, and the contracts between them
    MODELS.md                      Model integration: registry, adapters, preprocessing, result policy
    DEVELOPMENT.md                 Source environment, running, tests, diagnostics, temporary files
    BUILDING.md                    Bundle and installer build (kept, unchanged in purpose)
    INSTALL.md                     End-user install, upgrade, uninstall (kept, corrected)
    RELEASING.md                   Version bump to published release, including the site update
    WEBSITE.md                     The authoritative website document
    plans/
      README.md                    How plans work here: states, naming, archive rules
      archive/
        001-initial-development.md
        002-packaging.md
        003-website.md
        004-documentation-reorganisation.md
  website/
    README.md                      Reduced to: preview command, content-check command, link to docs/WEBSITE.md
    ...                            (pages, assets, data, tools - unchanged by this plan)
```

### 4.2 Why `docs/plans/archive/` and not `docs/archive/`

- Completed planning documents are history, and history needs one obvious home. Putting
  them under `docs/plans/archive/` keeps "how this project is planned" and "what was
  planned" adjacent, and leaves room for `docs/plans/` to hold a current plan without
  inventing a second convention later.
- An archive file keeps its number and slug so links survive: `docs/plans/archive/002-packaging.md`
  is unambiguous forever, while `PACKAGING_PLAN.md` could be re-created at the root by a
  future project without anyone noticing the collision.
- The three numbers encode order, so a reader can follow the project's own narrative:
  001 application, 002 packaging, 003 website, 004 documentation.

### 4.3 Naming and formatting rules

| Rule | Detail |
| --- | --- |
| Standing documents | Upper-case name, `.md`, in `docs/`; never numbered, never dated |
| Plans | `PLAN.md` at the repository root while active, one at a time; `docs/plans/archive/<NNN>-<slug>.md` once archived |
| Numbering | Three digits, strictly increasing, never reused, never renumbered |
| Slugs | Lower-case, hyphenated, ASCII, derived from the plan's subject |
| Headings | One `#` heading per file, matching the file's subject; no heading numbering except in archived plans, which keep their original numbering |
| Status block | Every plan starts with a status line and, once archived, a completed block (Section 7.3) |
| Links | Relative paths only, resolved from the file's own directory |
| Encoding | UTF-8; the existing documents already use non-ASCII characters such as the multiplication sign and en dashes, so a change of encoding is a defect, not a preference |

### 4.4 What does not move

- `LICENSE`, `requirements.txt`, `.gitignore`, `.github/` stay at the root.
- `website/README.md` stays in `website/`, because `WEBPLAN.md` Section 1 confirms its
  location and readers look for it there. It is reduced, not moved.
- No application, packaging, model, test, or website file is moved, renamed, or
  retyped. The reorganisation is a documentation change.
- The archived plans are not edited beyond the status block, the supersession note, and
  link repairs (Section 7.4).

### 4.5 Document sizes the plan targets (budgets, not quotas)

| Document | Target | Reason |
| --- | --- | --- |
| `README.md` | 150-230 lines | An entry point that stays readable, with the upper bound set by the two contract sections it may keep |
| `docs/ARCHITECTURE.md` | 150-250 lines | Contracts that change rarely |
| `docs/MODELS.md` | 150-250 lines | The extension procedure plus the per-model record rules |
| `docs/DEVELOPMENT.md` | 120-200 lines | Environment, commands, diagnostics |
| `docs/RELEASING.md` | 100-180 lines | One ordered checklist with verification per step |
| `docs/WEBSITE.md` | 250-400 lines | Absorbs the schema and the maintenance checklist, the only place they live |
| `website/README.md` | 20-40 lines | Preview, check, link |
| `docs/plans/README.md` | 40-80 lines | The lifecycle, short enough to be read |

A document that grows past its budget is a signal that it owns a fact belonging
somewhere else; Section 6 says where.

---

## 5. Document ownership

Every fact has exactly one authoritative home. Other documents may mention a fact in
one sentence, but the definition, the numbers, and the procedure live in the owner and
are linked, not copied.

| Topic | Authoritative owner | Consumers that link to it | Must not restate it |
| --- | --- | --- | --- |
| What the application is, who it is for, what it does not do | `README.md` (one paragraph) | `website/index.html`, `docs/*` | `docs/ARCHITECTURE.md` |
| Current feature set and limitations | `README.md` | `docs/INSTALL.md`, website model page | archived `001` |
| Component boundaries, data flow, API and bridge contracts | `docs/ARCHITECTURE.md` | `docs/MODELS.md`, `docs/DEVELOPMENT.md`, `README.md` | `website/README.md` |
| Model registry format, adapter contract, preprocessing, result policy | `docs/MODELS.md` | `docs/ARCHITECTURE.md`, website `models.json` descriptions | `README.md` (keeps only the extension example it already has) |
| Model records published on the site | `website/data/models.json` | `docs/WEBSITE.md` documents the schema | any Markdown restating an individual record's values |
| Source environment, run commands, tests, diagnostics, temporary files | `docs/DEVELOPMENT.md` | `README.md` quick start, `AGENTS.md` verification | `docs/BUILDING.md` |
| Bundle and installer build | `docs/BUILDING.md` | `README.md`, `docs/RELEASING.md` | `docs/DEVELOPMENT.md` |
| End-user install, upgrade, uninstall, data location | `docs/INSTALL.md` | `README.md`, `website/download/` | `docs/BUILDING.md` |
| Version source, release checklist, tag and asset naming, publishing order | `docs/RELEASING.md` | `docs/BUILDING.md`, `docs/WEBSITE.md` | `README.md` |
| Website structure, content schema, maintenance checklist, deployment, published URLs | `docs/WEBSITE.md` | `website/README.md`, `README.md`, `docs/RELEASING.md` | `docs/ARCHITECTURE.md` |
| Agent workflow, boundaries, milestone approval, commit policy | `AGENTS.md` | `docs/plans/README.md` | `README.md` |
| Plan lifecycle, states, numbering, archive rules | `docs/plans/README.md` | `AGENTS.md` | every plan's own body |
| History and rationale for decisions already taken | the archived plan that made them | `docs/*` when context helps | standing documents |

Three consequences worth stating plainly:

1. `README.md` keeps its two contract sections ("Adapter contract", "Category view
   contract") because they are what an extender needs first, and `docs/MODELS.md` and
   `docs/ARCHITECTURE.md` link back to them rather than re-deriving them. Its
   "Model-owned input and result policies" section, which states the 28 x 28 input and the
   `0.90` threshold, moves to `docs/MODELS.md` (P15, Appendix A). M2 decides whether each
   section stays whole or shrinks to a link; it must not create a third copy.
2. `website/README.md` stops owning anything. It keeps two commands and a link.
3. `docs/BUILDING.md` and `docs/INSTALL.md` are not rewritten. They are corrected where
   Section 3 proves them wrong and otherwise left alone, because rewriting accurate
   documents is churn with a real regression risk.

---

## 6. Rules for keeping documents authoritative

These rules are proposed as `AGENTS.md` text in M4; they are listed here so the
milestones can be judged against them.

| ID | Rule | Why |
| --- | --- | --- |
| R1 | One fact, one home. If a document needs a fact owned elsewhere, link to it and, at most, summarise it in a single sentence. | Section 3 is mostly duplication drift (P12, P15, P9, P10) |
| R2 | Documentation describes the repository as it is, and says which artefact a statement refers to when the two can differ ("the `v1.0` release attaches ...", "the current `build.ps1` produces ..."). | P20 and P14 exist because released and current behaviour differ |
| R3 | Never write a number, date, version, checksum, size, or measurement that was not read from a file, a command, or an API during the same session. If it was not read, say that it is unknown. | Fabrication risk in a project with real users and a published installer |
| R4 | No evaluation results, accuracy figures, or model-quality claims anywhere unless `website/data/models.json` holds them. | `evaluation` is empty by design |
| R5 | Archived plans are frozen. Only the status block, the supersession line, and broken relative links may change. Corrections go in the current document with a note. | An archive edited to look right stops being evidence |
| R6 | A milestone that changes behaviour updates the owning document in the same milestone. Documentation debt is not deferred to "the docs milestone". | There is no later docs milestone after M5 |
| R7 | New page, new field, new script, new workflow, or new release step means the owning document is updated before the milestone is reported. | P8, P11 and P17 all arose this way |
| R8 | Do not create a document to hold one paragraph. Add to the owner; split only when an owner passes its budget (Section 4.5). | Prevents a third copy of the schema |
| R9 | Commands in documentation are exact and runnable from the repository root, including the interpreter path (`.\venv\Scripts\python.exe ...`). | The project uses a project-local `venv`; bare `python` is wrong here |
| R10 | No screenshots, no image assets, and no visual claims in documentation unless the user supplies the image. | Matches the agent policy in `AGENTS.md` Section 6 |
| R11 | Every document ends with a "see also" line pointing at its neighbours, so no page is a dead end. | P18 |
| R12 | Absolute URLs to this repository are allowed only for `https://veratic-labs.github.io/recogniser-desktop/` and GitHub release URLs. Everything else is a relative path. | Relative links keep working across branches and archives |

---

## 7. Plan lifecycle

### 7.1 States

| State | Location | Marker | Who moves it |
| --- | --- | --- | --- |
| Draft | root `PLAN.md` | `Status: draft vX.Y - awaiting approval` | Author |
| Approved | same file | `Status: approved vX.Y (<date>)` plus the approved milestone list | User approval, recorded by the agent |
| In progress | same file | `Status: in progress - milestone M<n>` | Agent, when the milestone starts |
| Complete | same file | `Status: complete (<date>)` plus an outcome record | Agent at closeout, pending user acceptance |
| Archived | `docs/plans/archive/<NNN>-<slug>.md` | Status block plus `Superseded by:` / `Supersedes:` lines | Agent, in the milestone the user approves for it |

No document is deleted to retire it. `git mv` preserves history; a delete plus a new file
loses the blame trail and is forbidden.

### 7.2 What a plan must contain

1. A status block: state, version, date of last evidence, and the milestone list.
2. The evidence it relies on, and how each fact was verified.
3. The milestone sequence, with per-milestone acceptance criteria and verification.
4. A scope boundary section: what the plan does not touch.
5. An outcome record, filled in at completion: what shipped, what was deferred, what was
   decided differently from the plan, and where the evidence lives.

### 7.3 Archive procedure

1. Confirm the plan's status is `complete` and the user has accepted the final milestone.
2. `git mv PLAN.md docs/plans/archive/<NNN>-<slug>.md` so Git records a rename.
3. Prepend the archived header:
   - one line stating that the document is a historical record and is not maintained;
   - the completion date;
   - `Superseded by:` the standing document(s) that now own its facts;
   - `Supersedes:` where relevant.
4. Repair relative links the move broke, and only those. A link from an archived plan to
   `docs/BUILDING.md` becomes `../../BUILDING.md`.
5. Update every pointer to the old path: `README.md`, `AGENTS.md`, `docs/*`,
   `docs/plans/README.md`, and this plan's own references.
6. Record the move in `docs/plans/README.md` if that file keeps an index.
7. Verify: no tracked file still refers to the old path, the archive file renders, and
   both baseline checks still pass.

### 7.4 What an archived plan may still contain

Everything, including outdated statements, as long as the header says it is historical.
An archived plan is evidence of what was decided, not a description of the system. Where
an archived statement contradicts current behaviour, the current document wins and the
archive stays as written; if that would confuse a reader, the current document notes "the
original plan proposed X; the implementation uses Y" and links the archive.

### 7.5 Archive mapping for the three existing plans

| Today | After M1 | Status at inspection |
| --- | --- | --- |
| `PLAN.md` | `docs/plans/archive/001-initial-development.md` | Substantively complete: Section 8 closes out Milestones 1-4 and the category-navigation refactor, and three later tracks build on it. Keeping it active would imply the project is mid-milestone when it is not. Q1 and Q2 confirmed; archived in M1 |
| `PACKAGING_PLAN.md` | `docs/plans/archive/002-packaging.md` | Complete: Section 12 records completion criteria met, stages 1-6 with evidence, and the outstanding items as explicitly out of scope |
| `WEBPLAN.md` | `docs/plans/archive/003-website.md` | Implemented, with the recorded exceptions P10, P11 and P13. Archiving must not imply they are fixed: the archived header says so, and `docs/WEBSITE.md` states the deployed reality |

---

## 8. Proposed `AGENTS.md` changes

Nothing here is applied. This is the change list for M4, described precisely enough that
the M4 diff can be reviewed against it.

| # | Section today | Change | Reason |
| --- | --- | --- | --- |
| A1 | Scope, line 5 | `"AGENT.md"` becomes `"AGENTS.md"` | P2: the file it names does not exist |
| A2 | Scope | Add a short paragraph naming the documentation owners (`docs/*`, `docs/plans/`, `AGENTS.md`) and stating that documentation is inside the milestone boundary, not outside it | R6, R7 |
| A3 | Scope | State that a plan's status line must be current before work starts, and that a session may not work from a `draft` plan without explicit approval | Section 7.1 |
| A4 | Git Version Control | Add: plan archival uses `git mv` and is reported as a rename in the milestone report | Section 7.3 |
| A5 | Milestone review and commit approval | Add one line to the required report contents: "documents created, changed, or moved in this milestone" | Reports currently describe code only, which is how P8/P10/P17 accumulated |
| A6 | Milestone review | Add: archiving a plan, or changing `AGENTS.md` itself, requires its own explicit approval and cannot ride along with a code milestone | Archive is irreversible in spirit if it is wrong |
| A7 | Implementation Discipline | Add: one fact, one home; link instead of copy; update the owner in the same milestone (R1, R6) | Section 5 |
| A8 | Implementation Discipline | Add: never invent numbers, dates, versions, or measurements; read them or write "unknown" (R3, R4) | Section 2.6 |
| A9 | Verification | Replace the generic verification advice with the exact commands this project uses: `.\venv\Scripts\python.exe -m unittest discover -s tests -v` and `.\venv\Scripts\python.exe website\tools\check_content.py`, plus the note that both are read-only | R9; today's wording is generic and the interpreter path matters |
| A10 | Verification | Add a documentation check to the pre-report checklist: links resolve, no reference to a moved path, no restatement of an owned fact | P18 |
| A11 | Verification and UI review | Add: a documentation change does not require a UI check, and must not claim one; a documentation change must state which commands were run instead | The current section assumes an interface change |
| A12 | New section: Documentation and plan lifecycle | A compact version of Sections 4-7: the owner table, R1-R12, the five plan states, the archive procedure, and where `docs/plans/README.md` holds the long form | Keeps policy in one place without duplicating it in full |

Constraint on A12: it must summarise and point at `docs/plans/README.md` and
`docs/WEBSITE.md` for detail, not copy their tables. `AGENTS.md` is already 7,178 B and
should stay under about 12 KB.

---

## 9. Milestones

Five milestones, sequential, each ending in a report and an approval gate. No milestone
starts before the previous one is accepted, per `AGENTS.md` Section 3. Each milestone is
one commit.

### M1 - Plan archive and lifecycle scaffolding

**Objective.** Give the three completed plans a permanent, numbered home, promote this plan
to the single active `PLAN.md`, and establish the lifecycle convention that later
milestones rely on.

**Preconditions.** User approval of this plan, including answers to Q1-Q7 (Section 11.3),
and the repository synchronisation recorded in Section 2.1. That synchronisation is
performed before the first M1 change, not deferred to M3.

**Deliverables.**

| Action | Path |
| --- | --- |
| Create | `docs/plans/` and `docs/plans/archive/` |
| Create | `docs/plans/README.md` - the lifecycle, naming, state table, archive procedure (Sections 4.3 and 7, in full) |
| Move (`git mv`) | `PLAN.md` -> `docs/plans/archive/001-initial-development.md` |
| Move (`git mv`) | `PACKAGING_PLAN.md` -> `docs/plans/archive/002-packaging.md` |
| Move (`git mv`) | `WEBPLAN.md` -> `docs/plans/archive/003-website.md` |
| Move (rename) | `REORGANISATION_PLAN.md` -> `PLAN.md`, once the historical plan has vacated the name |
| Edit (archive header only) | the three moved files: historical-record line, plan number, archival and completion dates, `Superseded by:` lines |
| Edit | `README.md`: the three root-plan lines in the project layout become `docs/plans/`, and `PLAN.md` is described as the one active plan |
| Edit | `AGENTS.md`: Section 1's `"AGENT.md"` -> `"AGENTS.md"`, plus one sentence pointing at the archive and at `docs/plans/README.md`; the rest of the policy change is M4 |
| Edit | `docs/BUILDING.md`: its `PACKAGING_PLAN.md` reference becomes a relative link into the archive |

This plan takes the root name in M1, immediately after 001 vacates it, because Q5 confirms
that the active plan lives at the repository root as `PLAN.md` and that no second active
plan exists. The move is a rename of an untracked file rather than a `git mv`, because
`REORGANISATION_PLAN.md` was never committed, so there is no history to preserve. Section 13
covers its own archival as 004.

**Acceptance criteria.**

1. `docs/plans/README.md` exists and states the five plan states, the naming rule, and
   the archive procedure, and names 001-004 as its first entries.
2. The three archived files are tracked renames (`git status` shows `renamed:`), not
   add/delete pairs.
3. Each archived file begins with a status block that gives its plan number, says it is a
   historical record, states when it completed, and names what now owns its content.
4. No tracked file contains the strings `PACKAGING_PLAN.md` or `WEBPLAN.md` as a link
   target, and every `PLAN.md` reference either means this active plan or points into
   `docs/plans/`. Mentions of the old names inside archived prose and inside application
   or website source are not link targets and are left alone.
5. `git ls-files` shows no `PACKAGING_PLAN.md`, `WEBPLAN.md`, or historical plan at the
   root under any name. The root `PLAN.md` is this active plan.
6. Both baseline checks pass with unchanged results: 36 unit tests pass and the content
   checker reports no findings.
7. The archived files are otherwise byte-identical apart from the header block. Where an
   archived statement is now wrong (P1, P3), the header records it and the archived body is
   not rewritten, not even `README.md`'s history.
8. No application source, model resource, website file, packaging file, or workflow is
   modified; `git status` lists documentation paths only.

**Verification.**

```powershell
git status --porcelain
git ls-files docs/plans
Select-String -Path README.md,AGENTS.md,docs\*.md,docs\plans\*.md,website\*.md -Pattern 'PLAN\.md|PACKAGING_PLAN|WEBPLAN'
.\venv\Scripts\python.exe -m unittest discover -s tests -v
.\venv\Scripts\python.exe website\tools\check_content.py
```

**Exclusions.** No new explanatory documents (that is M2). No `AGENTS.md` policy section
beyond the reference corrections. No change to archive content beyond the header blocks. No
commit until the user accepts this milestone.

**Risk if skipped or done badly.** Every later milestone refers to the archive, so a
wrong mapping here is a wrong mapping they all inherit.

### M2 - Application documentation and the `README.md` entry point

**Objective.** Split the application knowledge that `README.md` currently carries into
three owners, and reduce `README.md` to an entry point.

**Preconditions.** M1 accepted. A `git fetch` and fast-forward of `main` is *not* needed
for M2, because nothing here depends on the deployment workflow.

**Deliverables.** Each new document is assembled from existing verified material, not
invented.

| Action | Path | Content source |
| --- | --- | --- |
| Create | `docs/ARCHITECTURE.md` | `README.md`'s adapter and category-view contracts, the backend module descriptions, the bridge protocol in `frontend/js/bridge.js`, `PLAN.md` Sections 4-5 as background only |
| Create | `docs/MODELS.md` | `README.md`'s model-policy and "add a model" sections, `backend/model_registry.py`, `backend/adapters/numbers.py`, `models/0-numbers/model_0_numbers.py`, `website/data/models.json` field names |
| Create | `docs/DEVELOPMENT.md` | `README.md`'s requirements, run, test, and manual-check sections, plus `backend/diagnostics.py` and the temporary-directory facts in `backend/paths.py` |
| Edit | `README.md` | Reduce to: what it is, requirements, install, run, test, links into `docs/*`, licence, one-paragraph history pointing at the archive |
| Edit | `docs/BUILDING.md` | Only if it restates a fact now owned by `docs/DEVELOPMENT.md`; otherwise unchanged |

**Acceptance criteria.**

1. The three new documents exist, each within its Section 4.5 budget, each with a "see
   also" line.
2. Every command in them runs as written from the repository root. The read-only ones are
   actually executed (tests, checker). A command with side effects is either not
   presented as verified or is marked with what it does not verify.
3. `README.md` is 150-230 lines and contains no full procedure that a `docs/` file owns.
4. `README.md` still tells a first-time reader how to install dependencies, run the app,
   and run the tests without opening another file.
5. For each contract, either `README.md` keeps it and `docs/ARCHITECTURE.md` links to it,
   or it moves wholesale and `README.md` links to it. Both are acceptable; a third copy
   is not.
6. No fabricated content: every model fact traces to a file read during the milestone.
7. Both baseline checks pass.

**Verification.**

```powershell
(Get-Content README.md).Count
Select-String -Path README.md,docs\*.md -Pattern 'PLAN\.md|PACKAGING_PLAN|WEBPLAN'
.\venv\Scripts\python.exe -m unittest discover -s tests -v
.\venv\Scripts\python.exe website\tools\check_content.py
```

**Exclusions.** No change to `website/` content or `website/README.md` (M3). No
`AGENTS.md` policy change (M4). No code change, even where the code could be improved.

### M3 - Website, deployment, and release documentation

**Objective.** Create the two missing owners (`docs/WEBSITE.md`, `docs/RELEASING.md`),
collapse `website/README.md` to a pointer, and correct the release facts in
`docs/INSTALL.md`.

**Precondition (satisfied).** `.github/workflows/static.yml` must be present locally before
it is documented. The synchronisation that guarantees this was completed before M1 (Section
2.1) and brought the checkout to `36f3689`, so M3 needs no network operation and reads the
workflow from the working tree. If some later fetch is required for another reason and
cannot be a fast-forward, M3 stops and reports; documenting a workflow that is not in the
checkout is not acceptable.

**Deliverables.**

| Action | Path | Content source |
| --- | --- | --- |
| Create | `docs/WEBSITE.md` | `website/README.md` (structure, schema, maintenance, deployment - rewritten against the verified workflow), `WEBPLAN.md` Sections 9-12 as design record, the published URLs from Section 2.4 |
| Create | `docs/RELEASING.md` | `packaging/build.ps1` steps, `packaging/version.txt`, the verified `v1.0` release and asset, `website/data/releases.json` fields, the order of operations |
| Rewrite | `website/README.md` | 20-40 lines: how to preview, how to run the checker, link to `docs/WEBSITE.md`, and a note that it must not carry schema content |
| Edit | `docs/INSTALL.md` | Correct P14: the checksum claim and the installer filename, stating what the `v1.0` release actually attaches |
| Edit | `README.md` | Add the live-site link (P8) |
| Edit | `docs/BUILDING.md` | Link to `docs/RELEASING.md` for publication; keep build content where it is |

**Acceptance criteria.**

1. `docs/WEBSITE.md` documents the workflow that exists: `.github/workflows/static.yml`,
   its triggers, its permissions, `path: './website'`, and the Pages source setting. It
   records, as observed, that `README.md` and `tools/check_content.py` are currently
   published, and claims no exclusion that is not implemented (P10, P11).
2. `docs/WEBSITE.md` owns the content schema, and the rules it states match the behaviour
   of `website/tools/check_content.py`, confirmed by running the checker.
3. `docs/RELEASING.md` names `packaging/version.txt` as the version source, gives the
   exact `build.ps1` invocation, the artefact name the current script produces, the tag
   and release naming used by `v1.0`, the asset naming difference (P20), the
   `releases.json` fields that must be updated, and the publication order.
4. `docs/INSTALL.md` no longer promises a `.sha256` file. It gives the SHA-256 digest of
   the published installer, says where that value comes from (the GitHub release digest
   and `releases.json`), and shows the PowerShell command that compares a downloaded file
   with it.
5. `website/README.md` is under 40 lines, with no schema, no maintenance checklist, and no
   deployment steps.
6. No document states an unverified deployment time, commit, or build origin.
7. Both baseline checks pass and the checker still reports `no findings`.

**Verification.**

```powershell
Test-Path .github\workflows\static.yml
git log --oneline -3
Select-String -Path website\README.md -Pattern 'never published|not configured'
.\venv\Scripts\python.exe website\tools\check_content.py
.\venv\Scripts\python.exe -m unittest discover -s tests -v
```

**Exclusions.** No edit to `.github/workflows/static.yml`, even to implement the staging
exclusions `WEBPLAN.md` planned (Q4). No new website page, article, or `updates.json`
entry. No release, tag, or asset change.

### M4 - Agent workflow and navigation

**Objective.** Make the rules enforceable by writing them into `AGENTS.md`, and make every
document reachable from `README.md` and `docs/plans/README.md`.

**Deliverables.**

| Action | Path | Change |
| --- | --- | --- |
| Edit | `AGENTS.md` | Items A1-A12 of Section 8 |
| Edit | `README.md` | A "Documentation" section listing every file in `docs/` and `docs/plans/`, one line each |
| Edit | `docs/plans/README.md` | Add the archive index with 001-004 and their one-line outcomes |
| Edit | `docs/*.md` | "See also" lines (R11) and any link repairs the new documents require |
| Edit | this plan | Record M1-M3 outcomes and any deviation, so the archived 004 is truthful |

**Acceptance criteria.**

1. `AGENTS.md` contains the fixed self-reference (A1), the documentation-ownership
   paragraph (A2), the report-content addition (A5), the verification commands (A9), and
   the new lifecycle section (A12), and is still under about 12 KB.
2. `AGENTS.md` does not restate the owner table or the schema; it links to the files that
   own them.
3. Every documentation file in the repository is reachable by following links from
   `README.md` in at most two hops.
4. No document links to a path that no longer exists (verified by scripted scan).
5. `AGENTS.md` and `docs/plans/README.md` agree on the five plan states and the archive
   procedure; where they differ in detail, `docs/plans/README.md` wins and `AGENTS.md`
   says so.
6. Both baseline checks pass. A documentation change requires no UI check, and the report
   says so rather than inventing one.

**Verification.**

```powershell
(Get-Item AGENTS.md).Length
Select-String -Path AGENTS.md -Pattern 'AGENT\.md'
# V3 link scan: identical to the block in Section 10, kept here for convenience
$files = Get-ChildItem -Recurse -Filter *.md -Path . |
  Where-Object { $_.FullName -notmatch '\\venv\\|\\\.tmp\\|\\build\\|\\dist\\|\\node_modules\\' }
foreach ($f in $files) {
  $m = Select-String -Path $f.FullName -Pattern '\]\(([^)#]+\.md)' -AllMatches
  foreach ($x in $m.Matches) {
    $t = Join-Path $f.DirectoryName $x.Groups[1].Value
    if (-not (Test-Path $t)) { "MISSING: $($f.Name) -> $($x.Groups[1].Value)" }
  }
}
.\venv\Scripts\python.exe -m unittest discover -s tests -v
.\venv\Scripts\python.exe website\tools\check_content.py
```

**Exclusions.** No further editorial rewrite of `docs/BUILDING.md` or `docs/INSTALL.md`
beyond M3's corrections. No new policy that contradicts the confirmed product decisions in
the archived 001.

### M5 - Verification, closeout, and self-archive

**Objective.** Prove the reorganisation is coherent and consistent, record the outcome, and
archive this plan.

**Deliverables.**

| Action | Path | Change |
| --- | --- | --- |
| Edit | this plan | Status `complete`, outcome record (Section 7.2 item 5) with per-milestone results and deviations |
| Move (`git mv`) | `PLAN.md` -> `docs/plans/archive/004-documentation-reorganisation.md` | Rename, plus the archived header |
| Edit | `docs/plans/README.md` | 004 appears in the archive index with its outcome line |
| Edit | `README.md`, `AGENTS.md` | Point at 004 where they currently point at the root file |

**Acceptance criteria.**

1. The full link scan reports no missing target.
2. Every problem in Section 3 is either marked resolved with the file that resolved it, or
   listed in the outcome record as deferred with the reason and the owner decision
   required. No row is silently dropped.
3. `git ls-files '*.md'` matches the tree in Section 4.1 exactly, with `LICENSE` and the
   code untouched.
4. `docs/plans/README.md` lists 001-004 with dates and outcomes, and none of the four is
   referenced at a stale path.
5. Both baseline checks pass, and `git status --porcelain` is clean after commit.
6. The report lists every document created, moved, and edited across M1-M5, and states
   plainly that the interface was not changed and was not visually inspected.

**Verification.**

```powershell
git ls-files '*.md'
git log --oneline -6
git status --porcelain
.\venv\Scripts\python.exe -m unittest discover -s tests -v
.\venv\Scripts\python.exe website\tools\check_content.py
```

**Exclusions.** No push. No release. No workflow change. No documentation of a decision
the user has not made.

### 9.1 Milestone dependency graph

```text
M1 archive ──► M2 app docs ──► M3 website/release ──► M4 policy+navigation ──► M5 closeout
(Q1-Q7 answered,               (workflow already      (needs M2,M3 text)      (needs M1-M4
 sync done before M1)           in the checkout)                                accepted)
```

M2 and M3 are independent of each other in content and could be reordered; the sequence is
kept as approved, and M3 follows M2 because it documents the most externally visible surface
and benefits from the vocabulary M2 establishes.

### 9.2 Outcomes of M1-M3, recorded during M4

| Milestone | Commit | Delivered | Deviation from this plan |
| --- | --- | --- | --- |
| M1 | `7a15563` docs: archive completed plans and establish the plan lifecycle | `docs/plans/README.md`; `archive/001-003` with header blocks; this plan at the repository root; pointers updated in `README.md`, `AGENTS.md`, and `docs/BUILDING.md`. Documentation paths only | 001 is recorded as an addition, not a rename: its source and the new active plan occupied the root `PLAN.md` path in the same commit, so Git could not record a rename and a replacement together. `002` and `003` are tracked renames (`R098`). The original plan's history stays in the log for `PLAN.md`, and 001's header names its last commit |
| M2 | `953489c` docs: split application documentation and condense the README entry point | `docs/ARCHITECTURE.md` (250 lines), `docs/MODELS.md` (250), `docs/DEVELOPMENT.md` (158); `README.md` at 230 lines. No other file touched | None |
| M3 | `5196a47` docs: own the website and release documentation, condense the website README | `docs/WEBSITE.md` (398 lines), `docs/RELEASING.md` (171); `website/README.md` at 39 lines; `docs/INSTALL.md` corrected; live-site link added to `README.md`; `docs/BUILDING.md` pointing at `docs/RELEASING.md` | Also edited `docs/MODELS.md`: its website-record paragraph now points at `docs/WEBSITE.md` for the schema and records that `check_content.py` compares five registry values. That edit is outside the deliverable table but required by M3's own ban on restated schema content |

Line counts were measured during M4 and exclude the M4 additions. The M1 acceptance criteria
appeared twice in this section of the draft; M4 removed the repetition and changed nothing
else in the milestone definitions.

Two M4 deviations are already known and belong in the closeout outcome record: `AGENTS.md`
was rewritten and renumbered rather than patched section by section, so Section 8's A1-A12
map onto its new Sections 3, 6, 8, 9, 10, and 11 instead of the six sections named there; and
`README.md` carries the documentation index M4 requires, taking it to 251 lines against a
150-230-line budget (13,767 B).

### 9.3 Outcomes of M4-M5, recorded during M5

| Milestone | Commit | Delivered | Deviation from this plan |
| --- | --- | --- | --- |
| M4 | `89333c9` docs: rewrite the agent workflow and index the documentation | `AGENTS.md` rewritten to 144 lines in 11 sections, so Section 8's A1-A12 map onto its Sections 3, 6, 8, 9, 10, and 11; `README.md` documentation index and corrected project layout, 251 lines; `docs/BUILDING.md`, `docs/INSTALL.md`, `docs/plans/README.md`, and this plan re-pointed at the owners it created | `AGENTS.md` was rewritten and renumbered rather than patched section by section; `README.md` exceeds the 150-230-line budget by 21 lines, because it now carries the index M4 requires |
| M5 | Not committed - delivered in the working tree and awaiting acceptance | This subsection and Section 14; the status block; two ownership rows corrected in `README.md`'s documentation index; the `Superseded by` field of the archived `003-website.md` header brought up to date; the verification recorded in Section 14 | Three corrections outside the M5 deliverable table, each for a defect the consistency review verified. The index credited `docs/ARCHITECTURE.md` with the adapter and category-view contracts that `README.md` keeps, and credited `docs/MODELS.md` with an adapter contract it delegates to `README.md`. The 003 header still promised `docs/WEBSITE.md` "once a later milestone of the documentation reorganisation creates it", which M3 did. Separately, `docs/plans/README.md` is 83 lines against its 40-80 budget, the archive index being four rows |

The archive move, the archived header, and the pointer updates in `README.md`,
`AGENTS.md`, and `docs/plans/README.md` are prepared but not applied. Archiving carries its
own approval, separate from milestone acceptance, as `AGENTS.md` Section 10 and
[plans/README.md](../README.md) both state.

---

## 10. Verification strategy

The reorganisation changes Markdown only, so the verification is about internal
consistency plus a regression guard that proves nothing else moved.

| ID | Check | Command | Applied to | Pass condition |
| --- | --- | --- | --- | --- |
| V1 | Backend regression | `.\venv\Scripts\python.exe -m unittest discover -s tests -v` | Every milestone | `Ran 36 tests`, `OK`, exit 0, same count as Section 2.5 |
| V2 | Website content integrity | `.\venv\Scripts\python.exe website\tools\check_content.py` | Every milestone | `no findings`, exit 0 |
| V3 | Relative link resolution | the PowerShell link scan below | Every milestone from M1 | No `MISSING:` lines |
| V4 | Stale path sweep | `Select-String` for `PLAN.md`, `PACKAGING_PLAN`, `WEBPLAN`, `REORGANISATION_PLAN` | Every milestone | Hits only inside archive files and the currently active plan |
| V5 | Tracked-file inventory | `git ls-files '*.md'` | M1, M5 | Matches Section 4.1; no duplicate document with the same content |
| V6 | Rename integrity | `git status --porcelain` | M1, M5 | Shows `R` entries for moved plans, never `D` plus `??` |
| V7 | Budget check | `(Get-Content <file>).Count` | M2, M3, M4 | Within Section 4.5 |
| V8 | Fact provenance | manual: every number in a new document is traceable to a file, command, or API read | M2, M3 | No orphan figure |
| V9 | Scope guard | `git diff --stat` reviewed against the milestone's deliverable table | Every milestone | Only the listed paths changed |
| V10 | No-push confirmation | `git status -sb` | Every milestone | Branch shows no ahead-of-remote claim the user did not authorise; nothing pushed |

V1, V2, V3, V4 and V9 are mandatory in every milestone report, with the real output.
V5-V8 apply where the table says so.

The canonical V3 scan, to be run verbatim:

```powershell
$files = Get-ChildItem -Recurse -Filter *.md -Path . |
  Where-Object { $_.FullName -notmatch '\\venv\\|\\.tmp\\|\\build\\|\\dist\\|\\node_modules\\' }
foreach ($f in $files) {
  $m = Select-String -Path $f.FullName -Pattern '\]\(([^)#]+\.md)' -AllMatches
  foreach ($x in $m.Matches) {
    $t = Join-Path $f.DirectoryName $x.Groups[1].Value
    if (-not (Test-Path $t)) { "MISSING: $($f.Name) -> $($x.Groups[1].Value)" }
  }
}
```

It reports only missing targets; silence is a pass. It was run against the current tree
during this planning session and reported nothing, so a hit later means the reorganisation
introduced it.

What is deliberately *not* used as evidence:

- Screenshots, image captures, or any visual-review artefact (`AGENTS.md` Section 6).
- A claim that a page "looks correct" or that the site "renders properly". Docs are
  plain Markdown; the site itself is unchanged by this plan, so no site acceptance is
  needed.
- A statement that a GitHub Actions workflow runs, unless the run is observed through the
  API in that session.

---

## 11. Risks and open decisions

### 11.1 Risks

| ID | Risk | Likelihood | Effect | Mitigation |
| --- | --- | --- | --- | --- |
| K1 | Archiving rewrites history people rely on | Medium | Loss of rationale, broken external links | `git mv` only; archive untouched except the header; Section 7.4 forbids rewriting |
| K2 | A root `PLAN.md` disappearing breaks external references (issues, commits, bookmarks) - twice: the historical plan in M1 and this plan in M5 | Medium | Dead links outside the repository | Both archival moves use `git mv`, so Git and GitHub follow them as renames; external bookmarks may still break. The archive index records the mapping, and GitHub issue references are the user's to update, not the agent's |
| K3 | Duplication regrows after M4 | Medium | The same drift returns | `AGENTS.md` R1/R6/R7 plus the owner table; M5 checks for it explicitly |
| K4 | Deployment documentation drifts from the workflow again | High | Confidently wrong docs (P9, P10, P11) | `docs/WEBSITE.md` names the workflow file as the source of truth and gives the command that prints it; R7 requires updating it whenever the workflow changes |
| K5 | Scope creep into fixing `static.yml`, `updates.json`, or installer naming | Medium | A "documentation" milestone becomes a code change without review | Section 12; Q4 and Q6 are decisions for the user, not actions for the agent |
| K6 | A later fetch becomes a merge or rebase with conflicts | Low | Blocked milestone | The pre-M1 synchronisation was a clean fast-forward (Section 2.1); any future fetch must be fast-forward-only, and a conflicting one stops and reports |
| K7 | Document budgets make real content unplaceable | Medium | Forced merges or new tiny files | Budgets are guidance (Section 4.5); splitting is allowed with the owner table updated |
| K8 | Review load: five milestones of prose | Medium | Approvals rubber-stamped | Each milestone is small and independently verifiable; V9 keeps diffs readable |
| K9 | Archive numbering collides with a future plan | Low | Confusion | Numbers are never reused; `docs/plans/README.md` records the next free number |

### 11.2 Questions as originally raised

| ID | Question | Needed by | Recommendation |
| --- | --- | --- | --- |
| Q1 | Confirm the archive slugs: `001-initial-development.md`, `002-packaging.md`, `003-website.md` | M1 | Accept as proposed |
| Q2 | Confirm that `PLAN.md`, `PACKAGING_PLAN.md` and `WEBPLAN.md` leave the repository root entirely, versus staying as one-line pointer stubs | M1 | Leave the root; the `docs/plans/README.md` index and repository history are enough. Stubs invite two sources of truth |
| Q3 | Keep `website/README.md` as a reduced pointer, or delete it and point to `docs/WEBSITE.md` | M3 | Keep it reduced: someone opening `website/` expects a README, and `WEBPLAN.md` confirmed its location |
| Q4 | Should the development-only files be excluded from publication (edit `static.yml`), now or later | M3 (documentation) / separate milestone (change) | Document the current state now; treat the workflow change as its own approved milestone later |
| Q5 | Should `docs/plans/` hold only archived plans, or also an active plan and a roadmap | M4 | Archived plans only, plus `README.md`; an active plan appears there only while it is in progress |
| Q6 | Should `build.ps1`'s artefact name and the published `recogniser-1.0-setup.exe` be reconciled, and which wins | M3 (document) / later (change) | Document the difference accurately; decide the naming separately |
| Q7 | Should `README.md` keep a short "Current behaviour" summary or delegate it entirely | M2 | Keep a five-line summary and delegate the detail to `docs/MODELS.md` and `docs/ARCHITECTURE.md` |

All seven were answered on 4 December 2026. Section 11.3 records each outcome and what it
commits the milestones to; the table above stays as the record of what was asked and
recommended.

### 11.3 Confirmed decisions (4 December 2026)

| ID | Confirmed decision | Consequence |
| --- | --- | --- |
| Q1 | The archive slugs are `001-initial-development.md`, `002-packaging.md`, `003-website.md` | M1 uses exactly these names; `docs/plans/README.md` indexes them and records 004 as the next free number |
| Q2 | The three plans leave the repository root entirely; no one-line pointer stubs | M1 removes all three from the root. The archive index plus repository history are the only pointers, so no second copy of a plan can drift |
| Q3 | `website/README.md` stays as a reduced pointer rather than being deleted | M3 rewrites it to 20-40 lines and points at `docs/WEBSITE.md` |
| Q4 | Do not edit the workflow now. Document the current state, and treat excluding development files from publication as its own separately approved change | No milestone touches `.github/workflows/static.yml`. The publish-scope gap (development files are uploaded with `./website`) is documented as a known limitation in M3, not fixed |
| Q5 | The active plan lives at the repository root as `PLAN.md`, one at a time. `docs/plans/` holds archived plans plus `README.md` | This document took the root name in M1 and is archived as 004 in M5, after which the root has no active plan until the next substantial task |
| Q6 | Document the artefact-name difference accurately; reconcile the naming separately | M3's `docs/RELEASING.md` states what the `v1.0` release actually attaches; no packaging file changes in M1-M5 |
| Q7 | `README.md` keeps a short "Current behaviour" summary and delegates the detail | M2 keeps roughly five lines and points at `docs/MODELS.md` and `docs/ARCHITECTURE.md` |

The answers were given as acceptance of the recommendations in Section 11.2, so they are
recorded here as decisions and consequences rather than as quotations.

---

## 12. Scope boundaries

### 12.1 In scope

- Creating `docs/ARCHITECTURE.md`, `docs/MODELS.md`, `docs/DEVELOPMENT.md`,
  `docs/WEBSITE.md`, `docs/RELEASING.md`, `docs/plans/README.md`, and the archive
  directory.
- Moving the three completed plans into `docs/plans/archive/` with `git mv`, and adding
  their archive headers.
- Reducing `README.md`, `website/README.md`, and the relevant parts of `AGENTS.md` so
  each fact has one home.
- Correcting the statements Section 3 proves wrong, in `README.md`, `AGENTS.md`,
  `website/README.md`, and `docs/INSTALL.md`.
- Adding navigation between documents.

### 12.2 Out of scope

| Area | Why excluded |
| --- | --- |
| Application, packaging, model, test, or website source | The reorganisation documents behaviour; it does not change it |
| `.github/workflows/static.yml` | Deployment behaviour belongs to a separately approved milestone (Q4) |
| `website/data/*.json` content | Adding an update article is a content task (P13), not a reorganisation step, and inventing an entry is forbidden |
| `docs/BUILDING.md`'s build procedure | It is accurate; only its cross-references change |
| Release, tag, asset, or checksum publishing | Requires credentials and user authority |
| `git push`, remote branches, pull requests, Pages settings | `AGENTS.md` Section 4 |
| `requirements.txt`, `.gitignore`, `LICENSE`, `venv/` | Unrelated |
| Translating, restyling, or reformatting existing documents | Churn without benefit; diffs must stay reviewable |
| Screenshots or visual documentation | `AGENTS.md` Section 6 |

### 12.3 The test every proposed change must pass

> Does this change make a fact easier to find, keep it from being duplicated, or record
> the workflow that already exists?

If the answer is no, it belongs in a different plan.

---

## 13. Self-archive procedure for this document

This plan ends up in the archive like any other, by the procedure in Section 7.3, with
these specifics.

1. **Number and name.** `docs/plans/archive/004-documentation-reorganisation.md`. It is
   numbered 004 because it follows the three plans it organises, which reads correctly in
   the archive index.
2. **Header.** Prepend, above the existing title:
   - "Historical record. This document is not maintained."
   - the completion date;
   - `Supersedes:` nothing, because the three plans it archives keep their own identity;
   - `Superseded by:` `docs/plans/README.md` for the lifecycle, `docs/WEBSITE.md` for
     website facts, `AGENTS.md` for the agent policy, and the respective `docs/*.md` for
     content.
3. **Outcome record.** Inserted directly below the archive header and retained verbatim:

   | Field | Content |
   | --- | --- |
   | Milestones completed | M1-M5, each with its accepted commit subject |
   | Deviations | Every place the implementation differed from this plan, with the reason |
   | Deferred | Every Section 3 row not resolved, with the decision ID it waits on |
   | Evidence | The verification commands run and their final output, pasted, not summarised |
   | Decisions | Q1-Q7 as answered by the user, quoted |

4. **Link repair.** Inside the archive, a link to the root `README.md` becomes
   `../../../README.md`, `docs/BUILDING.md` becomes `../../BUILDING.md`, a reference to the
   historical product plan becomes `001-initial-development.md`, and a reference to this plan
   becomes `004-documentation-reorganisation.md`. Nothing else changes.
5. **Pointer updates.** The documentation sections of `README.md` and `AGENTS.md`, and the
   index in `docs/plans/README.md`, point at
   `docs/plans/archive/004-documentation-reorganisation.md`. At the end of the M5 commit no
   tracked file may point at `REORGANISATION_PLAN.md` or at a root `PLAN.md` as a live path;
   the archived 004's own history notes are the only permitted mentions of the old name.
6. **Commit.** One commit, subject `docs: reorganise documentation and archive completed
   plans`, containing the rename plus the pointer updates, made only after the user
   accepts M5. Not pushed.

---

## 14. Outcome record

Recorded on 5 December 2026 at completion, before the user's acceptance of M5. Section 13
places this record directly below the archive header when the plan moves to
`docs/plans/archive/004-documentation-reorganisation.md`, and it is retained verbatim.

| Field | Content |
| --- | --- |
| Milestones completed | M1 `7a15563` docs: archive completed plans and establish the plan lifecycle. M2 `953489c` docs: split application documentation and condense the README entry point. M3 `5196a47` docs: own the website and release documentation, condense the website README. M4 `89333c9` docs: rewrite the agent workflow and index the documentation. M5 delivered in the working tree with no commit of its own; proposed subject `docs: verify the reorganisation and complete the plan`. M1-M4 were each reported, accepted, and committed on their own, and nothing was pushed |
| Ownership structure delivered | `AGENTS.md` agent workflow policy; `README.md` entry point, project layout, documentation index, adapter and category-view contracts; `PLAN.md` the one active plan, absent between substantial tasks; `docs/ARCHITECTURE.md` components, boundaries, bridge contract, registry contract, result envelope, paths; `docs/MODELS.md` registry, integration requirements, `numbers-0` detail, adding a model or category, website-record rules; `docs/DEVELOPMENT.md` environment, run, test and diagnostics commands, scratch files; `docs/BUILDING.md` bundle and installer build, outputs, troubleshooting; `docs/INSTALL.md` install, launch, upgrade, uninstall; `docs/RELEASING.md` version bump to published release, naming, publication order; `docs/WEBSITE.md` pages, content schemas, maintenance, deployment, known gaps; `docs/plans/README.md` lifecycle, approval, numbering, archiving, archive index; `docs/plans/archive/001-004` the historical plans; `website/README.md` preview and check commands only. Fifteen tracked Markdown files, listed in Section 14.3 |
| Deviations | M1 recorded 001 as an addition rather than a rename (Section 9.2). M3 edited `docs/MODELS.md` outside its deliverable table, because M3 forbade restating the schema. M4 rewrote and renumbered `AGENTS.md` instead of patching it, and left `README.md` 21 lines over budget. M5 corrected two ownership rows in `README.md`'s documentation index and the `Superseded by` field of the archived 003 header (Section 9.3), and records `docs/plans/README.md` at 83 lines against a 40-80 budget |
| Deferred | P10 and P11 wait on Q4 (the workflow change); P13 waits on approved website content; P20 waits on Q6 (the installer naming decision). Model `evaluation` stays empty, Windows 10 verification stays untested, and no `v1.0` release-notes article was created (Section 2.6) |
| Evidence | Pasted command output in Section 14.3, covering V1-V10 and the archive-preservation comparison |
| Decisions | Q1-Q7, as recorded in Section 11.3. The user gave them as acceptance of the Section 11.2 recommendations, so no verbatim wording exists to quote; the confirmed wording is Section 11.3's |
| Archival status | Not archived. `PLAN.md` remains at the root until the user accepts M5 and approves the archival; the move then uses `git mv`, adds the header described in Section 13, and updates the pointers in `README.md` and `docs/plans/README.md`. After the move the root holds no active plan, and the next substantial task creates a new one (`AGENTS.md` Sections 4 and 10) |

### 14.1 Section 3 rows, one by one

| ID | Resolution |
| --- | --- |
| P1 | Resolved in M1: the historical plan is archived, and its header records the stale status line and the `AGENT.md` reference |
| P2 | Resolved in M1 (text) and M4 (policy): `AGENTS.md` names itself, and every other document uses that filename |
| P3 | Resolved in M1: archived as 001, whose header records the 13-check statement against the 36-test suite |
| P4 | Resolved in M1 and M2: 001's header records that the installer shipped, and `README.md` describes the shipped build |
| P5 | Resolved in M1: 001's header records the layout the repository outgrew |
| P6 | Resolved in M2: `README.md` no longer narrates the milestone history |
| P7 | Resolved in M2: the project layout lists `website/`, `docs/plans/`, and `.github/workflows/` |
| P8 | Resolved in M3: `README.md` links the live site once |
| P9 | Resolved in M3: `website/README.md` states how publishing works today |
| P10 | Documented in M3 (`docs/WEBSITE.md`, Known gaps) and deferred as configuration: excluding the development files needs the workflow change Q4 defers |
| P11 | Documented in M3: `docs/WEBSITE.md` describes the workflow that runs, not the staged tree the 003 plan proposed. The staging change is deferred with Q4 |
| P12 | Resolved in M3: `docs/WEBSITE.md` owns the schema and the checklist, and `website/README.md` gave them up at 39 lines |
| P13 | Deferred: `website/data/updates.json` stays `[]` until approved content exists; recorded in the 003 header and in `docs/WEBSITE.md` |
| P14 | Resolved in M3: `docs/INSTALL.md` states that no `.sha256` file is published and names the asset that exists |
| P15 | Resolved in M2 and M3: `docs/MODELS.md` owns the model's input and result policy, and the website record is checked against the registry |
| P16 | Resolved in M1 and M4: `docs/plans/README.md` gives the lifecycle, `AGENTS.md` Section 10 the policy |
| P17 | Resolved in M3: `docs/WEBSITE.md` names `static.yml`, its permissions, its `./website` artifact, and the Pages source |
| P18 | Resolved in M4: `README.md` carries the documentation index, and every `docs/` file ends with a see-also line |
| P19 | Resolved before M1 by the fast-forward synchronisation recorded in Section 2.1 |
| P20 | Documented in M3 (`docs/RELEASING.md` and `docs/INSTALL.md`): the difference between the built and the published filename is stated, and reconciling the name is Q6 |

Sixteen rows are resolved and four are deferred with the decision they wait on; none was
dropped.

### 14.2 Limitations recorded, not fixed

Each is a verified fact about the project that this reorganisation documents and leaves
alone, with the current owner of the statement.

| Limitation | Where it is recorded |
| --- | --- |
| GitHub Pages publishes the whole `website/` directory, including `README.md` and `tools/check_content.py` | `docs/WEBSITE.md` Known gaps; `website/README.md`; Q4 defers the workflow change |
| The local build produces `recogniser-<version>-setup.exe`, while the published release attaches `recogniser-1.0-setup.exe` | `docs/RELEASING.md` Names, locally and when published; `docs/INSTALL.md`; Q6 defers the naming decision |
| No standalone `.sha256` asset is attached to the release; the only published checksum is the release asset digest, also recorded in `website/data/releases.json` | `docs/RELEASING.md` Unresolved points; `docs/INSTALL.md` |
| The installer is unsigned, so SmartScreen warns on first run | `docs/INSTALL.md`; `docs/RELEASING.md`; `README.md` Current limitations |
| `website/data/updates.json` is empty, so the updates list shows its empty state | `docs/WEBSITE.md` Known gaps; the 003 archive header |
| Model `evaluation` blocks are empty, and no accuracy figure appears in any document | `docs/MODELS.md` Limitations; `docs/WEBSITE.md`; `README.md` |

### 14.3 Evidence

Run on 5 December 2026 from the project root, after the M4 commit `89333c9` and before the
M5 commit.

**V1 Backend regression** (identical to the Section 2.5 baseline: 36 tests, `OK`):

```text
PS> .\venv\Scripts\python.exe -m unittest discover -s tests -v
...
----------------------------------------------------------------------
Ran 36 tests in 0.075s

OK
exit code 0
```

**V2 Website content integrity:**

```text
PS> .\venv\Scripts\python.exe website\tools\check_content.py
checked 1 model record(s), 0 update record(s), 1 release record(s), 7 page(s)
no findings
exit code 0
```

**V3 Link and anchor resolution.** The canonical scan in Section 10 printed no `MISSING:`
line. An extended scan of the same 15 Markdown files also resolved heading anchors:

```text
files scanned: 15
missing targets: 0
unresolved anchors: 0
```

**V4 Stale path sweep.** `Select-String` for `PLAN.md`, `PACKAGING_PLAN`, `WEBPLAN`, and
`REORGANISATION_PLAN` over `AGENTS.md`, `README.md`, `docs/*.md`, `docs/plans/README.md`, and
`website/README.md` found no reference to a plan at a stale path. The only hits in the tree
are this plan's own historical evidence (Sections 1, 2.2, 3, 7.5, 9) and the archived plan
bodies; `REORGANISATION_PLAN.md` appears only in this plan, which Section 13 item 5 permits
for the archived plan's own history notes.

**V5 Tracked-file inventory** - 15 files, matching the Section 4.1 tree:

```text
PS> git ls-files '*.md'
AGENTS.md
PLAN.md
README.md
docs/ARCHITECTURE.md
docs/BUILDING.md
docs/DEVELOPMENT.md
docs/INSTALL.md
docs/MODELS.md
docs/RELEASING.md
docs/WEBSITE.md
docs/plans/README.md
docs/plans/archive/001-initial-development.md
docs/plans/archive/002-packaging.md
docs/plans/archive/003-website.md
website/README.md
```

**V6 Rename integrity and working tree.** M1 recorded `R098` for 002 and 003, and an
addition rather than a rename for 001 (Section 9.2); `git status --porcelain` was empty after
the M4 commit, and during M5 it lists only the three edited files:

```text
 M PLAN.md
 M README.md
 M docs/plans/archive/003-website.md
```

**V7 Budget check** (`Get-Content | .Count`):

| Document | Budget | Measured | Result |
| --- | --- | --- | --- |
| `README.md` | 150-230 | 251 | 21 over; accepted deviation |
| `docs/ARCHITECTURE.md` | 150-250 | 250 | at the limit |
| `docs/MODELS.md` | 150-250 | 250 | at the limit |
| `docs/DEVELOPMENT.md` | 120-200 | 158 | within |
| `docs/RELEASING.md` | 100-180 | 171 | within |
| `docs/WEBSITE.md` | 250-400 | 398 | within |
| `website/README.md` | 20-40 | 39 | within |
| `docs/plans/README.md` | 40-80 | 83 | 3 over |

**V8 Fact provenance.** The figures the new documents assert were re-checked against the code
and the repository rather than restated: `WINDOW_SIZE`, `WINDOW_MIN_SIZE`, and
`BACKGROUND_COLOR` in `backend/main.py`; the three bridge methods in `backend/api.py`; the
`0.90` threshold, `20` MB upload limit, and `PNG`/`JPEG` formats in
`backend/adapters/numbers.py`; the single category and single model in
`backend/model_registry.py`; `OutputBaseFilename`, `AppId`, and `PrivilegesRequired` in
`packaging/recogniser.iss`; `1.0.0` in `packaging/version.txt`; the actions, permissions, and
`path: './website'` in `.github/workflows/static.yml`. `docs/WEBSITE.md`'s served
`README.md` size of 30,939 B matches the blob at the deployed commit `36f3689`.

**V9 Scope guard.** `git diff --stat` for M5 lists only `PLAN.md`, `README.md`, and
`docs/plans/archive/003-website.md`.

**V10 No-push confirmation.** Nothing was pushed at any point:

```text
PS> git status -sb
## main...origin/main [ahead 4]
```

The four commits ahead of `origin/main` are M1-M4, each accepted before the next began.

**Archive preservation.** Each archived body was compared with the blob it came from, after
line-ending normalisation, and is identical:

```text
docs/plans/archive/001-initial-development.md: header 17 lines, body 457 lines,
  36f3689:PLAN.md 457 lines, body IDENTICAL
docs/plans/archive/002-packaging.md: header 17 lines, body 1118 lines,
  36f3689:PACKAGING_PLAN.md 1118 lines, body IDENTICAL
docs/plans/archive/003-website.md: header 17 lines, body 1203 lines,
  36f3689:WEBPLAN.md 1203 lines, body IDENTICAL
```

Only the 17-line header of each file was added, and the single header edit M5 made to 003 is
its `Superseded by` field, which `docs/plans/README.md` allows to change.

## Appendix A - Fact-to-document mapping after the reorganisation

| Fact | Lives in | Read by |
| --- | --- | --- |
| "Recogniser Desktop is a local Windows desktop application that recognises a single handwritten digit" | `README.md` | everyone |
| "The application never uploads user input" | `README.md` | `website/index.html`, `docs/ARCHITECTURE.md` |
| The WebView bridge methods exposed by `backend/api.py` | `docs/ARCHITECTURE.md` | `docs/DEVELOPMENT.md`, bridge readers |
| The adapter contract | `README.md` (kept), summarised in `docs/MODELS.md` | model authors |
| Registry format and model entry fields | `docs/MODELS.md` | `backend/model_registry.py` readers |
| 28 x 28 input, ink crop, inverted polarity, `0.90` threshold | `docs/MODELS.md` | website model copy, which must not restate the numbers |
| `python -m backend.main` launches the application, with `.\venv\Scripts\python.exe -m backend.main` when the environment is not active | `docs/DEVELOPMENT.md` | `README.md` quick start, `AGENTS.md` |
| `.\venv\Scripts\python.exe -m unittest discover -s tests -v` runs the suite | `docs/DEVELOPMENT.md` | `AGENTS.md`, this plan |
| `packaging/build.ps1` produces the bundle and the installer | `docs/BUILDING.md` | `docs/RELEASING.md` |
| `packaging/version.txt` is the version source | `docs/RELEASING.md` | `docs/BUILDING.md`, `build.ps1` readers |
| What the `v1.0` release attaches, and its digest | `docs/RELEASING.md` | `docs/INSTALL.md` |
| The site is published from `website/` by `.github/workflows/static.yml` | `docs/WEBSITE.md` | `website/README.md`, `docs/RELEASING.md` |
| The content schema for models, releases and updates | `docs/WEBSITE.md` | `website/data/*.json` editors, `check_content.py` readers |
| Plan states, numbering, archive rules | `docs/plans/README.md` | `AGENTS.md` |
| Why the project is shaped this way | archived plans 001-004 | anyone reading history |

---

## Appendix B - Proposed outlines for the new documents

**`docs/ARCHITECTURE.md`**: purpose and scope; component map (`backend`, `frontend`,
`models`, `packaging`, `website`); launch sequence; the WebView bridge contract; the
registry contract; the adapter contract (linked, not restated); error and fallback
behaviour; what the architecture deliberately does not do (no network, no upload, no
database); see also.

**`docs/MODELS.md`**: what a model package is; the registry and its entry fields;
`MODEL_ENTRY` and the adapter interface; input and result policy as the code defines them;
adding a model step by step; the second-model checklist; what must be verified before a
model is published; how the website record relates to the package; see also.

**`docs/DEVELOPMENT.md`**: prerequisites; `venv` creation and dependency installation;
running the application; running the tests; diagnostics; temporary and cache locations;
manual checks written as behaviours to observe; common failures; see also.

**`docs/WEBSITE.md`**: purpose and audience; page inventory; the content model for
`models.json`, `releases.json` and `updates.json`; the checker and its rules; local
preview; publishing as implemented, naming the workflow file and the Pages source;
published URLs; the release-time maintenance checklist; known gaps (the staging
exclusions, the empty updates list); see also.

**`docs/RELEASING.md`**: prerequisites, including which steps need the user's credentials;
the version bump in `packaging/version.txt`; build; verify the artefact; checksum; create
the GitHub release and attach the asset; update `releases.json`; confirm the deployment;
confirm the site shows the new version; what to do when a step is missed; see also.

**`docs/plans/README.md`**: why plans exist here; the five states; naming and numbering;
what a plan must contain; the archive procedure; the index of 001-004 with outcomes; see
also.

---

## Appendix C - Definition of done for the whole reorganisation

1. The tree in Section 4.1 exists and `git ls-files '*.md'` matches it.
2. Every fact in Appendix A resolves to exactly one file.
3. Every Section 3 row is resolved, or explicitly deferred with the decision it waits on.
4. V1 and V2 pass, with the output pasted into the M5 report.
5. The link scan reports nothing missing.
6. `AGENTS.md` contains the policy, and a reader can follow it without asking a question.
7. This document is archived as 004 with a truthful outcome record.
8. Nothing has been pushed.

---

## Appendix D - How the evidence in Section 2 was obtained

For each fact class, the read that produced it, so a later session can repeat it:

| Fact class | Where it came from |
| --- | --- |
| Git state, tracked inventory, file sizes and line counts | `git status`, `git log`, `git remote -v`, `git branch -vv`, `git ls-files`, `Get-Content`/`Get-Item` on each file |
| Document contents and contradictions | direct reads of `AGENTS.md`, `PLAN.md`, `PACKAGING_PLAN.md`, `WEBPLAN.md`, `README.md`, `docs/BUILDING.md`, `docs/INSTALL.md`, `website/README.md`, and the cross-references into the other plan files |
| Application, packaging and website inventory | directory listings, `packaging/version.txt`, `packaging/build.ps1`, `packaging/prepare_build.py`, `packaging/recogniser.iss`, `frontend/js/bridge.js`, `website/data/*.json` |
| Published site content | HTTP reads of the site root, `download/`, `README.md`, and `tools/check_content.py` |
| Deployment workflow | the GitHub compare API between `909ab9c` and `main`, plus the raw workflow file at `36f3689` |
| Release metadata | the GitHub releases API for the repository and for tag `v1.0` |
| Functional baseline | the two commands in Section 2.5, run in this session |

Anything not in this list is not a fact this plan relies on.
