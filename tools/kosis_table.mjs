#!/usr/bin/env node
// KOSIS 통계표 주소를 헤드리스 Chromium으로 열어, 화면에 뜬 표를 TSV로 내보낸다.
//
// KOSIS 통계표 화면은 표를 두 겹 안쪽 프레임(iframe_centerMenu)에 그린다.
// 바깥 문서만 읽으면 로딩 그림만 보인다. 이 스크립트는 그 프레임의 표(#mainTable)에
// 값이 든 자료 줄이 뜰 때까지 기다렸다가 칸의 글자를 옮긴다.
// 값 칸은 KOSIS가 붙이는 td.value 로 가린다. 행 이름(지역명 등)만 있고 값이 빈 줄은 세지 않는다.
// 합쳐진 머리 칸(colspan, rowspan)은 펼쳐서 머리 줄과 자료 줄의 칸 수를 같게 맞춘다.
// 화면에 기본으로 뜨는 조회 범위만 나온다. 항목·시점을 바꾸는 일은 하지 않는다.
// 값이 든 줄이 하나도 없으면 아무것도 내보내지 않고 종료 코드 1로 끝난다.
//
// 준비:   npm install playwright@1.60.0 && npx playwright install chromium
// 사용법: node kosis_table.mjs "https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1IN1502" > table.tsv
//         컨테이너 안이면 끝에 --no-sandbox 를 붙인다.
//         HTTPS_PROXY 환경 변수가 있으면 그 프록시로 나간다.
import { chromium } from 'playwright';

const args = process.argv.slice(2);
const url = args.find((a) => !a.startsWith('--'));
if (!url) {
  console.error('사용법: node kosis_table.mjs "<KOSIS statHtml 주소>" [--no-sandbox] > table.tsv');
  process.exit(2);
}

const launch = { headless: true, args: args.includes('--no-sandbox') ? ['--no-sandbox'] : [] };
const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
if (proxy) {
  const p = new URL(proxy);
  launch.proxy = { server: `${p.protocol}//${p.host}` };
  if (p.username) {
    launch.proxy.username = decodeURIComponent(p.username);
    launch.proxy.password = decodeURIComponent(p.password);
  }
}

// 값이 든 칸(td.value)이 하나라도 있는 자료 줄의 수. 행 이름만 뜬 동안은 0이다.
// 표에 td.value 가 아예 없으면(다른 꼴의 화면) 첫 칸을 뺀 나머지를 값 칸으로 본다.
const countValueRows = () => {
  const rows = [...document.querySelectorAll('#mainTable tbody tr')];
  const marked = rows.some((tr) => tr.querySelector('td.value'));
  const valueCells = (tr) => (marked ? [...tr.querySelectorAll('td.value')] : [...tr.children].slice(1));
  return rows.filter((tr) => valueCells(tr).some((cell) => cell.innerText.trim() !== '')).length;
};

// 표를 줄마다 칸 수가 같은 격자로 읽는다. 합쳐진 칸은 같은 글자로 채운다.
const readTable = () => {
  const clean = (s) => s.replace(/\s+/g, ' ').trim();
  const grid = (selector) => {
    const rows = [];
    [...document.querySelectorAll(selector)].forEach((tr, r) => {
      rows[r] = rows[r] || [];
      let c = 0;
      for (const cell of tr.children) {
        while (rows[r][c] !== undefined) c += 1; // 윗줄에서 내려온 칸은 건너뛴다
        const text = clean(cell.innerText);
        for (let dr = 0; dr < cell.rowSpan; dr += 1) {
          rows[r + dr] = rows[r + dr] || [];
          for (let dc = 0; dc < cell.colSpan; dc += 1) rows[r + dr][c + dc] = text;
        }
        c += cell.colSpan;
      }
    });
    return rows
      .map((row) => Array.from(row, (v) => v ?? ''))
      .filter((row) => row.some((v) => v !== '')); // 칸이 다 빈 줄은 뺀다
  };
  const source = document.querySelector('.title_utill li span');
  return {
    title: (document.querySelector('#tblNm') || {}).value || '',
    source: source ? clean(source.innerText) : '',
    head: grid('#mainTable thead tr'),
    body: grid('#mainTable tbody tr'),
  };
};

const browser = await chromium.launch(launch);
let exitCode = 0;
try {
  const page = await browser.newPage({ locale: 'ko-KR' });
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60_000 });

  // 표가 든 프레임에 값이 든 자료 줄이 생기고, 그 수가 1.5초 동안 그대로일 때까지 최대 60초 기다린다.
  const deadline = Date.now() + 60_000;
  let frame = null;
  let last = -1;
  let same = 0;
  while (Date.now() < deadline && same < 3) {
    await page.waitForTimeout(500);
    frame = page.frame({ name: 'iframe_centerMenu' });
    const n = frame ? await frame.evaluate(countValueRows).catch(() => 0) : 0;
    same = n > 0 && n === last ? same + 1 : 0;
    last = n;
  }

  // 내보내기 직전에 표를 읽고, 값이 든 줄을 한 번 더 센다.
  const ready = frame && same >= 3;
  const table = ready ? await frame.evaluate(readTable) : null;
  const valueRows = ready ? await frame.evaluate(countValueRows) : 0;
  if (!table || valueRows === 0) {
    console.error('60초 안에 값이 든 표가 뜨지 않았습니다. 주소가 통계표 화면(statHtml.do)인지 확인하세요.');
    exitCode = 1;
  } else {
    const rows = [...table.head, ...table.body];
    for (const row of rows) console.log(row.join('\t'));
    const widths = [...new Set(rows.map((row) => row.length))];
    console.error(`표 제목: ${table.title}`);
    if (table.source) console.error(`출처: ${table.source}`);
    console.error(`머리 ${table.head.length}줄 + 자료 ${table.body.length}줄(값이 든 줄 ${valueRows}줄), 줄마다 ${widths.join('·')}칸`);
    if (valueRows < table.body.length) {
      console.error(`주의: 자료 ${table.body.length}줄 가운데 ${table.body.length - valueRows}줄은 값 칸이 비어 있습니다. 화면과 견주어 보세요.`);
    }
    if (widths.length > 1) console.error('주의: 줄마다 칸 수가 다릅니다. 합쳐진 칸이 있는 표인지 화면과 견주어 보세요.');
  }
} finally {
  await browser.close();
}
process.exit(exitCode);
