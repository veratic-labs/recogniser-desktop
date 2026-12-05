# Agent Instructions — recogniser

Rules for agent sessions: what to read, what may change, how work is reviewed, and who owns which fact. Start from [README.md](README.md) (documentation index) and [docs/plans/README.md](docs/plans/README.md).

## 1. Start of a Session

1. Read this file.
2. Inspect the repository: `git status -sb`, `git log --oneline -6`, and the current diff, preserving pre-existing user changes.
3. Read the root `PLAN.md` if one exists: the one active plan, holding the approved scope and acceptance criteria.
4. Read the documents Section 3 assigns to the task, and no others, then inspect the code, configuration, and data involved: any document or archived plan can be stale.
5. Classify the task (Section 4) and follow that route.

Reading is per task, not in bulk; archived plans are not routine reading (Section 10).

## 2. Scope and Project Boundaries

The project root is the directory containing this `AGENTS.md` and `README.md`; resolve its absolute path first.

- Create, modify, delete, and rename files only inside the project root and its descendants: not parent directories, sibling projects, user or global Git configuration, shell configuration, or system files.
- No symbolic links, junctions, absolute paths, or tools that bypass the boundary. Keep environments, temporary files, generated assets, test output, logs, and caches inside the project.
- Install no system-wide package and change no host setting. If an operation cannot be completed inside the boundary, report the blocker and wait.
- Reading external documentation and installed dependencies is allowed; writing outside the project is not.

Documentation is inside the boundary: `docs/`, `docs/plans/`, and this `AGENTS.md` are owned and reviewed like code, so a behaviour change owns its documentation change in the same milestone (Section 9). A plan's status line is current before work starts, and a `draft` plan, or one whose approval cannot be pointed at, needs explicit approval first (Section 10).

## 3. Which Document Owns What

Every document is indexed under Documentation in `README.md`; one fact, one home: the owner defines it and the rest link to it.

| Task | Read |
| --- | --- |
| Feature or behaviour change | `docs/ARCHITECTURE.md`, `docs/DEVELOPMENT.md` |
| Model change, or a model record's facts | `docs/MODELS.md` |
| Website page, script, article, release record, or asset | `docs/WEBSITE.md`, plus `docs/RELEASING.md` for release content |
| Build, installer, or installation behaviour | `docs/BUILDING.md`, `docs/INSTALL.md` |
| Release preparation | `docs/RELEASING.md`, `docs/BUILDING.md`, `docs/WEBSITE.md` |
| Writing, approving, or archiving a plan | `docs/plans/README.md` |
| Why the project is shaped this way | the one relevant plan in `docs/plans/archive/` |

## 4. Substantial Development and Routine Maintenance

**Substantial development**: a new feature, a new model or category whose integration changes implementation, an architecture change, or a packaging or deployment redesign. Needs a root `PLAN.md` when none is active (never overwrite one: report the conflict and wait), approval before implementation, one milestone and one commit approval at a time, and archival only after the final milestone and the archival are both accepted.

**Routine maintenance**: a model description, approved website content, verified release metadata, a documentation correction, an approved asset, or another narrow correction. No plan unless complexity or risk warrants one; verification, report, and commit approval still apply.

If the route is unclear, ask rather than assuming the lighter one. Where this file and a document disagree about an owned fact, the document wins; where a document and the code disagree, report it and document the verified behaviour.

## 5. Git Version Control

- Use Git to manage this project's versions, and stage only files belonging to the approved milestone.
- Initialise a repository inside the project root if there is none. If this project sits inside a repository rooted outside the boundary, report it before any Git mutation and write nothing to the parent's metadata.
- Maintain a project-local `.gitignore` for environments, caches, temporary output, and generated files; preserve intentional model resources.
- Do not discard user changes, rewrite history, amend commits, reset destructively, or delete branches without explicit instructions.
- Repository-local Git author configuration only, with a user-provided identity; never invent an identity or change global configuration.
- Archive plans with `git mv`, so Git records a rename rather than a delete and an add, and report the documents created, changed, or moved (Section 10).

## 6. Milestone Review and Commit Approval

Work one milestone at a time; passing checks is not permission to commit. After each milestone:

1. Complete the milestone and its verification, and review the working-tree diff for scope and correctness.
2. Report the work to the user **before committing**.
3. Wait for acceptance and explicit commit approval; if changes are requested, make them, repeat the checks, and report again.
4. Commit only after approval, covering that milestone, and report the hash and subject.
5. Start the next milestone only on the user's instruction, unless it was already given.

Each report states:

- The milestone name and completed behaviour.
- The files and documents created, changed, or moved.
- The checks run and their real results, including any that could not run; no claim of visual or screenshot verification.
- Known limitations and unresolved issues, the manual steps to follow, how to launch the app, a proposed commit subject, and that no commit or push has been made and the work awaits acceptance and approval.

Checkpoint or intermediate commits do not bypass this review. Approval covers the reviewed milestone only; a status question, silence, or a request for a fix is not approval, and a new repository's first commit follows the same process.

Two changes carry their own approval and never ride along with another milestone: archiving or completing a plan (Section 10), and changing this `AGENTS.md`.

