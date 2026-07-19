/* ============================================================
   ARINIQ Gallery & Admin System (v4)
   - localStorage 기반 작품 CRUD
   - 갤러리 동적 렌더링
   - 작품 상세 모달
   - 관리자 대시보드
   - AI 도슨트 자동 생성 엔진
   ============================================================ */

// ============ 데이터 구조 ============
const ADMIN_PASSWORD = 'ariniq2026';
const STORAGE_KEY = 'ariniq_artworks_v4';
const ADMIN_SESSION_KEY = 'ariniq_admin_session';

// 초기 데이터 — 실제 이아린 작가 이력 기반
const DEFAULT_ARTWORKS = [
  {
    id: 'aw001',
    title: '숲의 안부 No.7',
    category: 'forest',
    year: 2024,
    size: '80×120cm',
    edition: 'Edition 2/5',
    price: '문의',
    status: 'available',
    image: 'https://sspark.genspark.ai/cfimages?u1=ipNfX6wDkZYnKAclUOTX%2BleX6kKP7anvLPK1BaGilZ5YvlGBST6wE2VV3HW2OYjXaQ5KN3r1GepTs6s7GFe7TZ2GSS%2FMD%2FrtnWv2vuJiCqoQAy1iOR1wXCtp2K%2BVwO82dQ2ZIlY%3D&u2=qWPLfuwqDjUNwtwB&width=2560',
    caption: '햇살이 스미는 숲의 안쪽. 수천 장의 숲 이미지가 한지 위에 겹치며, 모든 생명이 서로에게 건네는 안부가 침전되었습니다.',
    docent: '',
    createdAt: '2024-04-01'
  },
  {
    id: 'aw002',
    title: '바다의 결 No.3',
    category: 'ocean',
    year: 2023,
    size: '100×150cm',
    edition: 'Edition 1/5',
    price: '문의',
    status: 'available',
    image: 'https://sspark.genspark.ai/cfimages?u1=StkPFKns1QV9UXQK6gciB1JoImLeB8ZBhUdFs5vQHF3f%2BlFWdNaDz7RO4w%2FwE7LdiZkw%2FwI7npYr8KvUKoE1m0zAKS7ed7YZQFORDpV1Y6JZmW%2B8fOS2mdpJphyMdL0wZkGkGEE%3D&u2=Fhgi8JpTfQ6v3H8Z&width=2560',
    caption: '바다의 결은 파도가 아니라 시간의 진동입니다.',
    docent: '',
    createdAt: '2023-11-01'
  },
  {
    id: 'aw003',
    title: '돌의 시간 No.12',
    category: 'stone',
    year: 2024,
    size: '60×90cm',
    edition: 'Unique',
    price: 'Sold',
    status: 'sold',
    image: 'https://sspark.genspark.ai/cfimages?u1=5AXVZGKUvF88ajCeyqF%2BVY1sFi73e1MhP1eTmHSsDjN4LDJrjJEr3JWVYP0IwSGUNH%2FIjGEIokUy7fTr7ws%2BAGpwoL24oWpSol1fqDIUvpRyfUbGaDgXw0dVKVZX6tR1ECmGolhfLk2nKHMBSoL3%2BsBYdG6BcLQBPVmEyZWGTJyG8Y0g0Rv6ENoa0rXm&u2=uiIdZzTmeqXR1w0b&width=2560',
    caption: '돌은 침묵이지만, 그 안에는 지구의 시간 전체가 담겨 있습니다.',
    docent: '',
    createdAt: '2024-07-15'
  },
  {
    id: 'aw004',
    title: '바람의 여행 No.5',
    category: 'wind',
    year: 2024,
    size: '90×135cm',
    edition: 'Edition 1/3',
    price: '문의',
    status: 'available',
    image: 'https://sspark.genspark.ai/cfimages?u1=P1Z7vAL4OQFDZtzLQ8dvi64s0ElMQq1vrC%2BLr7omoN8hFiB8YkAuokI%2FtcpOZ76CO3DIZjocZ4a0lFAmLRSkqxnlc3yapZzN4t%2F6atqs%2BAIBd6J29CnOB0Hd%2FFJ%2F8tdzK%2FsxKlMHKl2edjdnPsnXCMquTpgT6djx0%2FMYrEIJpXLHj%2ByqS91NtGukEhkvNcV7fGRHRBelrbEGvMYt90LJr2Y4%2BH6SwO7zzUwkKsAMH4Pgi2CL8AlX&u2=mca0cPH2YaDBg27F&width=2560',
    caption: '바람이 스쳐간 자리에는 결이 남습니다. 그 결이 곧 인연입니다.',
    docent: '',
    createdAt: '2024-04-20'
  },
  {
    id: 'aw005',
    title: '숲의 안부 No.11',
    category: 'forest',
    year: 2024,
    size: '70×100cm',
    edition: 'Edition 3/5',
    price: '문의',
    status: 'available',
    image: 'https://sspark.genspark.ai/cfimages?u1=M47Pg6ctmQgLOSrhrbaBH%2FP2pJXRHfAS9noVfZ%2B4XtB0qJspP9jwzW%2FkdZ%2BHRwok1z2ix5mIW9%2BhTi19IzmTkGE5S9Cb44ip%2FlNhLa0%3D&u2=QlcRs2zSXCDUoEe%2F&width=2560',
    caption: '겨울 숲의 안부. 잎이 진 뒤에도 뿌리는 서로 손을 잡고 있습니다.',
    docent: '',
    createdAt: '2024-06-10'
  },
  {
    id: 'aw006',
    title: '바다의 수평선',
    category: 'ocean',
    year: 2023,
    size: '120×180cm',
    edition: 'Unique',
    price: '문의',
    status: 'available',
    image: 'https://sspark.genspark.ai/cfimages?u1=gIF5dvIOppHY1qfMDgH%2F8Xsx%2FRaYxx795SOaaDGcXn%2FbPJ6Pcv1uWKwnkuHqJL%2Bo%2Bm3WIUco2lM0bOxm6nNPNCed5xgYDoadxqCY5VH9DD2hKvxk%2BMLYkrhnzD33nornmKSqkiclTHkprXBNsMeGKXCDOgNhcQ9k7P2pOI7PWKcnbfBoKfsFmQK67td7UTXDd6xLslUAoL90qoEzqakFVbh1nND8cUSM9Urr4ABw%2BekyGipoBxg%2BZEJIlsvc7ep1pNMrRw%3D%3D&u2=OMwH3cMeH5PnYslK&width=2560',
    caption: '수평선은 만남이 아니라 약속입니다. 하늘과 바다는 서로에게 결코 닿지 않지만, 늘 함께 있습니다.',
    docent: '',
    createdAt: '2023-09-15'
  },
  {
    id: 'aw007',
    title: '돌의 시간 No.15',
    category: 'stone',
    year: 2024,
    size: '50×70cm',
    edition: 'Edition 2/5',
    price: '문의',
    status: 'available',
    image: 'https://sspark.genspark.ai/cfimages?u1=dn8dvHDkOez%2BvjooS%2FSuiAj311YChK5LBDhEVU4Dutjr5q2OgCp3C8vMCWxZn2VBukJrPgh%2F85MJQRy%2FoKPC7qSTZ03khRH462GP96XZAPy%2F%2F02tQogU97L5BgjlFlgoX28NiAxciIgQjdrjObI3BAZAw5dLeu1t8M9StfIGqQI7eu6XyrcUDYLGrQfm98uPAT4b9ZONTXQEUONlVNkbRZVY2f%2BT8UofYZNDGkbz&u2=QoUiUwaYf2taAUER&width=2560',
    caption: '작은 돌 하나에도 태산의 시작이 있습니다.',
    docent: '',
    createdAt: '2024-08-05'
  },
  {
    id: 'aw008',
    title: '바람의 결 No.9',
    category: 'wind',
    year: 2024,
    size: '80×120cm',
    edition: 'Edition 1/3',
    price: '문의',
    status: 'available',
    image: 'https://sspark.genspark.ai/cfimages?u1=aILwYd2Aiajc%2BrHap4eYNV1I4pgBRBozTG33sWmbK4VDwi65zYQgwbMvZP%2BhAwjL05GyNHCG%2F7vnT26ZXvhi5mJJZ1hVlm4K3mIRJT9yLjaxd%2FYWRqx914dhMS0mySCvry0FQC3q1R4Din2SsQZbSgKVotfI5MxC3WwBv2TjcrdOF%2BYueu83%2BVfDjeDBswXjJQLBpV4njJ9x4z29AM4NUlaTPGmHQwP5&u2=BsdoSlQOV4qog0Oi&width=2560',
    caption: '바람의 결은 소리가 아닙니다. 마음에 남는 결입니다.',
    docent: '',
    createdAt: '2024-09-01'
  }
];

