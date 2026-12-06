# recogniser

A minimal desktop application for trying trained neural networks on your own input. It
opens in a native window, lists the registered models by category, and recognises uploaded
images and drawings without sending anything off the machine.

The registry holds one category, `Numbers`, with one model, `recogniser 0 (numbers)`.

## Requirements

- Windows 10 or 11 with the Microsoft Edge WebView2 Runtime, installed with Microsoft Edge
  by default
- Python 3.10 or newer for a source checkout

Only Windows 11 x64 has been tested. [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) covers a source
checkout; [docs/INSTALL.md](docs/INSTALL.md) covers a published build.

## Install

From the project root:

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

If PowerShell's execution policy blocks `Activate.ps1`, call the virtual environment's
interpreter directly: `.\venv\Scripts\python.exe -m pip install -r requirements.txt`.

## Launch

From the project root, with the virtual environment active:

```powershell
python -m backend.main
```

The module must be launched from the project root so that `backend` is importable.
Frontend and model paths resolve from their source locations rather than the working
directory. Without activation, run `.\venv\Scripts\python.exe -m backend.main`.

## Tests

From the project root:

```powershell
python -m unittest discover -s tests -v
```

The suite is `unittest`, with no GUI, network access, or real inference. It covers registry
integrity, the model resource mapping, adapter mode coverage, API validation and fallback
messages, and adapter error-to-status mapping.

## Build and install

The Windows bundle and the Inno Setup installer are produced with one command each:

```powershell
.\packaging\build.ps1            # tests, bundle, frozen self-tests, manifest
.\packaging\build.ps1 -Installer # package the verified bundle as a setup file
```

Building the installer needs Inno Setup 7; installing a finished build needs neither Python nor
this repository. [docs/BUILDING.md](docs/BUILDING.md) covers prerequisites, outputs, and
troubleshooting; [docs/INSTALL.md](docs/INSTALL.md) covers installing and uninstalling.

## Website and releases

The public site is published from `website/` to
<https://veratic-labs.github.io/recogniser-desktop/> by `.github/workflows/static.yml` on
every push to `main`. [docs/WEBSITE.md](docs/WEBSITE.md) owns its content files and publishing
rules; [docs/RELEASING.md](docs/RELEASING.md) turns a reviewed build into a published release.

## Current behaviour

- The welcome screen lists the registered categories under **Select a category**, today only
  `Numbers`, and **Open** enters the selected category. A category opens one shared view
  serving every model in it; **Back to categories** and the header wordmark return to the
  welcome screen, and reopening a category resets it to its first model and input mode.
- The **Model** dropdown sits in the action row left of **Recognise**. The description and
  instructions above the input area describe the selected model. Switching models keeps the
  current input, clears the previous result, and ignores a request still outstanding for the
  previous model.
- **Image upload** accepts PNG and JPEG files up to 20 MB. A valid selection replaces the
  placeholder with the original image in a responsive preview of about 320 × 320 CSS pixels,
  scaled to fit without cropping and pixelated when enlarged so digit pixels stay sharp;
  **Recognise** runs inference only when clicked. Another selection replaces the preview and
  clears the result, while cancelling the picker keeps both.
- **Freehand drawing** shows a canvas that follows the resolved theme. **Clear** empties it,
  disables itself, and drops the previous result; it stays disabled until the canvas has ink.
  Changing the appearance recolours background and strokes together.
- A submitted drawing carries a `canvas_polarity` value describing the submitted pixels
  rather than the current theme, so a prediction does not depend on the appearance setting;
  a blank canvas is rejected before inference.
- For `numbers-0`, preprocessing, the `0.90` acceptance threshold, and the
  unable-to-predict message are model behaviour, documented in
  [docs/MODELS.md](docs/MODELS.md). The confidence percentage is never displayed.
