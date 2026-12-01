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
    images/icon.png     Header logo, copied unchanged from images/icon.png
  data/
    models.json         Model metadata read by the catalogue and detail pages
  .nojekyll             Tells GitHub Pages to serve files without Jekyll
```

The model catalogue and the model detail page are rendered in the browser from
`data/models.json`. The homepage and the update pages still show static empty
states, and the update article template is not wired to data yet; later
milestones add those.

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
`.site-nav`, `.site-footer`, `.button` (with `.button--secondary`), `.card` and
`.card-list` (with `.card__title`, `.card__summary`, `.card__meta`,
`.card__image`), `.label`, `.lede`, `.empty-state`, `.model-meta`, `.spec-list`
(with `.spec-list__row`, `.spec-list__term`, `.spec-list__description`), and
`.visually-hidden`.

## Scripts

`assets/js/` holds two classic scripts, loaded with `defer` in that order, so no
build step, module loader, or bundler is involved:

- `site.js` defines `window.Site`: the JSON fetch wrapper, UTC date parsing and
  `Intl.DateTimeFormat` display, element builders, and the loading, empty, and
  error states.
- `models.js` defines `window.Models`: reading `data/models.json`, sorting,
  cards, the detail page, and the not-found and failure states.

Content text reaches the page only through `textContent` and DOM builders;
`innerHTML` is never used, so text in a content file cannot become markup. A
URL is only assigned to `href` or `src` after a check that accepts relative site
paths, `http:` and `https:` links, and `assets/images/models/` paths.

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
  exists, the download page says so.
- Model facts live only in `data/models.json`. Never repeat a model name, date,
  architecture, or figure in HTML or JavaScript; add or correct it in the JSON
  record and the listing, the detail page, and the links follow.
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
