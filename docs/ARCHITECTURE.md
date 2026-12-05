# Architecture

How the parts of recogniser fit together: the runtime components, how a launch
becomes a window, and the contracts each layer promises the next. Model
integration is in [MODELS.md](MODELS.md), the source environment and commands in
[DEVELOPMENT.md](DEVELOPMENT.md), and packaging in [BUILDING.md](BUILDING.md).

This document describes the repository as it is today. Where a fact is owned
elsewhere, the owner is named and linked rather than copied.

## Component map

| Component | Contents | Responsibility |
| --- | --- | --- |
| `backend/` | `main.py`, `api.py`, `model_registry.py`, `paths.py`, `diagnostics.py`, `adapters/` | Everything that runs Python: window creation, the bridge API, registration data, resource resolution, logging, the self-test, and the model adapters |
| `frontend/` | `index.html`, `css/`, `js/`, `categories/` | Everything that runs inside the WebView: navigation, category views, input controls, and result and status presentation |
| `models/` | `0-numbers/` | Model resources only: the ONNX file and the original inference script, one directory per model |
| `tests/` | `test_registry_and_api.py`, `test_paths_and_diagnostics.py` | Standard-library `unittest` checks. No GUI, no network, no inference |
| `packaging/` | `build.ps1`, `launcher.py`, `prepare_build.py`, `recogniser.spec`, `recogniser.iss`, `version.txt`, `assets/` | Bundle and installer build; see [BUILDING.md](BUILDING.md) |
| `website/` | pages, `assets/`, `data/`, `tools/` | The public site. Independent of the application: it imports nothing from `backend/` or `frontend/`, and the application loads nothing from it |
| `docs/` | this file and its neighbours | Standing documentation |

Root files: `README.md` (entry point), `AGENTS.md` (agent workflow policy),
`requirements.txt` (runtime dependencies), `LICENSE`, `.gitignore`, and `PLAN.md`
while a substantial task is under way. When no such task is under way `PLAN.md` is
absent, and the record of past planning is [docs/plans/](plans/README.md).

### Boundaries

- The frontend never imports a Python module. Every backend call crosses the
  WebView bridge described below.
- The backend never inspects or renders the DOM. It returns data.
- A model's preprocessing, tensor layout, output interpretation, and confidence
  policy belong to that model's adapter, never to the API layer, the registry, or
  a category view.
- Shared frontend code owns navigation, the status line, and the result area. A
  category view owns only its input controls and the markup for a successful
  result.
- The website shares no code and no data file with the application. It repeats
  model facts by hand, in its own content file.

## Launch sequence

Both entry points start the same Python code:

```text
python -m backend.main                    a source checkout
packaging/launcher.py -> backend.main     a PyInstaller bundle
```

1. `backend.main.main()` reads its arguments. `--self-test` selects the
   non-interactive path described in [DEVELOPMENT.md](DEVELOPMENT.md).
2. `diagnostics.configure_logging()` opens the log file in the writable data
   directory. If that directory cannot be created, `main()` reports the failure
   and returns exit code `1` without opening a window.
3. `diagnostics.detect_renderer()` asks pywebview which renderer it would use.
   Anything other than `edgechromium` is refused with a message naming the WebView2
   Runtime, because the interface is only verified on that renderer.
4. `create_window()` resolves `frontend/index.html` through `paths.resource_path()`
   and calls `webview.create_window()` with title `recogniser`, size 1000 × 760,
   minimum size 720 × 560, background `#FAFAF9`, and `js_api=Api()`. A missing
   entry point raises and is reported as a startup failure.
5. `webview.start(private_mode=True, storage_path=...)` runs the event loop until
   the window closes. Browser storage lives under `data_dir()/webview-data`, never
   inside the install directory.
6. The page loads `js/bridge.js`, `js/settings.js`, `categories/numbers.js`, and
   `js/main.js` in that order, because each depends on the previous one. The shared
   layer then requests the category list once and renders the welcome screen.

The window is created before `webview.start()` because the API object is bound at
creation time. The registry is read once per page load, so there is no hot reload.

