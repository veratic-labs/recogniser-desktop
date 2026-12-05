# Models

How a model is packaged, registered, and wired into the application, and what the
one model included today actually does. [ARCHITECTURE.md](ARCHITECTURE.md) explains
the layers the adapter sits between; this document is the detail a model author
needs.

## Where a model lives

A model is a resource directory plus a registration plus an adapter:

```text
models/0-numbers/
    model_0_numbers.onnx     the trained model
    model_0_numbers.py       the original inference script, kept unchanged
backend/adapters/numbers.py  preprocessing, invocation, and result policy
backend/model_registry.py    the registration for this model and its category
```

The directory number is part of the directory name only: display names, stable IDs, and
resource paths are independent, so renaming a model never renames a directory. Resources
are read through `paths.model_resource_path()`, which resolves from the project root or a
frozen bundle's extraction directory, never from the process working directory.

## The registry

`backend/model_registry.py` holds the registrations as module-level constants and
exposes small read helpers. Registration is explicit Python data: there is no
discovery, no directory scan, and no configuration file.

| Type | Fields |
| --- | --- |
| `InputMode` | `id`, `label`, `hint` |
| `CategoryRegistration` | `id`, `label`, `description`, `guidance`, `input_modes`, `frontend_view` |
| `ModelRegistration` | `id`, `category_id`, `series`, `display_name`, `description`, `instructions`, `input_label`, `adapter`, `resource_dir` |

Field meanings that are not obvious from the names:

- `id` is stable and internal. It is the value the frontend sends back as
  `category_id` or `model_id`, so it must not change once published.
- `series` is an integer ordering label. No behaviour depends on it.
- `input_label` is model-owned display text for that model's own input format, such as
  `28 × 28`. Models in one category may disagree, so the category does not own it.
- `adapter` is a dotted module path, for example `backend.adapters.numbers`. It is
  imported lazily on first use.
- `resource_dir` is a relative, POSIX-style path such as `models/0-numbers`. It is
  resolved, never joined to a working directory.
