#!/usr/bin/env python3
"""
Royal Suites - Bill Export Utility
Downloads all room bills from the API and saves as CSV.

Usage:
    python3 scripts/export_bills.py [--host http://localhost:3000] [--token YOUR_JWT_TOKEN]

Requirements:
    pip install requests
"""

import argparse
import csv
import json
import os
import sys
from datetime import datetime

try:
    import requests
except ImportError:
    print("Error: 'requests' not installed. Run: pip install requests")
    sys.exit(1)


def get_token(host: str, staff_id: str, password: str) -> str:
    """Authenticate and return a JWT token."""
    url = f"{host}/api/auth/login"
    resp = requests.post(url, json={"staffId": staff_id, "password": password}, timeout=10)
    resp.raise_for_status()
    return resp.json()["token"]


def fetch_rooms(host: str, token: str) -> list:
    """Fetch all room data from the API."""
    url = f"{host}/api/rooms"
    headers = {"Authorization": f"Bearer {token}"}
    resp = requests.get(url, headers=headers, timeout=10)
    resp.raise_for_status()
    return resp.json()


def export_to_csv(rooms: list, output_path: str):
    """Write room billing summary to CSV."""
    fieldnames = [
        "room_no", "guest_name", "check_in", "check_out", "nights",
        "room_rate", "room_charge", "food_total", "service_total", "grand_total",
        "pending_orders", "pending_services", "open_issues",
        "is_occupied", "last_activity"
    ]

    with open(output_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()

        for r in rooms:
            bill = r.get("bill", {})
            room = r  # room fields are at top level from the merged response
            writer.writerow({
                "room_no": r.get("roomNo"),
                "guest_name": r.get("guestName") or "—",
                "check_in": r.get("checkIn", "")[:10] if r.get("checkIn") else "—",
                "check_out": r.get("checkOut", "")[:10] if r.get("checkOut") else "—",
                "nights": r.get("nights", 1),
                "room_rate": r.get("roomRate", 3500),
                "room_charge": bill.get("roomCharge", 0),
                "food_total": bill.get("orderTotal", 0),
                "service_total": bill.get("serviceTotal", 0),
                "grand_total": bill.get("grand", 0),
                "pending_orders": r.get("pendingOrders", 0),
                "pending_services": r.get("pendingServices", 0),
                "open_issues": r.get("openIssues", 0),
                "is_occupied": "Yes" if r.get("isOccupied") else "No",
                "last_activity": r.get("lastActivity", "—")
            })

    print(f"[✓] Exported {len(rooms)} rooms → {output_path}")


def main():
    parser = argparse.ArgumentParser(description="Royal Suites - Bill Export Utility")
    parser.add_argument("--host", default="http://localhost:3000", help="Server base URL")
    parser.add_argument("--token", default=None, help="JWT token (skip login prompt)")
    parser.add_argument("--staff-id", default="STAFF001", help="Staff ID for login")
    parser.add_argument("--password", default=None, help="Staff password")
    parser.add_argument("--output", default=None, help="Output CSV path")
    args = parser.parse_args()

    host = args.host.rstrip("/")
    token = args.token

    # Get token if not provided
    if not token:
        password = args.password or input("Staff password: ")
        print(f"[→] Authenticating as {args.staff_id}...")
        try:
            token = get_token(host, args.staff_id, password)
            print("[✓] Authenticated")
        except requests.HTTPError as e:
            print(f"[✗] Login failed: {e.response.text}")
            sys.exit(1)

    # Fetch data
    print(f"[→] Fetching room data from {host}...")
    try:
        rooms = fetch_rooms(host, token)
        print(f"[✓] Got {len(rooms)} rooms")
    except requests.HTTPError as e:
        print(f"[✗] Failed to fetch rooms: {e.response.text}")
        sys.exit(1)

    # Output path
    ts = datetime.now().strftime("%Y%m%d_%H%M%S")
    output = args.output or f"royal_suites_bills_{ts}.csv"

    export_to_csv(rooms, output)

    # Print summary
    total_rev = sum(r.get("bill", {}).get("grand", 0) for r in rooms)
    occupied = sum(1 for r in rooms if r.get("isOccupied"))
    print(f"\n📊 Summary:")
    print(f"   Occupied rooms : {occupied}/{len(rooms)}")
    print(f"   Total revenue  : ₹{total_rev:,.0f}")


if __name__ == "__main__":
    main()