## The WebView bridge contract

`webview.create_window(js_api=Api())` exposes the public methods of the
`backend.api.Api` instance as `window.pywebview.api.<method>`. pywebview passes
positional arguments through and serialises the return value as JSON.

| Method | Arguments | Returns |
| --- | --- | --- |
| `get_categories()` | none | list of category objects |
| `recognise_category_upload()` | `category_id`, `model_id`, `image_data_url` | result envelope |
| `recognise_category_drawing()` | `category_id`, `model_id`, `image_data_url`, `canvas_polarity` | result envelope |

These three methods are the whole bridge. Adding a public method to `Api` adds a
bridge method; nothing registers it separately.

`frontend/js/bridge.js` is the only file that touches `window.pywebview`. It:

- resolves `window.pywebview.api`, waiting for the `pywebviewready` event for up to
  10 seconds and rejecting with a plain `Error` if the backend never appears;
- wraps the three methods as promise-returning functions `getCategories()`,
  `recogniseCategoryUpload()`, and `recogniseCategoryDrawing()`;
- rejects when `get_categories()` does not return an array or a recognition call
  does not return an object, so the shared layer never receives a shape it cannot
  interpret.

Argument shapes:

- `image_data_url` is a base64 data URL. Uploads carry `image/png` or `image/jpeg`;
  drawings always carry a PNG plus a `canvas_polarity` value of `dark_on_light` or
  `light_on_dark`, which describes the submitted pixels rather than the current
  appearance setting.
- The adapter, not the bridge, decides whether a payload is usable. Anything it
  cannot use becomes `InvalidInputError` and then an `invalid_input` result.

### A recognition request, end to end

1. The mounted category view reads the current category and model from its host
   and produces the payload. It reads them at submission time, so switching models
   reuses the same input panel.
2. `bridge.js` calls the matching API method.
3. `Api` resolves the request: the category, then the model and its `category_id`,
   then the requested input mode. A failure here returns an error envelope without
   importing anything.
4. `Api` imports the adapter module named by the model registration, looks up
   `recognise_<mode-id>`, and calls it. The adapter prepares the input, runs the
   model, and applies its own result policy.
5. The adapter's envelope is returned unchanged. Exceptions are converted as
   described under "Errors and fallbacks".
6. `frontend/js/main.js` applies the envelope: a success is offered to the category
   view's `renderResult()`, and the status line carries the message and tone. An
   incomplete or superseded request cannot update the view, because each request
   carries a token that an input change, a model switch, or a new submission
   invalidates.

## The registry contract

`get_categories()` returns a list of category objects in registration order. Each
category carries:

| Field | Type | Purpose |
| --- | --- | --- |
| `id` | text | Stable identifier used as the first bridge argument |
| `label`, `description`, `guidance` | text | Display text for the welcome card and the category header |
| `frontend_view` | text | Key into `window.recogniser.views` for the shared category view |
| `input_modes` | list of `{id, label, hint}` | The interactions the category offers, in tab order |
| `models` | list of model objects | The models registered in this category |

Each model carries `id`, `category_id`, `series`, `display_name`, `description`,
`instructions`, and `input_label`. A model's `adapter` and `resource_dir` are
deliberately not sent to the frontend: the browser has no business knowing a module
path or a filesystem layout.

Registration is explicit Python data. There is no discovery, no plugin loading, and
no directory scan. The dataclasses, their fields, and the rules a registration must
satisfy are owned by [MODELS.md](MODELS.md); `backend/diagnostics.py` re-checks the
same shape at runtime and in the self-test.

## The result envelope

Every recognition returns the same four keys, whatever the model:

```python
{
    "status": "ok" | "uncertain" | "invalid_input" | "error",
    "prediction": ...,   # model-specific, or None
    "confidence": ...,   # model-specific, or None
    "message": "...",    # user-facing text
}
```

