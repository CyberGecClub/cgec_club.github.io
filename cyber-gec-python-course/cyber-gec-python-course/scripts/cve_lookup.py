#!/usr/bin/env python3
"""Look up one public CVE record in the NIST NVD API."""
from __future__ import annotations
import argparse
import os
import sys
from typing import Any
import requests

NVD_URL = "https://services.nvd.nist.gov/rest/json/cves/2.0"

def lookup_cve(cve_id: str, api_key: str | None = None) -> dict[str, Any]:
    """Request one CVE record. A timeout prevents waiting forever."""
    headers = {"apiKey": api_key} if api_key else {}
    response = requests.get(
        NVD_URL,
        params={"cveId": cve_id},
        headers=headers,
        timeout=20,
    )
    response.raise_for_status()
    return response.json()

def main() -> int:
    parser = argparse.ArgumentParser(description="Look up a CVE in the NIST NVD.")
    parser.add_argument("cve_id", help="Example: CVE-2024-3094")
    args = parser.parse_args()
    api_key = os.getenv("NVD_API_KEY")  # Optional; never place a key in this file.
    try:
        data = lookup_cve(args.cve_id, api_key)
    except requests.Timeout:
        print("The NVD service took too long to reply. Please try again later.", file=sys.stderr)
        return 1
    except requests.HTTPError as exc:
        print(f"The NVD service returned an HTTP error: {exc}", file=sys.stderr)
        return 1
    except requests.RequestException as exc:
        print(f"Could not contact the NVD service: {exc}", file=sys.stderr)
        return 1

    records = data.get("vulnerabilities", [])
    if not records:
        print(f"No record found for {args.cve_id}. Check the identifier.")
        return 0
    cve = records[0].get("cve", {})
    print(f"ID: {cve.get('id', 'Not provided')}")
    descriptions = cve.get("descriptions", [])
    english = next((item.get("value") for item in descriptions if item.get("lang") == "en"), "No English description.")
    print(f"Description: {english}")
    metrics = cve.get("metrics", {})
    severity = "Not listed"
    for metric_name in ("cvssMetricV40", "cvssMetricV31", "cvssMetricV30"):
        entries = metrics.get(metric_name, [])
        if entries:
            severity = entries[0].get("cvssData", {}).get("baseSeverity", severity)
            break
    print(f"Severity: {severity}")
    print("Reminder: confirm affected products and versions before making a security decision.")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
