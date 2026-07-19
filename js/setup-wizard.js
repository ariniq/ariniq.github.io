/* ============================================================
   ARINIQ v9 · Setup Wizard
   ------------------------------------------------------------
   관리자 페이지에서 클릭 몇 번으로 Firebase/OpenAI/아임포트 설정
   → localStorage에 config 저장 → 새로고침 시 자동 반영
   ============================================================ */

(function () {
  'use strict';

  const SAVED_KEY = 'ariniq_config_v9';

  // 페이지 로드 시 저장된 config를 window.ARINIQ_CONFIG에 병합
  document.addEventListener('DOMContentLoaded', () => {
    try {
      const saved = JSON.parse(localStorage.getItem(SAVED_KEY) || '{}');
      if (Object.keys(saved).length && window.ARINIQ_CONFIG) {
        deepMerge(window.ARINIQ_CONFIG, saved);
        console.log('%c[Setup Wizard] 저장된 설정 로드됨', 'color:#c9a876;font-weight:bold');
      }
    } catch (e) { console.warn('Config restore failed:', e); }
  });

  function deepMerge(target, source) {
    for (const k in source) {
      if (source[k] && typeof source[k] === 'object' && !Array.isArray(source[k])) {
        target[k] = target[k] || {};
        deepMerge(target[k], source[k]);
      } else {
        target[k] = source[k];
      }
    }
    return target;
  }

  window.openSetupWizard = function () {
    const modal = document.getElementById('setup-wizard-modal') || createWizardModal();
    modal.classList.add('active');
    loadSavedIntoForm();
  };

  window.closeSetupWizard = function () {
    document.getElementById('setup-wizard-modal')?.classList.remove('active');
  };

  window.saveWizardConfig = function () {
    const patch = {
      firebase: {
        enabled: document.getElementById('wz-fb-enabled').checked,
        config: {
          apiKey:            document.getElementById('wz-fb-apikey').value.trim(),
          authDomain:        document.getElementById('wz-fb-authdomain').value.trim(),
          projectId:         document.getElementById('wz-fb-projectid').value.trim(),
          storageBucket:     document.getElementById('wz-fb-storagebucket').value.trim(),
          messagingSenderId: document.getElementById('wz-fb-senderid').value.trim(),
          appId:             document.getElementById('wz-fb-appid').value.trim()
        }
      },
      aiDocent: {
        enabled: document.getElementById('wz-ai-enabled').checked,
        provider: document.getElementById('wz-ai-provider').value,
        proxyEndpoint: document.getElementById('wz-ai-proxy').value.trim() || '/api/ai-docent',
        openai: { apiKey: document.getElementById('wz-openai-key').value.trim(), model: 'gpt-4-turbo-preview', endpoint: 'https://api.openai.com/v1/chat/completions' }
      },
      vision: {
        enabled: document.getElementById('wz-vis-enabled').checked,
        provider: document.getElementById('wz-vis-provider').value,
        proxyEndpoint: document.getElementById('wz-vis-proxy').value.trim() || '/api/vision-analyze',
        gpt4v: { apiKey: document.getElementById('wz-openai-key').value.trim(), model: 'gpt-4-vision-preview', endpoint: 'https://api.openai.com/v1/chat/completions' }
      },
      payment: {
        enabled: document.getElementById('wz-pay-enabled').checked,
        provider: document.getElementById('wz-pay-provider').value,
        iamport: { merchantCode: document.getElementById('wz-imp-merchant').value.trim(), pg: document.getElementById('wz-imp-pg').value }
      },
      analytics: {
        ga4: { enabled: !!document.getElementById('wz-ga4-id').value.trim(), measurementId: document.getElementById('wz-ga4-id').value.trim() }
      }
    };

    localStorage.setItem(SAVED_KEY, JSON.stringify(patch));
    deepMerge(window.ARINIQ_CONFIG, patch);
    showToast('✅ 설정 저장 완료. 3초 후 새로고침...');
    setTimeout(() => location.reload(), 2500);
  };

  window.resetWizardConfig = function () {
    if (!confirm('저장된 설정을 초기화하고 데모 모드로 되돌리시겠습니까?')) return;
    localStorage.removeItem(SAVED_KEY);
    showToast('✅ 초기화 완료. 새로고침합니다...');
    setTimeout(() => location.reload(), 1500);
  };

  window.testFirebaseConnection = async function () {
    const btn = document.getElementById('wz-fb-test');
    btn.disabled = true;
    btn.textContent = '연결 중...';
    const cfg = {
      apiKey: document.getElementById('wz-fb-apikey').value.trim(),
      authDomain: document.getElementById('wz-fb-authdomain').value.trim(),
      projectId: document.getElementById('wz-fb-projectid').value.trim(),
      storageBucket: document.getElementById('wz-fb-storagebucket').value.trim(),
      messagingSenderId: document.getElementById('wz-fb-senderid').value.trim(),
      appId: document.getElementById('wz-fb-appid').value.trim()
    };
    if (!cfg.apiKey || !cfg.projectId) {
      btn.disabled = false; btn.textContent = '🔍 연결 테스트';
      return alert('apiKey와 projectId는 필수입니다.');
    }
    // Firestore 공개 URL로 프로젝트 접근 확인
    try {
      const url = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/(default)/documents/_test_?key=${cfg.apiKey}`;
      const res = await fetch(url);
      // 403/404도 프로젝트가 존재한다는 뜻
      if (res.status === 200 || res.status === 403 || res.status === 404) {
        document.getElementById('wz-fb-status').innerHTML = '✅ <strong>연결 성공</strong> — 프로젝트 확인됨';
        document.getElementById('wz-fb-status').style.color = '#5a7a3d';
      } else if (res.status === 400) {
        document.getElementById('wz-fb-status').innerHTML = '⚠️ API Key가 유효하지 않습니다';
        document.getElementById('wz-fb-status').style.color = '#c94d5a';
      } else {
        document.getElementById('wz-fb-status').innerHTML = `⚠️ 응답 코드 ${res.status}`;
        document.getElementById('wz-fb-status').style.color = '#b8945a';
      }
    } catch (e) {
      document.getElementById('wz-fb-status').innerHTML = '❌ 연결 실패: ' + e.message;
      document.getElementById('wz-fb-status').style.color = '#c94d5a';
    }
    btn.disabled = false;
    btn.textContent = '🔍 연결 테스트';
  };

  window.testOpenAIConnection = async function () {
    const key = document.getElementById('wz-openai-key').value.trim();
    if (!key) return alert('API Key를 입력하세요.');
    const btn = document.getElementById('wz-openai-test');
    btn.disabled = true; btn.textContent = '테스트 중...';
    try {
      const res = await fetch('https://api.openai.com/v1/models', {
        headers: { 'Authorization': `Bearer ${key}` }
      });
      const el = document.getElementById('wz-openai-status');
      if (res.ok) {
        const data = await res.json();
        const has4 = data.data.some(m => m.id.includes('gpt-4'));
        el.innerHTML = `✅ <strong>연결 성공</strong> — ${data.data.length}개 모델 · GPT-4 ${has4 ? '접근 가능' : '접근 불가'}`;
        el.style.color = '#5a7a3d';
      } else {
        el.innerHTML = `⚠️ API Key 유효하지 않음 (${res.status})`;
        el.style.color = '#c94d5a';
      }
    } catch (e) {
      document.getElementById('wz-openai-status').innerHTML = '❌ ' + e.message;
    }
    btn.disabled = false; btn.textContent = '🔍 테스트';
  };

  window.wizardStep = function (step) {
    document.querySelectorAll('.wz-step').forEach(s => s.classList.remove('active'));
    document.querySelector(`.wz-step[data-step="${step}"]`)?.classList.add('active');
    document.querySelectorAll('.wz-nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelector(`.wz-nav-btn[data-step="${step}"]`)?.classList.add('active');
  };

  function loadSavedIntoForm() {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(SAVED_KEY) || '{}'); } catch (e) {}

    const setValue = (id, val) => { const el = document.getElementById(id); if (el && val) { if (el.type === 'checkbox') el.checked = !!val; else el.value = val; } };

    if (saved.firebase) {
      setValue('wz-fb-enabled', saved.firebase.enabled);
      const c = saved.firebase.config || {};
      setValue('wz-fb-apikey', c.apiKey);
      setValue('wz-fb-authdomain', c.authDomain);
      setValue('wz-fb-projectid', c.projectId);
      setValue('wz-fb-storagebucket', c.storageBucket);
      setValue('wz-fb-senderid', c.messagingSenderId);
      setValue('wz-fb-appid', c.appId);
    }
    if (saved.aiDocent) {
      setValue('wz-ai-enabled', saved.aiDocent.enabled);
      setValue('wz-ai-provider', saved.aiDocent.provider);
      setValue('wz-openai-key', saved.aiDocent.openai?.apiKey);
    }
    if (saved.vision) {
      setValue('wz-vis-enabled', saved.vision.enabled);
      setValue('wz-vis-provider', saved.vision.provider);
    }
    if (saved.payment) {
      setValue('wz-pay-enabled', saved.payment.enabled);
      setValue('wz-pay-provider', saved.payment.provider);
      setValue('wz-imp-merchant', saved.payment.iamport?.merchantCode);
      setValue('wz-imp-pg', saved.payment.iamport?.pg);
    }
    if (saved.analytics?.ga4) setValue('wz-ga4-id', saved.analytics.ga4.measurementId);
  }

  function createWizardModal() {
    const div = document.createElement('div');
    div.id = 'setup-wizard-modal';
    div.className = 'wizard-modal';
    div.innerHTML = `
      <div class="modal-backdrop" onclick="closeSetupWizard()"></div>
      <div class="wizard-box">
        <button class="modal-close" onclick="closeSetupWizard()">×</button>
        <div class="wizard-head">
          <span class="matching-eyebrow">⚙️ ARINIQ SETUP WIZARD v9</span>
          <h3>서비스 활성화 마법사</h3>
          <p>클릭 몇 번으로 Firebase · OpenAI · 아임포트 · Analytics를 활성화합니다. API 키는 이 브라우저에만 저장됩니다.</p>
        </div>

        <div class="wz-nav">
          <button class="wz-nav-btn active" data-step="1" onclick="wizardStep(1)">1. Firebase</button>
          <button class="wz-nav-btn" data-step="2" onclick="wizardStep(2)">2. AI Docent</button>
          <button class="wz-nav-btn" data-step="3" onclick="wizardStep(3)">3. Vision</button>
          <button class="wz-nav-btn" data-step="4" onclick="wizardStep(4)">4. 결제</button>
          <button class="wz-nav-btn" data-step="5" onclick="wizardStep(5)">5. Analytics</button>
        </div>

        <!-- STEP 1: Firebase -->
        <div class="wz-step active" data-step="1">
          <div class="wz-intro">
            <strong>🔥 Firebase 활성화</strong>
            <p>먼저 <a href="https://console.firebase.google.com/" target="_blank">Firebase Console</a>에서 프로젝트 생성 후, 웹 앱 등록 시 발급되는 <code>firebaseConfig</code> 값을 아래에 붙여넣으세요.</p>
          </div>
          <label class="wz-toggle">
            <input type="checkbox" id="wz-fb-enabled">
            <span>Firebase 서비스 활성화</span>
          </label>
          <div class="wz-form-grid">
            <div class="wz-field"><label>apiKey</label><input id="wz-fb-apikey" placeholder="AIzaSy..."></div>
            <div class="wz-field"><label>authDomain</label><input id="wz-fb-authdomain" placeholder="your-project.firebaseapp.com"></div>
            <div class="wz-field"><label>projectId</label><input id="wz-fb-projectid" placeholder="your-project-id"></div>
            <div class="wz-field"><label>storageBucket</label><input id="wz-fb-storagebucket" placeholder="your-project.appspot.com"></div>
            <div class="wz-field"><label>messagingSenderId</label><input id="wz-fb-senderid" placeholder="000000000000"></div>
            <div class="wz-field"><label>appId</label><input id="wz-fb-appid" placeholder="1:000000000000:web:xxx"></div>
          </div>
          <div class="wz-action-row">
            <button class="btn btn-outline" id="wz-fb-test" onclick="testFirebaseConnection()">🔍 연결 테스트</button>
            <span id="wz-fb-status" class="wz-status">아직 테스트하지 않음</span>
          </div>
          <details class="wz-guide">
            <summary>📖 Firebase 설정 상세 가이드 열기</summary>
            <ol>
              <li><a href="https://console.firebase.google.com/" target="_blank">Firebase Console</a> 접속 → 새 프로젝트 생성</li>
              <li>프로젝트 개요 → 웹(&lt;/&gt;) 아이콘 → 앱 등록</li>
              <li>표시되는 firebaseConfig 객체의 값들을 위에 붙여넣기</li>
              <li>좌측 메뉴 → Authentication → Sign-in method → Email/Password + Google 활성화</li>
              <li>좌측 메뉴 → Firestore Database → 데이터베이스 만들기 → 프로덕션 모드</li>
              <li>Rules 탭에서 아래 규칙 배포:
                <pre>match /artworks/{doc} {
  allow read: if true;
  allow write: if request.auth != null;
}
match /guestbook/{doc} {
  allow read: if true;
  allow create: if request.auth != null;
}</pre></li>
              <li>Storage → 시작하기 → 프로덕션 모드</li>
              <li>Authentication → Settings → 승인된 도메인에 배포 도메인 추가</li>
            </ol>
          </details>
        </div>

        <!-- STEP 2: AI Docent -->
        <div class="wz-step" data-step="2">
          <div class="wz-intro">
            <strong>🤖 AI Docent (OpenAI GPT-4)</strong>
            <p><a href="https://platform.openai.com/api-keys" target="_blank">OpenAI Platform</a>에서 API 키를 발급받으세요. 프로덕션에서는 서버리스 프록시 방식 권장.</p>
          </div>
          <label class="wz-toggle">
            <input type="checkbox" id="wz-ai-enabled">
            <span>AI Docent Live 활성화</span>
          </label>
          <div class="wz-field">
            <label>호출 방식</label>
            <select id="wz-ai-provider">
              <option value="proxy">🟢 Proxy (권장) - /api/ai-docent 서버리스</option>
              <option value="openai">🟡 OpenAI 직접 호출 (개발용)</option>
              <option value="claude">🟡 Claude 직접 호출 (개발용)</option>
            </select>
          </div>
          <div class="wz-field">
            <label>OpenAI API Key</label>
            <input type="password" id="wz-openai-key" placeholder="sk-xxxxxxxxxxxxxxxxxxxxx" autocomplete="off">
            <small>⚠️ 직접 호출 방식은 프론트엔드에 키가 노출됩니다. Proxy 사용 시 서버 환경변수만 사용.</small>
          </div>
          <div class="wz-field">
            <label>Proxy Endpoint (선택)</label>
            <input id="wz-ai-proxy" placeholder="/api/ai-docent" value="/api/ai-docent">
          </div>
          <div class="wz-action-row">
            <button class="btn btn-outline" id="wz-openai-test" onclick="testOpenAIConnection()">🔍 테스트</button>
            <span id="wz-openai-status" class="wz-status">아직 테스트하지 않음</span>
          </div>
        </div>

        <!-- STEP 3: Vision -->
        <div class="wz-step" data-step="3">
          <div class="wz-intro">
            <strong>👁 Vision API (Extension 이미지 분석)</strong>
            <p>OpenAI GPT-4V 또는 Google Vision API를 사용합니다. Step 2의 OpenAI 키를 공유합니다.</p>
          </div>
          <label class="wz-toggle">
            <input type="checkbox" id="wz-vis-enabled">
            <span>Vision Live 활성화</span>
          </label>
          <div class="wz-field">
            <label>호출 방식</label>
            <select id="wz-vis-provider">
              <option value="proxy">🟢 Proxy (권장)</option>
              <option value="gpt4v">🟡 GPT-4V 직접</option>
              <option value="google-vision">🟡 Google Vision 직접</option>
            </select>
          </div>
          <div class="wz-field">
            <label>Proxy Endpoint</label>
            <input id="wz-vis-proxy" placeholder="/api/vision-analyze" value="/api/vision-analyze">
          </div>
        </div>

        <!-- STEP 4: Payment -->
        <div class="wz-step" data-step="4">
          <div class="wz-intro">
            <strong>💳 결제 게이트웨이</strong>
            <p>한국 시장은 <a href="https://portone.io/" target="_blank">아임포트(PortOne)</a>, 글로벌은 Stripe 권장.</p>
          </div>
          <label class="wz-toggle">
            <input type="checkbox" id="wz-pay-enabled">
            <span>결제 활성화</span>
          </label>
          <div class="wz-field">
            <label>결제사</label>
            <select id="wz-pay-provider">
              <option value="iamport">🇰🇷 아임포트 (PortOne)</option>
              <option value="stripe">🌍 Stripe (글로벌)</option>
            </select>
          </div>
          <div class="wz-field">
            <label>가맹점 식별코드 (아임포트)</label>
            <input id="wz-imp-merchant" placeholder="imp12345678">
          </div>
          <div class="wz-field">
            <label>PG사</label>
            <select id="wz-imp-pg">
              <option value="html5_inicis">KG이니시스</option>
              <option value="nice">나이스페이먼츠</option>
              <option value="tosspayments">토스페이먼츠</option>
              <option value="kakaopay">카카오페이</option>
              <option value="danal_tpay">다날</option>
            </select>
          </div>
          <div class="wz-hint">
            ⚠️ REST API Key/Secret은 반드시 <strong>서버 환경변수</strong>로만 관리하세요 (Netlify Dashboard).
          </div>
        </div>

        <!-- STEP 5: Analytics -->
        <div class="wz-step" data-step="5">
          <div class="wz-intro">
            <strong>📊 Analytics</strong>
            <p>Google Analytics 4 · Kakao Pixel · Facebook Pixel 등을 활성화합니다.</p>
          </div>
          <div class="wz-field">
            <label>Google Analytics 4 · Measurement ID</label>
            <input id="wz-ga4-id" placeholder="G-XXXXXXXXXX">
            <small>비워두면 GA4가 비활성화됩니다.</small>
          </div>
          <div class="wz-final">
            <h4>🎉 준비 완료!</h4>
            <p>아래 <strong>저장 및 활성화</strong>를 누르면 브라우저에 설정이 저장되고 페이지가 새로고침되어 즉시 반영됩니다.</p>
          </div>
        </div>

        <div class="wz-footer">
          <button class="btn btn-outline" onclick="resetWizardConfig()">🔄 초기화 (데모 모드)</button>
          <button class="btn btn-gold" onclick="saveWizardConfig()">💾 저장 및 활성화</button>
        </div>
      </div>
    `;
    document.body.appendChild(div);
    return div;
  }
})();
