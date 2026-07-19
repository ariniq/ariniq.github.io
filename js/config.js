/* ============================================================
   ARINIQ v8 · 중앙 설정 파일 (Production Deploy)
   ------------------------------------------------------------
   👇 아래 값들을 실제 프로젝트 값으로 교체하면 즉시 프로덕션 활성화
   ============================================================ */

window.ARINIQ_CONFIG = {

  // ═══════════════════════════════════════════════════════════
  // 1️⃣ FIREBASE (Auth · Firestore · Storage)
  // ═══════════════════════════════════════════════════════════
  // 활성화 방법:
  //   1) https://console.firebase.google.com/ 에서 프로젝트 생성
  //   2) Project Settings → Your apps → Web app 추가
  //   3) 아래 config 값을 콘솔에서 복사한 값으로 교체
  //   4) enabled: true 로 변경
  //   5) Firestore Database & Authentication (Email/Password + Google) 활성화
  //   6) Firebase Storage 활성화 및 Rules 배포
  //
  firebase: {
    enabled: false,  // ⚠️ 실제 프로젝트 준비 완료 후 true
    config: {
      apiKey: "YOUR_API_KEY_HERE",
      authDomain: "your-project.firebaseapp.com",
      projectId: "your-project-id",
      storageBucket: "your-project.appspot.com",
      messagingSenderId: "000000000000",
      appId: "1:000000000000:web:xxxxxxxxxxxxx"
    },
    // Firestore Security Rules (별도 배포):
    //   match /artworks/{doc} {
    //     allow read: if true;
    //     allow write: if request.auth != null && request.auth.uid == resource.data.owner;
    //   }
    //   match /guestbook/{doc} {
    //     allow read: if true;
    //     allow create: if request.auth != null;
    //   }
  },


  // ═══════════════════════════════════════════════════════════
  // 2️⃣ AI DOCENT — OpenAI GPT-4 / Anthropic Claude
  // ═══════════════════════════════════════════════════════════
  // ⚠️ 보안 경고: 프로덕션에서는 API 키를 프론트엔드에 노출하지 마세요.
  //    반드시 서버리스 함수(Netlify/Vercel Functions)를 프록시로 사용하세요.
  //    예: /api/ai-docent → 서버에서 OpenAI 호출 → 응답 반환
  //
  aiDocent: {
    enabled: false,           // 활성화 시 실제 API 호출, false면 로컬 KB 사용
    provider: 'openai',       // 'openai' | 'claude' | 'gemini' | 'proxy'
    // 방식 1) 서버리스 프록시 (권장)
    proxyEndpoint: '/api/ai-docent',   // Netlify/Vercel 함수 경로
    // 방식 2) 직접 호출 (개발용, 프로덕션 비추천)
    openai: {
      apiKey: '',              // sk-xxxxxxxxxxxxxxxxxxxxx (프론트엔드 노출 위험!)
      model: 'gpt-4-turbo-preview',
      endpoint: 'https://api.openai.com/v1/chat/completions'
    },
    claude: {
      apiKey: '',              // sk-ant-xxxxxxxxxxxxx
      model: 'claude-3-sonnet-20240229',
      endpoint: 'https://api.anthropic.com/v1/messages'
    }
  },


  // ═══════════════════════════════════════════════════════════
  // 3️⃣ VISION API — 이미지 분석 (Extension AI)
  // ═══════════════════════════════════════════════════════════
  // GPT-4V, Google Vision, 또는 서버리스 프록시로 이미지 분석
  //
  vision: {
    enabled: false,
    provider: 'gpt4v',        // 'gpt4v' | 'google-vision' | 'proxy'
    proxyEndpoint: '/api/vision-analyze',
    gpt4v: {
      apiKey: '',
      model: 'gpt-4-vision-preview',
      endpoint: 'https://api.openai.com/v1/chat/completions'
    },
    googleVision: {
      apiKey: '',
      endpoint: 'https://vision.googleapis.com/v1/images:annotate'
    }
  },


  // ═══════════════════════════════════════════════════════════
  // 4️⃣ 결제 게이트웨이 (아임포트 · Stripe)
  // ═══════════════════════════════════════════════════════════
  payment: {
    enabled: false,
    provider: 'iamport',        // 'iamport' (한국) | 'stripe' (글로벌)

    // 아임포트 (국내 카드·계좌이체·간편결제)
    iamport: {
      merchantCode: 'imp00000000',   // 아임포트 회원가입 후 발급
      // 실제 결제 처리는 반드시 서버에서 검증 필요
      pg: 'html5_inicis',            // KG이니시스 · 나이스페이 · 토스페이먼츠 등
      // 지원 결제수단: card, trans (계좌이체), vbank (가상계좌), phone, kakaopay, tosspay
    },

    // Stripe (글로벌)
    stripe: {
      publishableKey: 'pk_test_xxxxxxxxxxxxxxx',
      // secret key는 서버에서만 사용 (환경변수)
    },

    // 결제 검증 서버 엔드포인트
    verifyEndpoint: '/api/payment/verify',

    // 컬렉터 티어별 가격 (원)
    tiers: {
      light:      5900,
      premium:   12900,
      vipBronze: 99000,
      vipSilver: 299000,
      vipGold:  1999000
    }
  },


  // ═══════════════════════════════════════════════════════════
  // 5️⃣ ANALYTICS & MONITORING
  // ═══════════════════════════════════════════════════════════
  analytics: {
    ga4:      { enabled: false, measurementId: 'G-XXXXXXXXXX' },
    gtm:      { enabled: false, containerId:   'GTM-XXXXXXX' },
    hotjar:   { enabled: false, siteId:        '0000000' },
    kakaoPix: { enabled: false, pixelId:       '0000000000000000' },
    facebook: { enabled: false, pixelId:       '000000000000000' },
    sentry:   { enabled: false, dsn: '' }
  },


  // ═══════════════════════════════════════════════════════════
  // 6️⃣ SITE METADATA
  // ═══════════════════════════════════════════════════════════
  site: {
    domain:      'https://ariniq.com',
    canonical:   'https://ariniq.com/',
    title:       'ARINIQ 아리니크 · 이아린 작가 공식 홈페이지',
    description: '아리니크(ARINIQ) 이아린 작가의 공식 홈페이지 — 자연(숲·바다·돌·바람)을 통해 삶의 균형과 우주를 이야기하는 사진 예술 작업',
    ogImage:     'https://ariniq.com/images/og-cover.jpg',
    twitterHandle: '@arinlee_photo',
    locale:      'ko_KR',
    themeColor:  '#c9a876'
  }
};

// ============================================================
// 활성 상태 로그 (개발용)
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  const c = window.ARINIQ_CONFIG;
  const active = [
    c.firebase.enabled && '🔥 Firebase',
    c.aiDocent.enabled && '🎧 AI Docent (' + c.aiDocent.provider + ')',
    c.vision.enabled && '👁 Vision (' + c.vision.provider + ')',
    c.payment.enabled && '💳 Payment (' + c.payment.provider + ')',
    c.analytics.ga4.enabled && '📊 GA4',
    c.analytics.gtm.enabled && '🏷️ GTM'
  ].filter(Boolean);
  if (active.length) {
    console.log('%c ARINIQ v8 · Production Services Active ', 'background:#c9a876;color:#fff;padding:4px 10px;border-radius:4px;font-weight:bold;');
    active.forEach(a => console.log('  ✅ ' + a));
  } else {
    console.log('%c ARINIQ v8 · Demo Mode (all services local) ', 'background:#9a7f52;color:#fff;padding:4px 10px;border-radius:4px;');
    console.log('  💡 js/config.js 에서 각 서비스를 활성화하세요.');
  }
});