## 7. No Autonomous Pushes, Publications, or Deployments

- Do not push to GitHub or any other remote: commit approval does not authorise a push, so never run `git push`, enable automatic pushing, or upload commits or source changes by any other tool or API.
- Do not create or edit a GitHub Release, tag a version, upload an installer or other asset, or publish anything externally without a separate explicit instruction.
- Do not create remote branches, pull requests, or deployments, or change deployment configuration such as `.github/workflows/` or the hosting settings that decide what is published.
- Report accepted local commits to the user and leave remote publication to them.

## 8. Implementation Discipline

- Follow confirmed decisions in `PLAN.md` (provisional proposals and open questions are not approved requirements) and keep changes focused on the current milestone: no unsolicited refactoring, extra features, or unnecessary frameworks.
- One fact, one home: link to the owning document instead of copying it, and update that owner in the same milestone (Section 9).
- Invent no number, date, version, checksum, measurement, test result, or recognition result: read, run, or verify it, or say it is unknown.
- Preserve existing model files, training code, and inference behaviour except for the agreed integration change, such as a corrected model filename.
- Keep the agreed separation between `frontend/`, `backend/`, and `models/`, and verify actual model interfaces and dependency behaviour rather than guessing.
- If requirements conflict or a material product decision is missing, explain the issue and request clarification before making the dependent change.
- Keep `PLAN.md` as the single active plan and this file as the agent workflow policy. Do not weaken these rules to bypass a blocker.

## 9. Keeping Documentation Current

- Update the owning document and link to it. Leave no competing description of one fact or procedure, and never rewrite an archived plan body (Section 10).
- Describe the repository as it is, and say which artefact a statement refers to when the published release and the current tree differ.
- Give no accuracy figure, evaluation result, or quality claim unless `website/data/models.json` holds it.
- Commands are exact and runnable from the project root with the project interpreter (Section 11).
- A size budget is guidance for maintainability, not a licence to drop necessary technical information, and a new document needs an owner that has outgrown one.
- End every document with a see-also line to its neighbours, and use relative links except for the published site and GitHub release URLs.

### Website content updates

The user supplies the content and the facts; the agent turns them into records and assets, and the user never writes JSON or reads the rendering code.

- `docs/WEBSITE.md` owns the schema and maintenance procedure; read its Maintenance section and inspect the records in `website/data/` first.
- Preserve existing model IDs, article slugs, and public URLs, and change no layout, styling, or markup.
- Invent no accuracy figure, date, release detail, or announcement; leave optional fields absent as the schema allows, and name any essential fact that is missing.
- Run `.\venv\Scripts\python.exe website\tools\check_content.py`, expect `no findings`, verify the page and its homepage integration functionally, then report and await commit approval (Section 11).

## 10. Plan Lifecycle

`docs/plans/README.md` holds the long form and wins any difference.

- One plan is active at most, as the root `PLAN.md`; none while no substantial task is under way.
- The five states are `draft`, `approved`, `in progress`, `complete`, and `archived`, marked as that file defines.
- Archive with `git mv` to `docs/plans/archive/<NNN>-<slug>.md`, numbered in completion order and never reused. The body is frozen: only the header, the supersession fields, and broken links change.
- An incomplete plan is archived the same way and records the state it reached; resumed work starts a new plan. Archival needs its own approval, and no approval authorises a push (Section 7).

## 11. Verification and Reporting

You cannot view images: verification relies on code and functional checks; visual acceptance is the user's. Every report gives the real output of these read-only checks:

```powershell
.\venv\Scripts\python.exe -m unittest discover -s tests -v
.\venv\Scripts\python.exe website\tools\check_content.py
```

`venv\` is project-local; `docs/DEVELOPMENT.md` and `docs/WEBSITE.md` own them.

A documentation change is checked by the link scan below and Section 9: links resolve, no moved-path reference survives, nothing owned is restated; no UI check is needed.

```powershell
$md = Get-ChildItem -Recurse -Filter *.md | Where-Object FullName -notmatch '\\venv\\|\\\.tmp\\|\\build\\|\\dist\\|\\node_modules\\'
foreach ($f in $md) { foreach ($m in (Select-String -Path $f.FullName -Pattern '\]\(([^)#]+\.md)' -AllMatches).Matches) { $t = Join-Path $f.DirectoryName $m.Groups[1].Value; if (-not (Test-Path $t)) { "MISSING: $($m.Groups[1].Value) in $($f.Name)" } } }
```

A UI-affecting change needs functional checks that fit it: syntax and import checks, backend tests, frontend DOM assertions with interaction checks where tooling allows, and registry, model-path, and configuration checks that need no rendering.

- Do not capture screenshots or generate visual-review artifacts, and do not claim to have inspected the interface or describe its appearance, spacing, alignment, or polish as if observed.
- Leave visual acceptance to the user: each report gives launch instructions (activate `venv`, run `python -m backend.main`) and short manual steps saying what to try and expect.
- After the user inspects the application, make the adjustments they ask for, re-run the checks, and report again; your judgement of the rendered interface is not acceptance.
