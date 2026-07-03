// ============================================================
//  申请材料追踪 —— 交互逻辑
//  · 以「学校卡片」平铺，点卡片展开该学校的待办清单
//  · 点状态徽章循环切换：待办 → 进行中 → 已完成 → 等待
//  · 所有改动自动存浏览器(localStorage)，关掉再打开还在
// ============================================================

const K_STATE   = 'ac_states';        // { itemId: status }
const K_ITEMS   = 'ac_custom_items';  // { schoolId: [item...] }
const K_SCHOOLS = 'ac_custom_schools';// [school...]
const K_DELETED = 'ac_deleted';       // [itemId...]  被删掉的预填项
const K_OPEN    = 'ac_open';          // [schoolId...] 展开中的学校卡片

const STATUS_FLOW = ['todo', 'doing', 'done', 'waiting'];
const STATUS_META = {
  todo:    { label: '待办',   cls: 'st-todo',    icon: '○' },
  doing:   { label: '进行中', cls: 'st-doing',   icon: '◐' },
  done:    { label: '已完成', cls: 'st-done',    icon: '✓' },
  waiting: { label: '等待',   cls: 'st-waiting', icon: '◷' },
};

let states        = load(K_STATE, {});
let customItems   = load(K_ITEMS, {});
let customSchools = load(K_SCHOOLS, []);
let deletedIds    = load(K_DELETED, []);
let openIds       = load(K_OPEN, null);   // null = 从未设置（首次默认展开第一所学校）

