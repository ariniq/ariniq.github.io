/* ============================================================
   ARINIQ v9 · Admin Plus
   - 대량 업로드 (drag & drop 여러 이미지 동시)
   - 통계 차트 (Canvas 기반, 라이브러리 없음)
   - 이메일 알림 시뮬레이션 (EmailJS 훅 준비)
   - 활동 로그
   ============================================================ */

(function () {
  'use strict';

  const ACTIVITY_KEY = 'ariniq_activity_log';

  // ─── 활동 로그 기록 ───
  window.logActivity = function (type, detail) {
    const log = JSON.parse(localStorage.getItem(ACTIVITY_KEY) || '[]');
    log.unshift({
      id: 'a' + Date.now(),
      type,
      detail,
      time: new Date().toISOString(),
      user: window.ARINIQ_BACKEND?.user?.displayName || 'admin'
    });
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify(log.slice(0, 200)));
  };

  // ─── 대량 업로드 UI ───
  window.openBulkUpload = function () {
    const modal = document.getElementById('bulk-upload-modal') || createBulkModal();
    modal.classList.add('active');
  };
  window.closeBulkUpload = function () {
    document.getElementById('bulk-upload-modal')?.classList.remove('active');
    document.getElementById('bulk-queue').innerHTML = '';
    window._bulkQueue = [];
  };

  function createBulkModal() {
    const div = document.createElement('div');
    div.id = 'bulk-upload-modal';
    div.className = 'admin-modal';
    div.innerHTML = `
      <div class="modal-backdrop" onclick="closeBulkUpload()"></div>
      <div class="bulk-box">
        <button class="modal-close" onclick="closeBulkUpload()">×</button>
        <div class="bulk-head">
          <span class="matching-eyebrow">📁 BULK UPLOAD</span>
          <h3>여러 작품 한 번에 등록</h3>
          <p>이미지를 드래그하거나 클릭하여 선택하세요. 파일명에서 시리즈·연도가 자동 감지됩니다.</p>
        </div>

        <label class="bulk-drop" id="bulk-drop" ondragover="event.preventDefault(); this.classList.add('over')" ondragleave="this.classList.remove('over')" ondrop="handleBulkDrop(event)">
          <input type="file" multiple accept="image/*" onchange="handleBulkFiles(event.target.files)" style="display:none">
          <span class="bulk-icon">📁</span>
          <span>이미지를 드래그하거나 클릭하여 선택</span>
          <em>여러 파일 동시 선택 가능 · PNG · JPG · WebP</em>
        </label>

        <div id="bulk-defaults" class="bulk-defaults">
          <div class="wz-field"><label>기본 연도</label><input type="number" id="bulk-year" value="${new Date().getFullYear()}"></div>
          <div class="wz-field"><label>기본 크기</label><input id="bulk-size" placeholder="Archival Pigment Print · 80×120cm"></div>
          <div class="wz-field"><label>기본 상태</label><select id="bulk-status"><option value="available">Available</option><option value="reserved">예약</option><option value="sold">Sold</option></select></div>
          <div class="wz-field"><label>AI 도슨트 자동 생성</label><select id="bulk-docent"><option value="0">아니오 (빠름)</option><option value="1">예 (로컬 KB 사용)</option></select></div>
        </div>

        <div id="bulk-queue" class="bulk-queue"></div>

        <div class="bulk-footer">
          <button class="btn btn-outline" onclick="closeBulkUpload()">취소</button>
          <button class="btn btn-gold" onclick="processBulkUpload()">📤 전체 등록</button>
        </div>
      </div>
    `;
    document.body.appendChild(div);
    return div;
  }

  window._bulkQueue = [];

  window.handleBulkDrop = function (e) {
    e.preventDefault();
    e.target.closest('.bulk-drop').classList.remove('over');
    handleBulkFiles(e.dataTransfer.files);
  };

  window.handleBulkFiles = function (files) {
    Array.from(files).forEach(file => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = e => {
        const name = file.name.replace(/\.[^.]+$/, '');
        const lower = name.toLowerCase();
        let cat = 'forest';
        if (/ocean|sea|바다|바다|海/.test(lower)) cat = 'ocean';
        else if (/stone|rock|돌|石/.test(lower)) cat = 'stone';
        else if (/wind|바람|風/.test(lower)) cat = 'wind';
        else if (/forest|숲|林|木/.test(lower)) cat = 'forest';
        else if (/extended|성|城/.test(lower)) cat = 'extended';

        // 파일명에서 연도 추출
        const yearMatch = name.match(/(19|20)\d{2}/);
        const year = yearMatch ? yearMatch[0] : document.getElementById('bulk-year').value;

        const item = {
          id: 'b' + Date.now() + Math.random().toString(36).substr(2, 5),
          title: name,
          category: cat,
          year,
          size: document.getElementById('bulk-size').value || 'Archival Pigment Print',
          status: document.getElementById('bulk-status').value,
          image: e.target.result,
          fileName: file.name,
          fileSize: (file.size / 1024).toFixed(0) + ' KB'
        };
        window._bulkQueue.push(item);
        renderBulkQueue();
      };
      reader.readAsDataURL(file);
    });
  };

  function renderBulkQueue() {
    const q = document.getElementById('bulk-queue');
    if (!q) return;
    if (!window._bulkQueue.length) { q.innerHTML = ''; return; }
    const catLabel = { forest: '🌲', ocean: '🌊', stone: '🪨', wind: '💨', extended: '🏰' };
    q.innerHTML = `
      <div class="bulk-queue-head">
        <strong>업로드 대기 (${window._bulkQueue.length}개)</strong>
        <button class="btn-mini" onclick="window._bulkQueue = []; document.getElementById('bulk-queue').innerHTML = '';">전체 제거</button>
      </div>
      ${window._bulkQueue.map((item, i) => `
        <div class="bulk-item">
          <div class="bulk-thumb" style="background-image:url('${item.image}')"></div>
          <div class="bulk-info">
            <input type="text" value="${item.title}" onchange="window._bulkQueue[${i}].title = this.value">
            <div class="bulk-meta">
              <select onchange="window._bulkQueue[${i}].category = this.value">
                <option value="forest" ${item.category === 'forest' ? 'selected' : ''}>🌲 Forest</option>
                <option value="ocean" ${item.category === 'ocean' ? 'selected' : ''}>🌊 Ocean</option>
                <option value="stone" ${item.category === 'stone' ? 'selected' : ''}>🪨 Stone</option>
                <option value="wind" ${item.category === 'wind' ? 'selected' : ''}>💨 Wind</option>
                <option value="extended" ${item.category === 'extended' ? 'selected' : ''}>🏰 Extended</option>
              </select>
              <input type="text" value="${item.year}" style="width:80px" onchange="window._bulkQueue[${i}].year = this.value">
              <span class="bulk-filesize">${item.fileSize}</span>
              <button class="bulk-remove" onclick="window._bulkQueue.splice(${i}, 1); document.querySelector('.bulk-item:nth-child(${i + 2})').remove(); document.querySelector('.bulk-queue-head strong').textContent = '업로드 대기 (' + window._bulkQueue.length + '개)';">✕</button>
            </div>
          </div>
        </div>
      `).join('')}
    `;
  }

  window.processBulkUpload = async function () {
    if (!window._bulkQueue.length) return alert('업로드할 파일이 없습니다.');
    const withDocent = document.getElementById('bulk-docent').value === '1';
    const artworks = JSON.parse(localStorage.getItem('ariniq_artworks') || '[]');
    let added = 0;

    for (const item of window._bulkQueue) {
      const artwork = {
        id: 'aw' + Date.now() + '-' + added,
        title: item.title,
        category: item.category,
        year: item.year,
        size: item.size,
        status: item.status,
        image: item.image,
        edition: '',
        price: '',
        caption: '',
        docent: withDocent ? generateQuickDocent(item) : '',
        createdAt: new Date().toISOString()
      };
      artworks.unshift(artwork);
      added++;
    }
    localStorage.setItem('ariniq_artworks', JSON.stringify(artworks));
    logActivity('bulk_upload', `${added}개 작품 대량 등록`);
    showToast(`✅ ${added}개 작품 등록 완료`);
    closeBulkUpload();
    if (typeof window.renderGallery === 'function') window.renderGallery();
    if (typeof window.renderAdminArtworkList === 'function') window.renderAdminArtworkList();
    // 이메일 알림 (시뮬레이션)
    sendNotification('bulk_upload', { count: added });
  };

  function generateQuickDocent(item) {
    const kb = window.EXTENSION_KB?.[item.category];
    if (!kb) return '';
    return `📖 **작품 개요**\n"${item.title}" (${item.year})은 ARINIQ의 ${kb.name} 시리즈에 속하는 작품으로, ${kb.keywords.slice(0,3).join(' · ')}의 정서를 담고 있습니다.\n\n🎨 **색상 & 조형**\n주조색 ${kb.colors.join(' · ')}. ${kb.sculptureDesc.split('.')[0]}.\n\n💫 **감성**\n${kb.keywords.slice(3,5).join('와 ')}의 여운을 남깁니다.`;
  }

  // ─── 통계 차트 (Canvas 순수 구현) ───
  window.renderStatsCharts = function () {
    const container = document.getElementById('admin-stats-charts');
    if (!container) return;
    const artworks = JSON.parse(localStorage.getItem('ariniq_artworks') || '[]');

    // 시리즈별 카운트
    const series = { forest: 0, ocean: 0, stone: 0, wind: 0, extended: 0 };
    const status = { available: 0, sold: 0, reserved: 0 };
    const byYear = {};
    artworks.forEach(a => {
      if (series[a.category] !== undefined) series[a.category]++;
      if (status[a.status] !== undefined) status[a.status]++;
      byYear[a.year] = (byYear[a.year] || 0) + 1;
    });

    container.innerHTML = `
      <div class="chart-card">
        <h4>🎨 시리즈별 분포</h4>
        <canvas id="chart-series" width="400" height="200"></canvas>
      </div>
      <div class="chart-card">
        <h4>📊 상태별 분포</h4>
        <canvas id="chart-status" width="400" height="200"></canvas>
      </div>
      <div class="chart-card wide">
        <h4>📅 연도별 등록 추이</h4>
        <canvas id="chart-year" width="800" height="200"></canvas>
      </div>
    `;

    drawDonut('chart-series', series, {
      forest: '#5a7a3d', ocean: '#3d6a7a', stone: '#7a6a5a', wind: '#a89578', extended: '#c94d5a'
    }, { forest: '🌲 Forest', ocean: '🌊 Ocean', stone: '🪨 Stone', wind: '💨 Wind', extended: '🏰 Extended' });

    drawDonut('chart-status', status, {
      available: '#5a7a3d', reserved: '#c9a876', sold: '#c94d5a'
    }, { available: 'Available', reserved: '예약', sold: 'Sold' });

    drawBarChart('chart-year', byYear);
  };

  function drawDonut(id, data, colors, labels) {
    const canvas = document.getElementById(id);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const cx = 100, cy = 100, r = 70, ir = 45;
    const total = Object.values(data).reduce((s, v) => s + v, 0) || 1;
    let start = -Math.PI / 2;

    // 배경 원
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = '#faf6ef';
    ctx.fill();

    Object.entries(data).forEach(([k, v]) => {
      if (!v) return;
      const angle = (v / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, start + angle);
      ctx.closePath();
      ctx.fillStyle = colors[k] || '#ccc';
      ctx.fill();
      start += angle;
    });

    // 도넛 홀
    ctx.beginPath();
    ctx.arc(cx, cy, ir, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();

    // 중앙 텍스트
    ctx.fillStyle = '#2a2419';
    ctx.font = 'bold 24px "Cormorant Garamond", serif';
    ctx.textAlign = 'center';
    ctx.fillText(total, cx, cy);
    ctx.font = '11px "Noto Serif KR", serif';
    ctx.fillStyle = '#7d6a4a';
    ctx.fillText('total', cx, cy + 16);

    // 범례
    let legendY = 20;
    ctx.textAlign = 'left';
    ctx.font = '11px "Noto Serif KR", serif';
    Object.entries(data).forEach(([k, v]) => {
      ctx.fillStyle = colors[k] || '#ccc';
      ctx.fillRect(210, legendY, 12, 12);
      ctx.fillStyle = '#2a2419';
      ctx.fillText(`${labels[k]} · ${v}`, 228, legendY + 10);
      legendY += 22;
    });
  }

  function drawBarChart(id, data) {
    const canvas = document.getElementById(id);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const years = Object.keys(data).sort();
    if (!years.length) {
      ctx.fillStyle = '#9a7f52';
      ctx.font = '14px "Noto Serif KR", serif';
      ctx.textAlign = 'center';
      ctx.fillText('데이터 없음', 400, 100);
      return;
    }
    const max = Math.max(...years.map(y => data[y]));
    const barW = Math.min(60, (750 - 40) / years.length - 10);
    const gap = 10;
    const startX = 20;
    const baseY = 170;

    // Y축 그리드
    ctx.strokeStyle = '#eee6d5';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = baseY - (i * 40);
      ctx.beginPath();
      ctx.moveTo(startX, y);
      ctx.lineTo(780, y);
      ctx.stroke();
      ctx.fillStyle = '#9a7f52';
      ctx.font = '10px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(Math.round(max * i / 4), 15, y + 3);
    }

    years.forEach((year, i) => {
      const h = (data[year] / max) * 160;
      const x = startX + i * (barW + gap);
      // 그라디언트
      const grd = ctx.createLinearGradient(0, baseY - h, 0, baseY);
      grd.addColorStop(0, '#c9a876');
      grd.addColorStop(1, '#7a5a2e');
      ctx.fillStyle = grd;
      ctx.fillRect(x, baseY - h, barW, h);
      // 라벨
      ctx.fillStyle = '#2a2419';
      ctx.font = 'bold 11px "Noto Serif KR", serif';
      ctx.textAlign = 'center';
      ctx.fillText(year, x + barW / 2, 190);
      ctx.font = '11px "Cormorant Garamond", serif';
      ctx.fillStyle = '#7a5a2e';
      ctx.fillText(data[year], x + barW / 2, baseY - h - 6);
    });
  }

  // ─── 활동 로그 렌더링 ───
  window.renderActivityLog = function () {
    const el = document.getElementById('admin-activity-log');
    if (!el) return;
    const log = JSON.parse(localStorage.getItem(ACTIVITY_KEY) || '[]');
    if (!log.length) {
      el.innerHTML = '<p class="ext-empty">활동 로그가 없습니다. 작품을 등록하거나 편집하면 여기에 기록됩니다.</p>';
      return;
    }
    const typeIcon = {
      bulk_upload: '📁', create: '➕', edit: '✏️', delete: '🗑️',
      login: '🔐', payment: '💳', share: '📤', docent_generated: '🎧'
    };
    el.innerHTML = log.slice(0, 50).map(l => `
      <div class="activity-item">
        <span class="activity-icon">${typeIcon[l.type] || '📌'}</span>
        <div class="activity-body">
          <strong>${l.detail}</strong>
          <span>${l.user} · ${new Date(l.time).toLocaleString('ko-KR')}</span>
        </div>
      </div>
    `).join('');
  };

  // ─── 이메일 알림 (EmailJS 훅) ───
  window.sendNotification = function (type, data) {
    // EmailJS가 로드되어 있고 config가 있으면 실제 전송
    if (window.emailjs && window.ARINIQ_CONFIG?.email?.serviceId) {
      const cfg = window.ARINIQ_CONFIG.email;
      const templates = {
        bulk_upload: cfg.templateBulk,
        new_inquiry: cfg.templateInquiry,
        purchase:    cfg.templatePurchase
      };
      window.emailjs.send(cfg.serviceId, templates[type] || cfg.templateDefault, {
        type, ...data, timestamp: new Date().toISOString()
      }).then(() => console.log('[Email] Sent:', type))
        .catch(e => console.warn('[Email] Failed:', e));
    } else {
      // 데모 모드: 콘솔 + 로컬 로그
      console.log('%c[Notification]', 'background:#c9a876;color:#fff;padding:2px 8px;border-radius:3px', type, data);
    }
  };

  // Admin dashboard init hook
  document.addEventListener('DOMContentLoaded', () => {
    // 관리자 뷰가 stats로 전환될 때 차트 + 로그 자동 렌더링
    document.body.addEventListener('click', (e) => {
      const btn = e.target.closest('.admin-nav-btn[data-view="stats"]');
      if (btn) setTimeout(() => {
        window.renderStatsCharts();
        window.renderActivityLog();
      }, 150);
    });

    // 작품 CRUD hook (기존 함수를 감싸서 활동 로그 기록)
    ['saveArtwork', 'deleteArtwork', 'openArtworkForm'].forEach(fnName => {
      const original = window[fnName];
      if (typeof original === 'function') {
        window[fnName] = function () {
          const result = original.apply(this, arguments);
          if (fnName === 'saveArtwork') logActivity('edit', '작품 저장/편집');
          else if (fnName === 'deleteArtwork') logActivity('delete', '작품 삭제');
          return result;
        };
      }
    });
  });
})();
