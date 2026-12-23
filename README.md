# Claude Code·Codex에서 Firecrawl 쓰기: 한국 공공 자료로 해 본 기록

본문의 명령은 2026년 12월 21일(한국 시각)에 직접 실행한 것이고, 실행하지 않은 단계는 그 자리에 적었습니다. 예시 2의 HWPX 오류는 Firecrawl 쪽이 고친 뒤 12월 23일에 다시 실행해 바뀐 결과를 덧붙였습니다. 받은 출력은 [examples/](examples/)에 시각과 함께 있습니다(본문에서 줄인 곳은 `...`). Firecrawl 공식 문서에서 한국어판을 찾지 못해([확인 기록](examples/02-docs-languages.txt)) 한국어로 적어 둡니다.

준비물: Node.js 22 이상([확인](examples/03-cli-package.txt)), `curl`, `jq`. 연결 절에는 Claude Code나 Codex CLI가, 예시 2·3의 도구에는 Python 3과 Playwright가 필요합니다. `tools/`의 스크립트는 이 저장소를 받은 폴더에서 실행합니다. Linux bash에서 실행했습니다.

## 무엇을 할 수 있나

Firecrawl은 주소를 주면 그 페이지나 PDF를 마크다운으로 돌려주는 서비스입니다. Claude Code나 Codex에 MCP 서버로 붙이면 에이전트가 웹 검색과 페이지 읽기를 직접 합니다.
한국 공공 자료 세 가지를 읽혀 봤습니다. 정부 보도자료 PDF는 읽혔고, 같은 글의 HWPX는 지원하지 않는 형식이라 오류가 났고, KOSIS 통계표는 여덟 번 불러 한 번도 표가 오지 않았습니다. 그중 네 번은 오류 표시 없이 상태 200이었습니다.

## 키 없이 먼저 해 보기

