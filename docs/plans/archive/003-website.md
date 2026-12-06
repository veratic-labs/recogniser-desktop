> **Historical record — not maintained.** This is a finished plan, kept as evidence of
> what was decided, built, and accepted at the time. It describes the project as it stood
> then, not as it stands now. Where it contradicts current behaviour, the current document
> wins and this text is left as written.

| Field | Value |
| --- | --- |
| Plan number | 003 |
| Plan subject | Product website: requirements, content model, milestones M1-M6, and deployment plan |
| Archived | 4 December 2026, from the repository root `WEBPLAN.md` |
| Completion | No completion date is stated. The status line was never revised and still reads "planning draft v0.2 (not approved for implementation, nothing implemented)". Implementation ran in commits `a32ef1e`..`909ab9c`, the last dated 4 December 2026 |
| Superseded by | [WEBSITE.md](../../WEBSITE.md) for the pages, content schemas, checker, and deployment as they stand today, with [website/README.md](../../../website/README.md) for the preview and check commands |
| Supersedes | None |
| Left as written — unmet deliverables | Section 10's M3 deliverable "at least the first real update article" is not met: `website/data/updates.json` is `[]`. The staging step in Section 12.2 (`rsync -a --exclude 'tools/' --exclude 'README.md'`) is not implemented: the deployed workflow uploads `./website` unchanged, so `README.md` and `tools/` are published. Archiving this plan does not mean those gaps are closed |
| Lifecycle and archive conventions | [docs/plans/README.md](../README.md) |

# recogniser — Website Plan

Status: **planning draft v0.2 (not approved for implementation, nothing implemented).** This document plans a product website for the `recogniser` desktop application. No website file, directory, workflow, or deployment has been created by any revision of this document. v0.2 records the decisions the user confirmed after reviewing v0.1, corrects the deployment workflow and the relationship between the local build version and published releases, and resolves the contradictions listed in Section 0.1.

Date: 1 December 2026. Sources inspected for this revision: `PLAN.md` (requirements draft v0.8), `AGENTS.md` (agent workflow policy), `PACKAGING_PLAN.md` (packaging stages 1–6, accepted), `README.md`, `docs/BUILDING.md`, `docs/INSTALL.md`, `backend/model_registry.py`, `backend/api.py`, `packaging/recogniser.spec`, `packaging/version.txt`, `packaging/recogniser.iss`, `frontend/` (shell and CSS tokens), `tests/`, `.gitignore`, and the Git working tree and history at `4ea249a`.

## 0. How to read this document

Three markers are used throughout, following the convention of `PLAN.md`:

- **Confirmed** — a decision the user has already made. Recorded so implementation does not reopen it.
- **Proposal** — a recommendation in this document that the user has not yet approved. It may be accepted, changed, or rejected.
- **Open** — an unresolved question, or a recommendation that depends on information only the user can supply. Collected in Section 14.

Anything not marked **Confirmed** must not be treated as an implemented requirement.

### 0.1 Revision history

| Version | Change |
| --- | --- |
| v0.1 | Initial plan: application context, information architecture, visual direction, technical architecture, directory structure, content model, six milestones, deployment options, open decisions |
| v0.2 | Records the decisions confirmed at review (Section 4, items 26–42, mapped in Section 4.1) and corrects six defects: the Pages workflow omitted `actions/checkout` (Section 12.2); `releases.json` was wrongly required to match `packaging/version.txt` (Sections 3.7 and 9.4); Windows 10 wording contradicted itself (Sections 3.2, 3.5, 3.6, 5.5, 9.4); deployment and acceptance statements contradicted each other, including the uploaded artifact, the 404 page, and the desktop-versus-website `models/` directory (Sections 8, 10, 12); the update body vocabulary had no link block (Section 9.5); and milestone criteria inherited all of the above (Section 10) |
| v0.3 | Records the M1 review revision: the website displays the product name as `Recogniser` (Sections 2, 3.1, 5.1, 5.5); the homepage is reduced to a hero with two actions, the reserved preview, and two compact latest blocks, so the capability section is dropped (Sections 5.2, 9.8); and the shared header carries the existing application icon as its logo (Sections 5.1, 6, 8, 11.5). Model display names such as `recogniser 0 (numbers)` and every repository, directory, module, and file name are unchanged |

**Confirmed.** v0.2 changes no requirement of the site's scope. The four sections, the unified catalogue, the visual system, the directory structure, the content files, and the M1–M6 sequence are unchanged. Every change is a correction, a clarified responsibility, or a decision already taken by the user at review.

**Confirmed.** v0.3 likewise changes no requirement of the site's scope: the four sections, the unified catalogue, the content schemas, the directory structure apart from the added logo asset, and the milestone sequence are unchanged. It records the M1 review, at which the user asked for capitalised website branding, a minimal homepage, and the existing product icon as the header logo.

## 1. Document status and scope

**Confirmed.** This is a planning-only document. It defines the website that will introduce the `recogniser` desktop application, present its released recognition models, and publish project updates. It does not authorise website implementation, packaging changes, workflow creation, repository configuration, or deployment.

Scope boundaries for this revision:

- Only `WEBPLAN.md` is modified. `PLAN.md`, `AGENTS.md`, `PACKAGING_PLAN.md`, the application code, the model resources, the packaging configuration, and `.gitignore` are unchanged.
- No `website/` directory, no HTML, CSS, JavaScript, JSON, or image file, and no GitHub Actions workflow is created.
- No dependency is installed, no repository setting is changed, no DNS record is touched, and nothing is deployed.
- No screenshot is captured or produced. Screenshots are supplied or approved by the user (Section 15).

Document relationships:

| Document | Responsibility |
| --- | --- |
| `PLAN.md` | Product requirements, architecture, and milestones of the desktop application |
| `PACKAGING_PLAN.md` | Windows packaging and installer stages, with the evidence accepted for them |
| `AGENTS.md` | Agent workflow policy: milestone review, commit approval, no autonomous push, verification rules |
| `WEBPLAN.md` (this file) | Website requirements, architecture, content model, milestones, deployment plan |
| `README.md` | Application install, usage, contracts, and extension guide |

**Confirmed.** Implementation adds one documentation file *inside* `website/` — `website/README.md`, covering local preview and the content-maintenance checklist — and, once the site is published, one link to it from the project `README.md` (Section 4, item 38). This document stays the requirements document; `website/README.md` holds the operational checklist. Nothing in this plan treats `website/README.md` as living outside `website/`.

## 2. Project goals

**Confirmed.** The website has three primary purposes:

1. Introduce and promote the `recogniser` desktop application.
2. Present released recognition models and their real capabilities.
3. Publish application releases, model releases, and other project updates.

It is a product website, not a browser-based reimplementation of the desktop application.

**Confirmed** success criteria for the initial website:

- A visitor understands what `Recogniser` is, sees what it can do, and can reach a download link from the homepage.
- A visitor can browse every released model in one list, newest first, and open a detail page for each model.
- A visitor can read current and historical project updates and open each article by its own URL.
- The Download page shows the currently published release with the platform wording of Section 5.5.1, its prerequisites, and a verified installer link — or an explicit no-public-release state instead of a dead link.
- New models, new updates, and new application versions can be published by editing content files only, without touching layout, navigation, or page structure.
- The website stays a small, dependency-free static site that one person can maintain.

**Confirmed** non-goals: the site is not an application, not an interactive demonstration, not a documentation portal, not a marketing funnel with tracking, and not a content management system.

## 3. Existing application context

Everything in this section was read from the working tree at commit `4ea249a` on branch `main`. Where this section contradicts a planning document, the working tree is treated as the description of what exists and the contradiction is listed in Section 3.5.

### 3.1 Verified desktop application facts

