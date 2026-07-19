/* ============================================================
   ARINIQ v9 · PWA 등록 & 설치 프롬프트
   ============================================================ */

(function () {
  'use strict';

  // Service Worker 등록
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js')
        .then(reg => {
          console.log('%c[PWA] Service Worker 등록됨', 'color:#5a7a3d;font-weight:bold', reg.scope);

          // 업데이트 감지
          reg.addEventListener('updatefound', () => {
            const newSW = reg.installing;
            newSW.addEventListener('statechange', () => {
              if (newSW.state === 'installed' && navigator.serviceWorker.controller) {
                showUpdateBanner();
              }
            });
          });
        })
        .catch(err => console.warn('[PWA] SW 등록 실패:', err));
    });
  }

  // 설치 프롬프트 저장
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    showInstallBanner();
  });

  window.installPWA = async function () {
    if (!deferredPrompt) return alert('앱 설치가 이미 완료되었거나 지원되지 않는 브라우저입니다.');
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      showToast('🎉 ARINIQ 앱이 설치되었습니다!');
      logActivity?.('pwa_install', 'ARINIQ PWA 설치');
    }
    deferredPrompt = null;
    document.getElementById('pwa-install-banner')?.remove();
  };

  window.dismissInstallBanner = function () {
    localStorage.setItem('ariniq_pwa_dismissed', Date.now());
    document.getElementById('pwa-install-banner')?.remove();
  };

  window.addEventListener('appinstalled', () => {
    console.log('[PWA] Installed');
    document.getElementById('pwa-install-banner')?.remove();
    deferredPrompt = null;
  });

  function showInstallBanner() {
    // 최근 7일 이내 dismiss했으면 표시 안 함
    const dismissed = parseInt(localStorage.getItem('ariniq_pwa_dismissed') || '0');
    if (Date.now() - dismissed < 7 * 24 * 60 * 60 * 1000) return;
    if (document.getElementById('pwa-install-banner')) return;

    const banner = document.createElement('div');
    banner.id = 'pwa-install-banner';
    banner.className = 'pwa-banner';
    banner.innerHTML = `
      <div class="pwa-banner-icon">
        <svg width="40" height="40" viewBox="0 0 40 40"><rect width="40" height="40" rx="8" fill="#c9a876"/><text x="20" y="27" text-anchor="middle" font-family="serif" font-size="22" fill="white" font-weight="300">A</text></svg>
      </div>
      <div class="pwa-banner-body">
        <strong>ARINIQ 앱 설치</strong>
        <span>홈 화면에 추가하고 오프라인에서도 감상하세요</span>
      </div>
      <div class="pwa-banner-actions">
        <button class="pwa-btn-install" onclick="installPWA()">설치</button>
        <button class="pwa-btn-dismiss" onclick="dismissInstallBanner()">✕</button>
      </div>
    `;
    document.body.appendChild(banner);
    setTimeout(() => banner.classList.add('show'), 100);
  }

  function showUpdateBanner() {
    const banner = document.createElement('div');
    banner.id = 'pwa-update-banner';
    banner.className = 'pwa-banner update';
    banner.innerHTML = `
      <div class="pwa-banner-icon" style="background:#5a7a3d;color:#fff;border-radius:8px;display:flex;align-items:center;justify-content:center;width:40px;height:40px">🔄</div>
      <div class="pwa-banner-body">
        <strong>새 버전 사용 가능</strong>
        <span>새로고침하여 최신 버전을 확인하세요</span>
      </div>
      <div class="pwa-banner-actions">
        <button class="pwa-btn-install" onclick="location.reload()">새로고침</button>
        <button class="pwa-btn-dismiss" onclick="this.closest('.pwa-banner').remove()">나중에</button>
      </div>
    `;
    document.body.appendChild(banner);
    setTimeout(() => banner.classList.add('show'), 100);
  }

  // 온라인/오프라인 상태
  window.addEventListener('offline', () => {
    if (typeof showToast === 'function') showToast('⚠️ 오프라인 상태입니다. 캐시된 콘텐츠로 계속 이용 가능합니다.', 4000);
  });
  window.addEventListener('online', () => {
    if (typeof showToast === 'function') showToast('✅ 다시 온라인 상태입니다.');
  });
})();
