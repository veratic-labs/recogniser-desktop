# Website

How the public site in `website/` is built, what its three content files may
hold, how it is checked, and how it is published. This document owns the content
schema; `website/README.md` is a short pointer to it.

The site is plain HTML, CSS, and JavaScript with no build step, no package
manager, and no external resource: the committed files are what browsers
receive. It imports nothing from `backend/` or `frontend/`, and nothing in the
application loads it. The application is [ARCHITECTURE.md](ARCHITECTURE.md),
producing a release is [RELEASING.md](RELEASING.md), and installing one is
[INSTALL.md](INSTALL.md).

## Site inventory

| Path | What it holds |
| --- | --- |
| `index.html` | Home: introduction, version line, latest models and updates |
| `models/index.html`, `models/model.html` | Catalogue, and the detail template selected with `?id=` |
| `updates/index.html`, `updates/article.html` | Listing, and the article template selected with `?slug=` |
| `download/index.html` | Release panel, platforms, requirements, install notes |
| `404.html` | Not-found page, served by GitHub Pages at any depth |
| `assets/css/styles.css` | The single stylesheet: tokens, layout, components |
| `assets/js/site.js` | Shared fetch, date, element, and state helpers (`window.Site`) |
| `assets/js/models.js`, `updates.js`, `download.js`, `home.js` | Page rendering: catalogue, listing, release panel, homepage |
| `assets/images/icon.png`, `favicon.ico` | 84 px logo derivative, and a 16/32/48 px tab icon |
| `data/models.json`, `updates.json`, `releases.json` | The three content files, below |
| `tools/check_content.py` | Development-only consistency check |
| `.nojekyll`, `README.md` | Pages serves the directory without Jekyll; the README is the development pointer |

There is no `assets/images/models/` or `assets/images/screenshots/` directory,
because no model image and no approved screenshot exist.

## How a page is built

Every page is static HTML with the same shell: a skip link, a `<header>` with the
brand, the navigation, and a GitHub link, one `<main id="main">`, and a
`<footer>`. The header and footer are repeated in all seven pages rather than
injected, so changing either is a change to seven files, and the checker compares
them.

Content is rendered in the browser. The catalogue, the detail page, the update
listing, the article, and the homepage's two latest blocks read
`data/models.json` and `data/updates.json`; the download page and the homepage
version line read `data/releases.json`. A page loads only the scripts it renders
with — all five on the homepage, `site.js` plus `download.js` on the download
page — each with `defer` and in dependency order, so no bundler is involved.
Every page that renders from a content file carries a `<noscript>` notice inside
the region it fills; `404.html` is static and has none.

## Model records

`data/models.json` is a JSON array, one object per model. The field set is
closed: an unknown key is a finding, so a new field needs this document, the
rendering code, and the checker changed together. Only `id` is required, and an
absent field is omitted from the page rather than shown empty.

| Field | Required | Meaning |
| --- | --- | --- |
| `id` | yes | Stable identifier, used as `model.html?id=<id>` and in links |
| `series`, `name` | no | Series number for readers, and the display name |
| `category`, `categoryId` | no | Category label and identifier, checked against the registry |
| `published`, `updated` | no | `YYYY-MM-DD` dates, or `null` while unverified |
| `task`, `summary` | no | One line on what it recognises, and one paragraph about it |
| `architecture`, `dataset` | no | Architecture and training data, as prose |
| `inputs` | no | List of accepted input kinds |
| `inputSize`, `output` | no | Input shape, and what the model produces |
| `resultPolicy` | no | How a score becomes a result for the reader |
| `evaluation` | no | List of verified results. Stays empty until measured |
| `limitations` | no | List of statements about what the model cannot do |
| `image` | no | `assets/images/models/<file>`, or `{ "src": …, "alt": … }` |

Ordering is the catalogue's: newest first by `updated`, falling back to
`published`; records with neither date come after dated records, ordered by
display name. The series number never affects order.