| Item | Verified state |
| --- | --- |
| Product name | `recogniser` (lower case; window title and header wordmark) |
| Desktop shell | pywebview 6.2.1, EdgeChromium renderer; the application refuses to start on any other renderer |
| Frontend | HTML, CSS, JavaScript from bundled files, no framework |
| Backend | Python 3.10, ONNX Runtime 1.23 (CPU execution provider), NumPy, Pillow |
| Launch from source | `python -m backend.main` from the project root |
| Frozen launch | `recogniser.exe` from a PyInstaller onedir bundle |
| Navigation model | Welcome screen lists categories; a category owns one shared interaction view with a model dropdown |
| Registered categories | One: `Numbers` (`numbers`) — "Recognise handwritten digits from 0 to 9." |
| Registered models | One: `numbers-0`, display name `recogniser 0 (numbers)` |
| Input modes | `upload` (Image upload) and `drawing` (Freehand drawing), owned by the `Numbers` category |
| Upload support | PNG and JPEG up to 20 MB, one digit per image |
| Drawing support | Responsive freehand canvas, theme-aware, explicit `canvas_polarity` metadata |
| Appearance | Light (default), Dark, Follow system; the preference is in memory only |
| Result statuses | `ok`, `uncertain`, `invalid_input`, `error` |
| Result contract | Category-owned rendering; the shared layer requires neither an integer prediction nor a confidence score |
| Confidence display | The percentage is not shown; only an accepted digit is displayed |
| Tests | 36 `unittest` checks under `tests/` |
| Runtime user data | `%LOCALAPPDATA%\recogniser\` (logs, WebView2 storage), overridable with an absolute `RECOGNISER_DATA_DIR` |
| Licence | Apache License 2.0 (`LICENSE`) |
| Git remote | `origin` → `git@github.com:veratic-labs/recogniser-desktop.git` |

**Confirmed.** The application keeps the lower-case name in its window title, its installer metadata, and its own wordmark. The website displays the product name as `Recogniser` (Section 5.1), and model display names keep their established form, for example `recogniser 0 (numbers)`, on the website as well (Section 9.2).

`recogniser 0 (numbers)` in detail, from `PLAN.md` and `README.md`:

| Property | Value |
| --- | --- |
| Recognition task | Single handwritten digit classification, 0–9 |
| Architecture | Multilayer perceptron, linear layers 784 → 128 → 64 → 10, ReLU after the first two layers |
| Training dataset | MNIST |
| Training condition | `transforms.ToTensor()` only; no additional normalisation |
| Input dimensions | 28 × 28 grayscale, `float32` in `[0, 1]`, flattened to `(1, 784)` |
| ONNX interface | Input `input` `tensor(float)` `(1, 784)`; output `output` `tensor(float)` `(1, 10)` logits |
| Result policy | Softmax confidence with a 0.90 acceptance threshold; lower scores hide the candidate digit |
| Resource directory | `models/0-numbers/` (`model_0_numbers.onnx`, `model_0_numbers.py`) |
| Evaluation results | **None recorded.** No accuracy figure or benchmark exists in the repository. |

### 3.2 Verified packaging and release facts

| Item | Verified state |
| --- | --- |
| Bundle | PyInstaller onedir: `dist\recogniser\recogniser.exe` plus `_internal\` |
| Installer | Inno Setup 7.1.1: `dist\installer\recogniser-1.0.0-setup.exe` plus `.sha256` |
| Local build version | `packaging/version.txt` → `1.0.0`. This is the version of the build in the working tree, not a statement that a release is published; see Section 3.7 |
| Installer metadata | `AppVerName` `recogniser 1.0.0`, `AppId {76658801-C6D0-4BEF-BCF2-2093DB21D42E}` |
| Install scope | Per-user, `PrivilegesRequired=lowest`, installs to `%LOCALAPPDATA%\Programs\recogniser` |
| Architecture | Windows x64 only; `ArchitecturesAllowed=x64compatible and not arm64` |
| Verified tested platform | Windows 11 x64, on one machine (`PACKAGING_PLAN.md`; `README.md` records that only that machine has been tested) |
| Documented target platform | Windows 10 x64 and Windows 11 x64, from the prerequisite table in `docs/INSTALL.md` ("Windows 10 or 11, x64"). Windows 10 x64 is an intended, documented target; no compatibility testing has been performed on it. Windows on ARM and 32-bit Windows are excluded by `ArchitecturesAllowed` |
| Prerequisites | Microsoft Edge WebView2 Runtime; Microsoft Visual C++ 2015–2022 Redistributable (x64); .NET Framework 4.8 (ships with supported Windows) |
| Code signing | Not signed; SmartScreen may warn on first run |
| Automatic updates | None; a newer version is installed by running a newer setup file |
| Distribution mechanism | None yet. `dist\` is Git-ignored ("a bundle is an output, not a deliverable to commit"), and no GitHub Release has been published from this repository as part of the accepted work |
| Bundle contents | 239 files, 97.0 MB; `datas` lists only `frontend\` and the two explicit `models\0-numbers\` files |

**Verified for website isolation:** `packaging/recogniser.spec` lists `datas` explicitly and excludes `tkinter`, `pytest`, `_pytest`, and `tests`. A `website/` directory is therefore not copied into the bundle by packaging as it stands, and no Python module imports it.

### 3.3 Verified repository layout

```text
recogniser/                       (project root; also the Git repository root)
  .gitignore
  AGENTS.md
  LICENSE
  PACKAGING_PLAN.md
  PLAN.md
  README.md
  requirements.txt
  backend/
    __init__.py
    api.py
    diagnostics.py
    main.py
    model_registry.py
    paths.py
    adapters/
      __init__.py
      numbers.py
  frontend/
    index.html
    css/style.css, css/themes.css
    js/bridge.js, js/main.js, js/settings.js
    categories/numbers.js
  models/
    0-numbers/
      model_0_numbers.onnx
      model_0_numbers.py
  packaging/
    build.ps1, launcher.py, prepare_build.py, recogniser.iss, recogniser.spec, version.txt
    assets/recogniser.ico
  tests/
    __init__.py
    test_paths_and_diagnostics.py
    test_registry_and_api.py
  docs/
    BUILDING.md
    INSTALL.md
  images/
    icon.png
  build/     (ignored: PyInstaller work directory and bundle manifest)
  dist/      (ignored: frozen bundle and compiled installer)
  .tmp/      (ignored: scratch space and logs)
  venv/      (ignored)
```

There is no `website/`, no `.github/`, no `package.json`, no Node toolchain, and no static-site generator anywhere in the repository.

### 3.4 Model metadata the website needs versus what the application exposes

This is the most important integration fact in the plan. The desktop registry is authoritative for identity and presentation, but it does not carry the metadata a product site needs.

| Field the website wants | Available from `backend/model_registry.py`? | Notes |
| --- | --- | --- |
| Stable model ID | Yes — `id` (`numbers-0`) | Reuse verbatim; never renumber |
| Display name | Yes — `display_name` (`recogniser 0 (numbers)`) | Reuse verbatim |
| Series number | Yes — `series` (`0`) | Display metadata only; never an ordering key |
| Category | Yes — `category_id` (`numbers`) | Descriptive metadata only; must not shape navigation |
| Short description | Yes — `description` | Application wording, usable as a base |
| Usage instructions | Yes — `instructions` | Application wording |
| Input label | Yes — `input_label` (`28 × 28`) | |
| Architecture | No | Only implied by prose ("small multilayer perceptron") |
| Training dataset | No | Only implied by prose ("Trained on MNIST") |
| Input dimensions and format | Partially | `input_label` only; the full contract is in `PLAN.md` |
| Supported input modes | Indirectly | Owned by the category, not the model |
| Publication or release date | **No** | No date exists anywhere in the registry |
| Model version | **No** | No model-level version exists |
| Evaluation results | **No** | No accuracy or benchmark is recorded |
| Limitations | No | Recorded only as prose in `README.md` and `PLAN.md` |
| Visual example | No | No model image exists |

**Confirmed.** The website keeps its own model metadata. It copies identity fields from the registry (verified by hand at publication time) and adds website-owned descriptive fields that the application does not need. The website must never require a registry change, an adapter change, or an inference change to publish a model page, and the desktop application's category-based architecture stays unchanged.

### 3.5 Differences between the planning documents and the working tree

Recorded rather than resolved, because resolving them is outside this planning task.

| Topic | Planning document says | Working tree shows |
| --- | --- | --- |
| Agent-instructions filename | "maintained separately in `AGENT.md`" (`PLAN.md` §7.2 and §10) | The file is `AGENTS.md` |
| Project layout | `PLAN.md` §7.2 lists `frontend/`, `backend/`, `models/`, `requirements.txt` and describes `frontend/categories/` as a pending rename | `frontend/categories/numbers.js` exists; `packaging/`, `docs/`, `images/`, `tests/`, `PACKAGING_PLAN.md`, `AGENTS.md`, and `LICENSE` exist and are absent from that layout |
| Backend modules | `PLAN.md` §7.1 and §7.2 describe `main.py`, `api.py`, `model_registry.py`, `adapters/` | `backend/paths.py` and `backend/diagnostics.py` also exist (added by packaging) |
| Installer packaging | `PLAN.md` §9 lists installer packaging as outside the first release | Packaging stages 1–6 are accepted and committed, and a `1.0.0` per-user Windows x64 installer was built and installed by the user |
| Target platforms | `PLAN.md` §10 lists "Windows first versus additional desktop systems" as undecided | Windows x64 is the only architecture built. Windows 11 x64 is the only tested platform; Windows 10 x64 is a documented target in `docs/INSTALL.md` and untested |
| Test count | `PLAN.md` §8 records 13 checks | The suite now runs 36 checks, including paths and diagnostics |
| Application version | No version is recorded in `PLAN.md` | `packaging/version.txt` = `1.0.0`; the installer reports `recogniser 1.0.0` |
| Release publication | Nothing describes publishing | Nothing is published: `dist/` is ignored and no GitHub Release exists from this work |

**Confirmed.** The website represents the working tree, not the stale parts of `PLAN.md`, and it may not present anything above as released unless it is released.

### 3.6 Claims the website must not make

**Confirmed.** Until the user supplies verified evidence, the website must not state or imply:

- Any accuracy, precision, recall, error rate, benchmark comparison, or "state of the art" claim.
- A model version number, a model publication date, or a model changelog.
- Tested compatibility with macOS, Linux, ARM64, 32-bit Windows, or Windows 10. Windows 10 x64 may appear only as a documented target, phrased so it cannot be read as tested (Section 5.5.1); macOS, Linux, ARM64, and 32-bit Windows may not appear at all.
- Code signing, automatic updates, a portable build, a store listing, or an installer for a release that has not been published.
- A released version number, a release date, or an enabled download control for a build that is not published as a release (Section 3.7).
- More models or categories than are registered and released.
- Any screenshot the user has not supplied or approved.

### 3.7 Application version versus published release

**Confirmed.** v0.1 conflated two different facts. They are separate, and no rule requires them to agree.

| Source | Records | Authority | May lead or lag the other |
| --- | --- | --- | --- |
| `packaging/version.txt` | The version of the application build in the current tree, and the version stamped into a bundle or installer built from it | The desktop application's build configuration | Yes. Development can move to `1.1.0` while `1.0.0` is still the only published release |
| `website/data/releases.json` | The application versions that have actually been published, with their verified dates and distribution information | The website's release record | Yes. It changes when a release is published, not when a version is bumped |

**Confirmed** consequences:

1. The website's *current release* is the latest publicly released version recorded in `releases.json`. It is not, and must never be assumed to be, the value in `packaging/version.txt`.
2. No consistency requirement makes the two values equal. A difference between them is normal during development and is not an error, a warning, or a failed check.
3. When a release is published, its entry must match that release's published assets: the version in the installer filename and `AppVerName`, the publication date, and the uploaded asset URLs. At that moment it also equals the `packaging/version.txt` value the build was produced from. That equality is a property of publication, not an invariant of every later commit.
4. The website may represent the absence of a public release. Until a release is published it shows the no-public-release state (Section 5.5.2), displaying no version as if it were released and no download control that leads nowhere.
5. `releases.json` records only published releases. A version bumped in `packaging/version.txt` is not added to it until it is published.

## 4. Confirmed requirements

The following decisions are already made and must not be reopened during implementation.

**Repository and structure**

1. The website lives in the existing desktop application repository. No separate website repository is created.
2. All website implementation files live under `website/` in the project root; `WEBPLAN.md` sits beside `PLAN.md` in the project root.
3. The desktop application's `frontend/` is not reused, copied, or modified as the website. Existing application files are not moved.
4. No runtime dependency between the website and the desktop application is introduced.

**Pages and navigation**

5. The website contains four sections: Home, Models, Updates, and Download.
6. The shared navigation includes an external link to the project's GitHub repository.
7. The header and footer are consistent across the website.

**Models**

8. Models are presented together in one unified catalogue; there is no category-based navigation, grouping, filtering, or category-specific listing page.
9. Recently released or updated models are displayed first, ordered by model publication or latest release date — never by model series number.
10. Each listed model has its own detail page, and adding a model does not change the catalogue layout or shared navigation.
11. The display-name convention `recogniser <series> (<type>)` is preserved, series numbers stay explicitly assigned, and stable IDs are independent of display names and display order.
12. Category or task type may appear only as descriptive model metadata.

**Updates**

13. Updates are published as a listing plus individual articles, in reverse chronological order, with publication dates, titles, summaries, and type labels.
14. Historical updates remain accessible after newer ones are published.

**Download**

15. A dedicated download page presents the current release, supported platform, version, installer link, and prerequisites, and links to previous releases and the GitHub repository.
16. Every download action across the website refers to the same authoritative current-release information.

**Design**

17. White background and black primary text, with neutral grey for secondary text.
18. Light appearance only: no dark mode, no theme switcher, no dark-mode tokens.
19. Minimal, restrained visual style: clear typography, generous whitespace, subtle borders, consistent spacing and corner radii, simple buttons and navigation, responsive layouts.

**Technology and hosting**

20. The website is a lightweight static site built with HTML, CSS, JavaScript, and static content files.
21. No frontend framework, backend server, database, build system, or new dependency is introduced without explicit approval.
22. GitHub Pages is the hosting platform, deploying only the website content from the existing repository.
23. The website must not require Python, pywebview, ONNX Runtime, any desktop dependency, or a running local or remote backend.

**Content integrity**

24. Only released models and verified release information are presented: no placeholder models, invented dates, invented versions, invented accuracy figures, or fabricated screenshots.
25. The website must not require changes to the category registry, model adapters, or inference code.

**Confirmed at the v0.2 review.** After reviewing v0.1 the user confirmed the following. They are decisions, not proposals, and implementation must not reopen them.

26. English is the initial and only website language. No other language is prepared, and no localisation mechanism is added.
27. The visual system is the proposed white-background, black-text one, using installed system fonts only.
28. The four main sections are Home, Models, Updates, and Download.
29. The model catalogue stays unified, ordered newest first by date.
30. The six-milestone sequence M1–M6 stands as written in Section 10.
31. Content lives in JSON files read with `fetch`.
32. Model and article detail pages use the shared templates `models/model.html?id=` and `updates/article.html?slug=`.
33. Local preview through a static HTTP server is acceptable. Direct `file://` preview is not required and no mechanism is added for it.
34. The Python content consistency checker is retained as a development-only tool. It never ships in the published artifact and is never needed to build or serve the site.
35. GitHub Releases is the distribution mechanism for application installers.
36. GitHub Actions deploys the dedicated `website/` directory to GitHub Pages.
37. The footer carries GitHub and licence information.
38. The project `README.md` gains a link to the website once it is published.
39. Application screenshots will be supplied by the user later; while they are missing the preview section is omitted.
40. Unknown release dates, model publication dates, model versions, and evaluation results stay absent or `null` until verified.
41. The final site URL and any custom domain are decided during the deployment stage (M6), not before.
42. Missing screenshots, missing evaluation results, and unpublished installer URLs are not blockers for starting M1.