function load(key, def) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : def; }
  catch (e) { return def; }
}
function save(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

function getAllSchools() { return [...SCHOOLS, ...customSchools]; }

function isCustomSchool(id) { return customSchools.some(s => s.id === id); }

function getItems(schoolId) {
  const school = getAllSchools().find(s => s.id === schoolId) || { items: [] };
  const base = (school.items || []).filter(i => !deletedIds.includes(i.id));
  const extra = (customItems[schoolId] || []).filter(i => !deletedIds.includes(i.id));
  return [...base, ...extra];
}

function getStatus(item) { return states[item.id] || item.status || 'todo'; }

function findItemById(id) {
  for (const s of getAllSchools()) {
    const it = getItems(s.id).find(i => i.id === id);
    if (it) return it;
  }
  return null;
}

function countByStatus(items) {
  const c = { todo: 0, doing: 0, done: 0, waiting: 0 };
  items.forEach(i => { c[getStatus(i)]++; });
  return c;
}

// ---------- 渲染 ----------
function render() {
  const schools = getAllSchools();
  const ids = new Set(schools.map(s => s.id));
  // 首次加载（从未记录展开状态）默认展开第一所学校
  if (openIds === null) openIds = schools.length ? [schools[0].id] : [];
  // 清理已被删除的学校
  openIds = openIds.filter(id => ids.has(id));
  save(K_OPEN, openIds);

  renderSchools(schools);
  renderOverall();
}

function renderSchools(schools) {
  const grid = document.getElementById('schoolGrid');
  grid.innerHTML = '';

  schools.forEach(s => {
    const items = getItems(s.id);
    const c = countByStatus(items);
    const total = items.length;
    const pct = total ? Math.round(c.done / total * 100) : 0;
    const open = openIds.includes(s.id);
    const accent = s.color || '#84cc16';

    const card = document.createElement('article');
    card.className = 'school-card' + (open ? ' open' : '');
    card.style.setProperty('--accent', accent);
    card.dataset.id = s.id;
    card.innerHTML =
      `<div class="card-head" role="button" tabindex="0" data-toggle="${esc(s.id)}" aria-expanded="${open}">` +
        `<div class="card-head-row">` +
          `<div class="card-titles">` +
            `<span class="card-name">${esc(s.name)}</span>` +
            (s.nameEn ? `<span class="card-en">${esc(s.nameEn)}</span>` : '') +
          `</div>` +
          `<span class="card-chevron" aria-hidden="true">${open ? '▾' : '▸'}</span>` +
        `</div>` +
        `<div class="card-progress">` +
          `<div class="progress-bar"><div class="progress-fill" style="width:${pct}%;background:${esc(accent)}"></div></div>` +
          `<span class="progress-text">${c.done}/${total} · ${pct}%</span>` +
        `</div>` +
        `<div class="card-stats">` +
          statChip('done', '已完成', c.done) +
          statChip('doing', '进行中', c.doing) +
          statChip('todo', '待办', c.todo) +
          statChip('waiting', '等待', c.waiting) +
        `</div>` +
      `</div>` +
      (open ? renderCardBody(s, items) : '');

    grid.appendChild(card);
  });

  // 卡片头：点击 / 键盘 展开-收起
  grid.querySelectorAll('[data-toggle]').forEach(h => {
    const id = h.dataset.toggle;
    const toggle = () => toggleSchool(id);
    h.addEventListener('click', toggle);
    h.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
  });

  bindBodyEvents(grid);
}

function statChip(cls, label, n) {
  return n > 0 ? `<span class="chip ${cls}">${label} ${n}</span>` : '';
}

function renderCardBody(s, items) {
  let html = `<div class="card-body">`;
  if (s.intro) html += `<p class="intro">${esc(s.intro)}</p>`;
  html += `<div class="items">`;
  if (!items.length) html += `<p class="empty">还没有材料，点下方「＋ 添加材料」开始。</p>`;
  items.forEach(item => {
    const st = getStatus(item);
    const meta = STATUS_META[st];
    html +=
      `<div class="item ${meta.cls}">` +
        `<button class="badge ${meta.cls}" data-id="${esc(item.id)}" title="点击切换状态">${meta.icon} ${meta.label}</button>` +
        `<div class="item-main">` +
          `<div class="item-name">${esc(item.name)}</div>` +
          `<div class="item-meta">` +
            (item.deadline ? `<span>🕐 ${esc(item.deadline)}</span>` : '') +
            (item.method ? `<span>📎 ${esc(item.method)}</span>` : '') +
          `</div>` +
          (item.notes ? `<div class="item-notes">${esc(item.notes)}</div>` : '') +
        `</div>` +
        `<button class="item-del" data-del="${esc(item.id)}" title="删除">×</button>` +
      `</div>`;
  });
  html += `</div>`;
  html +=
    `<div class="card-actions">` +
      `<button class="btn btn-sm" data-add="${esc(s.id)}">＋ 添加材料</button>` +
      (isCustomSchool(s.id) ? `<button class="del-school" data-del-school="${esc(s.id)}">删除该学校</button>` : '') +
    `</div>`;
  html += `</div>`;
  return html;
}

function bindBodyEvents(root) {
  // 状态徽章：点击循环
  root.querySelectorAll('.badge').forEach(b => {
    b.onclick = () => {
      const id = b.dataset.id;
      const item = findItemById(id);
      if (!item) return;
      const cur = getStatus(item);
      const next = STATUS_FLOW[(STATUS_FLOW.indexOf(cur) + 1) % STATUS_FLOW.length];
      states[id] = next;
      save(K_STATE, states);
      render();
    };
  });
  // 删除材料
  root.querySelectorAll('.item-del').forEach(b => {
    b.onclick = () => deleteItem(b.dataset.del);
  });
  // 添加材料（针对该学校）
  root.querySelectorAll('[data-add]').forEach(b => {
    b.onclick = () => addItem(b.dataset.add);
  });
  // 删除自定义学校
  root.querySelectorAll('[data-del-school]').forEach(b => {
    b.onclick = () => deleteSchool(b.dataset.delSchool);
  });
}

function toggleSchool(id) {
  const i = openIds.indexOf(id);
  if (i >= 0) openIds.splice(i, 1);
  else openIds.push(id);
  save(K_OPEN, openIds);
  render();
}

function renderOverall() {
  const schools = getAllSchools();
  let total = 0, done = 0;
  schools.forEach(s => {
    const items = getItems(s.id);
    total += items.length;
    done += items.filter(i => getStatus(i) === 'done').length;
  });
  const pct = total ? Math.round(done / total * 100) : 0;
  document.getElementById('overallFill').style.width = pct + '%';
  document.getElementById('overallText').textContent = `${done}/${total} · ${pct}%`;
}

// ---------- 删除 ----------
function deleteItem(id) {
  let removed = false;
  for (const sid in customItems) {
    const before = customItems[sid].length;
    customItems[sid] = customItems[sid].filter(i => i.id !== id);
    if (customItems[sid].length < before) { removed = true; save(K_ITEMS, customItems); }
  }
  if (!removed) { deletedIds.push(id); save(K_DELETED, deletedIds); }
  delete states[id]; save(K_STATE, states);
  render();
}

function deleteSchool(id) {
  if (!confirm('确定删除这个学校及其所有材料？')) return;
  customSchools = customSchools.filter(s => s.id !== id);
  save(K_SCHOOLS, customSchools);
  delete customItems[id]; save(K_ITEMS, customItems);
  openIds = openIds.filter(x => x !== id); save(K_OPEN, openIds);
  render();
}

// ---------- 添加材料（针对某所学校） ----------
function addItem(schoolId) {
  const school = getAllSchools().find(s => s.id === schoolId);
  if (!school) return;
  openModal(
    `<h3>给「${esc(school.name)}」添加材料</h3>` +
    `<label>材料名称 *</label>` +
    `<input id="m-name" placeholder="例如：高中成绩单">` +
    `<label>时间 / 截止</label>` +
    `<input id="m-deadline" placeholder="例如：现在 / 2026年8月">` +
    `<label>递交方式</label>` +
    `<input id="m-method" placeholder="例如：学校密封邮寄">` +
    `<label>具体要求 / 说明</label>` +
    `<textarea id="m-notes" rows="3" placeholder="材料的具体要求、注意事项..."></textarea>` +
    `<label>初始状态</label>` +
    `<select id="m-status">` +
      `<option value="todo">待办</option>` +
      `<option value="doing">进行中</option>` +
      `<option value="done">已完成</option>` +
      `<option value="waiting">等待</option>` +
    `</select>` +
    `<div class="modal-actions">` +
      `<button class="btn btn-ghost" id="m-cancel">取消</button>` +
      `<button class="btn" id="m-ok">保存</button>` +
    `</div>`
  );
  document.getElementById('m-cancel').onclick = closeModal;
  document.getElementById('m-ok').onclick = () => {
    const name = document.getElementById('m-name').value.trim();
    if (!name) { alert('请填写材料名称'); return; }
    const item = {
      id: schoolId + '-c' + Date.now(),
      name,
      deadline: document.getElementById('m-deadline').value.trim(),
      method:   document.getElementById('m-method').value.trim(),
      notes:    document.getElementById('m-notes').value.trim(),
      status:   document.getElementById('m-status').value
    };
    if (!customItems[schoolId]) customItems[schoolId] = [];
    customItems[schoolId].push(item);
    save(K_ITEMS, customItems);
    if (!openIds.includes(schoolId)) { openIds.push(schoolId); save(K_OPEN, openIds); }
    closeModal();
    render();
  };
}

// ---------- 添加学校 ----------
document.getElementById('addSchoolBtn').onclick = () => {
  openModal(
    `<h3>添加学校</h3>` +
    `<label>学校名称（中文） *</label>` +
    `<input id="s-name" placeholder="例如：香港理工大学">` +
    `<label>英文 / 缩写</label>` +
    `<input id="s-en" placeholder="例如：PolyU">` +
    `<label>主题色</label>` +
    `<input id="s-color" type="color" value="#2a7f62">` +
    `<label>简介（可选）</label>` +
    `<input id="s-intro" placeholder="例如：本科申请">` +
    `<div class="modal-actions">` +
      `<button class="btn btn-ghost" id="s-cancel">取消</button>` +
      `<button class="btn" id="s-ok">添加</button>` +
    `</div>`
  );
  document.getElementById('s-cancel').onclick = closeModal;
  document.getElementById('s-ok').onclick = () => {
    const name = document.getElementById('s-name').value.trim();
    if (!name) { alert('请填写学校名称'); return; }
    const id = 'school-' + Date.now();
    customSchools.push({
      id,
      name,
      nameEn: document.getElementById('s-en').value.trim(),
      color:  document.getElementById('s-color').value,
      intro:  document.getElementById('s-intro').value.trim(),
      items: []
    });
    save(K_SCHOOLS, customSchools);
    openIds.push(id); save(K_OPEN, openIds);   // 新增学校自动展开
    closeModal();
    render();
  };
};

// ---------- 重置 ----------
document.getElementById('resetBtn').onclick = () => {
  if (!confirm('确定重置？会清空你在网页上的所有勾选、新增的材料和学校（不影响 data.js 里的原始内容）。')) return;
  [K_STATE, K_ITEMS, K_SCHOOLS, K_DELETED, K_OPEN].forEach(k => localStorage.removeItem(k));
  states = {}; customItems = {}; customSchools = []; deletedIds = []; openIds = null;
  render();
};

// ---------- 弹窗 ----------
function openModal(html) {
  document.getElementById('modalBody').innerHTML = html;
  document.getElementById('modal').classList.remove('hidden');
}
function closeModal() { document.getElementById('modal').classList.add('hidden'); }
document.getElementById('modal').addEventListener('click', e => {
  if (e.target.id === 'modal') closeModal();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

// ---------- 工具 ----------
function esc(s) {
  return String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
}

// 启动
render();