// ============ 데이터 관리 ============
function getArtworks() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_ARTWORKS));
    return DEFAULT_ARTWORKS;
  }
  try {
    return JSON.parse(stored);
  } catch(e) {
    return DEFAULT_ARTWORKS;
  }
}

function saveArtworks(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  renderGallery();
  if (isAdminLoggedIn()) renderAdminList();
}

function generateId() {
  return 'aw' + Date.now().toString(36) + Math.random().toString(36).substr(2, 4);
}

// ============ 갤러리 렌더링 (Public) ============
let currentFilter = 'all';

function renderGallery() {
  const grid = document.getElementById('gallery-grid');
  const countEl = document.getElementById('gallery-count');
  if (!grid) return;

  const artworks = getArtworks();
  const filtered = currentFilter === 'all'
    ? artworks
    : artworks.filter(a => a.category === currentFilter);

  countEl.textContent = `${filtered.length}점 / 전체 ${artworks.length}점`;

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="gallery-empty">
      <p>이 시리즈에는 아직 등록된 작품이 없습니다.</p>
    </div>`;
    return;
  }

  grid.innerHTML = filtered.map(a => `
    <div class="artwork-card" data-cat="${a.category}" onclick="openArtworkModal('${a.id}')">
      <div class="artwork-img" style="background-image:url('${escapeAttr(a.image)}');">
        <span class="badge-${a.status === 'sold' ? 'sold' : 'avail'}">${statusLabel(a.status)}</span>
      </div>
      <div class="artwork-hover">
        <div class="artwork-hover-content">
          <span>${categoryLabel(a.category)} · ${a.year}</span>
          <strong>${escapeHtml(a.title)}</strong>
          ${a.docent ? '<span class="docent-tag">🎧 AI 도슨트</span>' : ''}
        </div>
      </div>
      <div class="artwork-info">
        <h4>${escapeHtml(a.title)}</h4>
        <p class="artwork-meta">${escapeHtml(a.size)} · ${a.year}${a.edition ? ' · ' + escapeHtml(a.edition) : ''}</p>
        <p class="artwork-price">${escapeHtml(a.price)} <em>${a.status === 'sold' ? '' : 'Inquire'}</em></p>
        <div class="card-btn-row">
          <button class="btn-inquire" onclick="event.stopPropagation(); askChat('${escapeAttr(a.title)} 작품 구매 문의드립니다')">
            ${a.status === 'sold' ? '유사작 문의' : '구매 문의'}
          </button>
          <button class="btn-share-card" onclick="event.stopPropagation(); openShareMenu('${a.id}')" title="공유하기">
            📤
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

function categoryLabel(cat) {
  const map = { forest: '🌲 FOREST', ocean: '🌊 OCEAN', stone: '🪨 STONE', wind: '💨 WIND', extended: '🏰 EXTENDED' };
  return map[cat] || cat;
}
function statusLabel(s) {
  const map = { available: 'Available', sold: 'Sold', reserved: 'Reserved', private: 'Private' };
  return map[s] || s;
}
function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function escapeAttr(s) {
  return String(s || '').replace(/'/g, "\\'").replace(/"/g, '&quot;');
}

// ============ 갤러리 필터 ============
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.gallery-filter .filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.gallery-filter .filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      renderGallery();
    });
  });

  // 모달 탭 스위처
  document.querySelectorAll('.modal-tab').forEach(t => {
    t.addEventListener('click', () => {
      document.querySelectorAll('.modal-tab').forEach(x => x.classList.remove('active'));
      document.querySelectorAll('.modal-pane').forEach(x => x.classList.remove('active'));
      t.classList.add('active');
      document.getElementById('pane-' + t.dataset.mtab).classList.add('active');
    });
  });

  // 관리자 네비 스위처
  document.querySelectorAll('.admin-nav-btn[data-view]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.admin-nav-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.admin-view').forEach(v => v.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('admin-view-' + btn.dataset.view).classList.add('active');
      if (btn.dataset.view === 'stats') renderStats();
      if (btn.dataset.view === 'export') refreshExportPreview();
    });
  });

  // 초기 렌더
  renderGallery();

  // 관리자 세션 복원
  if (sessionStorage.getItem(ADMIN_SESSION_KEY) === 'active') {
    // 이미 로그인된 상태 (세션 유지)
  }
});