- `frontend_view` is the key the frontend uses to find the category's view in
  `window.recogniser.views`. See the category-view contract in
  [../README.md](../README.md#category-view-contract).

`CategoryRegistration.as_dict()` nests its models by calling
`models_for_category(self.id)`, and `ModelRegistration.as_dict()` omits `adapter`
and `resource_dir`. Those two fields never cross the bridge.

Read helpers: `all_categories()`, `find_category()`, `models_for_category()`,
`all_models()`, and `find_model()`. The API layer resolves every request through
them, so an unregistered id is rejected before any adapter is imported.

### Current registrations

| Category | Modes | View | Models |
| --- | --- | --- | --- |
| `numbers` — Numbers | `upload` (Image upload), `drawing` (Freehand drawing) | `numbers` | `numbers-0` |

| Model | Category | Series | Adapter | Resources |
| --- | --- | --- | --- | --- |
| `numbers-0` — recogniser 0 (numbers) | `numbers` | 0 | `backend.adapters.numbers` | `models/0-numbers` |

`tests/test_registry_and_api.py` enforces the invariants a hand-edited registry can
break: category and model ids are unique, every model's `category_id` names a
registered category, the current model's resource mapping resolves to existing
files, and each registered adapter module provides a `recognise_<mode-id>` function
for every input mode its category offers.

## What integrating a model requires

These requirements apply to any model in any category. They are enforced by the API
layer, by the registry tests, or by review rather than by the type system.

1. **Resources in their own directory.** Put the model file and any inference script
   under `models/` in a numbered directory, and reference it with `resource_dir`.
2. **One registration.** Add a `ModelRegistration` to `_MODELS` with a unique `id`
   and the correct `category_id`. Registration is a code change, not a setting.
3. **An adapter module** whose name matches `adapter`. It must be importable as a
   package module, so it lives under `backend/adapters/`.
4. **One callable per input mode.** For a category offering `upload` and `drawing`,
   the adapter provides `recognise_upload(image_data_url)` and
   `recognise_drawing(image_data_url, canvas_polarity)`. The name is
   `recognise_` followed by the input mode id, with `-` replaced by `_`.
5. **The shared result envelope.** Return a dict with `status`, `prediction`,
   `confidence`, and `message`. The status vocabulary and what the interface does
   with each status are in [ARCHITECTURE.md](ARCHITECTURE.md#the-result-envelope).
6. **The adapter's own messages.** Raise `InvalidInputError` with text written for
   the user when the input cannot be used, and `ModelUnavailableError` when the
   model cannot be loaded or run. Never leak a traceback, an internal path, or a
   library exception message.
7. **No dependence on appearance.** Model input must be derived from the submitted
   pixels and their own metadata, never from the current theme.
8. **Honest display text.** `description` and `instructions` must describe the
   model that is actually registered, and `input_label` its actual input format.

The full adapter contract, including argument shapes and view host helpers, is kept in
[../README.md](../README.md#adapter-contract) and not repeated here.

## `numbers-0` in detail

Everything in this section is specific to `numbers-0`. None of it is a shared rule,
and a second model may disagree with all of it.

### Interface

`models/0-numbers/model_0_numbers.py` is the original training-time inference script,
kept unchanged. The adapter loads it by file path through
`importlib.util.spec_from_file_location()` under the private module name
`recogniser_numbers_0`, so it never becomes part of the `backend` package, and reuses
its `session` object. Loading it executes the script, which creates one
`onnxruntime` `InferenceSession` on `CPUExecutionProvider`.

| Contract | Expected value |
| --- | --- |
| Model file | `models/0-numbers/model_0_numbers.onnx` |
| Inference file | `models/0-numbers/model_0_numbers.py` |
| Entry function | `model_0_numbers_predict(image)` returning `(int prediction, float confidence)` |
| ONNX input | `input`, `tensor(float)`, shape `(1, 784)` |
| ONNX output | `output`, `tensor(float)`, shape `(1, 10)` logits |

The adapter verifies the table after loading; a mismatch raises `ModelUnavailableError`,
so an incompatible model file produces the generic model-error message instead of a
wrong answer. The prediction must be an integer in `0`–`9` with a finite score in
`[0, 1]`.

### Preprocessing

Both input modes end at the same prepared array: 28 × 28, dark background with bright
strokes, `float32` in `[0, 1]`. The model script flattens it to 784 values. The array
is validated for shape, dtype, finiteness, and range before inference.

Upload path:

1. Decode the data URL and enforce the size limit before allocating decoded bytes.
2. Open with Pillow, accepting only PNG and JPEG, and rejecting images smaller than
   2 × 2 pixels.
3. Composite any transparency onto white, then convert to 8-bit grayscale.
4. Estimate polarity from the outer border: a border of roughly one twentieth of the
   shorter side whose median is at least 128 is treated as a bright background, so the
   image is inverted.
5. Threshold with Otsu's method and keep the bright pixels as the digit. An image with
   no such pixels is rejected.
6. Scale the ink bounding box so its longest side is 20 pixels, preserving the aspect
   ratio.
7. Place it so its centre of mass sits at the canvas centre, using subpixel placement
   so narrow digits such as `7` and `9` do not shift by a whole pixel.

Drawing path:

1. Decode the PNG, then reuse the grayscale conversion and size checks.
2. Require a `canvas_polarity` of `dark_on_light` or `light_on_dark`, and invert only
   when the metadata says `dark_on_light`. The current theme is never consulted,
   because the theme may have changed since the drawing was made.
3. Reject a canvas whose brightest pixel is below `8`, which means no visible stroke.
4. Continue with the same framing and scaling as the upload path, reporting failures
   in drawing terms.

Limits the adapter enforces: PNG or JPEG only, at most 20 MB, at least 2 × 2 pixels.

### Result policy

- Softmax probabilities are computed from the ten logits.
- A score of at least `0.90` returns `ok` with the digit and the message
  `Predicted digit: N.`
- A lower score returns `uncertain` with `prediction` set to `None`, so the candidate
  digit is never shown, and the message `Unable to predict with enough confidence.
  Try another image or drawing.` The score is still returned in the envelope.
- A non-digit image is not guaranteed to score low. The threshold has been verified
  against controlled scores rather than against an arbitrary photograph.

## Adding a model to an existing category

The requirements above are the checklist; the steps are:

1. Create `models/<n>-<name>/` holding the model file and any original inference
   script, and point `resource_dir` at it.
2. Add `backend/adapters/<name>.py` exposing `recognise_<mode-id>` for every mode of
   the category, with preprocessing and result policy inside it.
3. Add a `ModelRegistration` to `_MODELS` in `backend/model_registry.py` with a unique
   `id`, an existing `category_id`, a `series` number, display text, `input_label`, the
   dotted adapter path, and a relative `resource_dir`. Keep ids and directory names
   stable when display text changes.
4. Leave the shared view unchanged when the result shape already renders. Otherwise
   update that renderer, or add a category whose view can display the new shape. Do not
   force an integer prediction into the shared contract.
5. For a packaged build, add the model files to `datas` and the adapter module to
   `hiddenimports` in `packaging/recogniser.spec`; see
   [BUILDING.md](BUILDING.md#what-the-bundle-contains).
6. Run the test suite, then launch the application.

Do not add placeholder registrations. A model is registered when its resources and
adapter are ready.

## Adding a new category

1. Add a `CategoryRegistration` to `_CATEGORIES` with a unique `id`, label, description,
   guidance, `input_modes`, and `frontend_view`. Each `InputMode` needs an id unique
   within the category, a label, and a hint.
2. Add a shared view script at `frontend/categories/<name>.js` that registers on the
   global view registry under the registration's `frontend_view`:

   ```javascript
   window.recogniser.views[frontendViewId] = { renderMode, renderResult };
   ```

   See the category-view contract in
   [../README.md](../README.md#category-view-contract).
3. Include the script from `frontend/index.html` before `js/main.js`, next to
   `categories/numbers.js`. Nothing discovers it automatically.
4. Add each model's resources, adapter, and registration. Every model in the category
   must support every mode the category offers.
5. Run the test suite, then launch the application and check the category card, the
   view, the mode tabs, the model dropdown, and one recognition per mode.

## The website record

`website/data/models.json` holds a separate, hand-written description of each
published model for the public site. It is not generated from the registry and the
application never reads it, but `website/tools/check_content.py` compares its `id`,
`series`, `name`, `categoryId`, and `category` with the registry and reports a
mismatch. Register the model first, then describe it, keeping the registry as the
source of those five values. `docs/WEBSITE.md` owns the record's schema.

## Limitations

- Registration is a code change. There is no discovery, no configuration file, no
  plugin interface, and no hot reload; a new registration needs a restart.
- One adapter module per model is a convention; the tests do not require distinct files,
  but no shared preprocessing helper exists until a second real model needs one.
- `numbers-0` is the only model included today. Everything in its detail section is
  unproven for any other model.
- Models run on `CPUExecutionProvider` only, GPU execution has not been tried, and the
  interface check expects one input and one output, so a multi-input model would need a
  different adapter.
- No model versioning: replacing an `.onnx` file changes behaviour for an existing
  registration, and nothing records which file produced a past result.
- Predictions are not calibrated. The softmax score of a small MNIST model is not a
  probability of correctness on unusual images.

See also: [ARCHITECTURE.md](ARCHITECTURE.md) for the layers around an adapter,
[../README.md](../README.md#adapter-contract) for the adapter contract,
[BUILDING.md](BUILDING.md) for packaging model files, and
[DEVELOPMENT.md](DEVELOPMENT.md) for the tests that check a registration.
