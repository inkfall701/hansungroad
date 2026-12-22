import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

// A successful build alone does not guarantee that a new UI source matched the adapters.
const { files } = JSON.parse(readFileSync(new URL('../dist/portal-web.json', import.meta.url), 'utf8'));

test('배포 화면에 개인 목표, 학기별 로드맵, 졸업 차트를 함께 포함한다', () => {
  assert.match(files['src/home.js'], /freeGoal11/);
  assert.match(files['src/home.js'], /학기별 보기/);
  assert.match(files['src/home.css'], /\.radar11/);
  assert.match(files['src/workspace.js'], /'취득','수강 중','계획','보류'/);
  const catalog = JSON.parse(files['src/datasets.js'].slice('const dataset='.length, -1));
  const cohort = catalog.cohortTargets[2022];
  assert.ok(cohort.basic > 0 && cohort.distribution > 0);
});

test('비교과 모집 필터와 관심 활동을 포함하고 교외활동은 별도 메뉴로 제공한다', () => {
  assert.match(files['src/core.js'], /'outside','교외활동'/);
  assert.match(files['src/home.js'], /workspaceViews\.outside/);
  assert.match(files['src/program-ui.js'], /'favorite','관심 활동'/);
  assert.match(files['src/program-ui.js'], /\$\{statusControls11\(\)\}/);
  assert.match(files['src/program-ui.js'], /status11==='soon'/);
});
