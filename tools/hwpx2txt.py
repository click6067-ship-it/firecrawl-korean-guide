#!/usr/bin/env python3
"""HWPX 파일에서 본문 글자만 꺼낸다. 표준 라이브러리만 쓴다.

HWPX는 ZIP 안에 XML이 든 형식이다. 본문은 Contents/section0.xml,
section1.xml ... 에 있고, 글자는 <hp:t> 요소 안에 있다.
문단(<hp:p>)마다 한 줄로 내보낸다. 표의 칸도 문단이라 한 줄씩 나온다.
글꼴·표 모양·그림은 버린다. 옛 .hwp 파일은 형식이 달라 읽지 못한다.

사용법: python3 hwpx2txt.py 문서.hwpx > 문서.txt
"""
import os
import re
import sys
import zipfile
import xml.etree.ElementTree as ET


def local(tag):
    return tag.rsplit("}", 1)[-1]


def run_text(t):
    """<hp:t> 하나의 글자. 안에 든 탭·줄바꿈 표시는 빈칸으로 바꾼다."""
    parts = [t.text or ""]
    for child in t:
        if local(child.tag) in ("tab", "lineBreak", "nbSpace", "fwSpace"):
            parts.append(" ")
        else:
            parts.append("".join(child.itertext()))
        parts.append(child.tail or "")
    return "".join(parts)


def paragraph_text(p):
    """이 문단에 직접 속한 글자만 모은다. 안에 든 표의 문단은 따로 센다."""
    parts = []

    def walk(node):
        for child in node:
            name = local(child.tag)
            if name == "p":
                continue
            if name == "t":
                parts.append(run_text(child))
            else:
                walk(child)

    walk(p)
    return "".join(parts).strip()


def main(path):
    if not os.path.isfile(path):
        sys.exit(f"파일이 없습니다: {path}")
    if not zipfile.is_zipfile(path):
        sys.exit("ZIP 형식이 아닙니다. HWPX만 됩니다(옛 .hwp는 다른 형식입니다).")
    with zipfile.ZipFile(path) as z:
        names = [n for n in z.namelist() if re.fullmatch(r"Contents/section\d+\.xml", n)]
        names.sort(key=lambda n: int(re.search(r"\d+", n).group()))
        if not names:
            sys.exit("Contents/section*.xml 이 없습니다. HWPX 파일이 맞는지 확인하세요.")
        for name in names:
            root = ET.fromstring(z.read(name))
            for p in root.iter():
                if local(p.tag) != "p":
                    continue
                line = paragraph_text(p)
                if line:
                    print(line)


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