// ============ 작품 상세 모달 ============
function openArtworkModal(id) {
  const artworks = getArtworks();
  const a = artworks.find(x => x.id === id);
  if (!a) return;

  document.getElementById('modal-image').style.backgroundImage = `url('${a.image}')`;
  document.getElementById('modal-title').textContent = a.title;
  document.getElementById('modal-cat').textContent = categoryLabel(a.category);
  document.getElementById('modal-meta').textContent = `${a.size} · ${a.year}${a.edition ? ' · ' + a.edition : ''}`;
  document.getElementById('modal-price').textContent = a.price || '문의';

  const badge = document.getElementById('modal-badge');
  badge.textContent = statusLabel(a.status);
  badge.className = 'modal-badge ' + a.status;

  document.getElementById('modal-caption').innerHTML =
    a.caption ? escapeHtml(a.caption).replace(/\n/g, '<br>') :
    '<em style="color:#999">작가님이 직접 작성한 캡션이 아직 등록되지 않았습니다.</em>';

  document.getElementById('modal-docent').innerHTML =
    a.docent ? formatDocentHtml(a.docent) :
    '<em style="color:#999">아직 AI 도슨트가 생성되지 않았습니다. 관리자 모드에서 생성할 수 있습니다.</em>';

  document.getElementById('detail-series').textContent = categoryLabel(a.category);
  document.getElementById('detail-year').textContent = a.year;
  document.getElementById('detail-size').textContent = a.size;
  document.getElementById('detail-edition').textContent = a.edition || 'N/A';
  document.getElementById('detail-status').textContent = statusLabel(a.status);

  document.getElementById('modal-inquire-btn').onclick = () => {
    closeArtworkModal();
    askChat(`${a.title} 작품에 대한 상세 정보와 구매 문의드립니다`);
  };

  document.getElementById('artwork-modal').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeArtworkModal() {
  document.getElementById('artwork-modal').classList.remove('active');
  document.body.style.overflow = '';
  // 첫 번째 탭으로 리셋
  document.querySelectorAll('.modal-tab').forEach((t, i) => {
    t.classList.toggle('active', i === 0);
  });
  document.querySelectorAll('.modal-pane').forEach((p, i) => {
    p.classList.toggle('active', i === 0);
  });
}

function formatDocentHtml(text) {
  return escapeHtml(text)
    .replace(/\n\n/g, '</p><p>')
    .replace(/\n/g, '<br>')
    .replace(/^/, '<p>').concat('</p>')
    .replace(/【([^】]+)】/g, '<strong>【$1】</strong>');
}

// ============ 관리자 로그인 ============
function openAdminLogin() {
  if (isAdminLoggedIn()) {
    openAdminDashboard();
    return;
  }
  document.getElementById('admin-login-modal').classList.add('active');
  setTimeout(() => document.getElementById('admin-password').focus(), 100);
}

function closeAdminLogin() {
  document.getElementById('admin-login-modal').classList.remove('active');
  document.getElementById('admin-password').value = '';
}

function tryAdminLogin() {
  const pw = document.getElementById('admin-password').value;
  if (pw === ADMIN_PASSWORD) {
    sessionStorage.setItem(ADMIN_SESSION_KEY, 'active');
    closeAdminLogin();
    openAdminDashboard();
  } else {
    alert('비밀번호가 올바르지 않습니다.');
    document.getElementById('admin-password').select();
  }
}

function isAdminLoggedIn() {
  return sessionStorage.getItem(ADMIN_SESSION_KEY) === 'active';
}

function logoutAdmin() {
  if (!confirm('로그아웃하시겠습니까?')) return;
  sessionStorage.removeItem(ADMIN_SESSION_KEY);
  document.getElementById('admin-dashboard').classList.remove('active');
  document.body.style.overflow = '';
}

// ============ 관리자 대시보드 ============
function openAdminDashboard() {
  document.getElementById('admin-dashboard').classList.add('active');
  document.body.style.overflow = 'hidden';
  renderAdminList();
}

function renderAdminList() {
  const artworks = getArtworks();
  const tbody = document.getElementById('admin-artwork-tbody');
  const search = (document.getElementById('admin-search')?.value || '').toLowerCase();
  const catFilter = document.getElementById('admin-filter-cat')?.value || '';

  const filtered = artworks.filter(a => {
    const matchSearch = !search ||
      a.title.toLowerCase().includes(search) ||
      a.category.includes(search);
    const matchCat = !catFilter || a.category === catFilter;
    return matchSearch && matchCat;
  });

  document.getElementById('admin-total-count').textContent = `${filtered.length} / ${artworks.length}`;

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:40px;color:#999">등록된 작품이 없습니다.</td></tr>';
    return;
  }

  tbody.innerHTML = filtered.map(a => `
    <tr>
      <td><div class="admin-thumb" style="background-image:url('${escapeAttr(a.image)}')"></div></td>
      <td class="admin-title-cell">${escapeHtml(a.title)}</td>
      <td><span class="admin-cat-badge ${a.category}">${categoryLabel(a.category)}</span></td>
      <td>${escapeHtml(a.size)}</td>
      <td>${a.year}</td>
      <td><span class="status-badge ${a.status}">${statusLabel(a.status)}</span></td>
      <td class="docent-status ${a.docent ? 'yes' : 'no'}">${a.docent ? '✓ 완료' : '미작성'}</td>
      <td>
        <button class="admin-action-btn admin-edit" onclick="openArtworkForm('${a.id}')">✏️ 편집</button>
        <button class="admin-action-btn admin-del" onclick="quickDelete('${a.id}')">🗑️</button>
      </td>
    </tr>
  `).join('');
}