### 4.1 Where the v0.2 decisions apply

**Confirmed.** Each decision is implemented by a named part of the site, so a milestone report can show it was honoured.

| Decision | Recorded in | Implemented by |
| --- | --- | --- |
| English only | Item 26 | Every page; no language switcher, no locale files |
| White background, black text, system fonts | Item 27; Section 6 | `assets/css/styles.css` tokens and font stack |
| Four sections | Item 28; Section 5.1 | Header and footer on all seven pages |
| Unified catalogue, newest first | Item 29; Sections 5.3, 9.6 | `assets/js/models.js` ordering |
| Six milestones | Item 30; Section 10 | Milestone reports |
| JSON content through `fetch` | Item 31; Sections 7.4, 9.1 | `assets/js/site.js` fetch helper |
| Shared detail templates | Item 32; Section 5.6 | `models/model.html`, `updates/article.html` |
| Static HTTP server for preview | Item 33; Section 7.4 | `python -m http.server 8000 --directory website` |
| Development-only checker | Item 34; Sections 9.7, 12.2 | `website/tools/check_content.py`, excluded from the artifact |
| GitHub Releases distribution | Item 35; Sections 5.5, 9.4 | Download page installer and checksum links |
| Actions deployment of `website/` | Item 36; Section 12 | `.github/workflows/pages.yml` |
| Footer GitHub and licence | Item 37; Section 5.1 | Header and footer block |
| `README.md` site link | Item 38; Sections 10 (M6), 11.6 | Project `README.md`, after publication |
| Screenshots supplied later | Item 39; Section 5.2 | Home preview section, omitted until supplied |
| Absent-until-verified data | Item 40; Sections 3.6, 9.2, 9.4 | Omitted or `null` fields |
| Site URL and custom domain at M6 | Item 41; Sections 12.3, 14 | Deployment step and `404.html` |

### 4.2 What is still a proposal

**Confirmed.** The following remain recommendations, because accepting the architecture in principle does not settle them. Implementation presents them as proposals and the user reviews them at the milestone where they first appear: the concrete CSS token values and type scale (Section 6), the card and detail-page layout details (Section 5.3), the exact field names in the content files (Sections 9.2–9.4, within the accepted content approach), the accessibility details in Section 7.5, the `404.html` arrangement in Section 12.3, the exact contents of the workflow file in Section 12.2, and any visual refinement after the user has seen the pages (Section 14, item 7).

## 5. Website information architecture

### 5.1 Shared navigation and footer

**Confirmed.** The header is present on every page and contains, in this order:

| Element | Behaviour |
| --- | --- |
| Logo and wordmark `Recogniser` | The application icon, copied unchanged to `assets/images/icon.png`, at navigation size immediately left of the wordmark with its aspect ratio preserved; the pair is a single link to Home |
| Home | Internal link |
| Models | Internal link |
| Updates | Internal link |
| Download | Internal link |
| GitHub | External link to the repository, clearly marked as leaving the site |

**Proposal.** The active section's item is marked with `aria-current="page"` and a heavier weight, and Download is the only navigation item styled as a button, which emphasises the primary path without becoming promotional. On narrow viewports the navigation wraps to a second line instead of becoming a hamburger menu: four links plus GitHub fit on two lines at 360 px, and a menu would add JavaScript state, focus management, and testing for no functional gain.

**Confirmed.** The footer is present on every page and contains:

| Element | Notes |
| --- | --- |
| Product line | `Recogniser` with its one-sentence description |
| Section links | Home, Models, Updates, Download |
| Project links | GitHub repository and the licence file (`LICENSE`), both as plain links |
| Licence note | "Apache License 2.0" as plain text |

**Confirmed.** GitHub and licence information appear in the footer of every page (Section 4, item 37).

**Proposal.** The footer shows no version number, build hash, publication date, or analytics snippet.

### 5.2 Home

**Confirmed.** The homepage is a minimal product landing page focused on two actions: download the application and explore the models. It does not repeat the capability statements, feature lists, or platform detail that belong to the Download and Models pages. Content order:

1. Shared header, including the logo and wordmark.
2. Hero: `Recogniser` as the page's single `<h1>`, one concise description sentence, the primary Download action, and the secondary Explore models action.
3. Desktop application preview using real screenshots supplied by the user; omitted until they are supplied.
4. Compact latest-models block.
5. Compact latest-updates block.
6. Shared footer.

**Confirmed.** The hero is the primary focus of the page: it carries the only `<h1>` and the two actions, and the compact blocks below are separated from it by whitespace and the shared 1 px rule. No introductory section, capability list, or second product explanation appears on the homepage.

**Confirmed.** The latest-models block, the latest-updates block, and the download action all read from the same shared content sources as the Models, Updates, and Download pages. None of those three blocks is maintained separately for the homepage.

**Proposal** for each block:

| Block | Content | Source |
| --- | --- | --- |
| Product description | One sentence: a minimal desktop application for trying trained neural networks on your own input, starting with handwritten digits | Static page copy |
| Primary action | "Download"; links to `download/` rather than straight to an installer file, and shows the current published version as small secondary text (for example `1.0.0`), which is omitted while no public release is recorded | `data/releases.json`, the entry flagged `current` |
| Secondary action | "Explore models" → `models/` | Static link |
| Application preview | One or more user-supplied screenshots with short captions; omitted entirely until supplied | `assets/images/screenshots/` plus captions in page copy |
| Latest models | The newest three models, using the same card component as the Models page | `data/models.json` |
| Latest updates | The newest three updates with type label, date, and title | `data/updates.json` |

**Proposal.** Each compact block shows a heading, a link to its full listing ("All models", "All updates"), and the three newest entries. It reuses the card and row components of the listing pages rather than introducing a homepage-only layout.

**Confirmed.** The homepage carries one description sentence only. It is drawn from the verified description in Section 3.1 and makes no capability claim the Download or Models pages do not also make.

**Confirmed.** Screenshots are supplied or approved by the user. Until they exist, the preview section is omitted: no placeholder image, mock-up, browser-drawn approximation, or "screenshot coming soon" box is rendered.

### 5.3 Models

**Confirmed.** One unified catalogue. Every released model appears together on a single listing page, ordered by publication or latest-update date, newest first. There is no category navigation, no grouping, no filters, no separate section per task, no search, and no placeholder entry for an unreleased model.

**Confirmed** model summary card contents:

- Model display name (`recogniser 0 (numbers)`).
- Short description.
- Latest release or update date, only when verified.
- Neural network architecture.
- A relevant visual example, where one exists.
- A link to the model detail page.

**Confirmed** model detail page contents, as far as verified information exists:

- Model display name.
- Recognition task and capabilities.
- Neural network architecture.
- Training dataset.
- Supported input methods.
- Input dimensions.
- Evaluation results, where verified.
- Model version and release information, where available.
- Relevant limitations.
- Related updates.

**Proposal** for the detail page structure: a heading block (display name, task, one-paragraph description, and a date badge only when a verified date exists), a "Specification" definition list (architecture, dataset, input, output, result policy), a "Limitations" list, a "Related updates" list of the update articles that reference the model ID, and a "Back to all models" link. Absent fields are omitted rather than rendered as `—` or "unknown", so an incomplete record never looks like a broken page.

**Confirmed.** The model structure must not assume that every model recognises handwritten digits, uses 28 × 28 input, uses an MLP, or returns the same result format. Cards and detail pages render whatever fields the metadata provides, and the layout must accommodate an MLP, a CNN, or another architecture without structural change.

**Confirmed.** The Models page presents the models themselves. Announcements about new models belong to Updates and may link to the model detail page.

### 5.4 Updates

**Confirmed.** The Updates section supports three update types: application updates, model releases and updates, and general project news. It consists of a listing page and individual article pages, ordered newest first, with publication dates, titles, summaries, and type labels. The listing has no filtering and no search.

**Proposal.**

| Element | Detail |
| --- | --- |
| Listing row | Type label, date, title, one-line summary; the whole row links to the article |
| Type labels | `Application`, `Model`, `Project` — exactly these three, fixed in the renderer |
| Article page | Title, type label, date, body blocks, then "Related" links to models and releases when present, then "All updates" |
| Homepage block | The newest three updates, using the same data and the same labels as the listing |
| Ordering | By publication date, newest first |