The record is the only place a model fact may be written. The registry in
`backend/model_registry.py` is the source for `id`, `series`, `categoryId`, and
`name`, and the checker fails when the two disagree, so the application is
registered first and the site describes it second. What the model does — input
size, preprocessing, the acceptance threshold — is owned by [MODELS.md](MODELS.md);
the record restates it and must not invent a number the adapter does not
implement. A bare-path `image` renders as decorative; an object must carry both
`src` and `alt`, and the file must exist under `assets/images/`.

## Update records

`data/updates.json` is a JSON array of articles, with a closed field set too.
`slug`, `title`, and `date` decide whether a record is listed: without them it
cannot be linked to or ordered, so the page skips it with a console warning. The
checker treats a missing field as a finding, so such a record is not committable.

| Field | Required | Meaning |
| --- | --- | --- |
| `slug` | yes | Lower-case hyphenated identifier, used as `article.html?slug=<slug>` |
| `type` | yes | `application`, `model`, or `project`; no other value renders a label |
| `title`, `date` | yes | Article heading, and its publication date as `YYYY-MM-DD` |
| `summary` | yes | One sentence under the title in the listing |
| `body` | no | Ordered list of content blocks, below |
| `models` | no | `models.json` ids the article is about |
| `release` | no | Version of a release the article is about |

The listing shows every record, newest first by `date`, with the title as a
stable tiebreaker. The article template renders whichever record its `?slug=`
names; any other slug, or none, shows the not-found state.

A model page gains a "Related updates" section listing the articles whose
`models` names it, and an article lists the models it names; both sections are
omitted when empty, so a page renders as it did before those records existed. An
article links the Download page only when its `release` names the current
release, so the link never opens a page showing a different version.

### Body blocks

`body` is a list of blocks rendered in order. Each type accepts only the fields
listed; an unknown field or `type` is a finding.

| `type` | Fields | Renders as |
| --- | --- | --- |
| `paragraph` | `text` | A paragraph |
| `heading` | `text` | A section heading |
| `list` | `items`, a non-empty list of strings | A bulleted list |
| `image` | `src`, `alt`, optional `caption` | A figure with a caption |
| `link` | `text`, `url` | A paragraph holding one link |

Block text reaches the page through `textContent`, so markup written inside
`text`, `items`, or `caption` appears as characters, not as markup.

### URLs in content

- A `link` block holds an `http:`/`https:` URL or a path inside `website/`,
  written relative to the article page, such as
  `../models/model.html?id=numbers-0`. An external link opens in a new tab with
  `rel="noopener"` and a screen-reader hint.
- A `javascript:`, `data:`, protocol-relative, root-absolute (`/…`), or
  unparseable URL is refused: the block renders its text with no `href`.
- An `image` `src` is written as `assets/images/<file>`, with no scheme and no
  `..`; the article page adds the prefix. A refused source renders no image and
  leaves the rest of the article intact.

## Release records

`data/releases.json` lists published releases only. It is not a copy of
`packaging/version.txt`: that file changes when a build is prepared, this one
when a release is published. No page reads `packaging/version.txt`, and
[RELEASING.md](RELEASING.md) owns the order in which each is updated.

| Field | Meaning |
| --- | --- |
| `version` | Published version, and the only version the site shows |
| `date` | Verified publication date, `YYYY-MM-DD`, or `null` |
| `testedPlatforms` | Fixed wording for the tested platform: `["Windows 11 x64"]` |
| `targetPlatforms` | Documented targets: `["Windows 10 x64", "Windows 11 x64"]` |
| `installer` | Absolute URL of the published installer, or `null` |
| `installerSize` | Size with a unit, such as `28.1 MB`, or `null` |
| `sha256` | 64 lower-case hexadecimal characters, or `null` |
| `sha256Url`, `githubReleaseUrl` | Absolute URLs, or `null` |
| `notesSlug` | Slug of an article in `data/updates.json`, or `null` |
| `current` | Marks the latest public release |

