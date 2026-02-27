/* ── SAMPLE DATA ─────────────────────────────────── */
let members = [];

let filteredMembers = [...members];
let currentPage = 1;
const perPage = 6;
let editingId = null;

/* ── DATE ────────────────────────────────────────── */
document.getElementById('dateDisplay').textContent = new Date().toLocaleDateString('en-PH', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });

/* ── RENDER TABLE ────────────────────────────────── */
function renderTable() {
  const start = (currentPage - 1) * perPage;
  const slice = filteredMembers.slice(start, start + perPage);
  const tbody = document.getElementById('memberTableBody');
  const empty = document.getElementById('emptyState');

  if (filteredMembers.length === 0) {
    tbody.innerHTML = '';
    empty.style.display = 'block';
    document.getElementById('tableCount').textContent = '0 records';
    document.getElementById('paginationInfo').textContent = '';
    document.getElementById('paginationControls').innerHTML = '';
    return;
  }
  empty.style.display = 'none';
  document.getElementById('tableCount').textContent = `${filteredMembers.length} record${filteredMembers.length !== 1 ? 's' : ''}`;

  tbody.innerHTML = slice.map(m => `
    <tr onclick="openProfile('${m.id}')">
      <td>
        <div class="member-cell">
          <div class="member-avatar">${m.photo ? `<img src="${m.photo}">` : initials(m)}</div>
          <div>
            <div class="member-name">${m.firstName} ${m.lastName}</div>
            <div class="member-id">${m.id}</div>
          </div>
        </div>
      </td>
      <td>
        <div style="font-size:13px">${m.email}</div>
        <div style="font-size:11px;color:var(--muted)">${m.mobile}</div>
      </td>
      <td><span class="badge badge-${m.type.toLowerCase()}">${m.type}</span></td>
      <td><span class="badge badge-${m.status}">${capitalize(m.status)}</span></td>
      <td style="font-size:13px;color:var(--muted)">${formatDate(m.joined)}</td>
      <td>
        <div class="actions-cell" onclick="event.stopPropagation()">
          <button class="icon-btn" title="View Profile" onclick="openProfile('${m.id}')">
            <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
          <button class="icon-btn" title="Edit" onclick="openEdit('${m.id}')">
            <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="icon-btn danger" title="Delete" onclick="deleteMember('${m.id}')">
            <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>
          </button>
        </div>
      </td>
    </tr>
  `).join('');

  renderPagination();
}

function renderPagination() {
  const total = filteredMembers.length;
  const pages = Math.ceil(total / perPage);
  const start = (currentPage - 1) * perPage + 1;
  const end = Math.min(currentPage * perPage, total);
  document.getElementById('paginationInfo').textContent = `Showing ${start}–${end} of ${total}`;
  const ctrl = document.getElementById('paginationControls');
  ctrl.innerHTML = '';
  for (let i = 1; i <= pages; i++) {
    const btn = document.createElement('button');
    btn.className = 'page-btn' + (i === currentPage ? ' active' : '');
    btn.textContent = i;
    btn.onclick = () => { currentPage = i; renderTable(); };
    ctrl.appendChild(btn);
  }
}

/* ── SEARCH & FILTER ─────────────────────────────── */
function applyFilters() {
  const q = document.getElementById('searchInput').value.toLowerCase();
  const st = document.getElementById('filterStatus').value;
  const ty = document.getElementById('filterType').value;
  filteredMembers = members.filter(m => {
    const matchQ = !q || [m.firstName, m.lastName, m.id, m.mobile, m.email].some(f => f.toLowerCase().includes(q));
    const matchSt = !st || m.status === st;
    const matchTy = !ty || m.type === ty;
    return matchQ && matchSt && matchTy;
  });
  currentPage = 1;
  renderTable();
}

document.getElementById('searchInput').addEventListener('input', applyFilters);
document.getElementById('filterStatus').addEventListener('change', applyFilters);
document.getElementById('filterType').addEventListener('change', applyFilters);

/* ── PROFILE MODAL ───────────────────────────────── */
function openProfile(id) {
  const m = members.find(x => x.id === id);
  if (!m) return;
  document.getElementById('profileBody').innerHTML = `
    <div class="profile-top">
      <div class="profile-photo">${m.photo ? `<img src="${m.photo}">` : initials(m)}</div>
      <div class="profile-meta">
        <div class="profile-name">${m.firstName} ${m.lastName}</div>
        <div class="profile-badges">
          <span class="badge badge-${m.type.toLowerCase()}">${m.type}</span>
          <span class="badge badge-${m.status}">${capitalize(m.status)}</span>
        </div>
        <div class="profile-id">Member ID: ${m.id} &nbsp;·&nbsp; Joined: ${formatDate(m.joined)}</div>
      </div>
    </div>

    <div class="section-title">Personal Information</div>
    <div class="info-grid">
      <div class="info-item"><label>Full Name</label><div class="val">${m.firstName} ${m.lastName}</div></div>
      <div class="info-item"><label>Birthday</label><div class="val">${formatDate(m.birthday)}</div></div>
      <div class="info-item"><label>Email</label><div class="val">${m.email}</div></div>
      <div class="info-item"><label>Mobile</label><div class="val">${m.mobile}</div></div>
      <div class="info-item" style="grid-column:1/-1"><label>Address</label><div class="val">${m.address}</div></div>
    </div>

    <div class="section-title">Uploaded Requirements (${m.docs.length})</div>
    <div class="docs-grid">
      ${m.docs.map(d => `
        <div class="doc-card">
          <div class="doc-icon">📄</div>
          <div class="doc-name">${d}</div>
          <div class="doc-status">Uploaded</div>
        </div>
      `).join('')}
    </div>
  `;
  document.getElementById('profileEditBtn').onclick = () => { closeModal('profileOverlay'); openEdit(id); };
  document.getElementById('profileOverlay').classList.add('open');
}

