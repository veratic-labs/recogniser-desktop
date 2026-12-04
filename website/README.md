# Recogniser website

The public website for the Recogniser desktop application. It is plain HTML,
CSS, and JavaScript with no build step, no package manager, and no external
resource, so the committed files are exactly what gets published.

The site is independent of the desktop application: it does not import anything
from `frontend/` or `backend/`, and nothing in the application loads it.

## Structure

```text
website/
  index.html            Home
  models/
    index.html          Model catalogue
    model.html          Shared model detail template (?id=)
  updates/
    index.html          Update list
    article.html        Shared update article template (?slug=)
  download/
    index.html          Download, platforms, requirements, install notes
  404.html              Not-found page (served by GitHub Pages)
  assets/
    css/styles.css      Single stylesheet: tokens, layout, and components
    js/site.js          Shared helpers: fetch, dates, element builders, states
    js/models.js        Model catalogue and model detail rendering
    js/updates.js       Update listing and update article rendering
    js/download.js      Release records and the three download states
    js/home.js          Homepage version line and the two latest blocks
    images/icon.png     Header logo: 84 px screen derivative of images/icon.png
    images/favicon.ico  Tab icon: 16, 32, and 48 px sizes from the same image
  data/
    models.json         Model metadata read by the catalogue and detail pages
    updates.json        Update articles read by the listing and article pages
    releases.json       Published releases read by the download page and home
  tools/
    check_content.py    Development-only consistency check (never published)
  .nojekyll             Tells GitHub Pages to serve files without Jekyll
```

The model catalogue, the model detail page, the updates listing, and the update
article template are rendered in the browser from `data/models.json` and
`data/updates.json`. The download page and the homepage's version line read
`data/releases.json`, and the homepage's two latest blocks reuse the card and
row renderers of the listing pages, so no page holds a copy of a fact that lives
in a content file.

## Model content

`data/models.json` is a list of objects, one per model. `id` is required and
must be unique; every other field may be `null` or omitted, and a field that is
absent is left out of the page rather than shown empty.

| Field | Meaning |
| --- | --- |
| `id` | Stable identifier, used as `model.html?id=<id>` and in links |
| `series` | Series number, for readers only. It never affects the order |
| `name` | Display name, in the model's own form (`recogniser 0 (numbers)`) |
| `category`, `categoryId` | Category label and identifier. Not shown yet |
| `published`, `updated` | `YYYY-MM-DD` dates, or `null` if not verified |
| `task` | One line naming what the model recognises |
| `summary` | One paragraph describing the model |
| `architecture`, `dataset` | Architecture and training data, as prose |
| `inputs` | List of accepted input kinds |
| `inputSize`, `output` | Input shape and what the model produces |
| `resultPolicy` | How a score becomes a result for the reader |
| `evaluation` | List of verified results. Leave empty until measured |
| `limitations` | List of statements about what the model cannot do |
| `image` | Path under `assets/images/models/`, or an object with `src` and `alt` |

Records are ordered by their latest date, `updated` or otherwise `published`,
newest first. Records without a date come after dated records and are ordered by
name. The series number is never used for ordering.

To add a model, add one object to `data/models.json` and, if there is one, an
image under `assets/images/models/`. Nothing else changes: no page or script
edit is needed, and the card, the detail page, and the links follow from the
record.

## Update content

`data/updates.json` is a list of objects, one per update article. `slug`,
`title`, and `date` decide whether a record is listed: a record missing any of
them cannot be linked to or ordered, so it is skipped with a console warning
instead of being rendered as a broken row.

| Field | Meaning |
| --- | --- |
| `slug` | Stable identifier, used as `article.html?slug=<slug>` |
| `title` | Article heading, and the title on the listing row |
| `date` | Publication date as `YYYY-MM-DD` |
| `type` | `application`, `model`, or `project`. No other value renders a label |
| `summary` | One sentence shown under the title in the listing |
| `body` | Ordered list of content blocks (below) |
| `models` | List of `models.json` ids the article is about |
| `release` | Version of a release the article is about, or omitted |

The listing shows every record, sorted by `date`, newest first, and uses the
title as a stable tiebreaker when two are published on the same day. The article
template renders whichever record its `?slug=` names; any other slug, or no slug
at all, shows the not-found state with a link back to the listing. A newer entry
at the top of the file never displaces an older article: every slug stays
reachable.

