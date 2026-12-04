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
    images/icon.png     Header logo, copied unchanged from images/icon.png
  data/
    models.json         Model metadata read by the catalogue and detail pages
    updates.json        Update articles read by the listing and article pages
    releases.json       Published releases read by the download page and home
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

The committed file is `[]` until the first public release. One record has the
shape below. It is an example: it records no real release and asserts nothing
about what has been published. Every value in a real record must come from the
published release, not from a plan, and the asset fields stay `null` until the
asset exists:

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
| A `current` entry with an `installer` URL | Version, date, size, checksum, enabled installer and `.sha256` links, release notes only when `notesSlug` resolves |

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

Reusable pieces are `.site-header`, `.site-brand` (the logo and wordmark link),
`.site-nav`, `.site-footer`, `.button` (with `.button--secondary` and its
disabled appearance), `.hero` (with `.hero__version`), `.section` (with
`.section__head`, `.section__more`), `.page-head`, `.prose` (with
`.prose-list`), `.card` and `.card-list` (with `.card__title`, `.card__summary`,
`.card__meta`, `.card__image`), `.label`, `.lede`, `.empty-state`,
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
- The header logo is `assets/images/icon.png`, a byte-identical copy of the
  application icon `images/icon.png` at the project root. Change the original,
  then copy it again; never edit or re-export the website copy on its own. The
  stylesheet sets its height and leaves the width automatic, so the aspect ratio
  is kept.

## Deployment

Publishing is not configured yet. A later milestone adds the GitHub Actions
workflow that publishes this directory to GitHub Pages. When it does, the
development-only files are excluded: this `README.md` and `tools/`.
