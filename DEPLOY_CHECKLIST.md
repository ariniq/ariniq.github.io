# 🚀 ARINIQ v9 배포 체크리스트

**출력해서 하나씩 체크하며 진행하세요.**

---

## 📌 PHASE 1: 로컬 준비 (10분)

### ☐ 1-1. Node.js 설치 확인
```bash
node -v    # v18 이상 필요
npm -v
```
설치 없으면 → https://nodejs.org/ (LTS 다운로드)

### ☐ 1-2. 프로젝트 압축 해제 & 로컬 테스트
```bash
unzip ariniq_new_v9.zip
cd ariniq_new
bash start.sh          # macOS/Linux
# 또는 Windows에서: start.bat 더블클릭
```
✅ `http://localhost:8000` 정상 로드 확인

### ☐ 1-3. 문법 검증
```bash
npm run check
```
✅ 모든 JS 파일 `✓` 확인

---

## 📌 PHASE 2: Firebase 프로젝트 (15분)

### ☐ 2-1. Firebase 콘솔 접속
https://console.firebase.google.com/

### ☐ 2-2. 새 프로젝트 생성
- 프로젝트 이름: `ariniq-production` (예시)
- Google Analytics 사용 여부 선택
- 리전: **asia-northeast3 (서울)** 권장

### ☐ 2-3. 웹 앱 등록
- 프로젝트 개요 → `</>` 아이콘
- 앱 닉네임: `ARINIQ Web`
- **firebaseConfig 객체 복사** 후 안전한 곳에 붙여넣기

### ☐ 2-4. Authentication 활성화
- 좌측 메뉴 → Authentication → Get Started
- Sign-in method 탭 →
  - ☐ Email/Password 활성화
  - ☐ Google 활성화 (선택)
  - ☐ Anonymous 활성화 (게스트 로그인용)

### ☐ 2-5. Firestore Database 생성
- 좌측 메뉴 → Firestore Database → 데이터베이스 만들기
- **프로덕션 모드** 선택
- 위치: `asia-northeast3`

### ☐ 2-6. Firebase Storage 활성화
- 좌측 메뉴 → Storage → 시작하기
- 프로덕션 모드 선택
- 위치: `asia-northeast3`

### ☐ 2-7. Firebase CLI로 Rules 배포
```bash
npm install -g firebase-tools
firebase login
firebase use --add    # 방금 만든 프로젝트 선택
firebase deploy --only firestore:rules,storage:rules
```

---

## 📌 PHASE 3: API 키 준비 (10분)

### ☐ 3-1. OpenAI API Key
- https://platform.openai.com/api-keys
- Create new secret key → **안전한 곳에 저장**
- 결제 카드 등록 필요 (사용량 과금)

### ☐ 3-2. 아임포트 (한국 결제)
- https://portone.io/ 가입
- 관리자 콘솔 → 결제연동:
  - **가맹점 식별코드** 복사 (imp00000000)
  - **REST API Key** 발급
  - **REST API Secret** 발급
- PG사 계약 (KG이니시스 / 나이스페이 등)

### ☐ 3-3. Google Analytics 4 (선택)
- https://analytics.google.com/
- 새 속성 만들기 → 데이터 스트림 → 웹
- **측정 ID (G-XXXXXXXXXX)** 복사

---

## 📌 PHASE 4: Git 저장소 (5분)

### ☐ 4-1. GitHub 저장소 생성
- https://github.com/new
- 이름: `ariniq-web`
- **Private** 선택 (API 키 노출 방지)

### ☐ 4-2. Git 초기화 & 푸시
```bash
cd ariniq_new
git init
git add .
git commit -m "🎉 Initial commit - ARINIQ v9"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ariniq-web.git
git push -u origin main
```
✅ .env는 .gitignore에 포함되어 있으므로 안전

---

## 📌 PHASE 5: Netlify 배포 (10분)

### ☐ 5-1. Netlify 회원가입 & 로그인
https://app.netlify.com/signup (GitHub 연동 권장)

### ☐ 5-2. 방법 A: CLI 배포 (권장)
```bash
npm install -g netlify-cli
netlify login
netlify init      # 사이트 생성 & GitHub 연동
netlify deploy --prod
```

### ☐ 5-3. 방법 B: 웹 UI 배포
- Netlify Dashboard → Add new site → Import from Git
- GitHub 리포지토리 선택 → Deploy

### ☐ 5-4. 환경변수 등록
- Site Settings → Environment variables → Add variable
- 필수:
  - ☐ `OPENAI_API_KEY = sk-xxxxxxxxxxxxx`
  - ☐ `IAMPORT_KEY = 0000000000000000`
  - ☐ `IAMPORT_SECRET = xxxxxxxxxxxxxxxxx`
- 선택:
  - ☐ `CLAUDE_API_KEY`
  - ☐ `STRIPE_SECRET_KEY`
  - ☐ `SENTRY_DSN`

### ☐ 5-5. 재배포
```bash
netlify deploy --prod
```
✅ 배포 URL 접속하여 정상 동작 확인

---

## 📌 PHASE 6: 커스텀 도메인 (15분)

### ☐ 6-1. 도메인 소유 확인
- Netlify Dashboard → Domain settings → Add custom domain
- `ariniq.com` 입력

### ☐ 6-2. DNS 설정 (도메인 등록업체에서)
- **가비아/카페24/후이즈** 등 → DNS 관리
- 다음 중 택 1:

