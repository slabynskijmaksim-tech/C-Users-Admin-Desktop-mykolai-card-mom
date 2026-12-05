#!/usr/bin/env python3
"""
Генератор та локальний сервер для святкової листівки до Дня Святого Миколая (6 грудня).
Використання:
  python3 build.py          # Оновити текст привітання та зібрати автономний dist/index.html
  python3 build.py --serve  # Запустити локальний вебсервер на http://localhost:8000
"""

import argparse
import base64
import http.server
import mimetypes
import os
import re
import socketserver

# Налаштуй текст листівки під себе та запусти `python3 build.py`
CONFIG = {
    "heading": "Люба матусю, з Днем Святого Миколая!",
    "signature": "З любов'ю, твоя дитина ❤️",
}


def inline_asset(match):
    prefix, rel_path, suffix = match.group(1), match.group(2), match.group(3)
    if not os.path.exists(rel_path):
        return match.group(0)
    mime = mimetypes.guess_type(rel_path)[0] or "image/jpeg"
    with open(rel_path, "rb") as f:
        b64 = base64.b64encode(f.read()).decode("ascii")
    return f"{prefix}data:{mime};base64,{b64}{suffix}"


def build_single_file():
    with open("index.html", "r", encoding="utf-8") as f:
        html = f.read()
    with open("styles.css", "r", encoding="utf-8") as f:
        css = f.read()
    with open("script.js", "r", encoding="utf-8") as f:
        js = f.read()

    html = html.replace(
        "Люба матусю, з Днем Святого Миколая!", CONFIG["heading"]
    ).replace(
        "З любов'ю, твоя дитина ❤️", CONFIG["signature"]
    )
    html = html.replace(
        '<link rel="stylesheet" href="styles.css" />',
        f"<style>\n{css}\n  </style>",
    )
    html = html.replace(
        '<script src="script.js"></script>',
        f"<script>\n{js}\n  </script>",
    )
    html = re.sub(r'(src=["\'])(assets/[^"\']+)(["\'])', inline_asset, html)

    os.makedirs("dist", exist_ok=True)
    out_path = os.path.join("dist", "index.html")
    with open(out_path, "w", encoding="utf-8") as f:
        f.write(html)
    print(f"Готово! Зібрано файл: {out_path}")


def serve(port=8000):
    handler = http.server.SimpleHTTPRequestHandler
    with socketserver.TCPServer(("", port), handler) as httpd:
        print(f"Локальний сервер запущено: http://localhost:{port}")
        print("Натисніть Ctrl+C, щоб зупинити.")
        httpd.serve_forever()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Збірка та запуск листівки")
    parser.add_argument("--serve", action="store_true", help="Запустити локальний сервер")
    parser.add_argument("--port", type=int, default=8000, help="Порт сервера (за замовчуванням 8000)")
    args = parser.parse_args()

    build_single_file()
    if args.serve:
        serve(args.port)
