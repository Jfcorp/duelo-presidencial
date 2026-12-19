---
name: github-repo-guardian
description: "Trigger: github, git workflow, repo security, branch, PR, commit, audit. Audit repo security before changes and enforce professional Git and GitHub practices."
license: Apache-2.0
metadata:
  author: "duelo-presidencial"
  version: "1.0"
---

## Activation Contract

Load this skill when the user asks to:
- Manage Git branches, commits, pull requests, releases, or GitHub repository settings.
- Audit repository security, secrets, dependencies, or CI/CD hygiene before making changes.

## Hard Rules

- Run the pre-change security audit before staging, committing, branching, or opening a PR.
- Never commit secrets, `.env` files, tokens, private keys, or credentials; abort and rotate if found.
- Never force-push (`--force`) or commit directly to `main`/`master` unless explicitly authorized.
- Use Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`, `ci:`) with atomic, reviewable diffs.
- Never add `Co-Authored-By` or AI attribution lines to commit messages.
- Verify tests and build pass before pushing or marking a PR ready.

## Decision Gates

| Situation | Action |
|-----------|--------|
| Secret or `.env` tracked or staged | Stop immediately, unstage/remove from history, rotate credential |
| Critical/High dependency vulnerability | Report CVE and upgrade path before feature work |
| Working on default branch (`main`/`master`) | Create a scoped branch (`feat/`, `fix/`, `chore/`, `sec/`) first |
| Diff exceeds ~400 changed lines | Split into stacked/chained reviewable commits or PRs |
| Public repo or release workflow | Require branch protection, signed/verified commits, pinned Actions SHAs |

## Execution Steps

1. **Audit security first**: Run the checks in `references/security-audit.md` (working tree, tracked `.env`/secrets, dependency audit, `.github/workflows` permissions).
2. **Isolate branch**: Confirm current branch is not `main`/`master`; create a descriptive branch from an up-to-date base.
3. **Scope & stage**: Review `git status` and `git diff`; stage only intended files (never `git add -A` blindly).
4. **Commit cleanly**: Write a Conventional Commit message (`type(scope): imperative summary`) explaining *why* in the body when non-obvious.
5. **Verify**: Run project tests and production build; confirm clean `git status`.
6. **Prepare PR**: Use `assets/pr-template.md` for summary, security checklist, and test evidence. Never push or merge without user authorization.

## Output Contract

Return:
- Security audit verdict (`PASS` or `BLOCKED` with exact file/CVE findings).
- Branch state and commit/PR summary (branch name, commit SHAs/messages, files touched).
- Verification results (tests and build commands run + observed outcome).

## References

- `references/security-audit.md` — pre-change security audit checklist and commands.
- `assets/pr-template.md` — standard pull request template with security and verification gates.