**옵션 A: Netlify DNS 사용 (권장)**
- 네임서버를 Netlify가 지정한 4개로 변경

**옵션 B: 기존 DNS 유지**
- A 레코드: `@` → `75.2.60.5`
- CNAME 레코드: `www` → `[사이트-이름].netlify.app`

### ☐ 6-3. HTTPS 인증서 자동 발급 대기 (10-30분)
- Netlify Dashboard → Domain settings → HTTPS
- ✅ `Certificate Auto-Renewal` 확인

---

## 📌 PHASE 7: Setup Wizard로 서비스 활성화 (5분)

### ☐ 7-1. 배포 사이트 접속
`https://ariniq.com`

### ☐ 7-2. 관리자 로그인
- Gallery 섹션 → **⚙️ Admin** → 비밀번호 `ariniq2026`
- 🚨 **비밀번호 즉시 변경 권장** (`js/gallery-admin.js` 내 하드코딩)

### ☐ 7-3. Setup Wizard 실행
- Admin 툴바 → **⚙️ 설정** 버튼

### ☐ 7-4. 각 서비스 설정
- ☐ **Step 1 Firebase**: firebaseConfig 6개 값 입력 → 🔍 연결 테스트 → ✅
- ☐ **Step 2 AI Docent**: Proxy 방식 선택 + OpenAI Key(직접 호출 안 하려면 비워둠)
- ☐ **Step 3 Vision**: Proxy 방식 선택
- ☐ **Step 4 결제**: 아임포트 가맹점 식별코드 + PG사 선택
- ☐ **Step 5 Analytics**: GA4 측정 ID

### ☐ 7-5. 저장 → 자동 새로고침
- ✅ 헤더 오른쪽 하단 콘솔에 `Production Services Active` 확인

---

## 📌 PHASE 8: SEO & Analytics (10분)

### ☐ 8-1. Google Search Console 등록
- https://search.google.com/search-console/
- 속성 추가 → `https://ariniq.com`
- HTML 태그 인증 (index.html의 `<head>`에 추가)
- Sitemap 제출: `https://ariniq.com/sitemap.xml`

### ☐ 8-2. Naver 웹마스터도구
- https://searchadvisor.naver.com/
- 사이트 등록 → 사이트맵 제출

### ☐ 8-3. OG 커버 이미지 업로드
- `1200×630px` JPG 이미지 준비
- `/images/og-cover.jpg` 경로에 업로드
- 대안: 이미지 URL을 index.html의 `og:image` 메타로 교체

### ☐ 8-4. 페이지 속도 측정
- https://pagespeed.web.dev/
- 목표: **90+ 점수**
- 미달 시 이미지 압축 (TinyPNG, Squoosh)

---

## 📌 PHASE 9: 실전 테스트 (15분)

### ☐ 9-1. 사용자 여정 테스트
- ☐ 홈 → 스크롤 시 각 섹션 정상 로드
- ☐ 5개국어 언어 스위처 정상 동작
- ☐ Gallery → 필터 → 작품 클릭 → 상세 모달
- ☐ 원챗동행 챗봇 열기 → 응답 확인
- ☐ 게스트/이메일 로그인 → 방명록 작성
- ☐ VIP 신청 폼 제출

### ☐ 9-2. 관리자 기능 테스트
- ☐ 새 작품 등록 → Live AI 도슨트 생성
- ☐ 대량 업로드 (3-5개 이미지) 정상 처리
- ☐ 통계 차트 렌더링
- ☐ PDF 카탈로그 생성 & 다운로드
- ☐ Extension AI 분석 (실제 이미지)

### ☐ 9-3. 결제 소액 테스트
- ☐ 100원 카드 결제 → 서버 검증 → 완료 알림 수신

### ☐ 9-4. PWA 설치 테스트
- ☐ Chrome/Safari에서 "홈 화면에 추가"
- ☐ 오프라인 상태에서 접속 → 캐시된 페이지 표시

### ☐ 9-5. 모바일 테스트
- ☐ iPhone Safari, Android Chrome 정상 동작
- ☐ 반응형 레이아웃 확인

---

## 📌 PHASE 10: 런칭 (5분)

### ☐ 10-1. 관리자 비밀번호 변경
- `js/gallery-admin.js` 에서 `ariniq2026` 검색 → 강력한 비밀번호로 교체 → 재배포

### ☐ 10-2. 실제 콘텐츠 등록
- ☐ 대표 작품 8-12점 업로드
- ☐ 각 작품에 AI 도슨트 생성 & 검토
- ☐ VIP 뷰잉룸 큐레이션 3점

### ☐ 10-3. 소셜 미디어 공유
- ☐ Instagram · Facebook · Threads 프로필에 링크
- ☐ 첫 게시물 작성 (Open Graph 미리보기 확인)

### ☐ 10-4. 실사용자 초대
- ☐ 지인/컬렉터 5-10명에게 링크 공유
- ☐ 피드백 수집 → 개선

---

## 🎉 완료!

배포에 문제가 발생하면:
1. **Netlify Deploy Log** 확인
2. **Firebase Console → Functions 로그** 확인
3. **브라우저 개발자 도구 (F12) → Console** 확인

문제 해결 안 될 때: `DEPLOY.md` 상세 매뉴얼 참고

**축하합니다! ARINIQ가 온라인에 살아 숨쉬기 시작했습니다. 🌿**
