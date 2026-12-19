# Pre-Change Security Audit Checklist

Run these checks before creating branches, committing code, or opening PRs.

## 1. Secrets & Sensitive Files

- Check tracked or staged `.env`, `.pem`, `.key`, `credentials*`, or token files:
  - `git ls-files | Select-String -Pattern "\.env|secret|credential|\.pem|\.key"`
  - `git diff --cached --name-only`
- Scan staged/unstaged diffs for high-entropy strings or API key patterns (`AKIA`, `ghp_`, `AIza`, `sk-`, `Bearer `, `PRIVATE KEY`).
- Confirm `.gitignore` excludes `.env`, `.env.*` (except `.env.example`), `dist/`, `node_modules/`, and local tool caches.

## 2. Dependency & Supply-Chain Audit

- Run the package manager audit (`pnpm audit` / `npm audit` / `go test` / `pip-audit`).
- Flag `High` or `Critical` vulnerabilities with package name, severity, and patched version.
- Verify lockfiles (`pnpm-lock.yaml`, `package-lock.json`) are consistent with `package.json`.

## 3. GitHub Actions & Repository Hygiene

- Inspect `.github/workflows/*.yml`:
  - Enforce least-privilege `permissions:` (default `contents: read`).
  - Pin third-party Actions to full commit SHAs rather than mutable tags (`@v4`).
  - Never interpolate untrusted `github.event.*` inputs directly into `run:` shell blocks.
- Confirm default branch (`main`/`master`) has PR review and status-check protections enabled before merging.
