# 받은 출력과 확인 기록

[README](../README.md) 본문의 근거입니다. 시각은 37·38만 2026년 12월 23일이고 나머지는 모두 12월 21일, 한국 시각(KST)입니다.

- **Firecrawl이 준 응답 원본**: 이름이 같은 `.json`과 `.run.txt` 묶음입니다(01, 20, 22, 30, 34~38, 40, 41, 45~47). CLI 실행에는 `.stderr.txt`도 있습니다. `.json`은 CLI의 표준 출력이나 REST 응답 본문 그대로이고, MCP는 응답 스트림에서 JSON-RPC 메시지만 남겼습니다. `.stderr.txt`는 표준 오류, `.run.txt`는 실행한 명령과 시작·끝 시각, 종료 코드(REST와 MCP는 HTTP 상태)입니다. 오류로 끝난 CLI 실행은 `.json`이 빈 파일입니다.
- **손으로 옮긴 기록**: `.txt` 하나로 된 것입니다(00, 02, 03, 10~12, 21, 31, 44). `$` 줄이 명령, 그 아래가 받은 출력이고 `#` 줄과 괄호 안은 설명입니다. 11의 로그인 대기는 설명으로, 12의 도구 목록은 인자 이름만 추려 적었습니다.
- **직접 재서 만든 요약과 도구 출력**: 33과 42는 `curl`과 내 브라우저로 잰 수치를 모은 JSON이고, 32와 43은 `tools/`의 스크립트가 낸 출력과 그 실행 기록입니다.
- 가린 곳은 둘입니다. 00에서 한도 안내 글의 가입 링크 끝 코드를 가렸고, 10에서 임시 폴더 경로를 `<work>`로 바꿔 적었습니다.
- Firecrawl 호출은 모두 키 없이 했습니다. CLI는 `--keyless`, REST는 `Authorization` 헤더 없이, MCP는 키 없는 주소(`https://mcp.firecrawl.dev/v2/mcp`)로 보냈습니다.
- 00:39에 CLI의 첫 읽기 요청이 키 없는 한도에 걸렸습니다. 00:40에 REST로 한 번 더 보내 429 응답과 기다릴 시간(4,132초)을 확인한 뒤(00) 읽기 요청을 멈췄고, 그 시간이 지난 01:51부터 다시 보냈습니다. 그 사이의 기록은 Firecrawl에 읽기를 시키지 않는 확인입니다(연결 상태, MCP 도구 목록, `curl`과 내 브라우저로 직접 받기).
- 01:51 뒤 Firecrawl에 보낸 읽기 요청은 14번입니다: 01, 20, 22, 30, 34, 36, 40(2번), 41(2번), 45(2번), 46, 47. 35는 CLI가 요청을 보내기 전에 막은 것이라 세지 않았습니다. 문서와 `creditsUsed`가 돌아온 여덟 번(01, 20, 22, 34, 40의 둘째, 45의 둘째, 46, 47)에 찍힌 크레딧은 합쳐 14입니다. 나머지 여섯 번은 오류 응답입니다.
- 실행한 곳: Linux, Node.js 24.21.0, firecrawl-cli 1.32.0. 프록시 뒤라서 CLI를 실행할 때 환경 변수 `NODE_USE_ENV_PROXY=1`을 두었고, 사용 통계를 보내지 않게 `FIRECRAWL_NO_TELEMETRY=1`도 두었습니다. 이 둘은 `.run.txt`의 명령 줄에 보이지 않습니다.
- 37·38은 12월 23일에 HWPX 오류 글이 바뀌었는지 보려고 따로 보낸 요청 두 번입니다(위 14번에 들지 않음). 둘 다 오류 응답이고, 프록시 밖에서 실행해 `NODE_USE_ENV_PROXY`는 두지 않았고 `FIRECRAWL_NO_TELEMETRY=1`은 두었습니다.
- 보도자료 출력에는 원문에 실린 담당 부서 문의처가 그대로 들어 있습니다.