`models/model.html` also gains a "Related updates" section listing the articles
whose `models` list names that model. The section is left out entirely when no
article refers to the model, so the page renders as it did before. An article's
"Related" section likewise lists the models it names, and links the Download
page only when its `release` is the current release (see below).

### Body blocks

`body` is a list of blocks, rendered in order.

| `type` | Fields | Renders as |
| --- | --- | --- |
| `paragraph` | `text` | A paragraph |
| `heading` | `text` | A section heading |
| `list` | `items` (list of strings) | A bulleted list |
| `image` | `src`, `alt`, `caption` (optional) | A figure with a caption |
| `link` | `text`, `url` | A paragraph holding one link |

An unknown block type is skipped with a console warning, so a block added by a
later milestone cannot break an article that already exists. Block text reaches
the page through `textContent`, so markup written inside `text`, `items`, or
`caption` appears as characters.

### URLs in content

- A `link` block holds either an `http:`/`https:` URL or a path inside
  `website/`, written relative to the article page, for example
  `../models/model.html?id=numbers-0`. An external link opens in a new tab with
  `rel="noopener"` and a screen-reader hint.
- A `javascript:`, `data:`, protocol-relative, root-absolute (`/…`), or
  unparseable URL is refused. The block then renders its text with no `href`, so
  a bad value degrades to a sentence instead of a hidden or dangerous link.
- An `image` `src` is written as `assets/images/<file>`, with no scheme and no
  `..`; the article page adds the `../` prefix itself. A refused source renders
  no image at all, and the rest of the article is unaffected.
- Paths stay relative so the site works at `/` and under the
  `/recogniser-desktop/` base path alike.

### Publishing an update

1. Add one object to `data/updates.json`.
2. For an image, copy the file into `assets/images/`.
3. If the article is about an existing model, list that model's `id` in
   `models`.
4. Change nothing else: the listing, the article page, and the related links on
   the model page all follow from the record. No HTML or script edit is needed.

Only real, published articles belong in the committed file. A record added to
test ordering, rendering, or a block type is removed before committing, and the
listing is re-checked afterwards.

## Release content

`data/releases.json` lists published releases only. It is not a copy of
`packaging/version.txt`: that file changes when a build is prepared, while this
one changes when a release is actually published. The two values are allowed to
differ, a difference is not an error, and no page reads `packaging/version.txt`.

Before the first public release the committed file is `[]`; each published
release then adds one record. The shape below is an example rather than a record
of a real release, and no value is copied from it: every value in a real record
must come from the published release, not from a plan, and an asset field stays
`null` until the asset exists:

```json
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
```

| Field | Meaning |
| --- | --- |
| `version` | Version of the published release, and the only version the site shows |
| `date` | Verified publication date as `YYYY-MM-DD`, or `null` while unverified |
| `testedPlatforms` | Fixed wording for the tested platform: `["Windows 11 x64"]` |
| `targetPlatforms` | Documented targets: `["Windows 10 x64", "Windows 11 x64"]` |
| `installer`, `sha256Url` | Absolute URL of the published asset, or `null` |
| `installerSize`, `sha256` | From the build output where available; optional |
| `githubReleaseUrl` | The release's page on GitHub, used by the GitHub Releases links |
| `notesSlug` | Slug of an article in `data/updates.json`, or `null` |
| `current` | Marks the latest public release |

The entry flagged `current: true` is the release the site shows. If no entry
carries the flag, the site renders the no-public-release state; it never falls
back to the newest entry, so an unrecorded release is never presented as
current. More than one flagged entry is ambiguous: the download page and the
homepage version line then show the content-error state rather than guessing.
Platform wording is never taken from a URL or a free-text field, only from
`testedPlatforms` and `targetPlatforms`, and the page states the tested
platform, the documented target, and the excluded platforms separately.

### What the download page shows

| Release records | Current release block |
| --- | --- |
| `[]`, or no entry flagged `current` | "No public release yet" with a GitHub Releases link. No version, no date, no download control, no release-notes link |
| A `current` entry with `installer: null` | Version, date when recorded, a disabled "Installer not published yet", a GitHub Releases link, release notes only when `notesSlug` resolves |
| A `current` entry with an `installer` URL | Version, date, size, the checksum value, an enabled installer link, a `.sha256` link only when `sha256Url` is recorded, release notes only when `notesSlug` resolves |