**Confirmed.** Publishing an update must not require duplicating its content on the homepage. Model announcements and model detail pages have different responsibilities: the detail page describes the model as it is now, while the article records what changed at a particular time. Historical articles stay accessible when newer versions ship.

### 5.5 Download

**Confirmed.** The Download page provides:

- The latest publicly released desktop application version, or an explicit statement that no public release exists yet.
- Supported operating systems and architectures, distinguishing the verified tested platform from documented targets.
- Application version, when a release is published.
- Release date, where verified.
- Installer download link, when a published asset exists.
- System requirements, where verified.
- A link to the corresponding release notes, only when that article exists.
- Access to previous releases.
- A link to the GitHub repository.

**Proposal** for the page layout:

1. Current release block: version as a heading (`Recogniser 1.0.0`), the platform wording from Section 5.5.1, the primary installer button, the `.sha256` link beside it, the release date when verified, and a note that the installer is unsigned so SmartScreen may warn.
2. "Platforms" block stating the tested platform and the documented target separately, and stating that Windows on ARM and 32-bit Windows are not supported.
3. "System requirements" list: Microsoft Edge WebView2 Runtime; Visual C++ 2015–2022 x64 redistributable; no Python required.
4. "Install notes" list: per-user install under `%LOCALAPPDATA%\Programs\recogniser`, Start-menu shortcut, data under `%LOCALAPPDATA%\recogniser`, no automatic updates.
5. "Previous releases" link to the GitHub Releases page rather than a second catalogue maintained on the site.
6. "Verify your download" block describing the SHA-256 comparison.

**Confirmed.** GitHub Releases is the distribution mechanism for installers (Section 4, item 35), and previous releases are reached through GitHub Releases rather than through a historical download catalogue maintained on the site.

**Confirmed.** The page must never advertise an installer, release, or operating-system build that has not been verified to exist.

#### 5.5.1 Platform wording

**Confirmed.** Every platform statement separates two different facts. The same wording is used on the Download page, on the homepage, in any update article, and in the release metadata.

| Fact | Wording the site uses | Wording the site must not use |
| --- | --- | --- |
| Verified tested platform | "Windows 11 x64 — tested" | "supports Windows 10 and 11", "Windows 10/11" |
| Documented target | "Windows 10 x64 is a documented target; compatibility has not been tested" | "works on Windows 10", "compatible with Windows 10" |
| Excluded | "Windows on ARM and 32-bit Windows are not supported" | Any macOS, Linux, ARM, or 32-bit build or download |

The wording is grounded in `docs/INSTALL.md`, whose prerequisite table lists "Windows 10 or 11, x64", and in `PACKAGING_PLAN.md` and `README.md`, which record that only one Windows 11 x64 machine has been tested. No other platform, and no other claim about Windows 10, may be added.

#### 5.5.2 Release states

**Confirmed.** The Download page, the homepage download action, and every other download control render exactly one of three states, selected from `releases.json` (Section 9.4).

| State | When it applies | What renders |
| --- | --- | --- |
| No public release | `releases.json` is empty, or no entry is flagged `current` | A "No public release yet" block with the platform wording from Section 5.5.1 and the requirements list; **no version number**, no release date, no enabled download control, no release-notes link; a link to GitHub Releases |
| Published, assets not yet recorded | The `current` entry exists but `installer` is `null` | Version, platform wording, and the date when verified; the download control is replaced by a disabled control reading "Installer not published yet" beside a link to GitHub Releases; no release-notes link unless `notesSlug` resolves |
| Published with assets | The `current` entry has a verified `installer` URL | Version, platform wording, verified date, enabled installer and `.sha256` links, and a release-notes link only when `notesSlug` resolves to an existing article (Section 9.4) |

**Confirmed.** No state links to a file that does not exist, and no state presents a version from `packaging/version.txt` as though it were released (Section 3.7).

### 5.6 URL structure

**Confirmed.** These pages, files, and URL patterns are the approved structure (Section 4, item 32), served from a GitHub Pages project site with a `/recogniser-desktop/` prefix:

| Page | File | URL (project site) |
| --- | --- | --- |
| Home | `website/index.html` | `/` |
| Models listing | `website/models/index.html` | `/models/` |
| Model detail | `website/models/model.html?id=numbers-0` | `/models/model.html?id=numbers-0` |
| Updates listing | `website/updates/index.html` | `/updates/` |
| Update article | `website/updates/article.html?slug=<slug>` | `/updates/article.html?slug=<slug>` |
| Download | `website/download/index.html` | `/download/` |
| Site error page | `website/404.html` | served by GitHub Pages for unknown paths |

Rationale for one template page with a query parameter instead of one HTML file per model or per article: the site stays build-free, adding a model or an article creates no new HTML file, and the shared layout is defined once. The cost, recorded in Section 7.4, is that detail content is rendered by JavaScript.

**Confirmed.** Every page is reachable by direct navigation. There is no client-side router, no History API rewriting, and no server rewrite rule, so a shared link always works without JavaScript-dependent routing.

## 6. Visual design direction

**Confirmed** constraints:

- White page background; black primary text; neutral grey for secondary text and borders.
- Light appearance only. No dark theme, no `prefers-color-scheme` switching, no theme tokens.
- Minimal and restrained: clear typographic hierarchy, generous whitespace, subtle borders, consistent spacing and corner radii, simple buttons and navigation, responsive behaviour.
- Installed system fonts only; no web font download and no external font host (Section 4, item 27).
- One image only: the application icon, used as the header logo at navigation size with its aspect ratio preserved (Section 5.1). No illustration, icon set, decorative image, or stock photograph is added.

**Proposal** for the concrete system, expressed as CSS custom properties in one `styles.css`:

| Token | Value | Purpose |
| --- | --- | --- |
| `--bg` | `#ffffff` | Page background |
| `--surface` | `#ffffff` with `--border` | Cards, table rows, release panel |
| `--text` | `#0a0a0a` | Primary text and headings |
| `--text-muted` | `#5c5c5c` | Secondary text, metadata, captions |
| `--border` | `#e4e4e4` | Dividers, card borders, table rules |
| `--accent` | `#0a0a0a` | Primary button background; text colour on invert |
| `--radius` | `6px` (cards), `4px` (buttons, labels) | Corner radii |
| `--space` | 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 px scale | Spacing |
| `--measure` | `68ch` | Maximum text column width |
| `--container` | `1080px` | Page container width |

**Proposal** for behaviour:

- Font stack from installed system fonts only, with no download and no external host. **Confirmed:** system fonts only. **Proposal:** the stack `-apple-system, "Segoe UI", system-ui, Roboto, Helvetica, Arial, sans-serif`.
- One subtle accent border or background only where it separates a card from the page; no shadows, no gradients, no illustrations, no icon set.
- Buttons: solid black on white text for the primary action, white on black border for secondary actions, both with visible `:focus-visible` outlines.
- Type labels: small uppercase `letter-spacing` text in grey, not coloured badges.
- Sections separated by whitespace and a 1 px rule rather than by alternating background colours.
- Responsive: single column below 720 px, two-column card grid from 720 px, three-column card grid from 1000 px. Cards stack rather than scroll horizontally.
- Motion limited to a `100ms`–`150ms` background or border transition on interactive elements; no entrance animations.
- Respect `prefers-reduced-motion` by removing those transitions.
- Contrast: text meets WCAG AA against white, and layout remains usable at 200 % zoom.

**Confirmed.** The website's visual design is independent of the desktop application's `frontend/css/`; no application stylesheet is imported, and the website does not attempt to reproduce the application's dark theme.

## 7. Technical architecture

### 7.1 Fixed technical constraints

**Confirmed** by the task and by Section 4:

- Static HTML, CSS, and JavaScript with static content files. No framework, no bundler, no transpiler, no package-manager step, no Node toolchain.
- No backend, no database, no server-side rendering, and no runtime API call other than fetching the site's own content files.
- No external CDN, no web fonts, no analytics, and no third-party script.
- No build step: every served file is a committed file, byte for byte. The deployment selects a subset of `website/` and transforms nothing (Section 12.2).
- Served by GitHub Pages as a project site, so every URL lives under a sub-path such as `/recogniser-desktop/`.

### 7.2 Consequences of having no build step

A build-free site cannot share a layout through an include mechanism, so four decisions follow.

| Need | Approach | Why not the alternative |
| --- | --- | --- |
| Shared header and footer | Written literally into each of the seven HTML pages | JavaScript injection would leave every page without navigation when scripting is unavailable and would flash an unstyled bar before it ran; seven copies of roughly thirty lines cost less than that failure mode, and the header changes rarely |
| Shared markup for cards and rows | Rendered by small shared functions in `site.js` | Copying card markup into every page would make "add a model" an HTML edit, which Section 2 forbids |
| Page-specific styling | One CSS file with a few block classes | Per-page stylesheets would duplicate the reset, tokens, and typography |
| Shared page copy | None — copy lives in the page it belongs to | A content file for prose would add indirection without removing an edit |

**Confirmed.** The header and footer markup is identical apart from the active-section marker, so a navigation change is seven small edits in one commit, and the consistency check in Section 9.7 detects drift.

### 7.3 Page behaviour

**Proposal** for what each page loads and renders:

| Page | Static HTML contains | `site.js` adds |
| --- | --- | --- |
| Home | Header, product intro, capability list, section headings, footer | Current version under the download button; three newest model cards; three newest updates |
| Models listing | Header, page title, intro, empty list container, footer | Model cards from `data/models.json`, sorted by date |
| Model detail | Header, page title placeholder, empty detail container, footer | Full record for the requested `id`, or a "model not found" state |
| Updates listing | Header, page title, intro, empty list container, footer | Update rows from `data/updates.json`, sorted by date |
| Update article | Header, empty article container, footer | Full article for the requested `slug`, or an "article not found" state |
| Download | Header, requirements list, install notes, verify block, footer | Version, platform wording, date, installer and checksum links when a published release exists, or the state described in Section 5.5.2 |

**Confirmed.** Verified and stable content — product copy, capability list, requirements, install notes — is written directly in HTML rather than in a content file, so each page is useful and readable without JavaScript apart from its data-driven regions.

**Confirmed.** Every data-driven region renders an explicit empty or error state: a listing with no entries shows "No models published yet.", an unknown `id` or `slug` shows a short "not found" message with a link back to the listing, and a failed content fetch shows "Content could not be loaded." with a link to the repository. No region is left blank on failure.

### 7.4 Paths, base path, and local preview

**Confirmed.** All internal links and asset references are relative:

