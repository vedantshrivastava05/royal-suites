#!/usr/bin/env python3
"""
Royal Suites - QR Code Bulk Generator
Generates QR code PNG files for all rooms (or a specific room).
Saves them locally so you can print and laminate for each room door.

Usage:
    python3 scripts/generate_qr.py [--host http://localhost:3000] [--room 101] [--out ./qrcodes]

Requirements:
    pip install requests qrcode[pil] Pillow
"""

import argparse
import os
import sys
from pathlib import Path

try:
    import requests
except ImportError:
    print("Error: 'requests' not installed. Run: pip install requests")
    sys.exit(1)

try:
    import qrcode
    from qrcode.image.styledpil import StyledPilImage
    from qrcode.image.styles.moduledrawers import RoundedModuleDrawer
    from PIL import Image, ImageDraw, ImageFont
    PIL_AVAILABLE = True
except ImportError:
    PIL_AVAILABLE = False
    print("Warning: 'qrcode[pil]' or 'Pillow' not installed. Using basic QR output.")
    print("Install with: pip install qrcode[pil] Pillow")


ROOM_NUMBERS = [101, 102, 103, 104, 201, 202, 203, 204, 301, 302, 303, 304]

GOLD = (184, 151, 59)
CHARCOAL = (28, 26, 23)
CREAM = (253, 250, 244)


def generate_qr_basic(url: str, output_path: str, room_no: int):
    """Generate a basic QR code PNG."""
    qr = qrcode.QRCode(version=1, error_correction=qrcode.constants.ERROR_CORRECT_H, box_size=10, border=4)
    qr.add_data(url)
    qr.make(fit=True)
    img = qr.make_image(fill_color=CHARCOAL, back_color=CREAM)
    img.save(output_path)
    print(f"  [✓] Room {room_no}: {output_path}")


def generate_qr_styled(url: str, output_path: str, room_no: int):
    """Generate a styled QR code with hotel branding."""
    # QR code
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_H,
        box_size=10,
        border=3
    )
    qr.add_data(url)
    qr.make(fit=True)

    # Create QR image
    qr_img = qr.make_image(fill_color=CHARCOAL, back_color=CREAM)
    qr_size = qr_img.size[0]

    # Create card canvas: QR + branding label
    card_w = qr_size + 60
    card_h = qr_size + 120
    card = Image.new("RGB", (card_w, card_h), CREAM)
    draw = ImageDraw.Draw(card)

    # Gold top bar
    draw.rectangle([(0, 0), (card_w, 8)], fill=GOLD)
    draw.rectangle([(0, card_h - 8), (card_w, card_h)], fill=GOLD)

    # Paste QR
    qr_x = (card_w - qr_size) // 2
    qr_y = 28
    card.paste(qr_img.get_image(), (qr_x, qr_y))

    # Text: hotel name + room number
    try:
        font_big = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf", 20)
        font_med = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf", 15)
        font_sm  = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 11)
    except (IOError, OSError):
        font_big = font_med = font_sm = ImageFont.load_default()

    # Hotel name
    hotel_text = "ROYAL SUITES"
    bbox = draw.textbbox((0, 0), hotel_text, font=font_big)
    tw = bbox[2] - bbox[0]
    draw.text(((card_w - tw) // 2, qr_y + qr_size + 10), hotel_text, fill=CHARCOAL, font=font_big)

    # Room number
    room_text = f"Room {room_no}"
    bbox2 = draw.textbbox((0, 0), room_text, font=font_med)
    tw2 = bbox2[2] - bbox2[0]
    draw.text(((card_w - tw2) // 2, qr_y + qr_size + 36), room_text, fill=GOLD, font=font_med)

    # Scan instruction
    scan_text = "Scan to access your room portal"
    bbox3 = draw.textbbox((0, 0), scan_text, font=font_sm)
    tw3 = bbox3[2] - bbox3[0]
    draw.text(((card_w - tw3) // 2, qr_y + qr_size + 62), scan_text, fill=(122, 114, 96), font=font_sm)

    card.save(output_path, "PNG", dpi=(300, 300))
    print(f"  [✓] Room {room_no}: {output_path}")


def main():
    parser = argparse.ArgumentParser(description="Royal Suites - QR Code Bulk Generator")
    parser.add_argument("--host", default="http://localhost:3000", help="Base URL of your Royal Suites server")
    parser.add_argument("--room", type=int, default=None, help="Generate for a single room only")
    parser.add_argument("--out", default="./qrcodes", help="Output directory for QR PNGs")
    args = parser.parse_args()

    host = args.host.rstrip("/")
    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)

    rooms_to_generate = [args.room] if args.room else ROOM_NUMBERS
    styled = PIL_AVAILABLE

    print(f"[→] Generating QR codes → {out_dir}/")
    print(f"[→] Base URL: {host}")
    print(f"[→] Mode: {'styled (with branding)' if styled else 'basic'}\n")

    for room_no in rooms_to_generate:
        url = f"{host}/guest?room={room_no}"
        filename = out_dir / f"room_{room_no}_qr.png"
        try:
            if styled:
                generate_qr_styled(url, str(filename), room_no)
            else:
                generate_qr_basic(url, str(filename), room_no)
        except Exception as e:
            print(f"  [✗] Room {room_no} failed: {e}")

    print(f"\n✅ Done! {len(rooms_to_generate)} QR code(s) saved to {out_dir}/")
    print(f"\nPrint tips:")
    print(f"  • Print at 100% scale, laminate, and stick inside each room door")
    print(f"  • Or use a QR code holder/acrylic stand on the desk")


if __name__ == "__main__":
    main()
