# ARINIQ v8 · 실전 배포 가이드

이 문서는 데모 모드에서 **실제 서비스 활성화**까지의 6단계 배포 방법을 설명합니다.

---

## 🚀 5분 요약 (Netlify 원클릭)

```bash
# 1. 저장소에서 Netlify로 배포
npx netlify-cli deploy --prod

# 2. Netlify Dashboard → Environment variables 에 아래 추가:
#    OPENAI_API_KEY, IAMPORT_KEY, IAMPORT_SECRET

# 3. js/config.js 에서 원하는 서비스 enabled: true 로 변경 후 재배포
```

---

## 1️⃣ Firebase 활성화 (Auth · Firestore · Storage)

### A. Firebase 프로젝트 생성
1. https://console.firebase.google.com/ → **프로젝트 추가**
2. 프로젝트 이름: `ariniq-production` (예시)
3. Google Analytics 사용 여부 선택 → 프로젝트 생성

### B. 웹 앱 등록
1. 프로젝트 개요 → **웹(</>)** 아이콘 클릭
2. 앱 닉네임: `ARINIQ Web`
3. **Firebase SDK 설정** 화면에서 `firebaseConfig` 객체를 복사

### C. 서비스 활성화
- **Authentication** → Sign-in method → Email/Password + Google 활성화
- **Firestore Database** → 프로덕션 모드로 시작 (아시아-northeast3 서울 권장)
- **Storage** → 시작하기

### D. Firestore Rules 배포
```javascript
// firestore.rules
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /artworks/{doc} {
      allow read: if true;
      allow write: if request.auth != null &&
                     request.auth.uid == resource.data.owner;
    }
    match /guestbook/{doc} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update, delete: if false;
    }
    match /users/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

### E. `js/config.js` 수정
```javascript
firebase: {
  enabled: true,           // ← 여기 변경
  config: {
    apiKey: "AIzaSy...",   // ← Firebase 콘솔에서 복사한 값
    authDomain: "ariniq-production.firebaseapp.com",
    projectId: "ariniq-production",
    storageBucket: "ariniq-production.appspot.com",
    messagingSenderId: "1234567890",
    appId: "1:1234567890:web:abcdef123456"
  }
}
```

---

## 2️⃣ AI Docent 활성화 (OpenAI GPT-4)

### A. OpenAI API 키 발급
1. https://platform.openai.com/api-keys → **Create new secret key**
2. 키를 안전한 곳에 저장 (한 번만 표시됨)

### B. 배포 방식 선택

**🟢 방식 1: 서버리스 프록시 (권장 · 프로덕션)**
1. Netlify Dashboard → Site Settings → **Environment variables** 추가:
   ```
   OPENAI_API_KEY = sk-xxxxxxxxxxxxxxxxxxxxx
   ```
2. `js/config.js`:
   ```javascript
   aiDocent: {
     enabled: true,
     provider: 'proxy',
     proxyEndpoint: '/api/ai-docent'   // netlify.toml 이 라우팅
   }
   ```
3. `netlify/functions/ai-docent.js` 는 이미 준비됨 → 자동 배포됨

**🟡 방식 2: 직접 호출 (개발 · 데모용, 프로덕션 절대 금지)**
```javascript
aiDocent: {
  enabled: true,
  provider: 'openai',
  openai: {
    apiKey: 'sk-xxxxxxxxxxxxxxxx',    // ⚠️ 프론트엔드 노출!
    model: 'gpt-4-turbo-preview'
  }
}
```

---

## 3️⃣ Vision API 활성화 (Extension 이미지 분석)

동일하게 서버리스 프록시 권장:

1. `OPENAI_API_KEY` 환경변수 재사용 (GPT-4V가 GPT-4와 같은 키 사용)
2. `js/config.js`:
   ```javascript
   vision: {
     enabled: true,
     provider: 'proxy',
     proxyEndpoint: '/api/vision-analyze'
   }
   ```
3. `netlify/functions/vision-analyze.js` 이미 준비됨

---

## 4️⃣ 결제 게이트웨이 (아임포트 국내 결제)

### A. 아임포트 회원가입
1. https://portone.io/ (구 아임포트) → 회원가입
2. 관리자 콘솔에서:
   - **가맹점 식별코드** (imp00000000) 복사
   - **REST API Key** & **REST API Secret** 발급
   - PG사 계약 (KG이니시스 / 나이스페이 / 토스페이먼츠 중 택 1)

### B. 환경변수 설정 (Netlify)
```
IAMPORT_KEY = 0000000000000000
IAMPORT_SECRET = xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### C. `js/config.js`:
```javascript
payment: {
  enabled: true,
  provider: 'iamport',
  iamport: {
    merchantCode: 'imp12345678',   // ← 가맹점 식별코드
    pg: 'html5_inicis'             // 계약한 PG사
  },
  verifyEndpoint: '/api/payment/verify'
}
```

