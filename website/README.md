# Website

The public site: plain HTML, CSS, and JavaScript with no build step, no package
manager, and no external resource, so the committed files are exactly what is
published. It imports nothing from `frontend/` or `backend/`, and nothing in the
desktop application loads it.

[docs/WEBSITE.md](../docs/WEBSITE.md) owns the page inventory, the three content
schemas, the maintenance procedures, publishing, and the known gaps.
[docs/RELEASING.md](../docs/RELEASING.md) owns the release sequence.

## Preview

From the project root:

```powershell
python -m http.server 8000 --directory website
```

Open <http://localhost:8000/>. Without Python on `PATH`, use
`.\venv\Scripts\python.exe -m http.server 8000 --directory website`. Do not open
the pages as `file://` URLs: they fetch their content, and `404.html` needs the
live site's `/recogniser-desktop/` base path.

## Check

```powershell
.\venv\Scripts\python.exe website\tools\check_content.py
```

It checks the content files, the pages, their links and resources, and the model
registrations, prints one line per finding, and exits non-zero. A clean tree
prints the record and page counts followed by `no findings`.

The workflow uploads this whole directory, so these notes and
`tools/check_content.py` are served publicly; see the known gaps in
[docs/WEBSITE.md](../docs/WEBSITE.md#known-gaps).

See also [docs/INSTALL.md](../docs/INSTALL.md) for installing a published build.