function filterAdminList() {
  renderAdminList();
}

function quickDelete(id) {
  const artworks = getArtworks();
  const a = artworks.find(x => x.id === id);
  if (!a) return;
  if (!confirm(`"${a.title}" 작품을 삭제하시겠습니까?\n이 작업은 취소할 수 없습니다.`)) return;
  saveArtworks(artworks.filter(x => x.id !== id));
  showToast('작품이 삭제되었습니다.');
}

// ============ 작품 등록/편집 폼 ============
let currentEditId = null;

function openArtworkForm(id) {
  currentEditId = id;
  const form = document.getElementById('artwork-form-modal');
  form.classList.add('active');

  const delBtn = document.getElementById('delete-artwork-btn');

  if (id) {
    // 편집 모드
    const artworks = getArtworks();
    const a = artworks.find(x => x.id === id);
    if (!a) return;

    document.getElementById('form-title').textContent = '작품 편집';
    document.getElementById('form-id').value = a.id;
    document.getElementById('form-title-input').value = a.title || '';
    document.getElementById('form-category').value = a.category || '';
    document.getElementById('form-year').value = a.year || '';
    document.getElementById('form-size').value = a.size || '';
    document.getElementById('form-edition').value = a.edition || '';
    document.getElementById('form-price').value = a.price || '';
    document.getElementById('form-status').value = a.status || 'available';
    document.getElementById('form-image').value = a.image || '';
    document.getElementById('form-caption').value = a.caption || '';
    document.getElementById('form-docent').value = a.docent || '';
    delBtn.style.display = 'inline-flex';
  } else {
    // 새로 등록 모드
    document.getElementById('form-title').textContent = '새 작품 등록';
    document.getElementById('form-id').value = '';
    document.querySelectorAll('.artwork-form input, .artwork-form textarea').forEach(el => el.value = '');
    document.getElementById('form-category').value = '';
    document.getElementById('form-status').value = 'available';
    document.getElementById('form-year').value = new Date().getFullYear();
    delBtn.style.display = 'none';
  }
}