/* ── EDIT MODAL ──────────────────────────────────── */
function openEdit(id) {
  const m = members.find(x => x.id === id);
  const isNew = !m;
  editingId = id || null;
  document.getElementById('editModalTitle').textContent = isNew ? 'Add New Member' : 'Edit Member';
  if (m) {
    document.getElementById('ef_firstName').value = m.firstName;
    document.getElementById('ef_lastName').value  = m.lastName;
    document.getElementById('ef_email').value     = m.email;
    document.getElementById('ef_mobile').value    = m.mobile;
    document.getElementById('ef_birthday').value  = m.birthday;
    document.getElementById('ef_type').value      = m.type;
    document.getElementById('ef_status').value    = m.status;
    document.getElementById('ef_id').value        = m.id;
    document.getElementById('ef_address').value   = m.address;
  } else {
    document.getElementById('editForm').reset();
    document.getElementById('ef_id').value = 'Auto-generated';
  }
  document.getElementById('editOverlay').classList.add('open');
}

function openAddMember() { openEdit(null); }

function saveMember(e) {
  e.preventDefault();
  const data = {
    firstName: document.getElementById('ef_firstName').value.trim(),
    lastName:  document.getElementById('ef_lastName').value.trim(),
    email:     document.getElementById('ef_email').value.trim(),
    mobile:    document.getElementById('ef_mobile').value.trim(),
    birthday:  document.getElementById('ef_birthday').value,
    type:      document.getElementById('ef_type').value,
    status:    document.getElementById('ef_status').value,
    address:   document.getElementById('ef_address').value.trim(),
  };
  if (editingId) {
    const idx = members.findIndex(x => x.id === editingId);
    members[idx] = { ...members[idx], ...data };
    showToast('Member updated successfully.', 'success');
  } else {
    const newId = 'LMC-' + String(members.length + 1).padStart(4, '0');
    members.push({ id: newId, joined: new Date().toISOString().split('T')[0], photo: null, docs: [], ...data });
    showToast('New member added successfully.', 'success');
  }
  applyFilters();
  closeModal('editOverlay');
}

/* ── DELETE ──────────────────────────────────────── */
function deleteMember(id) {
  if (!confirm('Are you sure you want to delete this member?')) return;
  members = members.filter(x => x.id !== id);
  applyFilters();
  showToast('Member deleted.', 'error');
}

/* ── EXPORT ──────────────────────────────────────── */
function openExport() { document.getElementById('exportOverlay').classList.add('open'); }

function exportCSV() {
  const headers = ['ID','First Name','Last Name','Email','Mobile','Address','Birthday','Type','Status','Date Joined'];
  const rows = filteredMembers.map(m => [m.id, m.firstName, m.lastName, m.email, m.mobile, `"${m.address}"`, m.birthday, m.type, m.status, m.joined]);
  const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
  download('limcoma_members.csv', 'text/csv', csv);
  closeModal('exportOverlay');
  showToast('CSV exported successfully.', 'success');
}

function exportPDF() {
  const win = window.open('', '_blank');
  const rows = filteredMembers.map(m => `
    <tr>
      <td>${m.id}</td><td>${m.firstName} ${m.lastName}</td>
      <td>${m.email}</td><td>${m.mobile}</td>
      <td>${m.type}</td><td>${capitalize(m.status)}</td><td>${formatDate(m.joined)}</td>
    </tr>`).join('');
  win.document.write(`
    <html><head><title>LIMCOMA Members</title>
    <style>body{font-family:Arial,sans-serif;padding:30px}h2{color:#1a3a2a}table{width:100%;border-collapse:collapse;font-size:12px}th{background:#2ecc9b;color:#fff;padding:8px;text-align:left}td{padding:7px;border-bottom:1px solid #ddd}</style>
    </head><body>
    <h2>LIMCOMA Multi-Purpose Cooperative – Member Report</h2>
    <p style="font-size:12px;color:#666">Generated: ${new Date().toLocaleString()}</p>
    <table><thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Mobile</th><th>Type</th><th>Status</th><th>Joined</th></tr></thead>
    <tbody>${rows}</tbody></table></body></html>`);
  win.document.close(); win.print();
  closeModal('exportOverlay');
  showToast('PDF ready for print.', 'success');
}

function download(filename, type, content) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = filename; a.click();
}

/* ── MODALS ──────────────────────────────────────── */
function closeModal(id) { document.getElementById(id).classList.remove('open'); }
document.querySelectorAll('.overlay').forEach(o => o.addEventListener('click', e => { if (e.target === o) o.classList.remove('open'); }));

/* ── TOAST ───────────────────────────────────────── */
function showToast(msg, type = 'success') {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<span>${type === 'success' ? '✅' : '🗑️'}</span> ${msg}`;
  document.getElementById('toastContainer').appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

/* ── HELPERS ─────────────────────────────────────── */
function initials(m) { return (m.firstName[0] + m.lastName[0]).toUpperCase(); }
function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function formatDate(d) { return new Date(d + 'T00:00:00').toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' }); }

/* ── INIT ────────────────────────────────────────── */
renderTable();