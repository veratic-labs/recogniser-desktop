# Releasing recogniser

How a version of the desktop application becomes a published release, in the
order the steps have to happen, and what has to be true before the site may claim
it. Two things are deliberately separate: building an installer is
[BUILDING.md](BUILDING.md), and describing it on the site is [WEBSITE.md](WEBSITE.md).
This document owns the order that keeps the three records consistent.

## Who does what

| Step | Who |
| --- | --- |
| Bump `packaging/version.txt`, commit, build, verify the installer | Agent, after the user accepts the milestone |
| Create the GitHub release, attach the asset, publish | User, whose credentials own the repository |
| Record the release in `website/data/releases.json` | Agent, after the release exists |
| Push, and confirm the deployed site | User |

Nothing in the repository claims a release exists until the record in
`website/data/releases.json` says so. A build is not a release, a tag alone is
not a release, and a commit that bumps the version is not a release.

## What a release consists of

| Part | Where it lives |
| --- | --- |
| Version source | `packaging/version.txt`, the only place the version is written |
| Build | `packaging/build.ps1`, which produces the bundle and the installer |
| Installer definition | `packaging/recogniser.iss`, with `OutputBaseFilename=recogniser-{#AppVersion}-setup` |
| Local installer | `dist\installer\recogniser-<version>-setup.exe`, with a `.sha256` file beside it |
| Published tag | `v<major>.<minor>` |
| Published asset | `recogniser-<major>.<minor>-setup.exe` |
| Website record | One object in `website/data/releases.json`, flagged `current` |
| Optional article | One object in `website/data/updates.json`, named by the record's `notesSlug` |

## Names, locally and when published

The local build and the published files are named differently, and this is the
state of the repository rather than an intention.

| Thing | Locally | Published |
| --- | --- | --- |
| Version | `1.0.0` | `1.0.0` as the release's version |
| Installer | `dist\installer\recogniser-1.0.0-setup.exe` | `recogniser-1.0-setup.exe` |
| Checksum | `…-setup.exe.sha256` beside the installer | No file attached; the digest appears in the record |
| Tag | — | `v1.0` |

`packaging/version.txt` holds three numeric parts, so the local installer always
carries the patch (`-1.0.0-`). The published release for `1.0.0` was tagged `v1.0`
and its asset dropped the patch. Treat the published names as facts to copy, not
as a pattern to derive: read the tag and the asset name from the release page and
put those exact strings in the links, while `version` in the record keeps the
three-part form that `packaging/version.txt` uses. An installer built locally
keeps the `.0`, so a size or digest taken from `dist/` is only valid for an
upload of that same file.

## The published release

Verified from the release and the site on 5 December 2026.

| Item | Value |
| --- | --- |
| Tag | `v1.0` |
| Published | 2026-11-26, 13:14:33 UTC |
| Asset | `recogniser-1.0-setup.exe` |
| Size | 29,466,412 bytes (recorded on the site as `28.1 MB`) |
| Digest | `sha256:dddda0833dcaf96625648eb036de3fc1f4f540e4e655e18d77b35198a298715f` |
| Checksum asset | None attached, so the record's `sha256Url` is `null` and the site shows the digest value alone |
| Release page | `https://github.com/veratic-labs/recogniser-desktop/releases/tag/v1.0` |
| Site | `https://veratic-labs.github.io/recogniser-desktop/download/` |

## The workflow

Each step states what proves it is done. Stop at the first step that fails.

1. **Choose the version and confirm it is unused.** Three numeric parts, larger
   than the published one. Check `git tag --list "v*"` and the releases page:
   no tag, no asset, and no `releases.json` entry may carry it.
2. **Bump `packaging/version.txt`.** Edit that one line and commit it alone once
   the milestone is accepted. Everything downstream derives from it.
3. **Build the bundle.** `.\packaging\build.ps1` runs the test suite, prepares the
   version resource and icon, builds with PyInstaller, and self-tests the frozen
   executable twice. Done when it exits `0` and `build\bundle-manifest.json` was
   written.
4. **Verify the bundle by hand.** Launch `.\dist\recogniser\recogniser.exe`,
   choose an image folder, and recognise a number from it. A frozen build that
   only self-tests has not been seen to work as an application.
5. **Build the installer.** `.\packaging\build.ps1 -Installer` re-checks
   `dist\recogniser` against the manifest and refuses to compile a bundle that
   changed since step 3. Done when
   `dist\installer\recogniser-<version>-setup.exe` exists.
