# Development

Working on recogniser from a source checkout: the environment, the commands, the
tests, and the diagnostics that show what went wrong. Installing a build is
[INSTALL.md](INSTALL.md), producing one is [BUILDING.md](BUILDING.md), and how the
pieces fit together is [ARCHITECTURE.md](ARCHITECTURE.md).

All commands run in PowerShell from the project root: the directory that contains
`README.md` and `backend\`.

## Prerequisites

| Requirement | Notes |
| --- | --- |
| Windows 10 or 11, x64 | The only platform that has been run and tested |
| Microsoft Edge WebView2 Runtime | Normally installed with Microsoft Edge; the application refuses to start with any other renderer |
| Python 3.10 or newer | Runs the backend; only x64 Windows has been tested |
| PowerShell | The commands below use it |

## Create the environment

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

- The directory is `venv\`, not `.venv\`. `packaging\build.ps1` runs
  `venv\Scripts\python.exe` and stops if it is missing.
- If the execution policy blocks `Activate.ps1`, skip activation and call the
  interpreter instead: `.\venv\Scripts\python.exe -m pip install -r requirements.txt`.
- `requirements.txt` constrains `pywebview`, `numpy`, `onnxruntime`, and `Pillow` to
  supported version ranges. PyInstaller is a build-only tool and is not listed there; see
  [BUILDING.md](BUILDING.md).

## Run the application

```powershell
python -m backend.main
```

- Launch from the project root, because `backend` has to be importable. Frontend and
  model files resolve from the source tree rather than the working directory, but the
  module itself does not.
- Without activation, use `.\venv\Scripts\python.exe -m backend.main`.
- The process returns `0` when the window closes normally and `1` when startup fails.
  A startup failure appears in a message box and in the log, because a bundled build
  has no console.
- Startup is refused, with a message naming the WebView2 Runtime, if pywebview selects
  a renderer other than `edgechromium`.

## Run the self-test

```powershell
python -m backend.main --self-test
```

It is non-interactive, writes `logs\self-test.json` under the data directory, prints
`Self-test passed: <path>` or `Self-test failed: <path>` with each problem, and returns
`0` or `1`. It checks that:

- the frontend entry point exists;
- every registered model's resource directory exists and is not empty;
- pywebview selects the `edgechromium` renderer;
- `Api.get_categories()` returns a well-formed category list;
- one upload recognition, using a 64 × 64 digit fixture drawn in memory, returns a
  well-formed envelope with status `ok` or `uncertain`.

Both of those statuses pass, because a synthetic fixture may legitimately be
low-confidence. Only a broken pipeline produces `invalid_input`, `error`, an
exception, or a malformed envelope. The same command works in a frozen build, which is
how `build.ps1` checks the bundle from two different working directories.

## Run the tests

```powershell
python -m unittest discover -s tests -v
```

- Without activation:
  `.\venv\Scripts\python.exe -m unittest discover -s tests -v`.
- A single module: `python -m unittest tests.test_registry_and_api -v`.
- `test_registry_and_api` checks id uniqueness, model-to-category relationships, the
  current model's resource mapping, adapter coverage of every category input mode
  (importing adapters only to inspect function names), API validation and fallback
  messages, and adapter error-to-status mapping with mocked modules.
- `test_paths_and_diagnostics` checks the resource and data path rules, the
  `RECOGNISER_DATA_DIR` requirements, logging, and the self-test report.
- The suite uses no GUI, no network, and no inference. Temporary data directories are
  created under `.tmp\path-tests` inside the project, never in the system temporary
  directory.
- There is no committed frontend test runner, so any interface change still needs the
  manual check described below.

## Where files are written

| Purpose | Location |
| --- | --- |
| Log file | `%LOCALAPPDATA%\recogniser\logs\recogniser.log` |
| Self-test report | `%LOCALAPPDATA%\recogniser\logs\self-test.json` |
| WebView browser storage | `%LOCALAPPDATA%\recogniser\webview-data\` |
| Scratch and test output | `.tmp\` in the project, ignored by Git |

`RECOGNISER_DATA_DIR` overrides the data directory and must be an absolute path; a
relative value is rejected with an error rather than resolved against the working
directory. Nothing is written inside the install or source directory apart from
`.tmp\`, `build\`, and `dist\`. [INSTALL.md](INSTALL.md) describes the same locations
from an end user's point of view.

To inspect them, and to follow a failure:

```powershell
Get-Content "$env:LOCALAPPDATA\recogniser\logs\recogniser.log" -Tail 40
Get-Content "$env:LOCALAPPDATA\recogniser\logs\self-test.json"
```

`venv\`, `.webview-data\`, `.tmp\`, `build\`, `dist\`, and Python caches are ignored by
Git. Model resources are intentional content and must not be ignored.

## Manual checks after a change

These describe behaviour to observe, not appearance:

1. The welcome screen lists the Numbers category, and **Open** opens it.
2. The category view shows two input-mode tabs, the model dropdown, and **Recognise**
   disabled until input is ready.
3. Upload a PNG or JPEG containing one digit: the preview replaces the placeholder and
   **Recognise** returns either a predicted digit or the unable-to-predict message.
4. Replacing the image clears the previous result; cancelling the file picker keeps the
   current image and result.
5. Draw a digit and recognise it, then switch between Light and Dark: the drawing stays
   and is recoloured. **Clear** disables **Recognise** until new ink is drawn.
6. **Back to categories** and the header wordmark return to the welcome screen, and
   reopening Numbers resets to the first model and the first input mode.
7. Malformed input, or a model that cannot run, produces a readable message with no
   traceback and no internal path.

## Common problems

| Symptom | Cause and fix |
| --- | --- |
| `No module named backend` | Run from the project root with `python -m backend.main`, not `python backend\main.py` |
| `Activate.ps1 cannot be loaded` | Execution policy; use `.\venv\Scripts\python.exe` instead of activating |
| `'python' is not recognized` | Python is not on `PATH`; use the venv interpreter or install Python 3.10 or newer |
| `build.ps1` reports the venv interpreter is missing | Create `venv\` as shown above |
| A message box about the WebView2 Runtime | Install the runtime, then start again |
| `The recogniser data directory could not be created` | `RECOGNISER_DATA_DIR` is not absolute or not writable |
| The interface reports a model error | Read the log; a missing model file, a missing adapter module, or an interface mismatch is the usual cause |
| The self-test fails with a list of problems | Each problem names what was checked, and the report JSON holds the paths |

## See also

- [ARCHITECTURE.md](ARCHITECTURE.md): components, contracts, and the request flow.
- [MODELS.md](MODELS.md): the registry and adding a model.
- [BUILDING.md](BUILDING.md): the PyInstaller bundle and installer.
- [INSTALL.md](INSTALL.md): installing and running a published build.
- [plans/README.md](plans/README.md): how plans are written, reviewed, and archived.
- [../AGENTS.md](../AGENTS.md): the workflow policy this repository follows.