function closeArtworkForm() {
  document.getElementById('artwork-form-modal').classList.remove('active');
  currentEditId = null;
}

function onCategoryChange() {
  // 시리즈 선택 시 힌트 자동 제안 (선택 사항)
}

function uploadImageFile(e) {
  const file = e.target.files[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) {
    alert('이미지 파일 크기가 2MB를 초과합니다. 압축 후 다시 시도해주세요.');
    return;
  }
  const reader = new FileReader();
  reader.onload = (evt) => {
    document.getElementById('form-image').value = evt.target.result;
    showToast('이미지가 폼에 로드되었습니다.');
  };
  reader.readAsDataURL(file);
}

function saveArtwork(e) {
  e.preventDefault();
  const artworks = getArtworks();
  const id = document.getElementById('form-id').value || generateId();

  const artwork = {
    id: id,
    title: document.getElementById('form-title-input').value.trim(),
    category: document.getElementById('form-category').value,
    year: parseInt(document.getElementById('form-year').value),
    size: document.getElementById('form-size').value.trim(),
    edition: document.getElementById('form-edition').value.trim(),
    price: document.getElementById('form-price').value.trim() || '문의',
    status: document.getElementById('form-status').value,
    image: document.getElementById('form-image').value.trim(),
    caption: document.getElementById('form-caption').value.trim(),
    docent: document.getElementById('form-docent').value.trim(),
    createdAt: new Date().toISOString().split('T')[0]
  };

  const existingIdx = artworks.findIndex(x => x.id === id);
  if (existingIdx >= 0) {
    artwork.createdAt = artworks[existingIdx].createdAt;
    artworks[existingIdx] = artwork;
  } else {
    artworks.unshift(artwork);
  }

  saveArtworks(artworks);
  closeArtworkForm();
  showToast(existingIdx >= 0 ? '작품이 수정되었습니다.' : '새 작품이 등록되었습니다.');
}

function deleteArtwork() {
  if (!currentEditId) return;
  const artworks = getArtworks();
  const a = artworks.find(x => x.id === currentEditId);
  if (!a) return;
  if (!confirm(`"${a.title}" 작품을 삭제하시겠습니까?\n이 작업은 취소할 수 없습니다.`)) return;
  saveArtworks(artworks.filter(x => x.id !== currentEditId));
  closeArtworkForm();
  showToast('작품이 삭제되었습니다.');
}