- From `index.html`: `models/`, `updates/`, `download/`, `assets/css/styles.css`, `assets/js/site.js`.
- From `models/index.html`, `updates/index.html`, and `download/index.html`: `../assets/...`, `../models/`, `../index.html`.
- From `models/model.html`: `model.html?id=...` for another model, data fetched from `../data/models.json`.

**Confirmed.** No leading-slash URLs (`/assets/...`) and no absolute site origin, so the same files work at `https://<user>.github.io/recogniser-desktop/`, at a project path of any name, and on `localhost` during preview. The single exception is `404.html`, which must use root-absolute URLs because GitHub Pages serves it at an arbitrary path depth (Section 12.3).

**Proposal.** Content is fetched with `fetch('../data/models.json')` relative to the current document, so a template page works under either base path with no configuration, and a failed fetch becomes the rendered error state above.

**Confirmed limitation.** `fetch` on a `file://` URL is blocked by the browser's origin rules, so opening `website/index.html` straight from disk would show only the static content plus the "Content could not be loaded." states. That is why preview uses a server.

**Confirmed.** Local preview through a static HTTP server is the accepted workflow: `python -m http.server 8000 --directory website` from the project root, using the existing virtual environment (Section 4, item 33). Direct `file://` preview is not required, no JavaScript-data fallback is added for it, and the JSON-plus-`fetch` decision is settled (Section 4, item 31). The server is a development convenience only; the deployed site requires no Python.

### 7.5 Accessibility baseline

**Proposal.** The site holds to a plain HTML baseline:

- One `<h1>` per page and headings in document order.
- A skip link to the main content as the first focusable element.
- Semantic landmarks: `header`, `nav`, `main`, `footer`.
- Descriptive `alt` text for every screenshot, supplied or approved with the image.
- Visible focus outlines, never `outline: none` without a replacement.
- Link text that names its destination, with enough surrounding text that "Download" and "GitHub" links are unambiguous out of context.
- External links marked with visually hidden text, and `rel="noopener"` wherever `target="_blank"` is used.
- Dates displayed unambiguously, for example `1 December 2026` rather than `12/01/2026`, with the machine-readable value in a `datetime` attribute.

## 8. Directory structure

**Confirmed.** Everything the website needs sits under `website/`. Nothing outside `website/` changes except three files: `WEBPLAN.md` (this document), one link in the project `README.md` (Section 4, item 38), and the deployment workflow in Section 12 (Section 4, item 36).

```text
website/
  README.md                     local preview and content-maintenance checklist
  index.html                    Home
  models/
    index.html                  Models listing (unified catalogue)
    model.html                  Model detail template (?id=)
  updates/
    index.html                  Updates listing
    article.html                Update article template (?slug=)
  download/
    index.html                  Download
  404.html                      Not-found page for GitHub Pages
  assets/
    css/
      styles.css                resets, tokens, typography, layout, components
    js/
      site.js                   shared helpers, formatting, card/row renderers
      models.js                 listing + detail rendering
      updates.js                listing + article rendering
      download.js               current-release rendering
    images/
      icon.png                  site logo, copied unchanged from images/icon.png at the project root
      screenshots/              user-supplied, approved application screenshots
      models/                   per-model visual examples, where they exist
      favicon.ico or favicon.svg
  data/
    models.json                 single source of truth for models
    updates.json                single source of truth for update articles
    releases.json               single source of truth for application releases
  tools/
    check_content.py            development-only checker (Section 9.7); excluded from the deployed artifact
  .nojekyll                     bypass Jekyll processing on GitHub Pages
```

**Confirmed.** `tools/` and `README.md` are development-only. They are committed alongside the site but excluded from the published artifact by the deployment staging step in Section 12.2, so "never served" is an arrangement made by the workflow, not an assumption about what the host does.

**Confirmed** naming rules:

- `website/` is lower case and singular, matching `frontend/`, `backend/`, `models/`, `docs/`.
- Page files are lower case; directory indexes are always `index.html`.
- Only two HTML files accept a query parameter: `models/model.html` and `updates/article.html`.
- Assets are grouped by type, not by page.
- Image filenames are lower case, hyphenated, and descriptive (`numbers-0-drawing-result.png`), never `screenshot1.png`.
- No `_`-prefixed directories except `.nojekyll`, because GitHub Pages' Jekyll step ignores them; `assets/` is deliberately not named `_assets/`.
- `404.html` is the only file that uses root-absolute URLs (Section 12.3), because GitHub Pages can serve it at any path depth.

**Confirmed.** No build output directory exists, so there is nothing to ignore; the site is served from `website/` exactly as committed.

## 9. Content and metadata organisation

### 9.1 Principle

**Confirmed.** Model data, update articles, and release information are each held in exactly one content file. Pages read those files and never repeat their values. Adding a model, publishing an update, or shipping a new version edits one file and adds assets; it never edits layout, navigation, or a second copy of the same fact.

**Confirmed.** Three JSON files under `website/data/`, read with `fetch` (Section 4, item 31), each an array of objects ordered anywhere (the renderer sorts by date, newest first), with ISO-8601 `YYYY-MM-DD` date strings and stable `id` or `slug` values that never change once published.

### 9.2 `data/models.json`

**Proposal.**

```json
[
  {
    "id": "numbers-0",
    "series": 0,
    "name": "recogniser 0 (numbers)",
    "category": "Numbers",
    "categoryId": "numbers",
    "published": null,
    "updated": null,
    "task": "Single handwritten digit recognition, 0 to 9",
    "summary": "A small baseline network that recognises one handwritten digit from an image or a drawing.",
    "architecture": "Multilayer perceptron: 784 to 128 to 64 to 10, ReLU after the first two layers",
    "dataset": "MNIST",
    "inputs": ["Uploaded image (PNG or JPEG)", "Freehand drawing on a canvas"],
    "inputSize": "28 x 28 grayscale, normalised to 0-1",
    "output": "Ten class scores, one per digit",
    "resultPolicy": "The digit is shown only when the confidence reaches 0.90",
    "evaluation": [],
    "limitations": [
      "One digit per image",
      "Digit shapes unlike the training set may be rejected",
      "Handwritten digits only; no other symbol sets"
    ],
    "image": null
  }
]
```

**Confirmed** field rules:

| Field | Rule |
| --- | --- |
| `id` | Must equal the registry `id`; never renumbered, never reused |
| `series` | Mirrors the registry `series`; display metadata only, never used for sorting |
| `name` | Mirrors the registry `display_name` exactly, including spacing and parentheses |
| `category`, `categoryId` | Descriptive only; they must not create navigation or grouping |
| `published`, `updated` | `null` until a verified date exists; the renderer omits an unknown date and sorts dated entries above undated ones |
| `summary`, `task`, `architecture`, `dataset`, `inputs`, `inputSize`, `output`, `resultPolicy` | Prose, verified against `PLAN.md` and the model's own source; omitted or empty when unknown |
| `evaluation` | Empty until a real measurement exists; a card and detail page with an empty array simply omit the section |
| `limitations` | Prose drawn from `README.md` and `PLAN.md`, never invented |
| `image` | Path under `assets/images/models/`, or `null`; no placeholder image is substituted |

**Confirmed.** Committed content holds real records only. A temporary entry added to prove sorting, rendering, or model extensibility is removed before the milestone is reported complete, and never reaches a commit on `main`.

**Confirmed.** Editing the registry must never be a prerequisite for publishing a model page, and publishing a model page must never change the desktop application.

### 9.3 `data/updates.json`

**Proposal** for the field set. The file starts empty (`[]`) and gains objects only when real articles are published; the record below shows the shape, and its example title does not assert that version `1.0.0` exists.

```json
[
  {
    "slug": "first-public-release",
    "type": "application",
    "title": "recogniser 1.0.0 is available",
    "date": "YYYY-MM-DD",
    "summary": "One sentence shown in the listing and on the homepage.",
    "body": [
      { "type": "paragraph", "text": "..." },
      { "type": "list", "items": ["...", "..."] }
    ],
    "models": ["numbers-0"],
    "release": "1.0.0"
  }
]
```

**Confirmed** field rules:

| Field | Rule |
| --- | --- |
| `slug` | Lower-case, hyphenated, unique, never changed after publication because URLs point at it |
| `type` | One of `application`, `model`, `project`; rendered as `Application`, `Model`, `Project`; no other value is accepted |
| `date` | Real publication date; the article cannot be published without one because ordering and the listing depend on it |
| `summary` | One sentence, plain text, no markup |
| `body` | Array of blocks in a small fixed vocabulary (Section 9.5) |
| `models` | Zero or more model IDs for the "Related" links; validated against `models.json` |
| `release` | Optional; must equal the `version` of an entry in `releases.json`. A value that does not resolve renders no "Related" link and is reported by the checker (Section 9.7) |

**Confirmed.** An update is never deleted when it becomes old. It stays in `updates.json` and the listing keeps showing it, so historical articles stay reachable at their original URLs.

### 9.4 `data/releases.json`

**Confirmed.** This file records published releases only, in the sense defined by Section 3.7. It is not a copy of `packaging/version.txt`, and the two values are not required to agree.

The current file is empty, because no release has been published:

```json
[]
```

**Proposal** for the shape of one entry. The record below is an example: it records no real release and asserts nothing about what has been published.

```json
[
  {
    "version": "1.0.0",
    "date": null,
    "testedPlatforms": ["Windows 11 x64"],
    "targetPlatforms": ["Windows 10 x64", "Windows 11 x64"],
    "installer": null,
    "installerSize": null,
    "sha256": null,
    "sha256Url": null,
    "githubReleaseUrl": "https://github.com/veratic-labs/recogniser-desktop/releases",
    "notesSlug": null,
    "current": true
  }
]
```

**Proposal** for the field rules:

| Field | Rule |
| --- | --- |
| `version` | The version of a published release. When the entry is created it must equal the version in the published installer (`recogniser-<version>-setup.exe`, `AppVerName`) and the `packaging/version.txt` value that build was produced from. It is not required to equal the current `packaging/version.txt` afterwards (Section 3.7) |
| `date` | Verified publication date. Required once `installer` is set; `null` only while the entry records a release whose assets are not yet attached |
| `testedPlatforms` | Fixed strings from the vocabulary in Section 5.5.1. At publication this is `["Windows 11 x64"]` |
| `targetPlatforms` | Documented targets from `docs/INSTALL.md`; `["Windows 10 x64", "Windows 11 x64"]` |
| `installer`, `sha256Url` | Absolute URL of the published asset, or `null`; `null` renders the asset-less state in Section 5.5.2 |
| `installerSize`, `sha256` | From the build output when available; optional |
| `githubReleaseUrl` | The release's page on GitHub; used by the "previous releases" and "GitHub Releases" links |
| `notesSlug` | Slug of an article in `updates.json`, or `null`. A release-notes link is rendered only when the slug resolves to an existing article; a dangling slug renders no link and is a checker error (Section 9.7) |
| `current` | Marks the latest public release. At most one entry carries it; zero entries may carry it, which is the normal state before the first publication |