문서에 따르면 가입하지 않아도 `scrape`(페이지 읽기), `search`, `parse`가 됩니다([Rate Limits 문서의 Keyless 절](https://docs.firecrawl.dev/rate-limits#keyless-no-api-key)). 이 글에서는 `scrape`로 정책브리핑 보도자료 한 건을 읽어 봅니다.

```bash
npx -y firecrawl-cli@1.32.0 scrape \
  "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156794547" \
  --keyless --max-age 0 --format markdown --json > page.json

jq -r '.markdown' page.json | head -n 5
```

```text
Scrape ID: 01a2945e-af53-7230-9706-e51de06e5d3e
## 콘텐츠 영역

# \[보도자료\] 한성숙 국무총리 주재 생명지킴 유공 지방정부 포상 수여식 및 자살예방 우수 지방정부 간담회

## 콘텐츠 내용
```

- `--keyless`: 키 없이 보냅니다. 저장된 키가 있어도 쓰지 않습니다.
- `--max-age 0`: 저장된 사본 말고 지금 새로 읽습니다. 빼면 이틀 안에 저장된 사본이 올 수 있습니다. 문서는 새로 읽기가 더 느리고 실패하기 쉽다고 적습니다([Scrape 문서](https://docs.firecrawl.dev/features/scrape#caching-and-maxage)).
- `--json`: 마크다운과 함께 상태 코드, 쓴 크레딧 같은 메타데이터를 받습니다.

키 없는 사용에는 IP마다 하루 한도가 있습니다. 요청 수와 크레딧을 따로 세고, 숫자는 문서에 없습니다. 넘으면 이런 글이 옵니다.

```text
Error: You've hit Firecrawl's keyless free tier rate limit. To continue now, create a free API key at https://firecrawl.dev/k/<코드 가림>

Then authenticate with:
Authorization: Bearer YOUR_API_KEY
```

이날 00:39의 첫 호출부터 여기에 걸렸습니다(같은 IP에서 앞서 쓴 양이 있었던 것으로 짐작합니다). REST로 한 번 더 보내니 429 응답에 `retry_after_seconds: 4132`가 있었고, 그만큼 기다린 뒤 01:51부터 보낸 읽기 요청 14번(응답에 찍힌 크레딧 합계 14)은 걸리지 않았습니다([한도 응답](examples/00-keyless-limit.txt), [요청 목록](examples/README.md)). REST로 부를 때는 `Authorization` 헤더를 빼면 키 없는 요청입니다([Authentication 문서](https://docs.firecrawl.dev/authentication)).

## 무료 계정 키 받기

키 없는 한도가 모자라면 무료 계정을 만듭니다. 무료 요금제는 매달 1,000크레딧이고 카드를 등록하지 않습니다(2026-12-21에 [가격 페이지](https://www.firecrawl.dev/pricing)와 [소개 페이지](https://www.firecrawl.dev/about)에서 확인). 기본 읽기는 페이지 하나에 1크레딧입니다. PDF는 이날 6쪽에 6크레딧, 앞 2쪽만 읽을 때 2크레딧이 나갔습니다. 다 쓰면 다음 달까지 402 오류가 오고 초과 과금은 없습니다([Billing 문서](https://docs.firecrawl.dev/billing)).

1. <https://www.firecrawl.dev/signin>에서 Sign Up을 고릅니다. 이메일이나 GitHub·Google·ChatGPT 계정으로 만듭니다.
2. 로그인한 채로 <https://www.firecrawl.dev/app/api-keys>에서 키를 만듭니다. 키는 `fc-`로 시작합니다.
3. CLI에는 환경 변수로 줍니다. 그 뒤로는 이 글의 명령에서 `--keyless`만 빼면 됩니다.

   ```bash
   export FIRECRAWL_API_KEY=fc-여기에-키
   ```

1번의 버튼은 이날 로그인 페이지에서 봤고, 2번과 3번은 문서([Authentication](https://docs.firecrawl.dev/authentication), [CLI](https://docs.firecrawl.dev/sdks/cli))를 옮긴 것입니다. 가입하거나 키로 실행하지는 않았습니다. 아래 두 연결 절의 3번은 키 대신 브라우저 로그인을 씁니다(문서에는 키를 넣어 붙이는 방법도 있습니다).

## Claude Code에 연결

문서: [Firecrawl in Claude & Claude Code](https://docs.firecrawl.dev/quickstarts/claude-code), [MCP: For Agents](https://docs.firecrawl.dev/mcp-server/keyless) (2026-12-21 확인)

**1. 가입 없이 붙이기**

```bash
claude mcp add --transport http firecrawl https://mcp.firecrawl.dev/v2/mcp
claude mcp list
```

```text
Added HTTP MCP server firecrawl with URL: https://mcp.firecrawl.dev/v2/mcp to local config
...
firecrawl: https://mcp.firecrawl.dev/v2/mcp (HTTP) - ✔ Connected
```

이 연결은 명령을 실행한 폴더에서만 보입니다. 어디서나 쓰려면 `--scope user`를 넣어 붙입니다. 키 없는 연결의 도구는 `firecrawl_search`, `firecrawl_scrape`, `firecrawl_parse` 셋입니다.

**2. 써 보기**

`claude`를 새로 켜고 말로 시킵니다.

```text
Firecrawl로 https://www.korea.kr/briefing/pressReleaseView.do?newsId=156794547 을 읽고 첨부 파일 이름과 주소를 알려 줘.
```

세션 안 대화는 이 글에서 실행하지 않았습니다. 대신 에이전트가 부르는 도구(`firecrawl_scrape`)를 MCP 서버에 직접 보내 봤고, 결과는 예시 3에 있습니다.

<details>
<summary>3. (선택) 무료 계정의 크레딧으로 바꾸기</summary>

키 없는 한도가 모자랄 때 주소를 바꿔 다시 붙입니다. 공식 빠른 시작('Set up Claude Code' 절)의 방법입니다.

```bash
claude mcp remove firecrawl
claude mcp add --transport http firecrawl https://mcp.firecrawl.dev/v2/mcp-oauth
```

1번에서 `--scope user`로 붙였다면 여기의 `add`에도 넣습니다(빼면 이 폴더에만 붙습니다). `claude mcp list`에 `! Needs authentication`이 뜹니다. 여기까지 확인했습니다. 문서대로라면 Claude Code 안에서 `/mcp`를 치고 `firecrawl`을 골라 브라우저로 로그인합니다. 문서에는 claude.ai 커넥터로 붙이는 길('Add to Claude')도 있습니다. 해 보지 않았습니다.

</details>

실행 기록: [10-claude-code-mcp.txt](examples/10-claude-code-mcp.txt), [12-mcp-keyless-tools.txt](examples/12-mcp-keyless-tools.txt)

## Codex에 연결

문서: [MCP Web Search & Scrape in Codex CLI](https://docs.firecrawl.dev/quickstarts/codex-cli), [MCP: For Agents](https://docs.firecrawl.dev/mcp-server/keyless) (2026-12-21 확인)

**1. 가입 없이 붙이기**

```bash
codex mcp add firecrawl --url https://mcp.firecrawl.dev/v2/mcp
codex mcp list
```

```text
Added global MCP server 'firecrawl'.
Name       Url                               Bearer Token Env Var  Status   Auth
firecrawl  https://mcp.firecrawl.dev/v2/mcp  -                     enabled  Unsupported
```

설정 파일(기본 위치 `~/.codex/config.toml`)에 두 줄이 생깁니다.

```toml
[mcp_servers.firecrawl]
url = "https://mcp.firecrawl.dev/v2/mcp"
```

**2. 써 보기**

문서대로라면 `codex`를 켜서 `/mcp`로 `firecrawl`이 연결됐는지 보고, 위 Claude Code 절과 같은 문장으로 시킵니다. 세션 안은 이 글에서 실행하지 않았습니다.

<details>
<summary>3. (선택) 무료 계정의 크레딧으로 바꾸기</summary>

주소를 바꿔 다시 붙입니다. 공식 빠른 시작의 방법입니다.

```bash
codex mcp remove firecrawl
codex mcp add firecrawl --url https://mcp.firecrawl.dev/v2/mcp-oauth
```

둘째 명령이 로그인 절차를 시작하고 기다립니다. 이 글에서는 로그인하지 않고 끊었고, `codex mcp list`의 `Auth` 칸이 `Unsupported`에서 `Not logged in`으로 바뀐 것까지 봤습니다. 문서대로라면 브라우저에서 로그인을 마칩니다(창이 안 뜨면 `codex mcp login firecrawl`). Codex 앱에는 플러그인으로 설치하는 길이 따로 있습니다([Firecrawl in ChatGPT & Codex](https://docs.firecrawl.dev/integrations/chatgpt-codex)). 해 보지 않았습니다.

</details>

실행 기록: [11-codex-mcp.txt](examples/11-codex-mcp.txt)

## 예시 1: 정부 보도자료 PDF 읽기

이 보도자료의 본문은 페이지 안 문서 뷰어에 들어 있습니다. 앞에서 받은 `page.json`의 마크다운(1,779자)에는 제목, 날짜, 첨부 주소, 이용 조건 같은 것만 있고 본문 문장은 없습니다. 첨부 주소를 꺼냅니다.

```bash
jq -r '.markdown | [scan("\\.(hwpx|pdf)\\]\\((https://[^)]+)\\)")] | unique | .[] | "\(.[0])\t\(.[1])"' page.json
```

```text
hwpx	https://www.korea.kr/common/download.do?fileId=198614359&tblKey=GMN
pdf	https://www.korea.kr/common/download.do?fileId=198614360&tblKey=GMN
```

PDF 주소를 그대로 `scrape`에 줍니다.

```bash
npx -y firecrawl-cli@1.32.0 scrape \
  "https://www.korea.kr/common/download.do?fileId=198614360&tblKey=GMN" \
  --keyless --max-age 0 --format markdown --json > pdf.json

jq -r '"상태 \(.metadata.statusCode) / \(.metadata.numPages)쪽 / 글자 \(.markdown|length) / 쓴 크레딧 \(.metadata.creditsUsed)"' pdf.json
jq -r '.markdown' pdf.json | sed -n '4,9p'
```

```text
Scrape ID: 01a2945e-85ae-7399-bec8-0238a6413d82
상태 200 / 6쪽 / 글자 4713 / 쓴 크레딧 6
**보도시점 배포 후 즉시 사용 배포 2026. 12. 18.(금**)

# 자살사망자 줄인 지방정부에 첫 정부포상, 우수정책은 전국 확산

- 지난해 대비 자살률 가장 큰 폭으로 낮춘 **제주(31.7%)와 대전(30.5%),** 
우수 정책 펼친 **충북(통합안내 및 상담)과 경남 양산(CU투모로우)에 국무총리표창**
```

원문과 대조한 결과입니다.

- PDF 글자층에서 8자 이상인 60줄(공백과 꾸밈 기호는 빼고 셈)이 결과에 모두 들어 있습니다([대조 기록](examples/21-pdf-text-layer-check.txt), 도구는 PyMuPDF를 쓰는 [tools/pdf_text_check.py](tools/pdf_text_check.py)). 줄의 순서와 그보다 짧은 줄은 보지 않은 대조입니다.
- 그림 속 글자는 틀린 데가 많습니다. 3~6쪽은 그림이 많은 쪽이고 그림의 글자도 읽어 옵니다. 6쪽 카드 그림의 "협약 업체"는 "허약 업체"로, "출처: 구미시 제출자료"는 "출처: 구미사 제재체보"로 왔습니다(PDF를 열어 눈으로 대조). 그림에서 온 글은 원문을 보고 씁니다.
- 6쪽에 6크레딧이 들었습니다. 본문이 있는 앞 2쪽만 읽으려면 `--max-pages 2`를 붙입니다. 그렇게 하니 1,952자가 왔고 2크레딧이 들었습니다([출력](examples/22-press-release-pdf-2-pages.json)).

## 예시 2: HWPX가 안 될 때

같은 보도자료의 HWPX 주소를 주면 오류로 끝납니다. 종료 코드는 1이고 `hwpx.json`은 빈 파일입니다. 12월 21일에는 17초 뒤 아래 오류가 났습니다.

```bash
npx -y firecrawl-cli@1.32.0 scrape \
  "https://www.korea.kr/common/download.do?fileId=198614359&tblKey=GMN" \
  --keyless --max-age 0 --format markdown --json > hwpx.json
```

```text
Error: All scraping engines failed to retrieve content from this URL. Engines tried: [document]. This usually happens when: (1) The URL is invalid or the page doesn't exist (404), (2) The website is blocking automated access, (3) The website is down or unreachable, (4) The page requires authentication. ...
```

이 오류 글은 주소 오류, 차단, 서버 장애, 로그인 필요를 원인으로 들었습니다. 그런데 같은 주소는 `curl`로 받아지고(200, 3,435,792바이트, [기록](examples/31-attachments-direct-download.txt)), 같은 서버의 PDF 주소는 예시 1에서 읽혔습니다. 다른 점은 파일 형식이고, HWP·HWPX는 지원 형식 목록에 없습니다([Document Parsing 문서](https://docs.firecrawl.dev/features/document-parsing)). REST로 보내면 HTTP 500에 `"code":"SCRAPE_ALL_ENGINES_FAILED"`가 왔습니다([출력](examples/36-press-release-hwpx-rest.json)).

이 내용을 Firecrawl 지원팀에 알렸더니, HWPX는 지금 지원하지 않는 형식이라 읽기 단계에서 실패한 것이고 오류 글이 원인을 잘못 짚었다는 답이 왔습니다. 다음 날에는 읽을 수 없는 형식이면 그렇다고 밝히는 오류로 바꿨다고 알려 왔습니다. 12월 23일 17:52에 같은 명령을 다시 돌리니 13초 뒤 이렇게 끝났습니다([출력](examples/37-press-release-hwpx-recheck.stderr.txt)).

```text
Error: The URL returned a file type that Firecrawl cannot process: unrecognized document format (content type: application/x-download;charset=ISO-8859-1). Firecrawl supports HTML web pages, PDFs, and common document formats. ...
```

이제 오류 글이 원인(처리할 수 없는 파일 형식)을 바로 말합니다. 형식 이름은 HWPX가 아니라 서버가 보낸 `content type`으로 나옵니다. 정책브리핑 서버가 HWPX를 `application/x-download`로 보내기 때문입니다. REST로 보내면 여전히 HTTP 500이고, 코드는 `SCRAPE_UNSUPPORTED_FILE_ERROR`로 바뀌었습니다([출력](examples/38-press-release-hwpx-rest-recheck.json)). 그러니 `SCRAPE_UNSUPPORTED_FILE_ERROR`가 오면 주소나 차단을 의심하지 말고 아래처럼 다른 형식이나 다른 길을 찾습니다.

12월 21일에 해 본 네 가지입니다.

| 방법 | 결과 |
|---|---|
| 같은 글의 PDF 첨부를 읽기 | 됨(예시 1) |
| 파일을 받아 `tools/hwpx2txt.py`로 글자 꺼내기 | 됨. Firecrawl을 쓰지 않음 |
| 받은 파일을 `firecrawl parse`에 주기 | 안 됨. `Unsupported file type ".hwpx"`([기록](examples/35-hwpx-parse-local.stderr.txt)) |
| 바로보기 주소(`docViewer.do`)를 `includeFrames`로 읽기 | 안 됨. 상태 200에 1크레딧이 나가고 뷰어 메뉴 글자 135자만 옴([출력](examples/34-hwpx-viewer-include-frames.json)) |

PDF가 같이 붙어 있으면 그쪽이 가장 짧은 길입니다. 이날 정책브리핑 보도자료 목록 첫 쪽 20건에는 전부 둘 다 붙어 있었습니다([기록](examples/33-attachment-survey.json)). HWPX만 있으면 직접 받아서 꺼냅니다.

```bash
curl -sSL -o press.hwpx "https://www.korea.kr/common/download.do?fileId=198614359&tblKey=GMN"
python3 tools/hwpx2txt.py press.hwpx > press.txt
wc -l -m press.txt
head -n 3 press.txt
```

```text
  46 2156 press.txt
보도자료
보도시점
배포 후 즉시 사용
```

HWPX는 ZIP 안에 XML이 든 형식이라 Python 표준 라이브러리로 읽힙니다. 꺼낸 글에서 공백을 빼고 8자 이상인 33줄은 전부 PDF 글자층에도 있었습니다([기록](examples/32-hwpx-local-text.run.txt)). 표 모양과 그림은 버리고, 옛 `.hwp`는 읽지 못합니다.

## 예시 3: KOSIS 결과에서 빠진 데이터 알아보기

KOSIS 통계표 「인구, 가구 및 주택」(DT_1IN1502) 주소를 줍니다.

```bash
npx -y firecrawl-cli@1.32.0 scrape \
  "https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1IN1502" \
  --keyless --max-age 0 --format markdown --json > kosis.json
```

같은 명령을 두 번 실행했고 결과가 달랐습니다.

- 01:51 실행: 64초 뒤 종료 코드 1. 예시 2와 같은 `All scraping engines failed` 오류이고 `kosis.json`은 빈 파일입니다.
- 01:53 실행: 28초 뒤 종료 코드 0. 받은 마크다운은 아래가 전부입니다.

```text
![loading](https://kosis.kr/statHtml/images/loading_en.gif)

[메뉴 바로가기](https://kosis.kr/statHtml/statHtml.do?sso=ok&returnurl=...#leftMenu) [본문 바로가기](https://kosis.kr/statHtml/statHtml.do?sso=ok&returnurl=...#centerMenu)

![KOSIS](https://kosis.kr/statHtml/images/kosisTitle.gif)
```

조심할 것은 둘째입니다. 오류가 없고 상태는 200이고 크레딧도 1 나갔는데 통계 숫자는 한 줄도 없습니다. 같은 날 브라우저로 열면 자료 327줄짜리 표가 뜹니다.

**알아보는 법.** 먼저 `scrape` 바로 다음 줄에서 종료 코드를 봅니다(`echo $?`). 0이 아니면 오류이고 파일은 비어 있습니다. 0이면 결과를 쓰기 전에 두 줄로 잽니다. 내 실행이 오류로 끝났다면 저장해 둔 둘째 응답 `examples/40-kosis-table-run2.json`을 `kosis.json` 자리에 넣어 해 볼 수 있습니다.

```bash
jq -r '"상태 \(.metadata.statusCode) / 글자 \(.markdown|length) / 표 줄 \([.markdown|split("\n")[]|select(startswith("|"))]|length) / 쓴 크레딧 \(.metadata.creditsUsed)"' kosis.json
jq -r '.markdown' kosis.json | grep -c '전국'
```

```text
상태 200 / 글자 455 / 표 줄 0 / 쓴 크레딧 1
0
```

- 첫 줄: 표를 기대한 주소인데 `|`로 시작하는 표 줄이 0이고 글자가 455자뿐입니다. 예시 1의 `pdf.json`은 `상태 200 / 글자 4713 / 표 줄 3 / 쓴 크레딧 6`입니다.
- 둘째 줄: 표에 있어야 할 낱말(`전국`)이 든 줄이 0입니다. 낱말은 읽으려는 표에 맞게 고르고, 이만큼 짧은 응답은 통째로 읽어 봅니다.
- 상태 200과 크레딧 차감만으로는 내용이 왔는지 알 수 없습니다.

같은 주소를 새로 읽기로 일곱 번(CLI 3, REST 2, MCP 2), 저장된 사본을 허용해 한 번 불렀습니다. 오류가 네 번, 표 없는 200이 네 번이었고 표는 한 번도 오지 않았습니다.

<details>
<summary>여덟 번의 시각, 방법, 결과</summary>

| 시각 | 방법 | 결과 |
|---|---|---|
| 01:51 | CLI `scrape` | 오류(64초) |
| 01:53 | CLI `scrape` | 상태 200, 455자, 표 0줄 |
| 01:54 | REST에 `includeFrames: true`, `waitFor: 10000` | HTTP 500 오류 |
| 01:54 | MCP `firecrawl_scrape` | 오류 |
| 01:55 | CLI `scrape --wait-for 10000` | 상태 200, 455자, 표 0줄 |
| 01:56 | REST, 같은 옵션으로 다시 | HTTP 500 오류 |
| 01:57 | MCP `firecrawl_scrape` | 상태 200, 455자, 표 0줄 |
| 02:11 | CLI `scrape`, `--max-age 0` 없이 | 상태 200, 455자, 표 0줄(01:57의 사본) |

10초를 더 기다려도 같았고, 프레임까지 읽으라는 `includeFrames`는 두 번 다 오류라 효과를 보지 못했습니다. 에이전트가 쓰는 MCP 도구로도 오류 아니면 표 없는 200이었습니다. 여덟 번째는 2초 만에 저장된 사본이 온 것이고(`cacheState: hit`) 크레딧도 1 나갔습니다. 요청과 응답은 [examples/](examples/README.md)의 40~47번에 있습니다.

</details>

브라우저로 보면 이 화면은 표를 두 겹 안쪽 프레임(`iframe_centerMenu`)에 그립니다. 바깥 문서에 든 것은 그림 둘(로딩 그림, 로고)과 바로가기 링크 둘이고, Firecrawl이 돌려준 것도 그 넷입니다. 로딩 그림은 표가 다 뜬 뒤에도 화면에 보이지 않는 채로 문서에 남아 있었습니다([기록](examples/42-kosis-frames-in-a-browser.json)).

Firecrawl 지원팀의 설명도 같습니다. KOSIS 표는 브라우저 세션에 묶인 폼 제출로 안쪽 프레임에 채워져서 따로 부를 주소가 없고, 그래서 로딩 화면만 잡히는 일이 잦다고 했습니다. 지금은 KOSIS의 공식 OpenAPI나 표 내려받기가 가장 믿을 만한 길이라는 답이었습니다. 지원팀에 따르면 오류로 끝난 요청은 과금되지 않았고, 로딩 화면만 온 결과는 보통 페이지 읽기로 과금됐습니다.

**표를 받는 길.** 12월 21일에 된 방법은 내 컴퓨터의 브라우저로 여는 것입니다.

```bash
npm install playwright@1.60.0
npx playwright install chromium
```

```bash
node tools/kosis_table.mjs "https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1IN1502" > table.tsv
head -n 3 table.tsv | cut -f 1-4
grep -c '전국' table.tsv
```

```text
표 제목: 인구, 가구 및 주택 – 읍면동(연도 끝자리 0, 5), 시군구(그 외 연도)
출처: 「인구총조사」 국가데이터처
머리 2줄 + 자료 327줄(값이 든 줄 327줄), 줄마다 21칸
행정구역별(읍면동)	2025	2025	2025
행정구역별(읍면동)	총인구 (명)	남자 (명)	여자 (명)
전국	51,817,499	25,935,769	25,881,730
1
```

이 글에서는 이미 받아 둔 Chromium으로 실행했고(`npx playwright install chromium`은 다시 실행하지 않음), 샌드박스 안이라 명령 끝에 `--no-sandbox`를 붙였습니다. 그 옵션 없이 도는지는 보지 못했습니다. 화면에 기본으로 뜨는 조회 범위만 나옵니다([출력](examples/43-kosis-table-in-a-browser.tsv), [실행 기록](examples/43-kosis-table-in-a-browser.run.txt)). KOSIS OpenAPI는 인증키가 따로 필요해서, 키 없이 부르면 오류가 오는 것까지만 봤습니다([기록](examples/44-kosis-openapi-no-key.txt)).

## 한계와 확인 날짜

- 확인한 날: 2026년 12월 21일(KST). 예시 2의 HWPX 오류만 12월 23일에 다시 확인했습니다. 가격, 한도, 명령은 바뀌니 본문에 링크한 문서를 다시 봅니다.
- 버전: firecrawl-cli 1.32.0, Node.js 24.21.0, Claude Code 2.1.353, codex-cli 0.172.0, Playwright 1.60.0, 키 없는 MCP 서버 firecrawl-fastmcp 3.46.0.
- Firecrawl에 넣은 표본은 보도자료 1건과 통계표 1개입니다. KOSIS는 부를 때마다 결과가 갈렸으니(새로 읽기 일곱 번에 오류 4, 표 없는 200이 3) 다른 문서나 표, 다른 날에는 다를 수 있습니다.
- 하지 않은 것: 가입, API 키 발급, 로그인 연결, Claude Code·Codex 세션 안에서 시키기, claude.ai 커넥터, Codex 앱 플러그인, 키를 넣은 KOSIS OpenAPI 조회.
- `tools/hwpx2txt.py`는 보도자료 2건, `tools/kosis_table.mjs`는 이 표 하나로 시험했습니다.

자료 출처: 보도자료는 국무조정실(대한민국 정책브리핑 www.korea.kr, 텍스트에 한해 공공누리 제1유형 출처표시), 통계표는 국가데이터처 「인구총조사」(KOSIS).

라이선스: 글과 `tools/`는 MIT([LICENSE](LICENSE))입니다. `examples/`에 든 보도자료·통계 원문은 위 출처의 이용 조건을 따릅니다.

이 글은 Firecrawl의 요청이나 대가 없이 썼습니다. 글쓴이는 Firecrawl 앰배서더 프로그램에 지원한 상태입니다.