// ============ 🤖 AI 도슨트 자동 생성 엔진 ============
function generateAIDocent() {
  const title = document.getElementById('form-title-input').value.trim();
  const category = document.getElementById('form-category').value;
  const year = document.getElementById('form-year').value;
  const size = document.getElementById('form-size').value.trim();
  const caption = document.getElementById('form-caption').value.trim();

  if (!title || !category) {
    alert('먼저 작품명과 시리즈를 입력해주세요.');
    return;
  }

  const btn = document.querySelector('.btn-generate-docent');
  btn.classList.add('generating');
  btn.textContent = '🤖 AI가 도슨트를 작성 중...';

  // 시뮬레이션된 AI 도슨트 생성 (실제로는 OpenAI/Claude API 연결 가능)
  setTimeout(() => {
    const docent = composeDocent({ title, category, year, size, caption });
    document.getElementById('form-docent').value = docent;
    btn.classList.remove('generating');
    btn.textContent = '🤖 AI로 자동 생성하기';
    showToast('✨ AI 도슨트가 생성되었습니다. 자유롭게 편집하세요.');
  }, 1500);
}

// ============ 도슨트 컴포저 (AI 룰 기반 엔진) ============
function composeDocent({ title, category, year, size, caption }) {
  // 시리즈별 지식 베이스
  const knowledgeBase = {
    forest: {
      symbol: '존재와 공존 (Being & Coexistence)',
      philosophy: '햇살의 양분으로 잉태된 새 생명, 상생하는 방법의 시각화',
      colors: ['짙은 녹음의 계층', '스며드는 아침 안개의 은빛', '뿌리처럼 얽힌 대지의 갈색', '침전된 낙엽의 황토'],
      emotions: ['안온함', '경외', '치유의 침묵', '생명의 밀도', '이어짐의 안심'],
      technique: '한지 위에 수백에서 수천 장의 숲 사진이 겹쳐 인화되며, 각 잎사귀와 나뭇가지가 서로의 그림자를 품습니다',
      references: 'FOREST 시리즈는 2019년 이중섭갤러리·비움갤러리·소월갤러리·도봉구청·서산 여미갤러리에서 6회의 집중 개인전으로 발표되었으며, 마다가스카르 공모초대전에서 국제적으로 인정받았습니다',
      criticism: '아리니크의 FOREST는 재현주의 사진의 한계를 넘어 "생태적 시간성"을 화면으로 옮긴 사례이다. 나무 한 그루가 아니라 숲 전체의 관계망을 침전시켜, 관람자는 개별 대상이 아닌 "공존의 층위"를 마주하게 된다',
      colorScheme: '#5a7a3d를 중심으로 한 얼스 톤 그린 계열, 안개의 은회색, 대지의 세피아가 겹쳐지며 시간의 층을 형성'
    },
    ocean: {
      symbol: '반영과 포용 (Reflection & Embrace)',
      philosophy: '나를 비추고 바다를 담고 닮는다. 오염과 심연의 이중을 품는 공간',
      colors: ['깊이가 다른 청색의 층', '수평선의 회백', '심연의 프러시안 블루', '반사되는 은빛 파열'],
      emotions: ['광활함', '이중성', '포용', '침잠', '자기 대면의 고요'],
      technique: '한지 위에 수백 장의 바다 사진이 반복 인화되며, 파도의 결이 관람자의 감정선과 겹쳐집니다',
      references: 'OCEAN 시리즈는 2020 CICA미술관 초대전을 시작으로 인사아트프라자·혜화아트센터를 거쳐, 2021년 광화문 교보생명빌딩 랜드마크 대형 개인전으로 절정에 도달했습니다',
      criticism: '아리니크의 OCEAN은 단순한 풍경화가 아니라 "심리적 거울"이다. 오염과 생명력의 공존이라는 이중 서사가 겹침 인화의 물리적 두께로 구현되어, 관람자는 자기 자신의 심연을 바다에서 발견하게 된다',
      colorScheme: '#3d6a7a 딥 블루를 중심으로 프러시안 블루·수평선의 회백·달빛의 은빛이 층위별로 침전'
    },
    stone: {
      symbol: '본질과 정체성 (Essence & Identity)',
      philosophy: '숲과 바다의 순환 끝에 남은 먼지 조각. 존재만으로 충분한 가치',
      colors: ['화강암의 청회색', '이끼의 초록 침전', '오랜 세월의 갈색층', '풍화된 표면의 백회색'],
      emotions: ['견고함', '침묵의 존엄', '자기수용', '태고의 안정', '본질의 회귀'],
      technique: '한지 위에 수백 장의 돌 사진이 겹치며 물리적 질감과 무게감이 화면 밖으로 밀려나옵니다',
      references: 'STONE 시리즈는 2023년 인사 마루아트센터 플래그십 개인전과 대전 전민복합문화센터에서 지방 순회 전시되었습니다',
      criticism: '아리니크의 STONE은 사진의 매체적 한계를 해체한다. 겹침의 밀도가 임계점을 넘으면서 이미지는 더 이상 재현이 아닌 "물질 그 자체"가 되며, 이는 20세기 후반 매체 특정성 논의를 21세기 아시아 미학으로 재해석한 사례로 평가된다',
      colorScheme: '#7a6a5a 얼스 브라운을 중심으로 화강암의 청회·풍화의 백회·이끼의 그린이 시간의 층으로 응결'
    },
    wind: {
      symbol: '위로와 위안 (Comfort & Consolation)',
      philosophy: '결이 되고 이어지는 인연으로 균형을 갖는 공존. 보이지 않는 것의 가시화',
      colors: ['옅은 미색의 결', '하늘의 담청', '구름의 회백', '노을의 부드러운 살구'],
      emotions: ['부드러움', '스침의 여운', '치유', '결의 잔상', '가벼운 슬픔의 정화'],
      technique: '한지 위에 하늘·구름·나뭇잎의 흔들림 사진이 겹치며, 눈에 보이지 않는 대기의 결을 가시화합니다',
      references: 'WIND 시리즈는 2024년 갤러리 아트불 청담 개인전으로 발표되었으며, 2026년 가을 대형 개인전이 준비 중입니다',
      criticism: '아리니크의 WIND는 "부재의 미학"을 실천한다. 바람 자체를 찍을 수 없기에, 바람이 남긴 결의 흔적들을 겹쳐 놓는 이 방식은 부재의 존재화라는 한국 미학의 여백 개념을 사진으로 확장한다',
      colorScheme: '#a89578 웜 뉴트럴을 중심으로 담청·살구·회백이 대기의 결처럼 부드럽게 겹침'
    },
    extended: {
      symbol: '확장과 실험 (Extension & Experiment)',
      philosophy: '4대 자연을 넘어 삶의 다양한 결로 확장된 실험적 서사',
      colors: ['혼합적 톤', '지역성 색조', '역사적 세피아'],
      emotions: ['새로운 시선', '문화적 겹침', '이방인의 감각'],
      technique: '아리니크 겹침 기법에 지역·주제·매체적 실험이 결합됩니다',
      references: '성(城)·고해의 고해·조지아·아이슬란드 등 지역과 주제를 확장한 시리즈로, 2026 파리 카루젤 드 루브르에서 Artist of the Year 수상',
      criticism: '이 시리즈들은 아리니크 기법의 확장성을 증명한다. 한지와 사진의 만남이 특정 자연에 국한되지 않고, 지역·역사·성별 담론까지 침전시킬 수 있음을 보여주는 실험이다',
      colorScheme: '주제별 상이 · 지역별 특성 반영'
    }
  };

  const kb = knowledgeBase[category] || knowledgeBase.extended;
  const catLabel = categoryLabel(category).replace(/[🌲🌊🪨💨🏰]\s*/, '');

  // 도슨트 구조: 5개 섹션
  return `【작품 개요】
${title}(${year})은 아리니크(ARINIQ) ${catLabel} 시리즈의 한 작품으로, ${size} 크기의 한지 위에 아리니크 기법으로 완성되었습니다. 시리즈의 상징은 "${kb.symbol}"이며, ${kb.philosophy}을 담고 있습니다.

【색감과 조형 언어】
이 작품의 색채는 ${kb.colors.slice(0, 3).join(' · ')}이 층위별로 침전된 형태입니다. ${kb.colorScheme}. ${kb.technique}. 물리적 두께가 만들어내는 시각적 밀도는 관람자에게 단순한 이미지가 아닌 "시간의 침전물"로 다가옵니다.

【감성과 심리적 체험】
관람자는 이 작품 앞에서 ${kb.emotions.slice(0, 3).join(' · ')}을(를) 순차적으로 경험합니다. 특히 겹침의 물리성이 만들어내는 미묘한 명암 변화는, 이미지를 "보는 것"에서 "머무는 것"으로 전환시킵니다. ${caption ? '작가의 캡션에서도 드러나듯, ' + caption : '이는 아리니크가 지향하는 "체류의 미학"입니다'}.

【미술사적 맥락과 평론】
${kb.criticism}.

이 작품은 이아린 작가가 30년 이상 독자적으로 발전시킨 아리니크 기법의 성숙된 결과물로, ADAGP Paris에 원작 IP로 등록되어 있으며, 한지 1호 작가로 선정된 작가의 헤리티지가 물성으로 침전되어 있습니다.

【전시 및 컬렉션 맥락】
${kb.references}. 본 작품은 그 계보 안에서 ${year}년 신작으로 자리하며, 시리즈의 새로운 국면을 여는 작업입니다.

— AI 도슨트 · ARINIQ Curation Assistant`;
}

