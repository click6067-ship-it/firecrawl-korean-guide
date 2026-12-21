#!/usr/bin/env python3
"""PDF에 들어 있는 글자층과 Firecrawl이 돌려준 마크다운을 줄 단위로 대조한다.

PDF 각 쪽의 줄(공백을 빼고 8자 이상)이 마크다운 어디에든 들어 있는지 센다.
마크다운 꾸밈 기호(* _ ` # > | 와 <u>)와 공백은 빼고 비교한다.
줄의 순서, 되풀이된 횟수, 8자보다 짧은 줄은 보지 않는다.
그림 속 글자는 PDF 글자층에 없으므로 이 대조에 들어가지 않는다.

준비:   pip install pymupdf
사용법: python3 pdf_text_check.py 문서.pdf firecrawl결과.json
"""
import json
import re
import sys

import pymupdf


def norm(s):
    s = re.sub(r"</?u>", "", s)
    s = re.sub(r"[*_`#>|]", "", s)
    return re.sub(r"\s+", "", s)


def main(pdf_path, json_path):
    with open(json_path, encoding="utf-8") as f:
        result = json.load(f)
    # CLI의 --json 출력은 맨 위에 markdown이 있고, REST 응답은 data 안에 있다.
    markdown = result.get("markdown") or result.get("data", {}).get("markdown") or ""
    target = norm(markdown)

    pdf = pymupdf.open(pdf_path)
    print(f"PDF {pdf.page_count}쪽 / 마크다운 {len(markdown)}자")
    total = found = 0
    missing = []
    for number, page in enumerate(pdf, 1):
        lines = [line.strip() for line in page.get_text().splitlines()]
        lines = [line for line in lines if len(norm(line)) >= 8]
        hits = [line for line in lines if norm(line) in target]
        missing += [(number, line) for line in lines if norm(line) not in target]
        total += len(lines)
        found += len(hits)
        print(f"{number}쪽: 글자층 {len(lines)}줄 가운데 {len(hits)}줄이 마크다운에 있음")
    print(f"합계: {total}줄 가운데 {found}줄")
    for number, line in missing:
        print(f"  없음({number}쪽): {line[:80]}")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
