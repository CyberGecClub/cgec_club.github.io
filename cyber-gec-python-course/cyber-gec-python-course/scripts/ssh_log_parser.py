#!/usr/bin/env python3
"""Count failed SSH logins and flag a later success after repeated failures."""
from __future__ import annotations
import argparse
import re
from collections import Counter
from pathlib import Path

# This pattern captures the address after the word 'from'.
IP_PATTERN = re.compile(r"from (\d{1,3}(?:\.\d{1,3}){3})")

def analyse_log(path: Path, threshold: int) -> tuple[Counter[str], set[str]]:
    """Return failed-login counts and addresses with a successful login."""
    failures: Counter[str] = Counter()
    successes: set[str] = set()
    for line in path.read_text(encoding="utf-8", errors="replace").splitlines():
        match = IP_PATTERN.search(line)
        if not match:
            continue
        address = match.group(1)
        if "Failed password" in line:
            failures[address] += 1
        elif "Accepted password" in line or "Accepted publickey" in line:
            successes.add(address)
    return failures, successes

def main() -> int:
    parser = argparse.ArgumentParser(description="Review a sample SSH authentication log.")
    parser.add_argument("log_file", type=Path, help="Path to an SSH log text file")
    parser.add_argument("--threshold", type=int, default=5, help="Failure count that needs review")
    args = parser.parse_args()
    if args.threshold < 1:
        parser.error("--threshold must be at least 1")
    if not args.log_file.is_file():
        parser.error(f"Log file not found: {args.log_file}")
    failures, successes = analyse_log(args.log_file, args.threshold)
    print("SSH LOGIN REVIEW")
    if not failures:
        print("No failed password events found in this sample.")
    for address, count in failures.most_common():
        print(f"{address}: {count} failed login(s)")
        if count >= args.threshold:
            print(f"  REVIEW: reached the threshold of {args.threshold}.")
        if address in successes and count >= 2:
            print("  IMPORTANT: this address also has a successful login in this log.")
    print("A review flag is a clue, not proof of an attack.")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
