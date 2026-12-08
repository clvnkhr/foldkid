#!/usr/bin/env python3
"""Prepare Japanese kana readings for the offline speech generator."""

import argparse
import json
from pathlib import Path
import re

from pykakasi import kakasi


KANJI_DIGITS = "零一二三四五六七八九"
KANA_DIGITS = ("ぜろ", "いち", "に", "さん", "よん", "ご", "ろく", "なな", "はち", "きゅう")
KANJI = re.compile("[\u3400-\u9fff]")


def counter_readings() -> dict[str, str]:
    readings = {}
    for value in range(121):
        hundred, remainder = divmod(value, 100)
        ten, unit = divmod(remainder, 10)
        number = "百" if hundred else ""
        kana = "ひゃく" if hundred else ""
        if ten:
            number += (KANJI_DIGITS[ten] if ten > 1 else "") + "十"
            kana += (KANA_DIGITS[ten] if ten > 1 else "") + "じゅう"
        if unit:
            number += KANJI_DIGITS[unit]
            kana += KANA_DIGITS[unit]
        readings[number or "零"] = kana or KANA_DIGITS[0]
        if value:
            readings["マイナス" + number] = "まいなす" + kana
    return readings


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("catalogue", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    catalogue = json.loads(args.catalogue.read_text(encoding="utf-8"))
    numbers = counter_readings()
    converter = kakasi()
    readings = {}
    for phrase in catalogue.get("ja", []):
        if not KANJI.search(phrase):
            continue
        reading = numbers.get(phrase) or "".join(
            token["hira"] for token in converter.convert(phrase)
        )
        if not KANJI.search(reading):
            readings[phrase] = reading
    args.output.write_text(
        json.dumps({"ja": readings}, ensure_ascii=False, separators=(",", ":")) + "\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