**Confirmed.** Current-release selection: the entry flagged `current: true`. If no entry carries the flag, the site renders the no-public-release state (Section 5.5.2) and does not fall back to the newest entry, so an unrecorded release can never be presented as current. If more than one entry carries the flag, the flag is a checker error and the affected regions render the content-error state rather than guessing. The Download page, the homepage download action, and every other download link read this same entry, so a release is published with one edit and no page can disagree with another.

**Proposal.** When a new release is published: add the entry with verified data, set `current: true` on it, remove the flag from the previous entry, and keep the previous entry as a record. The "previous releases" link continues to point at GitHub Releases rather than a second list on the site.

**Confirmed.** An entry is added only for a release that exists publicly. A version bumped in `packaging/version.txt` is not recorded until it is published, and no page reads `packaging/version.txt`.

### 9.5 Update body vocabulary

**Confirmed.** Articles use a small fixed set of blocks so that the renderer never needs a Markdown library and content cannot inject markup. **Proposal** for the shape of each block:

| Block | Shape | Renders as |
| --- | --- | --- |
| `paragraph` | `{ "type": "paragraph", "text": "…" }` | `<p>` |
| `heading` | `{ "type": "heading", "text": "…" }` | `<h2>` |
| `list` | `{ "type": "list", "items": ["…"] }` | `<ul>` with `<li>` |
| `image` | `{ "type": "image", "src": "assets/images/…", "alt": "…", "caption": "…" }` | `<figure>` with `<figcaption>` |
| `link` | `{ "type": "link", "text": "View the release on GitHub", "url": "https://github.com/…" }` | `<a>` whose content is the `text` |

**Confirmed.** A link block is written as:

```json
{
    "type": "link",
    "text": "View the release on GitHub",
    "url": "https://github.com/veratic-labs/recogniser-desktop/releases"
}
```

**Confirmed** URL handling, applied by the renderer to every `link` and `image` block:

| Kind | Accepted | Rejected |
| --- | --- | --- |
| Internal site link | A relative path that stays inside the site, for example `models/`, `../download/`, or `../models/model.html?id=numbers-0` | Any path that escapes the site root, or an absolute path starting with `/` (Section 7.4) |
| External link | An absolute `https://` or `http://` URL that parses as a URL | `javascript:`, `data:`, `vbscript:`, `file:`, `blob:`, mail and other schemes, protocol-relative `//host/path`, and values that do not parse |
| Local image | A relative path under `assets/images/` | Anything else, including absolute URLs and paths outside `assets/images/` |

**Confirmed.** A rejected URL is never assigned to `href` or `src`. The block still renders its text as a plain, unlinked paragraph, and an `image` block with a rejected `src` is skipped, so a bad value degrades to text instead of a broken link or a silent script injection.

**Confirmed.** Text is inserted with `textContent`, never `innerHTML`, so a content file cannot break the page or run script. Inline emphasis and inline links inside other blocks are not supported: a link is written as its own `link` block. No Markdown parser, rich-text editor, templating language, or HTML passthrough is introduced.

### 9.6 Rendering and ordering rules

**Confirmed:**

- Models are sorted by `updated || published`, newest first; entries without a date sort after dated ones; ties break by `name` so the order is stable. `series` is never an ordering key.
- Updates are sorted by `date`, newest first; the listing and the homepage show the same order.
- The homepage takes the first three entries of each sorted list; it does not keep its own subset.
- Dates are formatted for display from the ISO string with `Intl.DateTimeFormat`, so `2026-12-01` appears as `1 December 2026`, and every date carries a `datetime` attribute with the ISO value.
- Any field that is `null`, `""`, or an empty array is omitted from the rendered output rather than shown empty.
- Text from a content file is written with `textContent`. A URL reaches `href` or `src` only after the checks in Section 9.5, so relative site paths, verified `http:`/`https:` external links, and `assets/images/` paths are accepted, and executable or unknown schemes are rejected.
- The current release is selected by the `current` flag only (Section 9.4): no fallback to the newest entry, and no reading of `packaging/version.txt`.
- Every list and detail region has a visible loading state replaced by content or by the error state, so a slow fetch never looks like a broken page.

### 9.7 Consistency check (development-only tool)

**Confirmed** (Section 4, item 34). A small `website/tools/check_content.py` is retained as a development-only tool. It is run manually with the existing virtual environment, is never imported by a page, and is excluded from the published artifact by the staging step in Section 12.2. Running it is optional before a content commit; its checks nonetheless define what a correct content file looks like.

**Proposal** for what it reports:

- JSON parse errors in the three content files, naming the field at fault.
- Duplicate model `id` or update `slug` values.
- An update `type` outside `application`, `model`, `project`.
- A `models` reference in an update that no entry in `models.json` defines.
- A `release` value that no `releases.json` entry defines, or a `notesSlug` that no article defines.
- More than one entry flagged `current: true` in `releases.json`, or a `current` entry missing a verified `date`, `installer`, `sha256Url`, or platform field. Zero flagged entries is valid and produces no finding.
- Platform strings outside the vocabulary in Section 5.5.1, and any platform string that claims Windows 10 compatibility rather than documenting it as an untested target.
- A referenced image path that does not exist on disk, or an image or link URL that Section 9.5 rejects.
- A model `name`, `id`, or `series` that differs from the registered model in `backend/model_registry.py`.
- Header or footer blocks that have drifted between the seven HTML pages.

**Confirmed.** The checker does not compare `releases.json` with `packaging/version.txt` (Section 3.7). At most it may note, informationally, that the build version is newer than every recorded release; that is the normal state during development and never a finding.

**Confirmed.** The website adds no `requirements.txt`; the project's existing environment is used.

### 9.8 What is deliberately not content-managed

**Confirmed.** The following stay in HTML or CSS because they are page structure or page-specific prose, not records: navigation and footer markup, page titles and introductions, the product description, system requirements, install notes, the download verification instructions, and the 404 page. Turning these into content files would move them further from the reader without reducing maintenance work.

## 10. Implementation milestones

**Confirmed** process for every milestone: work on one milestone only, run the checks it names, review the diff for scope, report to the user, and wait for acceptance and explicit commit approval. No commit, push, or deployment happens without that approval, and approval of one milestone is not approval of the next.

Every milestone's checks are code and functional checks. Visual acceptance — layout, spacing, typography, overall appearance — belongs to the user, who is given launch and click-through steps in each milestone report.

**Confirmed.** Nothing temporary is committed. A record added to prove sorting, rendering, or model extensibility is removed before the milestone is reported complete, and the committed content files contain only real, verified records (Section 9.2).

### M1 — Site skeleton and design system

**Deliverables.** `website/` with `index.html`, `models/index.html`, `updates/index.html`, `download/index.html`, `models/model.html`, `updates/article.html`, `404.html`; `assets/css/styles.css` with reset, tokens, typography, container, header and brand, footer, hero, button, card, and label components; `assets/images/icon.png` as a byte-identical copy of `images/icon.png`; the shared header and footer, including the logo, in all seven pages; a homepage limited to the hero, the reserved preview, and the two compact latest blocks; `.nojekyll`; `website/README.md` with the preview command.

**Acceptance criteria.**

- All seven HTML files parse and every internal link, stylesheet path, and image path resolves inside `website/` (checked by a link/path scan over the files).
- Header and footer blocks are byte-identical across the seven pages apart from the active marker and the logo's path depth.
- The product name is displayed as `Recogniser` in the header, the homepage `<h1>`, the page titles, the footer, and page copy, while model display names keep their established lower-case form (`recogniser 0 (numbers)`) and no repository, directory, module, or file name is renamed.
- The logo and the wordmark form a single link to Home on all seven pages; the logo keeps its aspect ratio, and its path resolves on a page at the root, a page one directory deep, and `404.html` under the `/recogniser-desktop/` base path.
- The header logo is the only image on the site and is served from `assets/images/` inside `website/`; the original `images/icon.png` is unchanged.
- The homepage shows the hero with the only `<h1>`, one description sentence, the Download action to `download/`, and the Explore models action to `models/`; no capability list, feature grid, or second product explanation is present.
- No page loads a runtime resource from another origin: no external stylesheet, script, font, image, iframe, or `fetch` target. External *navigation* links to the project's GitHub repository and licence are required by Section 5.1 and are exempt: they are `<a href>` destinations a visitor chooses to follow, not resources the page loads.
- No page references an absolute `/` path except `404.html` (Section 12.3), and every script is served from `assets/js/`.
- The site opens in a browser at 360 px, 768 px, 1024 px, and 1440 px widths and the navigation wraps without horizontal scrolling. (The user confirms the visual result.)
- With JavaScript disabled, every page still shows its header, footer, headings, and static prose.
- No console error appears on any page.

### M2 — Models catalogue and detail pages

**Deliverables.** `data/models.json` containing the verified `numbers-0` record with no invented dates, versions, or evaluation figures; `assets/js/site.js` and `assets/js/models.js`; rendering for the listing and the detail template, including the not-found, empty, and fetch-failure states.

**Acceptance criteria.**

- The listing shows exactly the models defined in `models.json`, newest first, with none invented and none omitted.
- Adding a second object to `models.json` makes a second card and a working detail page appear without any HTML edit; removing it restores the previous state.
- `models/model.html?id=numbers-0` shows the full record; an unknown `id` shows the not-found state with a link back to the listing.
- Absent fields render as nothing, not as `—`, `null`, or "unknown".
- Sorting is verified by date, and a model's `series` number has no effect on its position.
- All content text is inserted via `textContent`; no content path uses `innerHTML`.
- The committed `models.json` contains the verified `numbers-0` record only; any second record added to prove extensibility has been removed and the listing is re-checked afterwards.

### M3 — Updates listing and articles

**Deliverables.** `data/updates.json` with at least the first real update article; `assets/js/updates.js`; listing and article rendering with type labels, dates, ordering, related links, and the same three failure states.

**Acceptance criteria.**

- The listing shows every entry in `updates.json` in date order, newest first, with type label, date, title, and summary.
- `updates/article.html?slug=<slug>` renders the full body for each existing slug; an unknown slug shows the not-found state.
- The five block types (`paragraph`, `heading`, `list`, `image`, `link`) render as specified, and an unsupported block type is skipped without breaking the page.
- A `link` block with a rejected URL — `javascript:`, `data:`, protocol-relative, or unparseable — renders as plain text with no `href`, and a rejected `image` `src` renders no image.
- The committed `updates.json` contains only real articles, with any temporary record used to prove ordering, rendering, or extensibility removed.
- Old articles remain reachable after a newer entry is added at the top of the file.
- Type labels come only from `application`, `model`, and `project`; an invalid type fails the consistency check or renders nothing rather than a raw value.

