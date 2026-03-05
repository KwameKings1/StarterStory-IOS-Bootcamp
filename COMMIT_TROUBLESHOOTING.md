# Why commits fail: "unknown option `trailer'"

## What’s going on

When you run `git commit`, something in your environment is passing the option **`--trailer`** to Git. Your current Git is **2.10.1**, which does **not** support `--trailer` (that was added in Git **2.22.0**). So Git prints:

```text
error: unknown option `trailer'
```

So the problem is: **old Git** + **something that adds `--trailer`**.

---

## How to fix it

### Option 1: Upgrade Git (recommended)

Install a newer Git (2.22 or later) so that `--trailer` is valid.

- **macOS with Homebrew:**
  ```bash
  brew install git
  ```
  Then use the new Git (e.g. `brew --prefix git` and put that in your `PATH` before `/usr/local/bin`).

- **Official installer:**  
  https://git-scm.com/download/mac

After upgrading, try committing again (from Cursor or Terminal). If the only issue was the unsupported option, commits should work.

---

### Option 2: Commit from the macOS Terminal (no Cursor Git)

If the `--trailer` is added by Cursor (or another tool), you can bypass it by committing from the **macOS Terminal** (or iTerm, etc.), not from Cursor’s terminal or Cursor’s Source Control UI.

1. Open **Terminal** (or another terminal app).
2. Go to your project:
   ```bash
   cd "/Users/KingsBoachie-Mensah/Boafo App/StarterStory-IOS-Bootcamp"
   ```
3. Check status and commit:
   ```bash
   git status
   git add -A
   git commit -m "All changes made up until March 4 2026"
   ```

If this works, the thing adding `--trailer` is likely Cursor or whatever you were using before.

---

### Option 3: Find what adds `--trailer` and turn it off

- **Cursor / VS Code**  
  Check settings for anything related to:
  - Git
  - Commit message templates
  - “Trailer” or “signed-off-by” / “Conventional Commits”

  Disable or change those so they don’t pass `--trailer` to `git commit`.

- **Global Git hooks**  
  See if Git is using a global hooks directory that might run a script calling `git commit --trailer=...`:
  ```bash
  git config --global core.hooksPath
  ```
  If it’s set, look in that directory for `prepare-commit-msg` or `commit-msg` and adjust them so they don’t add `--trailer`.

- **Git alias**  
  See if `commit` is aliased to something that adds `--trailer`:
  ```bash
  git config --global alias.commit
  ```

---

## Summary

| Fix | Effort | Notes |
|-----|--------|--------|
| **Upgrade Git** | One-time install | Best long-term; supports `--trailer`. |
| **Commit from Terminal** | Use Terminal instead of Cursor for commits | Quick workaround. |
| **Disable trailer in Cursor/config** | Change settings or hooks | Stops the option from being passed. |

If you tell me whether you prefer “upgrade Git” or “always use Terminal for commits,” I can give step-by-step commands for that path.
