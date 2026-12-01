# Recogniser website

The public website for the Recogniser desktop application. It is plain HTML and
CSS with no build step, no package manager, and no external resource, so the
committed files are exactly what gets published.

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
    images/icon.png     Header logo, copied unchanged from images/icon.png
  .nojekyll             Tells GitHub Pages to serve files without Jekyll
```

JavaScript and the content data files are added by later milestones. Until
then, the homepage and listing pages show empty states for models and updates.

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
`.card-list`, `.label`, `.lede`, `.empty-state`, and `.visually-hidden`.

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
