#!/usr/bin/env python3
"""Create a SHA-256 fingerprint for a file."""
from __future__ import annotations
import argparse
import hashlib
from pathlib import Path

def sha256_file(path: Path) -> str:
    """Read a file in small pieces and return its SHA-256 hash."""
    digest = hashlib.sha256()
    with path.open("rb") as file_handle:
        for chunk in iter(lambda: file_handle.read(65536), b""):
            digest.update(chunk)
    return digest.hexdigest()

def main() -> int:
    parser = argparse.ArgumentParser(description="Calculate a file's SHA-256 hash.")
    parser.add_argument("file", type=Path, help="Path to the file to check")
    args = parser.parse_args()
    if not args.file.is_file():
        parser.error(f"File not found: {args.file}")
    print(f"File:   {args.file}")
    print(f"SHA256: {sha256_file(args.file)}")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
