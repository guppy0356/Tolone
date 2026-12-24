# ADR 0018: `storybook.lock` is committed and only Storybook writes it

- Status: Accepted
- Date: 2026-12-25

## Context

From 10.6.11, Storybook creates `.storybook/storybook.lock` when `storybook dev`,
`storybook build` or the Vitest addon runs and the file is missing
([storybookjs/storybook#38027](https://github.com/storybookjs/storybook/pull/38027)). The
first `pnpm test` after that bump left one untracked file in each of the 14 playgrounds.

Despite the name it pins nothing. It records the first Storybook version seen in the
project, when that was, when the config directory entered Git, and a checksum.
`storybook upgrade` reads it to learn which version a project came from, and Storybook
includes its contents in the telemetry it sends. An existing file is left alone by `dev`,
`build` and Vitest; `storybook init` and `storybook upgrade` update it. CI never creates it.

## Options considered

### A — commit it, and let only Storybook write it (chosen)

One file per playground, committed when it first appears. This is what upstream intends.

### B — add it to `.gitignore`

Rejected: every fresh checkout or worktree would create its own copy with that day's date
and version, so the record would describe the checkout and not the project.

### C — neither commit nor ignore it

Rejected: every fresh checkout becomes dirty after its first `pnpm test`, and the
dependency update process starts by requiring a clean working tree.

## Decision

Adopt **A**. [docs/architecture/setup.md](../architecture/setup.md#the-storybook-record)
carries the normative rule.

What A costs: one more generated file per playground, for a record this repo makes little
use of today, since versions move through `pnpm update` and not `storybook upgrade`.

## Revisit triggers

1. **An ordinary `dev`, `build` or test run starts rewriting an existing file.** Committing
   it would then produce a diff on every run, and B becomes the better option.
2. **Storybook stops creating the file, or moves it out of the config directory.**
