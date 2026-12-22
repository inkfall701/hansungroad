// React/순수 JS 등 UI 기술에 의존하지 않는 연결 예제. 토큰은 메모리에만 둔다.
export class HansungroadApi {
  constructor(baseUrl = '/api/v1') { this.baseUrl = baseUrl.replace(/\/$/, ''); this.token = null; }
  async request(path, { method = 'GET', body } = {}) {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method,
      headers: { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}) },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
    const data = await response.json();
    if (!response.ok) {
      const error = new Error(typeof data.error === 'string' ? data.error : JSON.stringify(data.error));
      error.status = response.status;
      // 특히 409는 서버 자료를 다시 불러오고 사용자 초안과 비교해야 한다.
      throw error;
    }
    return data;
  }
  register(email, password) { return this.request('/auth/register', { method: 'POST', body: { email, password } }); }
  async login(email, password) { const result = await this.request('/auth/login', { method: 'POST', body: { email, password } }); this.token = result.accessToken; return result; }
  async logout() { try { return await this.request('/auth/logout', { method: 'POST' }); } finally { this.token = null; } }
  me() { return this.request('/me'); }
  profile(body) { return this.request('/me/profile', { method: 'PATCH', body }); }
  history() { return this.request('/me/history'); }
  record(body) { return this.request('/me/history', { method: 'POST', body }); }
  catalog() { return this.request('/catalog'); }
  plans() { return this.request('/plans'); }
  plan(id) { return this.request(`/plans/${encodeURIComponent(id)}`); }
  createPlan(body) { return this.request('/plans', { method: 'POST', body }); }
  savePlan(id, body, version) { return this.request(`/plans/${encodeURIComponent(id)}`, { method: 'PATCH', body: { ...body, expectedVersion: version } }); }
  audit(id) { return this.request(`/plans/${encodeURIComponent(id)}/audit`, { method: 'POST' }); }
  simulate(id, body) { return this.request(`/plans/${encodeURIComponent(id)}/simulate`, { method: 'POST', body }); }
  recovery(id, retakeCodes) { return this.request(`/plans/${encodeURIComponent(id)}/recovery`, { method: 'POST', body: { retakeCodes } }); }
  applyRecovery(id, scenarioId, version) { return this.request(`/plans/${encodeURIComponent(id)}/recovery/${encodeURIComponent(scenarioId)}/apply`, { method: 'POST', body: { expectedVersion: version } }); }
}