### M4 — Download page and homepage data blocks

**Deliverables.** `data/releases.json` holding only published releases — empty while nothing is published, with no invented installer URL and no invented date; `assets/js/download.js`; the homepage download action, latest-model block, and latest-update block reading the same content files; the three release states of Section 5.5.2.

**Acceptance criteria.**

- With `releases.json` empty, the Download page renders the no-public-release state: platform wording and requirements present, **no version number**, no release date, no enabled download control, no release-notes link, and a working link to GitHub Releases.
- Recording an entry with `installer: null` renders the second state — version and platform, and a disabled control reading "Installer not published yet"; setting a real asset URL replaces it with a working download link, with no HTML edit; removing the entry restores the first state.
- No element anywhere on the site reads `packaging/version.txt`, and the version shown, when a release is recorded, is the `current` entry's version (checked by searching the website tree for the file name and for a hard-coded version).
- A release-notes link appears only when `notesSlug` resolves to an existing article; with `notesSlug: null` no link is rendered.
- Platform wording matches Section 5.5.1 and the `testedPlatforms`/`targetPlatforms` fields: Windows 11 x64 is described as tested, Windows 10 x64 as a documented target that has not been compatibility-tested, and neither is described as "supported" together.
- The homepage shows the three newest models and the three newest updates, in the same order as their listing pages, and changing the content file changes the homepage.
- Every download link on every page resolves to the same `releases.json` `current` entry, and no state links to a file that does not exist.
- No page offers a macOS, Linux, ARM, 32-bit, portable, or store download.
- Any temporary release record used to demonstrate the three states is removed, and the page is re-checked in the empty state.

### M5 — Content completion, screenshots, and accessibility pass

**Deliverables.** Final page copy verified against `README.md`, `PLAN.md`, and `docs/INSTALL.md`; the homepage preview section populated with user-supplied screenshots (or left out entirely); `alt` text; the 404 page; the favicon; the `noscript` and error states reviewed; `website/README.md` maintenance checklist.

**Acceptance criteria.**

- No page contains an accuracy figure, a model version, a model release date, a released-looking version for an unpublished build, or a platform claim that Section 3.6 forbids.
- Every platform statement uses the Section 5.5.1 wording: tested, documented target, or excluded. No page states or implies that Windows 10 compatibility has been tested.
- Every image has meaningful `alt` text, and no image is a placeholder, a mock-up, or a generated approximation.
- One `<h1>` per page, headings in order, and the skip link is the first focusable element (checked in the markup).
- Every page loads without console errors and all internal links resolve. No page requests a resource — stylesheet, script, font, image, iframe, or fetched data — from another origin. Visitor-initiated navigation links to GitHub and to the licence file are the only external URLs, and they are not requests the page makes.
- The 404 page offers working links back to Home, Models, Updates, and Download. Because GitHub Pages serves it at the requested path, it is checked at one, two, and three segments deep under the project base path, and its own stylesheet reference is checked the same way (Section 12.3).
- `website/README.md` reproduces the maintenance steps in Section 11 verbatim in intent, including the Section 3.7 distinction between the build version and published releases.

### M6 — GitHub Pages deployment

**Deliverables**, in two separately approved stages.

*Stage 1 — configuration prepared (agent, subject to review and commit approval):* `.github/workflows/pages.yml` as described in Section 12.2, with the checkout, staging, configure, upload, and deploy steps; `website/README.md` updated with the workflow's purpose and the publication steps; the workflow validated without running it — the YAML parses, and the staging selection is reproduced locally into `.tmp/pages-staging/` and inspected. The runner stages with `rsync`; the local reproduction may use an equivalent copy (`robocopy website .tmp\pages-staging /E /XD tools /XF README.md` from the project root), because `rsync` need not exist on Windows.

*Stage 2 — publication (user, after a separate explicit decision):* the user pushes the accepted commit, enables Pages with "GitHub Actions" as the source, and lets the first run complete. The agent does not push, enable Pages, or trigger a run.

**Acceptance criteria for stage 1.**

- The workflow parses, contains the required steps in order — `actions/checkout`, the staging copy, `actions/configure-pages` and `actions/upload-pages-artifact`, then `actions/deploy-pages` — and installs no dependency, runs no Node step, and compiles nothing.
- Running the staging selection locally into `.tmp/pages-staging/` produces a tree containing the seven HTML pages (including `website/models/index.html` and `website/models/model.html`), `assets/`, `data/`, and `.nojekyll`, and no `tools/` directory and no `README.md`.
- That staged tree contains no file from the desktop application: nothing from `backend/`, `frontend/`, `models/0-numbers/`, `tests/`, `packaging/`, `docs/`, `venv/`, `build/`, `dist/`, or `.tmp/`. The distinction is explicit — `website/models/*.html` are site pages and belong in the artifact, while the application's `models/` resources and `.onnx` files do not.
- Every page in the staged tree resolves its links and assets when served from a directory that emulates the project base path, and `404.html` is checked at one, two, and three segments deep (Section 12.3).
- The desktop application's packaging still produces the same bundle and installer, and the 36 existing tests still pass (run after the milestone to prove the website work did not touch the application).

**Acceptance criteria for stage 2**, recorded here and reported honestly once it has happened:

- Every page loads at its project-site URL, including the two query-parameter templates.
- Direct navigation to `models/model.html?id=numbers-0` and to an update article works in a fresh session.
- An unknown path shows the 404 page, and its links work at that depth.
- The published site needs no Python, Node, or build step to serve.
- `website/README.md` and the project `README.md` record the live URL (Section 4, items 38 and 41).

**Confirmed.** Preparing the workflow is not publishing. The workflow file is written and reviewed under the same commit approval as any other change, and no push, workflow run, Pages enablement, or first deployment happens without a separate explicit instruction from the user.

## 11. Content maintenance

**Confirmed.** Each recurring task below is a single content edit plus, where needed, assets. None of them requires touching layout, navigation, the renderer, or the desktop application, and none introduces a new dependency.

### 11.1 Publish a new model

1. Register the model in the desktop application first (`backend/model_registry.py` plus its adapter), so the application and the site describe the same thing.
2. Add one object to `website/data/models.json`, copying `id`, `series`, and `name` from the registry verbatim and filling only fields that are verified.
3. Add a visual example under `website/assets/images/models/` and reference it in `image`, or leave `image` as `null`.
4. Add an update entry of type `model` to `website/data/updates.json` announcing it, and list the model ID in `models`.
5. Run the consistency check (Section 9.7) if accepted; otherwise walk its list by hand.
6. Preview locally, confirm the new card appears first when dated, and that its detail page resolves.

**Never:** renumber an existing series, reuse an `id`, reorder the JSON to change display order, or add a card by hand to `models/index.html`.

### 11.2 Publish an application release

Two distinct events, deliberately separated (Section 3.7).

**When the build changes, in the application repository only**

1. Bump `packaging/version.txt`, rebuild, and produce the installer and its `.sha256`. This records the local build version; nothing on the website changes yet, and `releases.json` is not edited.
2. Do not commit the installer to the repository; `dist/` stays ignored.

**When that build is published**

3. Publish a GitHub Release with the installer and checksum file attached, and note the release date shown on it.
4. Add the release-notes article to `website/data/updates.json` with type `application`, a real `date`, and `release` set to the published version — or leave `notesSlug` as `null` and write the article later, in which case no release-notes link is rendered until the article exists.
5. Add the entry to `website/data/releases.json` with the published version, the verified date, the asset URLs, the platform fields from Section 5.5.1, `notesSlug` when the article exists, and `current: true` on the new entry only, removing the flag from the previous one.
6. Run the checker and preview the Download page and the homepage. Confirm the version shown is the published one and that no page reads `packaging/version.txt`.

**Never:** record a version that has no published asset, flag an unreleased build as `current`, point a release-notes link at an article that does not exist, or duplicate release information onto a page.

### 11.3 Publish a project or update article

Add one object to `website/data/updates.json` with `type` set to `application`, `model`, or `project`, a real `date`, a one-sentence `summary`, and body blocks. The listing, the homepage block, and the article URL follow automatically.

### 11.4 Replace a screenshot

1. Put the approved image in `website/assets/images/screenshots/` with a descriptive hyphenated name.
2. Update the `src`, `alt`, and caption in the page that shows it.
3. Remove the replaced file in the same commit so no orphan images accumulate.
4. Confirm the new image is the one the user approved; never substitute a different capture.

### 11.5 Change navigation or the footer

Edit the header or footer block in all seven HTML pages in one commit, keeping them identical apart from the active marker and the logo's path depth, then run the drift check. This is the only task that touches more than one file by design.

### 11.6 Link the site from the project README

Once the site is live and the URL is known (Section 12.3), add one link to the website in the project `README.md`. This is the only change this plan makes outside `website/` apart from this document and the workflow, and it happens after publication, not before (Section 4, item 38).

### 11.7 Before every content commit

- Preview with `python -m http.server 8000 --directory website` and click through every page touched.
- Confirm no invented accuracy figure, version, date, platform, or screenshot has entered the content files.
- Confirm `releases.json` records only published releases, that any `current` entry has a verified date and asset URL, and that no page reads `packaging/version.txt`.
- Confirm no release-notes link points at an article that does not exist.
- Confirm no file outside `website/` changed, apart from an intended `README.md` link.

## 12. GitHub Pages deployment

### 12.1 Options considered

| Option | How it works | Assessment |
| --- | --- | --- |
| A. Actions workflow publishing an artifact of `website/` | `.github/workflows/pages.yml` checks out the repository, stages the public files, uploads them as the Pages artifact, and deploys it | **Confirmed** (Section 4, item 36). Publishes only the website, leaves the application layout untouched, needs no second copy of the files, and keeps the deployment as reviewable configuration |
| B. Deploy from the `main` branch `/docs` folder | Pages serves `docs/` and runs Jekyll over it | Rejected: it would force the site into `docs/`, which already holds `BUILDING.md` and `INSTALL.md`, and Jekyll would process those Markdown files as site content |
| C. Deploy from a `gh-pages` branch | The site lives on an orphan branch | Rejected: it duplicates the site in a second branch that has to be kept in step with `website/`, and the duplication is easy to miss in review |
| D. Separate website repository | Its own repository and Pages site | Excluded by a confirmed requirement (Section 4, item 1) |

### 12.2 Proposed workflow