### D. Stripe (글로벌) 대안
```javascript
payment: {
  enabled: true,
  provider: 'stripe',
  stripe: {
    publishableKey: 'pk_live_xxxxxxxxx'
  }
}
```
Stripe는 별도 Checkout Session 서버리스 함수를 추가로 작성해야 합니다.

---

## 5️⃣ Netlify / Vercel 배포

### 🅰 Netlify (권장, 서버리스 함수 포함)

```bash
# 1) Netlify CLI 설치
npm install -g netlify-cli

# 2) 프로젝트 폴더에서
cd ariniq_new
netlify login
netlify init          # 새 사이트 생성
netlify deploy        # 미리보기 배포
netlify deploy --prod # 프로덕션 배포

# 3) 커스텀 도메인 연결
#    Netlify Dashboard → Domain settings → Add custom domain
#    → ariniq.com (DNS A 레코드 or CNAME 설정)
```

또는 **Git 연동 자동 배포**:
1. GitHub에 프로젝트 push
2. Netlify Dashboard → New site from Git → 리포지토리 선택
3. Build settings: `netlify.toml` 자동 인식 → Deploy

### 🅱 Vercel

```bash
npm install -g vercel
cd ariniq_new
vercel                # 미리보기
vercel --prod         # 프로덕션
```

`vercel.json` 이미 준비되어 있음. 서버리스 함수는 `netlify/functions/*.js` → `api/*.js` 로 이동 후 사용.

### 🅲 자체 호스팅 (Cafe24, AWS 등)

- 정적 파일만: `index.html`, `css/`, `js/`, `images/`, `sitemap.xml`, `robots.txt` 만 업로드
- 서버리스 함수는 별도 서버(Node.js Express 등)에서 구현 필요
- AI Docent / Vision / Payment 검증은 자체 서버에서 프록시

---

## 6️⃣ SEO 최적화 (이미 완료)

이미 index.html에 포함된 항목:
- ✅ `<title>`, `<meta description>`, `<meta keywords>`
- ✅ Open Graph (Facebook, Kakao)
- ✅ Twitter Card
- ✅ hreflang (KO/EN/CN/FR/JP)
- ✅ Canonical URL
- ✅ JSON-LD 구조화 데이터 (Person + WebSite)
- ✅ Favicon (SVG inline)
- ✅ `sitemap.xml`
- ✅ `robots.txt`

### 배포 후 필수 작업
1. **Google Search Console** 등록 & sitemap 제출
2. **Naver 웹마스터도구** 등록
3. **Bing Webmaster Tools** 등록
4. `images/og-cover.jpg` (1200×630) 실제 이미지 업로드
5. **PageSpeed Insights** 로 성능 측정 → 이미지 최적화

### Analytics 활성화
`js/config.js` 에서:
```javascript
analytics: {
  ga4:      { enabled: true, measurementId: 'G-XXXXXXXXXX' },
  gtm:      { enabled: true, containerId:   'GTM-XXXXXXX' },
  hotjar:   { enabled: true, siteId:        '3456789' },
  kakaoPix: { enabled: true, pixelId:       '1234567890123456' },
  facebook: { enabled: true, pixelId:       '123456789012345' },
  sentry:   { enabled: true, dsn: 'https://xxx@sentry.io/123' }
}
```

---

## 📋 배포 체크리스트

| # | 항목 | 완료 |
|---|------|------|
| 1 | Firebase 프로젝트 생성 & config 교체 | ☐ |
| 2 | Firestore Rules 배포 | ☐ |
| 3 | Netlify 사이트 연결 | ☐ |
| 4 | 환경변수 6개 등록 (OPENAI · IAMPORT ×2) | ☐ |
| 5 | config.js 6개 서비스 enabled: true | ☐ |
| 6 | 커스텀 도메인 ariniq.com 연결 | ☐ |
| 7 | HTTPS 인증서 자동 발급 확인 | ☐ |
| 8 | OG 커버 이미지 업로드 | ☐ |
| 9 | Google Search Console 등록 | ☐ |
| 10 | Naver 웹마스터도구 등록 | ☐ |
| 11 | PageSpeed 90+ 달성 | ☐ |
| 12 | 실제 결제 테스트 (100원 결제) | ☐ |

---

## 🆘 문제 해결

**Q. Firebase가 데모 모드로 유지됩니다**
→ config.js의 apiKey 값이 `YOUR_API_KEY_HERE` 인지 확인. 실제 값으로 교체.

**Q. AI Docent가 로컬 KB로 나옵니다**
→ 브라우저 콘솔에서 `ARINIQ_CONFIG.aiDocent.enabled` 확인. `/api/ai-docent` 응답 확인.

**Q. Netlify 함수가 404 반환**
→ `netlify.toml`의 functions 경로 확인. `netlify dev` 로 로컬 테스트.

**Q. CORS 오류**
→ 각 서버리스 함수의 CORS 헤더 확인. 도메인이 여러 개면 origin 화이트리스트 추가.
