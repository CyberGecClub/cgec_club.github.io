#!/usr/bin/env python3
"""Build a small defensive report from local sample files."""
from __future__ import annotations
import argparse
import hashlib
import re
from collections import Counter
from pathlib import Path

IP_PATTERN = re.compile(r"from (\d{1,3}(?:\.\d{1,3}){3})")

def hash_file(path: Path) -> str:
    """Return the SHA-256 fingerprint of a file."""
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(65536), b""):
            digest.update(chunk)
    return digest.hexdigest()

def read_ssh_events(path: Path) -> tuple[Counter[str], set[str]]:
    """Count failed logins and collect addresses with successful logins."""
    failed: Counter[str] = Counter()
    successful: set[str] = set()
    for line in path.read_text(encoding="utf-8", errors="replace").splitlines():
        match = IP_PATTERN.search(line)
        if match:
            ip = match.group(1)
            if "Failed password" in line:
                failed[ip] += 1
            elif "Accepted password" in line or "Accepted publickey" in line:
                successful.add(ip)
    return failed, successful

def main() -> int:
    parser = argparse.ArgumentParser(description="Create a local Cyber GEC sample threat report.")
    parser.add_argument("--log", type=Path, required=True, help="SSH log sample file")
    parser.add_argument("--file", type=Path, required=True, help="File to fingerprint")
    parser.add_argument("--threshold", type=int, default=3, help="Failure count to flag")
    args = parser.parse_args()
    for path in (args.log, args.file):
        if not path.is_file():
            parser.error(f"File not found: {path}")
    if args.threshold < 1:
        parser.error("--threshold must be at least 1")

    failures, successes = read_ssh_events(args.log)
    print("CYBER GEC CLUB — SAMPLE THREAT REPORT")
    print(f"File checked: {args.file}")
    print(f"SHA-256: {hash_file(args.file)}")
    print("\nFailed SSH login counts:")
    for ip, count in failures.most_common():
        print(f"- {ip}: {count}")
        if count >= args.threshold:
            print(f"  REVIEW: {count} failures reached threshold {args.threshold}.")
        if count >= 2 and ip in successes:
            print("  IMPORTANT: a success from this address also appears in the log.")
    print("\nNext step: a human analyst should review the original events and context.")
    print("This classroom rule is not proof of compromise.")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