// ============ 통계 뷰 ============
function renderStats() {
  const artworks = getArtworks();
  document.getElementById('stat-total').textContent = artworks.length;
  document.getElementById('stat-available').textContent = artworks.filter(a => a.status === 'available').length;
  document.getElementById('stat-sold').textContent = artworks.filter(a => a.status === 'sold').length;
  document.getElementById('stat-docent').textContent = artworks.filter(a => a.docent && a.docent.trim().length > 0).length;

  const cats = ['forest', 'ocean', 'stone', 'wind', 'extended'];
  const counts = cats.map(c => ({
    cat: c,
    label: categoryLabel(c),
    count: artworks.filter(a => a.category === c).length
  }));
  const max = Math.max(...counts.map(c => c.count), 1);

  document.getElementById('series-bars').innerHTML = counts.map(c => `
    <div class="series-bar-row">
      <span class="bar-label">${c.label}</span>
      <div class="bar-track">
        <div class="bar-fill" style="width:${(c.count / max * 100)}%"></div>
      </div>
      <span class="bar-count">${c.count}점</span>
    </div>
  `).join('');
}

// ============ 데이터 내보내기/가져오기 ============
function exportAsJSON() {
  const data = JSON.stringify(getArtworks(), null, 2);
  downloadFile('ariniq_artworks_' + Date.now() + '.json', data, 'application/json');
  showToast('JSON 파일이 다운로드되었습니다.');
}

