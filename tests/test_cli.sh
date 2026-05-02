#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

# Build binary
cc -Wall -Wextra -Werror "$REPO_ROOT/main.c" "$REPO_ROOT/account.c" "$REPO_ROOT/storage.c" -o "$TMP_DIR/bank"

run_case() {
  local name="$1"
  local input="$2"
  local expected="$3"

  local output
  output="$(cd "$TMP_DIR" && printf "%s" "$input" | ./bank)"

  if [[ "$output" != *"$expected"* ]]; then
    echo "[FAIL] $name"
    echo "Expected to find: $expected"
    echo "Actual output:"
    echo "$output"
    exit 1
  fi
  echo "[PASS] $name"
}

# 1) Create account and verify success
run_case "create account" $'1\nAlice\n1001\n5\n' "Account created successfully"

# 2) Deposit into existing account
run_case "deposit money" $'2\n1001\n500\n5\n' "Successfully deposited Rs.500.00. New balance: Rs.500.00"

# 3) Withdraw from existing account
run_case "withdraw money" $'3\n1001\n200\n5\n' "Successfully withdrew Rs.200.00. Remaining balance: Rs.300.00"

# 4) Insufficient balance case
run_case "insufficient balance" $'3\n1001\n1000\n5\n' "Insufficient balance."

# 5) Account-not-found error case
run_case "account not found" $'4\n9999\n5\n' "Account number 9999 was not found."

# 6) Invalid negative deposit amount
run_case "invalid negative deposit" $'2\n1001\n-10\n5\n' "Invalid deposit amount. It must be greater than zero."

echo "All CLI tests passed."
