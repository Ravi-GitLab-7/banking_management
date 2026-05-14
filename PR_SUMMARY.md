# Pull Request Summary

## Improvements Delivered

### 1) Bug fixes
- Fixed `withdraw_money()` record scan loop to use `fread(...) == 1`, matching C stdio semantics for reading one record at a time.
- Improved file update flow so matched records are overwritten at the correct position after `fseek`.

### 2) Refactoring and structure
- Replaced monolithic `Bank.c` with modular files:
  - `main.c` for CLI menu/dispatch
  - `account.c` + `account.h` for account operations and data model
  - `storage.c` + `storage.h` for storage abstraction and `ACCOUNT_FILE`
- Added helper functions in `account.c` to reduce duplication and improve readability.

### 3) Input validation and robustness
- Added checks for `scanf` return values across menu and account operations.
- Enforced positive account numbers.
- Enforced deposit and withdrawal amounts greater than zero.
- Added safer name input handling by checking `fgets` return value and rejecting empty names.

### 4) Developer tooling and tests
- Added `Makefile` with standardized build/run/test/clean targets.
- Added automated CLI integration tests in `tests/test_cli.sh`.
- Tests cover account creation, deposit, withdrawal, insufficient funds, account-not-found, and invalid amount flow.

### 5) Documentation
- Updated `README.md` with accurate project behavior, persistence details (`account.dat`), compile/run steps, and usage notes.
- Added task proposal notes in `TASK_PROPOSALS.md` for future improvements.

## Result
The project is now easier to maintain, safer for user input handling, and easier to verify through repeatable CLI test automation.
