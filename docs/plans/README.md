# Plans

Where plans live, how one is approved and reviewed, and how a finished plan is archived.
The workflow around it — milestone reports, commit approval, no unprompted pushes — is in
[AGENTS.md](../../AGENTS.md).

## The active plan

At most one plan is active. It lives at the repository root as `PLAN.md` and exists only
while a substantial development task is under way. When no such task is under way,
`PLAN.md` is absent and this directory is the whole record of past planning.

A plan is required when work spans more than one reviewable step, changes behaviour a
reader would need to be told about, or needs an owner decision before code is written. A
single correction whose scope fits in one milestone report does not need one.

## States

| State | File | Status marker |
| --- | --- | --- |
| Draft | root `PLAN.md` | `Status: draft vX.Y - awaiting approval` |
| Approved | root `PLAN.md` | `Status: approved vX.Y (<date>)`, with the approved milestone list |
| In progress | root `PLAN.md` | `Status: in progress - M<n>` |
| Complete | root `PLAN.md` | `Status: complete (<date>)` and an outcome record |
| Archived | `docs/plans/archive/<NNN>-<slug>.md` | the archived header block, including `Archived`, `Completion`, and `Superseded by` |

## Approval and milestones

- The owner approves the plan, and the agent records that approval and the owner's answers
  in the plan itself.
- Work runs one milestone at a time, each ending in a report that waits for the owner.
  Implementation, passing checks, and a green report are not approval.
- The owner accepts a milestone and separately approves its commit. Approval covers that
  milestone only, and the next one starts only when the owner says so.
- An answered question, a request for a fix, or silence is not approval.

## Numbering and naming

- Archived plans are `docs/plans/archive/<NNN>-<slug>.md`: three digits, strictly
  increasing, never reused, and never renumbered.
- The number is assigned at archival, so the archive orders by completion. The slug is
  lower-case, hyphenated ASCII, and derived from the plan's subject.
- The next free number is 005.

## Archiving

1. Confirm the plan is complete, its final milestone is accepted, and the owner approves
   the archival itself — accepting a milestone does not imply it.
2. `git mv PLAN.md docs/plans/archive/<NNN>-<slug>.md`, so Git records a rename. No plan is
   deleted to retire it, because a delete plus a new file loses the blame trail.
3. Prepend the archived header: the historical-record line, the plan number and subject, the
   archival date, the completion date, `Superseded by:`, and `Supersedes:`.
4. Repair only the relative links the move broke, and point the documents that referred to
   the old path at the new one: `README.md`, `AGENTS.md`, and `docs/*`.
5. Verify that the link scan reports no missing target and that the baseline checks pass.

## Preservation

An archived plan is evidence, not documentation, so its text is frozen: only the header, the
supersession fields, and broken relative links change. Statements that are now wrong stay
wrong, because an archive edited to look right stops being evidence. Where a stale statement
would mislead, the archived header names it and the current document records the correct
value.

## Unfinished plans

An abandoned plan, or one stopped mid-milestone, is archived the same way, with `Completion`
replaced by the state it reached and the reason. It is never deleted and never renumbered;
work that resumes starts from a new plan, which may cite it.

## Archive index

| Number | Plan | Archived | Outcome |
| --- | --- | --- | --- |
| 001 | [Initial development](archive/001-initial-development.md) | 4 December 2026 | Milestones 1–4 and the category-navigation refactor complete; the installer that it placed out of scope was delivered by 002 |
| 002 | [Packaging](archive/002-packaging.md) | 4 December 2026 | Bundle and per-user installer built and accepted; signing and platform verification deferred |
| 003 | [Website](archive/003-website.md) | 4 December 2026 | Pages, content model, checker, and deployment implemented; one content deliverable and the staged deployment unmet |
| 004 | [Documentation reorganisation](archive/004-documentation-reorganisation.md) | 6 December 2026 | Ownership split across `docs/`, plan lifecycle and agent policy established, one owner per fact; workflow staging, website content, and installer naming left deferred |

One line per plan here; the plan itself carries the detail.

See also: [../../README.md](../../README.md) for the documentation index and
[../../AGENTS.md](../../AGENTS.md) for the workflow these plans run inside.