6. **Verify the installer.** Record its size, then run it: install, launch from
   the Start menu, recognise one image, and uninstall. It is unsigned, so
   SmartScreen warns; that is expected and is described in
   [INSTALL.md](INSTALL.md), not hidden.
7. **Read the digest from the file.**
   `Get-FileHash .\dist\installer\recogniser-1.0.0-setup.exe -Algorithm SHA256`.
   The build also writes a `.sha256` beside the installer, and both must agree.
   Copy the value out; never type a digest from memory.
8. **Create the GitHub release.** The user's step, because it needs their
   credentials: tag `v<major>.<minor>`, target `main` at the verified commit,
   release notes that state what changed, and the installer as the only asset.
   Publishing, not saving a draft, is what makes the asset URL exist.
9. **Verify the published asset.** Download it from the release page and compare
   its size and `Get-FileHash` output with steps 6 and 7. A difference means the
   upload is not the file that was tested: stop, and do not record it.

10. **Record the release.** Add one object to `website/data/releases.json`, as
    [WEBSITE.md](WEBSITE.md) specifies: `version` in three parts, the publication
    date, the two platform lists, the asset URL copied from the release page, the
    size with a unit, the digest, `sha256Url` as `null` because no checksum file
    is attached, the release URL, and `current: true` moved off the previous
    entry. Every value comes from the release, not from expectation.
11. **Optionally write the article.** Add it to `website/data/updates.json` with
    `type: "application"`, a real date, and the verified facts only, then set the
    record's `notesSlug` to its slug. An article that repeats a size or digest the
    release does not state becomes a second source of truth.
12. **Run the checker.**
    `.\venv\Scripts\python.exe website\tools\check_content.py` must print
    `no findings`. It catches a record that contradicts the schema, a broken URL,
    or a `notesSlug` with no article.
13. **Review and commit.** `git status` should list `packaging/version.txt` in its
    own commit, and later only the website records. Report the change and wait
    for acceptance before committing, as `AGENTS.md` requires.
14. **Push, then confirm the deployment.** The user pushes, and every push to
    `main` deploys the site. Confirm the run in the Actions tab finished, then
    load `/download/`: it must show the new version, the recorded size, and an
    enabled installer link, and the homepage version line must agree.

Steps 1-7 need no credentials and can be repeated. Steps 8 and 14 need the user,
because the repository is theirs and nothing here pushes on its own.

## If a step goes wrong

| Situation | What to do |
| --- | --- |
| The published asset differs from the tested file | Do not record it. Replace the asset with the verified file, or withdraw the release, and re-verify from step 9 |
| The release carries the wrong tag or asset name | Record the strings that are actually published, or withdraw and republish. Never write a URL that does not resolve |
| The version was bumped but no release followed | Revert the bump in a new commit and leave that version free. Do not reuse a version that was never published |
| A record was committed with wrong values | Correct the record in a new commit, with the release page as the source. Do not adjust the release to match the record |
| The site shows an older version | The deployment has not run or has failed: read the Actions run instead of editing the record again |

## Not part of a release

- A new model, a model record, or an article that is not about this release.
  Models follow [MODELS.md](MODELS.md) and their own milestone.
- Documentation changes, however necessary. They may travel in the same push and
  they do not make a release.
- Any edit to `frontend/`, `backend/`, or `models/` after step 3. The bundle would
  no longer match the manifest, and the installer step would refuse it.

## Unresolved points

These are recorded rather than settled, because settling them changes build or
publishing behaviour.

- The local installer name carries three version parts and the published asset
  carries two. Normalising either side would change `version.txt`, the `.iss`, or
  the tag, so the difference stands and is documented above.
- No checksum file is attached to a release, so `sha256Url` stays `null` and the
  digest appears only in the site's record. The build already writes the
  `.sha256` file that would fill that field.
- The installer is not code-signed, so a downloaded installer triggers SmartScreen
  until the user confirms it.

## See also

- [BUILDING.md](BUILDING.md): how the bundle and the installer are produced.
- [INSTALL.md](INSTALL.md): what the installer does on the user's machine.
- [WEBSITE.md](WEBSITE.md): the release record's schema and the pages it feeds.
- [../packaging/recogniser.iss](../packaging/recogniser.iss): the installer
  definition and the asset name it produces.