The entry flagged `current: true` is the release the site shows, and it must
carry every key the schema requires — `version`, `date`, `testedPlatforms`,
`targetPlatforms`, `installer`, and `sha256Url` — even when a value is `null`,
because `null` records a state rather than an omission. Two flagged entries are
ambiguous and render the content-error state; none flagged renders the
no-public-release state. The site never falls back to the newest entry, so an
unrecorded release is never presented as current.

Platform wording comes only from those two lists: `Windows 11 x64` tested,
`Windows 10 x64` and `Windows 11 x64` documented. A platform the project has
neither tested nor documented may not appear in a record.

### What the download page shows

| Release records | Current-release panel |
| --- | --- |
| `[]`, or none flagged `current` | "No public release yet" and a GitHub Releases link. No version, date, or download control |
| A `current` entry with `installer: null` | Version, date when recorded, a disabled "Installer not published yet", the GitHub link, and notes only when `notesSlug` resolves |
| A `current` entry with an `installer` URL | Also the size, the checksum value, an enabled installer link, and a checksum-file link only when `sha256Url` is recorded |

A value the site cannot vouch for — another scheme, a root-absolute or `..`
path, a missing version, a malformed date, a checksum that is not 64 hex
characters, a size without a unit — is dropped, so a bad field degrades to a
missing line. A `notesSlug` naming no article renders no link. The homepage
reads the same records: its download action carries the `current` version, and
its two latest blocks reuse the listing components.

## Rendering and safety rules

- Content is loaded with `fetch` and rendered with `textContent` and DOM
  construction, never with `innerHTML`. A record's text cannot become markup, so
  a `<script>` written in a summary appears as characters.
- Only `http:` and `https:` URLs are followed, and only after a parse that
  rejects a relative scheme, a protocol-relative prefix, and a root-absolute
  path. Every external link carries `rel="noopener noreferrer"`.
- Dates are formatted from the record and never from the reader's clock, so a
  page cannot show a date the content file does not contain.
- The site names no version, date, platform, checksum, or download that is not in
  a content file, and a missing fact is shown as missing.
- An empty result is stated, not hidden: no models renders "No models published
  yet.", no updates renders "No updates published yet.", and an unreachable
  content file renders the content-error state naming the file.
- Every interactive control is a real `<a>` or `<button>` with a visible focus
  ring, and each page's `<main>` is the target of its skip link.

## The consistency check

`tools/check_content.py` reads the three content files, the seven pages, every
script and stylesheet they reference, and the model registry, and reports
everything that disagrees rather than stopping at the first finding. It is a
development tool: no page loads it, and it ships only because the artifact
upload takes the whole directory.

```
.\venv\Scripts\python.exe website\tools\check_content.py
```

It exits `0` and prints `no findings` when the repository is consistent, and
exits non-zero with one line per finding — `file: message` — otherwise. It
reports a value the schema does not allow, an unknown field, a duplicate `id` or
`slug`, a model record the registry does not contain, a registry value the
record contradicts, a missing image, a broken internal path, a missing article
for a `notesSlug`, a `current` release that lacks a required key, an unreferenced
script, a script its page does not load in order, a header or footer that differs
from the canonical one, and a link to a page that does not exist. It uses only
the standard library, so it runs in the same interpreter as the application.

## Preview locally

The pages fetch their content, so opening a file directly fails on `file://`
requests. Serve the directory instead.

```
python -m http.server 8000 --directory website
```

or `.\venv\Scripts\python.exe -m http.server 8000 --directory website`. Then open
`http://localhost:8000/`. The relative paths work at the root, so the preview
behaves as the deployed site does, except at the `/recogniser-desktop/` base path
that the Pages project site provides. The browser's network panel shows every
script and stylesheet a page asks for.

## Publishing as implemented

The site is published by one GitHub Actions workflow,
`.github/workflows/static.yml`. This is what the file does today.