- Result and status styling follow
  [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#the-result-envelope); a model failure never
  reveals internal details or a path, and there is no separate processed-image preview.
- Light mode is the default, and the appearance menu offers Light, Dark, and Follow system.
  The choice is held in memory for the session, because persistence is an open product
  decision.

## Project layout

```text
backend/              Python: window, bridge API, registry, paths, diagnostics, adapters/
frontend/             WebView: index.html, css/, js/, categories/
models/0-numbers/     The ONNX model and its original inference script
packaging/            build.ps1, launcher.py, prepare_build.py, spec, iss, version.txt, assets/
tests/                test_registry_and_api.py, test_paths_and_diagnostics.py
website/              Public site: pages, assets/, data/, tools/check_content.py
docs/                 ARCHITECTURE.md, MODELS.md, DEVELOPMENT.md, BUILDING.md, INSTALL.md,
                      WEBSITE.md, RELEASING.md
docs/plans/           README.md and archive/ with completed plans 001-004
.github/workflows/    static.yml, which publishes website/ to GitHub Pages
AGENTS.md, README.md  Agent workflow policy and this entry point
requirements.txt      Runtime dependency version ranges
LICENSE               Apache License 2.0
```

What each component is responsible for is in
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#component-map); [docs/MODELS.md](docs/MODELS.md) and
[docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) cover model integration and day-to-day work, and
[docs/plans/README.md](docs/plans/README.md) explains the plan lifecycle. `venv/`,
`.webview-data/`, `.tmp/`, `build/`, `dist/`, and Python caches are ignored by Git; model
resources are intentional repository content.

## Documentation

Every documentation file in the repository, with the subject each one owns.

| Document | Owns |
| --- | --- |
| [AGENTS.md](AGENTS.md) | Agent workflow: session start, boundaries, milestone reports, commit approval, no unprompted pushes |
| [004-documentation-reorganisation](docs/plans/archive/004-documentation-reorganisation.md) | The reorganisation of the documentation, kept as evidence |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Components, data flow, the bridge contract, the registry contract, and the result envelope |
| [docs/MODELS.md](docs/MODELS.md) | Model registry, model integration requirements, preprocessing, and result policy |
| [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) | Source environment, run and test commands, diagnostics, temporary files |
| [docs/BUILDING.md](docs/BUILDING.md) | Bundle and installer build, outputs, build troubleshooting |
| [docs/INSTALL.md](docs/INSTALL.md) | Installing, upgrading, and uninstalling a published build |
| [docs/RELEASING.md](docs/RELEASING.md) | Version bump to a published release, naming, publication order |
| [docs/WEBSITE.md](docs/WEBSITE.md) | Website pages, content schemas, maintenance, deployment |
| [docs/plans/README.md](docs/plans/README.md) | Plan states, approval, numbering, archiving, and the archive index |
| [001-initial-development](docs/plans/archive/001-initial-development.md) | The original application plan, kept as evidence |
| [002-packaging](docs/plans/archive/002-packaging.md) | The bundle and installer plan, kept as evidence |
| [003-website](docs/plans/archive/003-website.md) | The website plan, kept as evidence |
| [website/README.md](website/README.md) | The site's preview and content-check commands |

## Extending

[docs/MODELS.md](docs/MODELS.md) is the procedure: put the model's resources under `models/`,
write an adapter, register a `ModelRegistration` in `backend/model_registry.py`, and add the
files to `packaging/recogniser.spec` when you package the application. The adapter exposes one
function per input mode its category offers, so a Numbers model needs `recognise_upload` and
`recognise_drawing` (see below).

A new category also needs a `CategoryRegistration` and a shared view implementing the contract
below. Register a model only when its resources and adapter are ready; the test suite rejects
duplicate IDs and a missing mode function.

## Adapter contract

The API imports the dotted module named by `ModelRegistration.adapter` and calls the
function matching the requested category mode:

| Category mode | Required adapter function | Arguments |
| --- | --- | --- |
| `upload` | `recognise_upload` | `image_data_url` |
| `drawing` | `recognise_drawing` | `image_data_url`, `canvas_polarity` |

Each function returns the shared envelope with the keys `status`, `prediction`, `confidence`,
and `message`. The statuses, the interface's response to each, the API's validation order,
the fallback messages, and the frontend's degradation rules are owned by
[ARCHITECTURE.md](docs/ARCHITECTURE.md#the-result-envelope).

Adapters raise `backend.adapters.InvalidInputError` for unusable user input, whose message
reaches the user, and `backend.adapters.ModelUnavailableError` for missing model files, an
incompatible ONNX interface, or a failed inference call, which is logged and answered with
the generic model-error message. Any other exception while importing, looking up, or calling
the adapter becomes the generic `error` envelope, so the frontend never receives a traceback
or a resource path.

Uploads must be a base64 PNG or JPEG data URL and drawings a base64 PNG plus
`canvas_polarity`, either `dark_on_light` or `light_on_dark`, which describes the submitted
pixels rather than the current appearance setting. The adapter, not the API, rejects a
malformed payload, and it owns its model's input dimensions, preprocessing, output
interpretation, and confidence policy, loading resources lazily; [docs/MODELS.md](docs/MODELS.md)
is the integration guide.

## Category view contract

A category view is a JavaScript object registered at
`window.recogniser.views[category.frontend_view]`. Its script must load before
`frontend/js/main.js`, because shared navigation reads the registry while the application
starts.

### `renderMode(mode, container, host)`

Called when the category opens and whenever the user selects a mode, with the category's
input-mode object (`id`, `label`, `hint`), the empty mode panel, and helpers for the
mounted input. The shared layer clears the panel and the previous result before calling it.

- `host.setStatus(message, tone)` sets the status text and tone; `host.setReady(ready, reason)`
  enables or disables **Recognise** and sets its explanatory tooltip.
- `host.provideSubmission({ isReady, submit })` registers the active input: `isReady()` reports
  usable input and `submit()` returns the recognition promise. `host.inputChanged()`
  invalidates an outstanding request, clears the previous result, disables **Recognise**, and
  resets the button text when the input is replaced or edited.
- `host.getCategory()` and `host.getModel()` return the current selections; read them when
  submitting rather than capturing them when the view mounts.

The shared layer refuses duplicate submissions while a request is busy and ignores a result
whose request was invalidated by an input or model change.

### `renderResult(result, container)`

Called for a successful (`status: "ok"`) result after the result area is cleared. The renderer
appends the category-appropriate markup to `container` and returns exactly `true` when it added
content, or `false` when it cannot or chooses not to display the result. A missing renderer,
`false`, or a thrown exception leaves the result area empty while the status line still
reports success, and `true` makes the shared layer show the result area with success styling.

The renderer must not require an integer prediction or a confidence score. The Numbers
view, registered under the `numbers` key, renders the label “Predicted digit” and the
value, and returns `false` when the prediction is not an integer. Models in one category
may return different result data.

## Current limitations

- No discovery, plugin system, or hot loading: every addition is an explicit registration.
- Windows with WebView2 and `CPUExecutionProvider` only; other desktop platforms, GPU
  execution, and anything beyond one Windows 11 x64 machine are unverified.
- Only one category and one model are registered. Model files load on demand and are reused,
  and a missing or incompatible one produces the generic model-error message.
- The Numbers adapter's PNG, JPEG, and 20 MB upload limits, and its one adapter module per
  model, are that model's choices rather than shared rules.
- The appearance preference is held in memory, because persisting it remains an open product
  decision.
- Recognition history, multi-digit detection, and general OCR are out of scope, and a
  non-digit image is not guaranteed to produce low confidence.
- The automated suite covers the backend only, with no committed frontend DOM runner, so an
  interface change needs the manual checks in [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).
- The installer is unsigned and has no automatic updates.

## Licence

Apache License 2.0. See [LICENSE](LICENSE).
