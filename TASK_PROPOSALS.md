# Task proposals from codebase review

## 1) Typo fix task
**Issue:** Several comments and user-facing strings contain typos (e.g., "intialise", "tight curser").

**Proposed task:**
- Correct spelling/wording in comments and messages in `Bank.c`.
- Examples: line comments around `acc_no` initialization and `fseek` usage in `deposit_money()`.

## 2) Bug fix task
**Issue:** `withdraw_money()` uses `while (fread(&acc_r, sizeof(acc_r), 1, file) != EOF)`, but `fread` returns the number of items read (0 or 1 here), not `EOF`. This can cause incorrect loop behavior.

**Proposed task:**
- Change the read loop condition in `withdraw_money()` to `while (fread(&acc_r, sizeof(acc_r), 1, file) == 1)` (or just truthy check).
- Add input validation for negative withdrawal/deposit amounts to avoid balance corruption.

## 3) Code comment / documentation discrepancy task
**Issue:** `README.md` does not document actual project behavior (account persistence, menu options, and data file usage), and some inline comments are misleading (e.g., `fseek` comment says "from left to tight curser").

**Proposed task:**
- Expand `README.md` with accurate usage instructions, compile/run steps, and data-file behavior.
- Align or remove misleading inline comments in `Bank.c` so they describe actual behavior.

## 4) Test improvement task
**Issue:** There are no automated tests; behavior is only manually verifiable via interactive CLI.

**Proposed task:**
- Add a lightweight integration test script (e.g., shell + here-doc input) to cover:
  - account creation
  - deposit updates persisted balance
  - withdrawal with insufficient funds
  - account-not-found flows
- Use a temporary account data file during tests to avoid mutating production data.
