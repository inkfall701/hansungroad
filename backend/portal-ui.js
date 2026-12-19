import { HansungroadApi } from './frontend/api-client.js';
import { slotFromLegacy } from './frontend/ui-adapter.js';

// Only deployment mode loads this module. The standalone HTML still works offline.
const api = new HansungroadApi('/api/v1');
const label = { SPRING:'1학기', SUMMER:'여름', FALL:'2학기', WINTER:'겨울' };
const button = document.createElement('button');
button.type = 'button';
button.className = 'portal-open';
button.setAttribute('aria-haspopup', 'dialog');
button.title = '서버 연결 상태 및 학기별 계획 점검';
button.innerHTML = '<i aria-hidden="true"></i><span>연결 확인 중</span>';
document.querySelector('.topbar .profile').prepend(button);
const goLogin = document.createElement('a');
goLogin.href='/login';goLogin.className='portal-open';goLogin.textContent='가상 계정 로그인';
button.before(goLogin);
const formLogin=goLogin.cloneNode(true);
const mountLogin=()=>{const form=document.getElementById('setupform');if(form&&!form.contains(formLogin))form.prepend(formLogin)};
mountLogin();
const modalRoot=document.getElementById('modalroot');
if(modalRoot)new MutationObserver(mountLogin).observe(modalRoot,{childList:true,subtree:true});
const panel = document.createElement('dialog');
panel.className = 'portal-dialog';
panel.setAttribute('aria-labelledby','portal-title');
panel.innerHTML =
  '<header><h2 id="portal-title">로드맵 점검</h2><button type="button" aria-label="닫기" class="portal-x">×</button></header>' +
  '<div class="portal-body"><div class="portal-line"><strong id="portal-health" role="status"></strong><button class="btn sm" id="portal-retry">다시 확인</button></div>' +
  '<p>계획은 이 브라우저에 저장돼요. 점검할 때만 시연 유형과 계획한 과목·활동 코드, 학기를 서버로 보냅니다. 이름, 성적, 이수 기록은 보내지 않아요.</p>' +
  '<button type="button" class="btn primary" id="portal-check">현재 계획 점검하기</button>' +
  '<div id="portal-result" aria-live="polite"></div><section><h3>공개 로드맵</h3><div id="portal-plans"></div></section></div>';
document.body.append(panel);
const find = selector => panel.querySelector(selector);
const check = find('#portal-check');
const result = find('#portal-result');
const plans = find('#portal-plans');
const retry = find('#portal-retry');
const line = find('#portal-health');
function text(tag, content) {
  const el = document.createElement(tag);
  el.textContent = content;
  return el;
}
async function health() {
  retry.disabled = true;
  line.textContent = '서버와 DB를 확인하고 있어요.';
  try {
    const response = await fetch('/api/v1/health/ready', { cache:'no-store', signal:AbortSignal.timeout(10000) });
    if (!response.ok || (await response.json()).status !== 'ready') throw Error();
    button.dataset.state = 'ready';
    button.lastElementChild.textContent = '서버 연결됨';
    line.textContent = 'API와 DB가 연결됐어요.';
  } catch {
    button.dataset.state = 'offline';
    button.lastElementChild.textContent = '연결 재확인';
    line.textContent = '지금은 서버에 연결할 수 없어요. 브라우저에서 계속 편집할 수 있어요.';
  } finally { retry.disabled = false; }
}
async function listPlans() {
  plans.textContent = '불러오는 중…';
  try {
    const list = await api.request('/public/plans');
    if (!list.length) { plans.textContent = '아직 서버에 공개된 로드맵이 없어요.'; return; }
    plans.replaceChildren();
    for (const p of list) {
      const details = document.createElement('details');
      details.append(text('summary', p.name + ' · ' + p.track1 + ' / ' + p.track2));
      const entries = text('div','');
      details.append(entries);
      details.ontoggle = async () => {
        if (!details.open || entries.dataset.loaded) return;
        entries.textContent = '불러오는 중…';
        try {
          const detail = await api.request('/public/plans/' + encodeURIComponent(p.id));
          entries.replaceChildren(text('p',detail.goal || '등록된 목표 없음'));
          for (const e of detail.items) {
            const title = Object.hasOwn(catalog, e.code) ? catalog[e.code].name : e.code;
            entries.append(text('div', e.year + '년 ' + label[e.term] + ' · ' + title));
          }
          entries.dataset.loaded = 'true';
        } catch { entries.textContent = '공개 계획을 불러오지 못했어요.'; }
      };
      plans.append(details);
    }
  } catch { plans.textContent = '공개 목록을 불러오지 못했어요. 다시 확인해 주세요.'; }
}
check.onclick = async () => {
  check.disabled = true;
  result.textContent = '학기별로 점검하고 있어요.';
  try {
    const items = plan().entries.filter(e => e.term >= state.profile.current && !actual(e.code, e.term))
      .map(e => ({code:e.code, ...slotFromLegacy(e.term, state.timelineBase)}));
    if (!items.length) { result.textContent = '현재 학기 이후에 점검할 계획 항목이 없어요.'; return; }
    const data = await api.request('/public/plan-check', {method:'POST', body:{dataset:typeof datasetId === 'undefined' ? 'catalog' : datasetId, items}});
    const rows = data.semesters;
    const sum = field => rows.reduce((n, row) => n + row[field], 0);
    result.replaceChildren(text('h3', rows.length + '개 학기 · 계획 ' + sum('credits') + '학점 · 비교과 ' + sum('points') + 'P'));
    for (const r of rows) {
      const row = document.createElement('div');
      row.className = 'portal-line';
      row.append(text('span',r.year + '년 ' + label[r.term]),text('strong',r.credits + '학점 · ' + r.points + 'P'));
      result.append(row);
    }
    if (sum('duplicates') || sum('missing')) result.append(text('p', '합계에서 제외한 항목은 같은 학기 중복 ' + sum('duplicates') + '개, 미등록 코드 ' + sum('missing') + '개예요.'));
    result.append(text('p','시연 자료로 계산한 계획 합계예요. 실제 취득 학점과 졸업 인정 여부는 학교에서 확인하세요.'));
  } catch { result.textContent = '점검을 완료하지 못했어요. 기존 계획은 그대로 유지됐어요.'; }
  finally { check.disabled = false; }
};
retry.onclick = () => { health(); listPlans(); };
find('.portal-x').onclick = () => panel.close();
button.onclick = () => {
  result.replaceChildren();
  panel.showModal();
  if (!retry.disabled) health();
  listPlans();
};
health();