A value the site cannot vouch for — a scheme other than `http:`/`https:`, a
root-absolute or `..` path, a missing version, a date that is not `YYYY-MM-DD`,
a checksum that is not 64 hex characters, a size without a unit — is dropped
rather than rendered. A bad field degrades to a missing line, never to a broken
or dangerous link. A `notesSlug` that names no article renders no link and logs
a console warning.

### Homepage blocks

The homepage reads the same files. The download action carries the `current`
version as small secondary text, and the line is hidden when no release is
recorded. The two latest blocks render the three newest models and the three
newest updates with the card and row components of the listing pages, in the
same order, each with a link to its full page. An update article's release link
appears only when its `release` names the current release, so the link never
opens a Download page that shows a different version.

### Publishing a release

1. Publish the installer on GitHub Releases and verify the download works and
   its checksum.
2. Add the record to `data/releases.json` with the verified version, date, asset
   URLs, and size.
3. Set `current: true` on the new record and remove the flag from the previous
   one. Keep the previous record.
4. If there is a release-notes article, add it to `data/updates.json` and set
   `notesSlug` to its slug.
5. Change nothing else: the download page, the homepage version line, and the
   article's release link all follow from the records. No HTML or script edit is
   needed.

Only a release that exists publicly is recorded. A version bumped in
`packaging/version.txt` but not published adds nothing here, and the download
page keeps showing the last published release. A record added to demonstrate a
state is removed before committing, and the page is re-checked in the empty
state.

## Consistency check

`tools/check_content.py` is a development-only script that reads the three
content files, the seven pages, the files those pages reference, and the model
registry in `backend/model_registry.py`, then reports everything that does not
match the rules this document describes. It uses the standard library only, adds
no dependency, and is never loaded by a page.

From the project root:

```powershell
.\venv\Scripts\python.exe website\tools\check_content.py
```

Each finding is printed on its own line, prefixed with the file it belongs to,
and the exit status is 1 when there is at least one, so the check can gate a
content commit. No findings means exit status 0, and the run ends with a count of
the records and pages it read. An empty `updates.json` or `releases.json` is
valid and passes.

It checks:

- **Records.** Required fields, `YYYY-MM-DD` dates, `http:`/`https:` URLs, a
  `sha256` of 64 hex characters, an installer size with a unit, unique ids, and
  known block types in an article body.
- **Cross-references.** Every `models.json` record matches the registry's
  categories, models, and series; every article `models` id, `release` version,
  and `notesSlug` names something that exists; every `image` file exists.
- **Releases.** At most one entry flagged `current`, no duplicate version, the
  platform vocabulary, the field names the download page reads, and the required
  fields on the current entry.
- **Pages.** Charset, `lang`, title, viewport, favicon link, the
  `header`/`nav`/`main`/`footer` landmarks, `<main id="main">`, the skip link as
  the first link, exactly one leading `h1` with no skipped level, and a
  `<noscript>` fallback on every page that renders from a content file.
- **Links and resources.** Internal paths resolve to a file; no root-absolute
  path outside `404.html`; `404.html` paths stay under `/recogniser-desktop/`;
  every `img` has an `alt`; every `target="_blank"` has `rel="noopener"`; no
  resource is loaded from another origin.
- **Shared blocks.** The header and the footer are identical across all seven
  pages once the `../` prefix and the `aria-current` marker are normalised, so a
  navigation or footer edit made in one page is reported.
- **Wording.** No page or content file claims an accuracy figure, a benchmark
  result, another platform, a portable build, or a store listing, and no mention
  of Windows 10 omits that it is a documented target that has not been tested.