| 번호 | 무엇 | Firecrawl | 시각 | 파일 |
|---|---|---|---|---|
| `00-keyless-limit` | 키 없는 한도에 걸렸을 때 받은 글(CLI)과 429 응답(REST) | 키 없음 | 00:39:01, 00:40:52 | [txt](00-keyless-limit.txt) |
| `01-press-release-page` | 보도자료 페이지 읽기 (`scrape`) | 키 없음, CLI | 01:52:41 | [json](01-press-release-page.json), [run.txt](01-press-release-page.run.txt), [stderr.txt](01-press-release-page.stderr.txt) |
| `02-docs-languages` | 공식 문서의 언어판 확인(`/ko/` 경로는 404, 색인의 언어 목록에 한국어 없음) | 쓰지 않음 | 01:11:17 | [txt](02-docs-languages.txt) |
| `03-cli-package` | firecrawl-cli 패키지가 요구하는 Node.js 버전 | 쓰지 않음 | 02:25:49 | [txt](03-cli-package.txt) |
| `10-claude-code-mcp` | Claude Code에 MCP 서버를 붙이고 떼는 명령과 출력 | 연결만 | 00:46:09, 00:53:24, 01:14:23, 02:44:27 | [txt](10-claude-code-mcp.txt) |
| `11-codex-mcp` | Codex에 MCP 서버를 붙이고 떼는 명령과 출력, 설정 파일의 기본 위치 | 연결만 | 00:46:41, 00:53:35, 02:44:41 | [txt](11-codex-mcp.txt) |
| `12-mcp-keyless-tools` | 키 없는 MCP 서버가 내놓는 도구 목록 | 키 없음, MCP | 00:46:24 | [txt](12-mcp-keyless-tools.txt) |
| `20-press-release-pdf` | 예시 1: 보도자료 PDF 첨부 읽기 (`scrape`) | 키 없음, CLI | 01:52:30 | [json](20-press-release-pdf.json), [run.txt](20-press-release-pdf.run.txt), [stderr.txt](20-press-release-pdf.stderr.txt) |
| `21-pdf-text-layer-check` | 예시 1: PDF 글자층과 결과를 줄 단위로 대조 | 쓰지 않음 | 01:57:42 | [txt](21-pdf-text-layer-check.txt) |
| `22-press-release-pdf-2-pages` | 예시 1: 같은 PDF를 앞 2쪽만 읽기 (`--max-pages 2`) | 키 없음, CLI | 01:55:59 | [json](22-press-release-pdf-2-pages.json), [run.txt](22-press-release-pdf-2-pages.run.txt), [stderr.txt](22-press-release-pdf-2-pages.stderr.txt) |
| `30-press-release-hwpx` | 예시 2: 보도자료 HWPX 첨부 읽기 (`scrape`) — 오류 | 키 없음, CLI | 01:52:13 | [json](30-press-release-hwpx.json), [run.txt](30-press-release-hwpx.run.txt), [stderr.txt](30-press-release-hwpx.stderr.txt) |
| `31-attachments-direct-download` | 예시 2: 두 첨부를 curl로 직접 받았을 때의 응답 헤더 | 쓰지 않음 | 00:41:14 | [txt](31-attachments-direct-download.txt) |
| `32-hwpx-local-text` | 예시 2: `tools/hwpx2txt.py`로 HWPX에서 꺼낸 글, 둘째 보도자료로 해 본 수치 | 쓰지 않음 | 01:13:27 | [run.txt](32-hwpx-local-text.run.txt), [txt](32-hwpx-local-text.txt) |
| `33-attachment-survey` | 예시 2: 보도자료 목록 첫 쪽 20건의 첨부 형식 | 쓰지 않음 | 00:49 | [json](33-attachment-survey.json) |
| `34-hwpx-viewer-include-frames` | 예시 2: 바로보기 주소를 `includeFrames`로 읽기 — 상태 200, 문서 글 없음 | 키 없음, REST | 01:54:35 | [json](34-hwpx-viewer-include-frames.json), [run.txt](34-hwpx-viewer-include-frames.run.txt) |
| `35-hwpx-parse-local` | 예시 2: 받은 HWPX를 `parse`에 주기 — 오류 | 키 없음, CLI | 01:55:15 | [json](35-hwpx-parse-local.json), [run.txt](35-hwpx-parse-local.run.txt), [stderr.txt](35-hwpx-parse-local.stderr.txt) |
| `36-press-release-hwpx-rest` | 예시 2: 같은 HWPX 주소를 REST로 보냈을 때 — 500 오류 | 키 없음, REST | 01:55:16 | [json](36-press-release-hwpx-rest.json), [run.txt](36-press-release-hwpx-rest.run.txt) |
| `37-press-release-hwpx-recheck` | 예시 2: 12월 23일 같은 HWPX 주소를 CLI로 다시 읽기 — 바뀐 오류(처리할 수 없는 파일 형식) | 키 없음, CLI | 12/23 17:52:49 | [json](37-press-release-hwpx-recheck.json), [run.txt](37-press-release-hwpx-recheck.run.txt), [stderr.txt](37-press-release-hwpx-recheck.stderr.txt) |
| `38-press-release-hwpx-rest-recheck` | 예시 2: 12월 23일 같은 주소를 REST로 다시 보내기 — 500, `SCRAPE_UNSUPPORTED_FILE_ERROR` | 키 없음, REST | 12/23 17:52:16 | [json](38-press-release-hwpx-rest-recheck.json), [run.txt](38-press-release-hwpx-rest-recheck.run.txt) |
| `40-kosis-table` | 예시 3: KOSIS 통계표 읽기 (`scrape`) 첫 실행 — 오류 | 키 없음, CLI | 01:51:09 | [json](40-kosis-table.json), [run.txt](40-kosis-table.run.txt), [stderr.txt](40-kosis-table.stderr.txt) |
| `40-kosis-table-run2` | 예시 3: 같은 명령 두 번째 실행 — 상태 200, 표 없음 | 키 없음, CLI | 01:53:34 | [json](40-kosis-table-run2.json), [run.txt](40-kosis-table-run2.run.txt), [stderr.txt](40-kosis-table-run2.stderr.txt) |
| `41-kosis-include-frames` | 예시 3: 같은 주소를 `includeFrames`·`waitFor`로 읽기 — 오류 | 키 없음, REST | 01:54:08 | [json](41-kosis-include-frames.json), [run.txt](41-kosis-include-frames.run.txt) |
| `41-kosis-include-frames-run2` | 예시 3: `includeFrames`·`waitFor` 두 번째 실행 — 오류 | 키 없음, REST | 01:56:43 | [json](41-kosis-include-frames-run2.json), [run.txt](41-kosis-include-frames-run2.run.txt) |
| `42-kosis-frames-in-a-browser` | 예시 3: 같은 주소를 브라우저로 열었을 때 바깥 문서에 든 것, 출처 줄, 프레임별 글자 수와 표 행 수 | 쓰지 않음 | 02:24:55 | [json](42-kosis-frames-in-a-browser.json) |
| `43-kosis-table-in-a-browser` | 예시 3: `tools/kosis_table.mjs`로 꺼낸 표(머리 2줄 + 자료 327줄) | 쓰지 않음 | 02:42:15 | [run.txt](43-kosis-table-in-a-browser.run.txt), [tsv](43-kosis-table-in-a-browser.tsv) |
| `44-kosis-openapi-no-key` | 예시 3: KOSIS OpenAPI를 인증키 없이 불렀을 때 | 쓰지 않음 | 00:49 | [txt](44-kosis-openapi-no-key.txt) |
| `45-kosis-mcp-scrape` | 예시 3: MCP 도구 호출(`firecrawl_scrape`)로 같은 주소 읽기 — 오류 | 키 없음, MCP | 01:54:46 | [json](45-kosis-mcp-scrape.json), [run.txt](45-kosis-mcp-scrape.run.txt) |
| `45-kosis-mcp-scrape-run2` | 예시 3: MCP 도구 호출 두 번째 실행 — 상태 200, 표 없음 | 키 없음, MCP | 01:57:11 | [json](45-kosis-mcp-scrape-run2.json), [run.txt](45-kosis-mcp-scrape-run2.run.txt) |
| `46-kosis-wait-for` | 예시 3: 10초 기다리게 해서 읽기 (`--wait-for 10000`) — 상태 200, 표 없음 | 키 없음, CLI | 01:55:31 | [json](46-kosis-wait-for.json), [run.txt](46-kosis-wait-for.run.txt), [stderr.txt](46-kosis-wait-for.stderr.txt) |
| `47-kosis-default-max-age` | 예시 3: `--max-age 0`을 빼고 읽기 — 저장된 사본(상태 200, 표 없음) | 키 없음, CLI | 02:11:57 | [json](47-kosis-default-max-age.json), [run.txt](47-kosis-default-max-age.run.txt), [stderr.txt](47-kosis-default-max-age.stderr.txt) |