| Status | Meaning | What the UI does |
| --- | --- | --- |
| `ok` | The model produced a usable answer | Offers the envelope to the category view's `renderResult()`, then reports success in the status line with success styling |
| `uncertain` | The model ran but the answer is not usable | Shows the message with warning styling and no result card |
| `invalid_input` | The supplied input cannot be used | Shows the message with warning styling and no result card |
| `error` | The model or the application could not complete the request | Shows the message with error styling |

The shared layer does not require an integer prediction or a confidence score.
`prediction` and `confidence` are model-specific by design, so one category can hold
models that answer differently. What each current model returns, and the rules
behind it, are in [MODELS.md](MODELS.md).

## Errors and fallbacks

Order and messages in the API layer:

1. Unknown category → `That category is not available.`
2. Unknown model, or a model whose `category_id` is not the requested category →
   `That model is not available in this category.`
3. An input mode the category does not offer → `That category does not support
   image upload.`, `That category does not support drawing input.`, or the neutral
   fallback `That category does not support this input mode.`

Adapter failures:

- `InvalidInputError` becomes `invalid_input` with the adapter's own message. The
  adapter is expected to write that message for the user.
- `ModelUnavailableError`, a missing adapter function, an import failure, and any
  other exception are logged with a traceback through the module logger and returned
  as `error` with one generic message: `The model could not be loaded or run. Try
  again, or restart the application.` Internal details and paths never reach the
  frontend.

Frontend fallbacks, so that a partial registration degrades instead of crashing:

| Situation | Behaviour |
| --- | --- |
| The category list cannot be loaded | The welcome screen offers a **Try again** action |
| Category has no registered models | The view reports that the category has no models yet |
| Category has no input modes | The view reports that the category has no input modes yet |
| `window.recogniser.views[frontend_view]` is missing | The view reports that the category has no interface yet |
| The view has no `renderMode()` for a mode | The panel reports that the mode has no interface yet |
| `renderResult()` is missing, declines, or throws | Recognition is still reported as successful; no result card is shown |

## Paths and resources

Two locations, deliberately separate:

- **Read-only resources** — `resource_root()`, `resource_path()`, and
  `model_resource_path()`. These resolve to the extraction directory of a frozen
  bundle and to the project root in a source checkout, never to the process working
  directory. A model's `resource_dir` is stored relative and POSIX-style, so
  renaming a display name never renames a directory.
- **Writable user data** — `data_dir()`. It defaults to `%LOCALAPPDATA%\recogniser`
  and can be relocated with `RECOGNISER_DATA_DIR`, which must be an absolute path.
  The application never writes inside its install directory.

Exact locations, overrides, and the commands that show them are in
[DEVELOPMENT.md](DEVELOPMENT.md).

## What the architecture deliberately does not do

- **No network access.** The application never sends input or results anywhere.
  User input is not uploaded, stored, or logged as an image.
- **No database and no user data store.** Beyond the log file, the self-test report,
  and WebView browser storage, nothing is persisted. The appearance preference is
  currently held in memory for the session only.
- **No model or category discovery.** Registration is explicit data, and a
  category's frontend view is included by an explicit `<script>` tag.
- **No automatic updates and no telemetry.** A new version arrives as a new
  installer; see [INSTALL.md](INSTALL.md).
- **One process, one window.** Recognition runs in the backend process, and a
  request is refused while another is in flight rather than being queued or run in
  parallel.

## History

The layered structure comes from [the archived initial development
plan](plans/archive/001-initial-development.md): a Python backend behind pywebview,
a plain HTML and JavaScript frontend, and models kept as resources with adapters
around them. A later category-navigation change replaced per-model views with one
shared view per category. That plan records the reasoning; this document records the
result. How plans are archived is described in [plans/README.md](plans/README.md).

See also: [MODELS.md](MODELS.md) for model integration, [DEVELOPMENT.md](DEVELOPMENT.md)
for the source environment and commands, [BUILDING.md](BUILDING.md) for the bundle,
[INSTALL.md](INSTALL.md) for installing a build, and [../README.md](../README.md) for
the adapter and category-view contracts that frontend and model authors work to.