function exportAsCSV() {
  const artworks = getArtworks();
  const headers = ['id', 'title', 'category', 'year', 'size', 'edition', 'price', 'status', 'caption', 'docent', 'createdAt'];
  const rows = [headers.join(',')];
  artworks.forEach(a => {
    rows.push(headers.map(h => {
      const val = (a[h] || '').toString().replace(/"/g, '""').replace(/\n/g, ' ');
      return `"${val}"`;
    }).join(','));
  });
  downloadFile('ariniq_artworks_' + Date.now() + '.csv', rows.join('\n'), 'text/csv;charset=utf-8;');
  showToast('CSV 파일이 다운로드되었습니다.');
}

function downloadFile(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function importJSON(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (evt) => {
    try {
      const data = JSON.parse(evt.target.result);
      if (!Array.isArray(data)) throw new Error('올바른 형식이 아닙니다');
      if (!confirm(`${data.length}개 작품을 가져오시겠습니까?\n기존 데이터는 대체됩니다.`)) return;
      saveArtworks(data);
      showToast(`✓ ${data.length}개 작품을 가져왔습니다.`);
    } catch (err) {
      alert('JSON 파일을 읽는 중 오류: ' + err.message);
    }
  };
  reader.readAsText(file);
  e.target.value = '';
}

function resetToDefault() {
  if (!confirm('모든 데이터를 초기 상태로 복원합니다.\n현재 데이터는 사라집니다. 계속하시겠습니까?')) return;
  localStorage.removeItem(STORAGE_KEY);
  saveArtworks(DEFAULT_ARTWORKS);
  showToast('초기 데이터로 재설정되었습니다.');
}

function refreshExportPreview() {
  document.getElementById('export-preview').textContent =
    JSON.stringify(getArtworks(), null, 2);
}

// ============ 토스트 알림 ============
function showToast(msg) {
  let toast = document.getElementById('ariniq-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'ariniq-toast';
    toast.style.cssText = `
      position: fixed;
      bottom: 30px;
      left: 50%;
      transform: translateX(-50%);
      background: #2a2419;
      color: #fff9ec;
      padding: 14px 28px;
      border-radius: 30px;
      font-family: 'Noto Serif KR', serif;
      font-size: 14px;
      box-shadow: 0 10px 30px rgba(0,0,0,.3);
      z-index: 99999;
      opacity: 0;
      transition: opacity .3s, transform .3s;
      pointer-events: none;
    `;
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.style.opacity = '1';
  toast.style.transform = 'translateX(-50%) translateY(0)';
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(10px)';
  }, 2600);
}

console.log('%c✅ ARINIQ Gallery & Admin v4 loaded', 'color:#9a7f52;font-size:14px;font-family:serif;');
console.log('%c🔐 Admin password: ariniq2026', 'color:#c9a876;font-family:monospace;');
