"""Download all 78 CC0 Rider-Waite-Smith Tarot card images from geraldfingburke/plateau-tarot-api.

Image credits (CC0 / Public Domain):
- Repository: https://github.com/geraldfingburke/plateau-tarot-api (Unlicense)
- Original artwork source: Luciella Elisabeth Scarlett (https://luciellaes.itch.io/rider-waite-smith-tarot-cards-cc0)
"""
import os
import time
from urllib.parse import quote
import httpx
from backend.app.data.cards_data import ALL_TAROT_CARDS

BACKEND_DIR = "backend/static/cards"
FRONTEND_DIR = "frontend/public/cards"
RAW_BASE = "https://raw.githubusercontent.com/geraldfingburke/plateau-tarot-api/master/images"

# Ensure destination directories exist
os.makedirs(BACKEND_DIR, exist_ok=True)
os.makedirs(FRONTEND_DIR, exist_ok=True)

# Map any card names that differ slightly from the repository filenames
NAME_OVERRIDES = {
    "Wheel of Fortune": "The Wheel of Fortune",
}

HEADERS = {
    "User-Agent": "ArcanaTarotApp/1.0 (educational portfolio project)"
}

def get_remote_filename(card):
    name = NAME_OVERRIDES.get(card["name"], card["name"])
    return f"{name}.jpg"

def main():
    print("Downloading all 78 CC0 Rider-Waite-Smith cards from plateau-tarot-api...")
    success_count = 0
    failed = []

    with httpx.Client(follow_redirects=True, timeout=30.0) as client:
        for idx, card in enumerate(ALL_TAROT_CARDS, start=1):
            c_id = card["id"]
            remote_filename = get_remote_filename(card)
            url = f"{RAW_BASE}/{quote(remote_filename)}"

            backend_file = os.path.join(BACKEND_DIR, f"{c_id}.jpg")
            frontend_file = os.path.join(FRONTEND_DIR, f"{c_id}.jpg")

            # Skip if already downloaded and valid JPEG
            if (
                os.path.exists(backend_file)
                and os.path.getsize(backend_file) > 10000
                and os.path.exists(frontend_file)
                and os.path.getsize(frontend_file) > 10000
            ):
                print(f"[{idx}/78] Already downloaded: {card['name']} ({c_id}.jpg)")
                success_count += 1
                continue

            try:
                res = client.get(url, headers=HEADERS)
                content = res.content
                is_jpeg = len(content) > 10000 and content[:2] == b"\xff\xd8"
                if res.status_code == 200 and is_jpeg:
                    with open(backend_file, "wb") as f:
                        f.write(content)
                    with open(frontend_file, "wb") as f:
                        f.write(content)
                    print(f"[{idx}/78] Downloaded: {card['name']} -> {c_id}.jpg ({len(content)//1024} KB)")
                    success_count += 1
                else:
                    print(f"[{idx}/78] Failed {card['name']} ({remote_filename}): HTTP {res.status_code}, {len(content)} bytes")
                    failed.append((c_id, remote_filename, res.status_code))
            except Exception as e:
                print(f"[{idx}/78] Exception {card['name']}: {e}")
                failed.append((c_id, remote_filename, str(e)))

            time.sleep(0.05)

    print(f"\nDownload finished: {success_count}/78 successfully downloaded.")
    if failed:
        print(f"Failed count: {len(failed)}")
        for item in failed:
            print("  ", item)
        raise SystemExit(1)

if __name__ == "__main__":
    main()