| Property | Value |
| --- | --- |
| Trigger | `push` to `main`, and `workflow_dispatch` for a manual run |
| Path filter | None, so every push to `main` deploys, whether or not it touches `website/` |
| Permissions | `contents: read`, `pages: write`, `id-token: write` |
| Concurrency | Group `pages`, `cancel-in-progress: false`, so a queued run waits for the one in progress |
| Steps | `actions/checkout@v4`, `actions/configure-pages@v5`, `actions/upload-pages-artifact@v3` with `path: './website'`, `actions/deploy-pages@v5` |
| Environment | `github-pages`, with its URL taken from the deploy step's `page_url` |

Three consequences belong with the workflow rather than with the site:

- The upload is the whole `website/` directory, unchanged. There is no staging
  step and no exclusion list, so `website/README.md` and
  `website/tools/check_content.py` are published with the pages; the workflow's
  own comment says `# Upload entire repository`, while the path is `./website`.
- Nothing in the pipeline runs the checker. It has to pass locally before the
  commit, or a broken content file deploys.
- Merging a documentation-only change to `main` republishes the site, which is
  why a deployment's time is not evidence that a release exists.

GitHub Pages serves the result as a project site, so the repository's Pages
source is **GitHub Actions**, which the `deploy-pages` step requires; no branch is
deployed. No custom domain is configured, so the site lives at the address below,
and internal links stay relative, so the base path needs no substitution;
`404.html` is the exception and hard-codes `/recogniser-desktop/`.

### Published state

Verified on 5 December 2026 by fetching the published site.

| Item | Value |
| --- | --- |
| Site | `https://veratic-labs.github.io/recogniser-desktop/` |
| Pages | `/`, `/models/`, `/models/model.html?id=<id>`, `/updates/`, `/updates/article.html?slug=<slug>`, `/download/`, `/404.html` |
| Release shown | Version `1.0.0`, tag `v1.0`, asset `recogniser-1.0-setup.exe`, flagged `current` in `data/releases.json` |
| Content | One model record (`numbers-0`), no articles (`data/updates.json` is `[]`), so the Updates page and both "latest" blocks show their empty states |
| Served `README.md` | `text/markdown`, 30,939 bytes — the file is published, because the upload is the whole directory |
| Served `tools/check_content.py` | `application/octet-stream`, 38,555 bytes — published for the same reason |

Both served sizes matched the committed files at `HEAD` when the check was made,
and both carried `Last-Modified: Fri, 04 Dec 2026 14:48:56 GMT`, so the deployed
copy corresponded to the last pushed commit. Those numbers change with the next
deployment: they identify *that* published state, not the site's expected size.
A deployment follows its push by a minute or two, so check the run in the Actions
tab rather than the served byte count when confirming that a change has landed.

## Maintenance

Every procedure ends with the checker and a preview, and none of them touches
`frontend/`, `backend/`, or `packaging/`.

### Add or update a model record

1. Register the model in `backend/model_registry.py` first, as [MODELS.md](MODELS.md)
   describes. The site describes a model the application already knows.
2. Add or adjust its object in `data/models.json`. Copy `id`, `series`,
   `categoryId`, and `name` from the registry rather than from memory, write dates
   as `YYYY-MM-DD`, and describe only behaviour the adapter implements.
3. If the model has a picture, add the PNG under `assets/images/models/` and
   reference it as `assets/images/models/<file>`, or as `{ "src": …, "alt": … }`
   when it needs alternative text.
4. Run the checker and expect `no findings`, then preview `/models/` and
   `/models/model.html?id=<id>`. A field that is still unverified stays `null`;
   do not fill it in to see how the page looks.

### Write an update article

1. Append one object to `data/updates.json` with `slug`, `type`, `title`, `date`,
   and `summary`.
2. Fill `body` with the block types above only. Separate paragraphs are separate
   `paragraph` blocks, not a blank line inside `text`.
3. Name related records: `models` holds `models.json` ids, `release` holds a
   version, and it is set only when that version is the `current` release.