It never compares `data/releases.json` with `packaging/version.txt`. Those two
record different facts and are allowed to differ (see
[Release content](#release-content)); at most the tool prints an informational
note that the build version is ahead of every published release, which is the
normal state during development and never a finding.

`tools/` and this `README.md` are development-only and are excluded from the
deployment.

## Preview locally

The pages use relative links and one stylesheet, so any static file server
works. From the project root:

```powershell
python -m http.server 8000 --directory website
```

Then open <http://localhost:8000/> and stop the server with <kbd>Ctrl</kbd> +
<kbd>C</kbd>. If `python` is not on the path, use the virtual environment
interpreter instead:

```powershell
.\venv\Scripts\python.exe -m http.server 8000 --directory website
```

Do not open the pages as `file://` URLs. Directory links such as `models/` and
the directory index rely on the server, and `file://` pages resolve them
differently.

`404.html` is the one page that cannot be previewed at the root of this server:
it uses the `/recogniser-desktop/` base path that the GitHub Pages project site
provides in production. Every other page works from <http://localhost:8000/>.

## Design system

`assets/css/styles.css` holds one set of tokens at the top of the file: white
background, black primary text, neutral grey secondary text, system fonts, a
4 px spacing scale, and small corner radii. Sections are separated by
whitespace and a 1 px rule. The site has a light appearance only; there is no
dark theme, colour accent, gradient, or decorative artwork beyond the
application icon used as the header logo.

Reusable pieces are `.skip-link`, `.site-header`, `.site-brand` (the logo and
wordmark link), `.site-nav`, `.site-footer`, `.button` (with `.button--secondary`
and its disabled appearance), `.hero` (with `.hero__version`), `.section` (with
`.section__head`, `.section__more`), `.page-head`, `.prose` (with
`.prose-list`), `.link-list`, `.card` and `.card-list` (with `.card__title`,
`.card__summary`, `.card__meta`, `.card__image`), `.label`, `.lede`,
`.empty-state`,
`.release-panel` (with `.release-panel__title`, `.release-panel__meta`,
`.release-panel__checksum`, `.release-panel__actions`, `.release-panel__note`),
`.model-meta`, `.spec-list` (with `.spec-list__row`, `.spec-list__term`,
`.spec-list__description`), `.model-related`, `.update-list` and `.update-row`
(with `.update-row__link`, `.update-row__title`, `.update-row__meta`,
`.update-row__summary`), `.article-body`, `.article-figure` (with
`.article-figure__caption`), `.article-related`, and `.visually-hidden`.

The updates listing is a rule-separated index rather than cards: the whole row
is one link, so its date, type label, title, and summary share a target and the
list stays compact enough to scan.

## Scripts

`assets/js/` holds five classic scripts, loaded with `defer` in that order, so
no build step, module loader, or bundler is involved:

- `site.js` defines `window.Site`: the JSON fetch wrapper, UTC date parsing and
  `Intl.DateTimeFormat` display, element builders, the content-URL checks, and
  the loading, empty, and error states.
- `models.js` defines `window.Models`: reading `data/models.json`, sorting,
  cards, the detail page, its related-updates block, and the not-found and
  failure states.
- `updates.js` defines `window.Updates`: reading `data/updates.json`, the
  listing rows, the article body blocks and their URL checks, related model
  links, and the not-found and failure states.
- `download.js` defines `window.Download`: reading `data/releases.json`, the
  current-entry selection, the three release states, the version line shared
  with the homepage, and the record validation that drops values the site
  cannot vouch for.
- `home.js` defines `window.Home`: filling the homepage's latest-model and
  latest-update blocks from the catalogue and listing renderers, capped at
  three.

`download.js` and `home.js` load their own content, so a page includes only the
scripts it renders with: the download page loads `site.js` and `download.js`,
and the homepage loads all five.

Content text reaches the page only through `textContent` and DOM builders;
`innerHTML` is never used, so text in a content file cannot become markup. A
URL is only assigned to `href` or `src` after a check that accepts relative site
paths, `http:` and `https:` links, `assets/images/models/` paths, and
`assets/images/` article images.

## Editing rules

- The `<header>` and `<footer>` blocks are repeated in every page. Change them
  in all seven pages together, or they will drift: relative links differ only by
  the `../` prefix on pages one directory deep, and `404.html` uses
  `/recogniser-desktop/` absolute paths.
- Keep internal links relative. Root-absolute paths work only on the production
  base path.
- Record the active section with `aria-current="page"` on one navigation link
  per page.
- The site must not name a version, a release date, an accuracy figure, or a
  published download unless it has been published. When no public release
  exists, the download page says so and the homepage version line is hidden.
- Model facts live only in `data/models.json`. Never repeat a model name, date,
  architecture, or figure in HTML or JavaScript; add or correct it in the JSON
  record and the listing, the detail page, and the links follow.
- Release facts live only in `data/releases.json`. Never write a version, date,
  installer URL, size, or checksum into HTML or JavaScript, and never add a
  second release list; every download control on the site reads the one entry
  flagged `current`.
- Update articles live only in `data/updates.json`. Never write an article's
  title, date, or body into HTML; add a record and the listing, the article
  page, and the model page's related links follow from it.
- A record carries only verified facts. Leave a date `null` and `evaluation`
  empty until a real date or measurement exists, and do not add a temporary
  record to the committed file to demonstrate rendering.
- The product name is written `Recogniser` in headings, page titles, the header,
  the footer, and body copy. Model display names keep their own established form
  (`recogniser 0 (numbers)`), and repository, directory, module, and file names
  are unchanged.
- The header logo is `assets/images/icon.png`, an 84 px derivative of the
  application icon `images/icon.png` at the project root. The stylesheet draws it
  at 28 px, so the derivative is three times the display size and stays sharp on
  1x, 2x, and 3x displays, while the 1254 px original is never served to a
  browser. Change the original and regenerate the derivative as described in
  [Replace the logo or the tab icon](#replace-the-logo-or-the-tab-icon); never
  edit or re-export the website copy by hand. The stylesheet sets its height and
  leaves the width automatic, so the aspect ratio is kept, and the `width` and
  `height` attributes in every page carry the derivative's own pixel size.

## Accessibility

- Every page opens with the skip link to `<main id="main">`, so it is the first
  focusable element and the only way past the header without tabbing through it.
  It is visible on focus, not hidden with `display: none`.
- Every page has exactly one `h1`, leading the main content, and no heading level
  is skipped below it. Section headings are `h2`, and a card or article title is
  never a heading larger than the section that holds it.
- Navigation landmarks carry `aria-label` (`Site`, `Sections`, `Project`), and the
  active page is marked with `aria-current="page"`.
- Images that would only repeat nearby text are decorative. The header logo
  carries `alt=""`; a model or article image uses the `alt` written in its content
  record, and an image field given as a bare path is rendered as decorative.
- A link that opens a new tab says so: `target="_blank"` is always paired with
  `rel="noopener"` and a `.visually-hidden` " (opens in a new tab)".
- Every page that renders content from a JSON file carries a `<noscript>` notice
  inside the container it fills, so a reader with scripting turned off is told why
  the region is empty instead of meeting a blank box.
- Content reaches the page through `textContent` and DOM builders, so nothing in a
  content file can inject markup or an attribute.

## Maintenance checklist

Every change below ends with the same two steps: run
`.\venv\Scripts\python.exe website\tools\check_content.py` from the project root
and expect `no findings`, then preview the affected pages (see [Preview
locally](#preview-locally)). A check that reports something is fixed before the
change is committed.

### Add a model

1. Register the model in the desktop application first
   (`backend/model_registry.py` plus its adapter), so the application and the site
   describe the same thing. The checker reports a `models.json` record whose
   category, model, or series the registry does not declare.
2. Add one object to `data/models.json`, copying `id`, `series`, and `name` from
   the registry verbatim and filling only fields that are verified. Leave
   `published` and `updated` `null` and `evaluation` empty until a real date or
   measurement exists.
3. Add a visual example under `assets/images/models/` and reference it in `image`,
   or leave `image` as `null`.
4. Add an update entry of type `model` to `data/updates.json` announcing it, and
   list the model's `id` in that article's `models`.
5. Change nothing in HTML or JavaScript: the card, the detail page, the metadata
   list, and the related links follow from the record.

**Never:** renumber an existing series, reuse an `id`, reorder the file to change
the display order, or add a card by hand to `models/index.html`.

### Publish an application release

Two distinct events, deliberately separated.

**When the build changes, in the application repository only**

1. Bump `packaging/version.txt`, rebuild, and produce the installer and its
   `.sha256`. Nothing on the website changes yet and `data/releases.json` is not
   edited.
2. Do not commit the installer; `dist/` stays ignored.

**When that build is published**

3. Publish a GitHub Release with the installer and checksum attached, verify the
   download, and note the release date it shows.
4. Add the release-notes article to `data/updates.json` with type `application`, a
   real `date`, and `release` set to the published version — or leave `notesSlug`
   `null` and write the article later, in which case no release-notes link is
   rendered until it exists.
5. Add the record to `data/releases.json` with the published version, the verified
   date, the asset URLs, the Section 5.5.1 platform lists, `notesSlug` when the
   article exists, and `current: true` on the new entry only, removing the flag
   from the previous one. Keep the previous record: the checker rejects two
   `current` entries and a duplicate version.
6. Run the checker and preview the Download page and the homepage. Confirm the
   version shown is the published one and that no page reads
   `packaging/version.txt`. A version bumped there alone changes nothing on the
   site; that difference is expected and is not an error.
7. Check the download page's three states: no current release, a current release
   with no installer, and a current release with an installer.

**Never:** record a version with no published asset, flag an unreleased build as
`current`, point a release-notes link at an article that does not exist, or
duplicate release information onto a page.

### Publish an update article

Follow [Publishing an update](#publishing-an-update). Choose `type` from
`application`, `model`, or `project`, list the model ids the article is about, and
set `release` only when the article is about a recorded release. Remove any record
added to demonstrate rendering before committing.

### Replace a screenshot

The homepage's application preview is still a comment in `index.html`: no approved
screenshot exists yet, and a placeholder, mock-up, or generated approximation must
never stand in for one. When approved captures are supplied:

1. Put the approved image in `assets/images/screenshots/` with a descriptive
   hyphenated name.
2. Replace the preview comment in `index.html` with the figure, keeping the
   `src`, the `alt`, and any caption together.
3. Remove the replaced file in the same change, so no orphan images accumulate.
4. Confirm the new image is the one the user approved; never substitute a
   different capture.

### Replace the logo or the tab icon

1. Change `images/icon.png` at the project root.
2. Regenerate `assets/images/icon.png` from it as an 84 px square, three times the
   28 px display size, and update the `width` and `height` attributes in all seven
   pages to the new pixel size. From the project root, with the virtual
   environment active, the derivative is reproduced by:

   ```powershell
   python -c "from PIL import Image; Image.open('images/icon.png').convert('RGBA').resize((84, 84), Image.LANCZOS).save('website/assets/images/icon.png', optimize=True)"
   ```

   Never edit or re-export the website copy by hand, and keep the original
   `images/icon.png` unchanged.
3. Regenerate `assets/images/favicon.ico` from the same source and keep the 16,
   32, and 48 px sizes. The checker reports a missing favicon link, not a stale
   icon file, so replace both together.
4. Confirm the header logo still renders at its stylesheet height with the aspect
   ratio kept, and that no page hard-codes a different width or height pair.

### Change the navigation or the footer

1. Edit all seven pages in the same change — `index.html`, `404.html`,
   `models/index.html`, `models/model.html`, `updates/index.html`,
   `updates/article.html`, and `download/index.html`.
2. Keep the internal links relative: `../`-prefixed on the pages one directory
   deep, and `/recogniser-desktop/`-prefixed only in `404.html`.
3. Keep `aria-current="page"` on the one link that matches the page.
4. Run the checker. It compares the header and the footer across the seven pages
   and reports the page that differs, so an edit made in one page cannot pass.

### Link the site from the project README

Once the site is live and its URL is known, add one link to it in the project
`README.md` at the repository root. That single link is the only change this plan
makes outside `website/`, and it happens after publication, not before.

### Before every content commit

1. Run the consistency check and expect `no findings`.
2. Preview with `python -m http.server 8000 --directory website` and click
   through every page you touched, with scripting both on and off.
3. Confirm no invented accuracy figure, version, date, platform, screenshot, or
   other record has entered the content files, and no temporary record is left
   behind.
4. Confirm `releases.json` records only published releases, that any `current`
   entry has a verified date and asset URL, and that no page reads
   `packaging/version.txt`.
5. Confirm no release-notes link points at an article that does not exist.
6. Confirm no file outside `website/` changed, apart from an intended `README.md`
   link.

## Deployment

Publishing is not configured yet. A later milestone adds the GitHub Actions
workflow that publishes this directory to GitHub Pages. When it does, the
development-only files are excluded: this `README.md` and `tools/`.

The published site is a project site, so it is served from
`https://<owner>.github.io/recogniser-desktop/` rather than a domain root. Two
files depend on that: `.nojekyll` keeps GitHub Pages from running the directory
through Jekyll, and `404.html` uses `/recogniser-desktop/` paths because GitHub
Pages serves that page at any depth. Every other page stays relative, so the site
also works from `/` and from a local server.