**Confirmed:** GitHub Actions deploys the `website/` directory to GitHub Pages (Section 4, item 36). **Proposal** for the workflow's contents: one workflow file, `.github/workflows/pages.yml`, triggered by `workflow_dispatch` and by pushes to `main` that touch `website/**`, with these properties:

- Least privilege: `permissions: contents: read, pages: write, id-token: write`.
- A `concurrency` group of `pages` with `cancel-in-progress: true`, so overlapping pushes do not race.
- One `deploy` job in the `github-pages` environment, with these steps in this order:
  1. `actions/checkout` — the job starts with an empty workspace, so the repository must be checked out before any file can be uploaded.
  2. A staging step that selects the public site: `rsync -a --exclude 'tools/' --exclude 'README.md' website/ _site/`. `rsync` is preinstalled on the Ubuntu runner, so this copies files and installs nothing.
  3. `actions/configure-pages`, then `actions/upload-pages-artifact` with `path: _site`.
  4. `actions/deploy-pages`.
- No Node, no `npm install`, no bundler, no compilation: the site has no build step, and the staging step only selects files.
- No secrets beyond the automatic `GITHUB_TOKEN`, and no external service.
- Pinned major versions of the official Pages actions.

**Confirmed.** The artifact uploaded is the staged `_site/` directory, not `website/` directly, so the development-only checker and the maintenance README cannot be published (Section 9.7). Nothing in `_site/` is transformed, minified, or generated: every served file is a committed file. `rsync` runs only on the Ubuntu runner; the same selection is reproduced and inspected locally with the platform's own copy tooling (Section 10, M6).

**Confirmed.** The published artifact contains the website's public files only: the seven pages — including `website/models/index.html` and `website/models/model.html` — plus `assets/`, `data/`, and `.nojekyll`. Nothing from `backend/`, `frontend/`, `tests/`, `packaging/`, `docs/`, `venv/`, `build/`, `dist/`, or `.tmp/` is uploaded, and no desktop model resource (`models/0-numbers/`, any `.onnx` file, any adapter) is uploaded. The two `models` directories are unrelated: `website/models/` holds website pages, while the application's `models/` holds ONNX files and adapters that PyInstaller bundles. The installer is never published to Pages — release assets belong to GitHub Releases.

**Confirmed.** Preparing and publishing are different acts. Preparing is writing `.github/workflows/pages.yml`, reviewing it, and validating it locally without running it. Publishing is the user's push, the user enabling Pages with "GitHub Actions" as the source in the repository settings, and the resulting run. The agent does not push (Section 4 of `AGENTS.md`), does not change repository settings, and stops after reporting the prepared configuration.

### 12.3 Base path and URL implications

**Confirmed.** With the default project site the website is served from `https://<owner>.github.io/recogniser-desktop/`. The `origin` remote is `veratic-labs/recogniser-desktop`, so the expected base path is `/recogniser-desktop/`; the actual owner, the final URL, and any custom domain are confirmed when Pages is enabled (Section 4, item 41; Section 14, item 6).

Because every link in the content pages is relative (Section 7.4), no base-path constant exists anywhere in the site except in `404.html` (below), and the same files also work if the repository is renamed, if the site is served from a user-site root, or if a custom domain is added later. A custom domain needs a `CNAME` file, DNS configuration, and the updated base path in `404.html`, and no other HTML change.

**Confirmed.** `404.html` sits at the site root so GitHub Pages serves it for an unknown path under the project prefix. The site relies on GitHub's directory-index behaviour for `/models/` and `/updates/`, which Pages provides, and never on extension-less URL rewriting.

**Confirmed.** `404.html` is the one page that cannot use relative links. GitHub Pages returns its content with a 404 status while the browser keeps the requested URL, so a link written as `href="models/"` on a request to `/recogniser-desktop/a/b/c` would resolve to `/recogniser-desktop/a/b/models/` and fail. The page therefore uses root-absolute URLs built from the known project base path — `/recogniser-desktop/` for the stylesheet, the site root, and the four section links. This is the only place the base path appears, and the only file to edit if the repository is renamed or a custom domain replaces the project URL. Nothing is computed at runtime, so the page also works with JavaScript disabled; it is verified at one, two, and three segments deep (Section 10, M5).

**Confirmed.** The 404 page is only promised for unknown paths under the project prefix, which is the range GitHub Pages serves it for. An unknown path on the owner's root site, outside this project, is out of scope.

### 12.4 What deployment must not do

**Confirmed:**

- No push, no workflow run, no Pages enablement, and no first deployment without explicit user approval. Preparing the workflow is preparation only (Section 12.2).
- No deployment of the desktop bundle, installer, application source, or any application model resource: no file from `models/0-numbers/`, no `.onnx` file, no adapter. The website's own pages under `website/models/` are not application model resources and are deployed normally.
- No development-only file in the artifact: no `website/tools/` directory and no `website/README.md` (Section 12.2).
- No custom domain, DNS change, or `CNAME` file without a separate instruction.
- No build step, no generated output committed to the repository, and no deployment from a local machine instead of the reviewed workflow.

## 13. Out of scope

**Confirmed** for this website effort:

- Any change to the desktop application, its registry, its adapters, its inference code, its frontend, its packaging, or its tests.
- Any in-browser recognition, model download, ONNX inference, WebAssembly, or interactive demo.
- A documentation portal, API reference, tutorials, FAQ, or changelog generator. `docs/BUILDING.md` and `docs/INSTALL.md` stay in the repository as they are.
- Blog features beyond the fixed update types: no comments, subscriptions, tags, search, categories, RSS, or pagination.
- Model comparison, filtering, sorting controls, or search.
- Any language other than English, localisation, translation files, or a language switcher (Section 4, item 26), and any mechanism for previewing the site over `file://` (Section 4, item 33).
- Dark mode, theme switching, or user preferences of any kind.
- Analytics, tracking, cookies, consent banners, advertising, or third-party embeds.
- A CMS, admin interface, or authoring tool.
- Installer publishing automation, release automation, code signing, or auto-update infrastructure.
- A custom domain, DNS configuration, or email setup as part of the website work. Whether a custom domain replaces the project URL is decided at the deployment stage (Section 4, item 41); if it does, Section 12.3 records the only two things that change.
- Deployment to any host other than GitHub Pages.

## 14. Open decisions

**Open.** What remains genuinely undecided after v0.2. Every decision v0.1 left open has either been decided (Section 4.1) or deferred to the stage where it is needed. Each item below needs a user input or a user judgement before the milestone that depends on it; until then the handling in the third column applies, and it is presented as handling, not as an accepted requirement.

| # | Decision | Current handling | Needed before |
| --- | --- | --- | --- |
| 1 | Approved application screenshots | The homepage preview section is omitted; no placeholder of any kind is rendered (Section 5.2) | M5. Never a blocker for M1–M4 (Section 4, item 42) |
| 2 | Installer and checksum URLs for the first public release | `releases.json` stays empty and the Download page shows the no-public-release state (Section 5.5.2) | M4 for the empty state; the published-record state is completed when the release exists |
| 3 | Verified release date for that release | `date: null` until the release exists | Same as item 2 |
| 4 | Model publication or update dates for `numbers-0` | `null`; the renderer omits unknown dates and sorts dated entries above undated ones (Section 9.6) | M2 for the undated state; later for real dates |
| 5 | Whether evaluation results will ever be published, and from which measurement | `evaluation: []`; the section is omitted | M2 for the empty state; later for content |
| 6 | Final site URL, and whether a custom domain replaces the project URL | The `/recogniser-desktop/` working assumption is used only in `404.html` (Section 12.3) | M6 (Section 4, item 41) |
| 7 | Visual refinements after the user has seen the pages: any accent colour or type-scale adjustment within the confirmed white/black system. The capitalised product name and the logo-and-wordmark header are decided (Sections 5.1, 5.2) | The plain black-and-white system in Section 6, the hero-led homepage, and the header logo | M1 review, then iteratively on later feedback |

**Resolved in v0.2, for the record:** content files as JSON read with `fetch`; shared detail templates with `?id=` and `?slug=`; the Python checker as a development-only tool; the Actions deployment workflow; the project `README.md` link; footer GitHub and licence links; English only; system fonts and the white/black system; static-server preview; Windows 11 x64 as the only tested platform with Windows 10 x64 a documented, untested target. See Section 4.1.

**Confirmed.** None of items 1–7 blocks M1.

## 15. Information still required from the user

**Confirmed.** The following cannot be produced by the agent and must come from the user before the dependent content is published. None of them is a precondition for starting M1 (Section 4, item 42).

| # | Input | State until it is supplied |
| --- | --- | --- |
| 1 | Approved application screenshots — at least one of the welcome screen and one of a completed recognition, with any caption text | The homepage preview section is omitted. The agent does not capture, crop, annotate, or synthesize screenshots |
| 2 | The installer URL and checksum URL of the first public release, once a GitHub Release exists | `releases.json` is empty and the Download page shows the no-public-release state |
| 3 | The verified release date of that release | `date: null`; no date is displayed |
| 4 | Model publication dates, if model pages are to carry dates | `published` and `updated` are `null`; the date is omitted |
| 5 | Evaluation results, if any are to be published, and the measurement that produced them | `evaluation: []`; the section is omitted |
| 6 | The final site URL, and whether a custom domain is planned | The `404.html` base path is written at M6 (Section 14, item 6) |
| 7 | Visual refinements, after the pages exist (Section 14, item 7) | The plain system in Section 6, the hero-led homepage, and the header logo are used |

**Confirmed.** None of these inputs blocks the planning work, and none of them may be filled in by guesswork. Where an input is missing, the site omits the affected element rather than inventing it, and no milestone report claims that an omitted element exists.

## 16. Acceptance and next step

**Confirmed.** This document is the requirements record for the website at planning draft v0.2.

**Confirmed.** M1 is not blocked by anything still outstanding. It needs no screenshot, no installer or checksum URL, no release date, no model date, and no evaluation result. It creates the seven pages, the stylesheet, the shared header and footer, `.nojekyll`, and `website/README.md`.

**Confirmed.** Implementation then follows the milestone discipline in Section 10: one milestone at a time, code and functional checks reported honestly, visual acceptance by the user, a report before any commit, explicit approval before each commit, and no push, Pages enablement, or deployment without a separate explicit instruction (Section 12.2).

**Confirmed.** During implementation nothing outside `website/` changes except the three files named in Section 8 — `WEBPLAN.md` itself, one link in the project `README.md` added after publication, and the deployment workflow. The desktop application, its packaging, and its 36 tests must remain unaffected, and that is verified at M6.

**Confirmed.** Starting M1 requires the user's explicit approval of this revision. No `website/` directory, HTML, CSS, JavaScript, JSON, workflow, or image file has been created by this revision, and nothing has been committed, pushed, or deployed.