4. Run the checker, then preview `/updates/` and the new article's page.

### Record a release

1. Publish the release first, as [RELEASING.md](RELEASING.md) describes, and
   record only values the published artifact supplies.
2. Add one object to `data/releases.json`, fill every required key — `null` where
   the value does not exist — and move `current` to the new entry.
3. Run the checker, then preview `/download/` and the homepage's version line.
   Never set a size, digest, or date that was not read from the release itself.

### Replace the icon

1. Replace `images/icon.png` — the 1254 px square master that the bundle and the
   installer also use. It is the source of truth, and neither website copy is
   edited by hand.
2. Regenerate the 84 px square derivative:

   ```
   python -c "from PIL import Image; Image.open('images/icon.png').convert('RGBA').resize((84, 84), Image.LANCZOS).save('website/assets/images/icon.png', optimize=True)"
   ```

3. Regenerate the tab icon with its three frames:

   ```
   python -c "from PIL import Image; Image.open('images/icon.png').convert('RGBA').save('website/assets/images/favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)])"
   ```

4. Keep the `width="84" height="84"` attributes in each page in step with the
   derivative's intrinsic size. The stylesheet displays the logo 28 px high with
   `width: auto`, so the attribute pair is what prevents a layout shift.

### Change the header or footer

The shell is repeated in all seven pages and the checker compares them. Make the
same edit in every page, keep the markup identical, run the checker, and open
each page, because a change to the navigation affects all seven.

### Keep the content honest in one pass

1. Decide which file the fact belongs to — a model, an article, or a release —
   and write it there, and nowhere else.
2. Cross-reference by `id`, `slug`, or `version`; never copy a value between
   files.
3. Omit what you cannot verify, or write `null`, and keep each `date` the
   publication date it claims to be rather than an estimate.
4. Run `.\venv\Scripts\python.exe website\tools\check_content.py` and expect
   `no findings`.
5. Preview with `python -m http.server 8000 --directory website` and open each
   page the change can reach.
6. Confirm nothing under `backend/`, `frontend/`, `models/`, or `packaging/`
   belongs to the change, and review `git diff --stat`.
7. Commit only the intended website files, after the user has accepted them.
8. Confirm the run in the Actions tab and the changed page on the live site.

## Known gaps

The site is incomplete here, and none of these permits calling it finished.

| Gap | What it means |
| --- | --- |
| No article exists | `data/updates.json` is `[]`, so the article template and its block renderer are implemented but have never been exercised by a committed record. The first article is their first real test |
| Development files are public | `README.md` (30,939 B, `text/markdown`) and `tools/check_content.py` (38,555 B, `application/octet-stream`) are served, because the artifact is all of `./website`. Excluding them needs a staging step in the workflow |
| The base path is fixed | `404.html` hard-codes `/recogniser-desktop/`, so the site cannot move to another base path or a custom domain without editing that page and the checker |
| The checker is not in the pipeline | The workflow uploads and deploys without running it, so a broken content file reaches the site if the local check was skipped |
| Two version sources | `packaging/version.txt` and `data/releases.json` are independent, and nothing compares them. [RELEASING.md](RELEASING.md) owns the order that keeps them consistent |
| No page metadata | No page has a `<meta name="description">` or any social-preview tag, so a shared link shows a bare URL |
| The scripts are untested | The JavaScript has no automated test; verification is the checker plus a preview, and the Python test suite covers the backend only |
| One model page | Only `numbers-0` is published, so multi-series ordering and a model with an image are documented but unproven |

## See also

- [../website/README.md](../website/README.md): preview and check the site.
- [RELEASING.md](RELEASING.md): producing the release a record describes.
- [MODELS.md](MODELS.md): the registry a model record is checked against.
- [INSTALL.md](INSTALL.md): what the download page's installer does when run.
- [../.github/workflows/static.yml](../.github/workflows/static.yml): the deploy
  workflow described above.
