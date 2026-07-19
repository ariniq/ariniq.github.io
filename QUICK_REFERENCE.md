# 📌 ARINIQ 운영 퀵 레퍼런스

**출력해서 책상 옆에 두고 매일 참고하세요.**

---

## 🌅 매일 (5분)

```
□ 원챗 알림 확인
□ 사이트 접속 5초 이내 로드 확인
□ Netlify Deploy 정상 여부
□ Sentry 에러 없음 확인
```

## 📅 매주 (30분)

```
□ GA4 주간 리포트
□ 원챗 대화 로그 분석
□ 문의 전체 답변 (48h 원칙)
□ SNS 게시 1건 이상
□ 방명록 신규 확인
```

## 🗓️ 매월 (2시간)

```
□ 월간 KPI 리포트 작성
□ Firestore 백업 실행
□ 청구서 확인 (Netlify · Firebase · OpenAI)
□ npm outdated 확인
□ Google Search Console 색인 요청
□ 다음 달 콘텐츠 캘린더
```

---

## 🚨 긴급 대응 원페이저

### 🔴 사이트 다운
```
1. Netlify Dashboard → Deploys
2. 마지막 성공 배포 → "Publish deploy"
3. 소셜에 "점검 중" 공지
4. 원인 파악 → 수정 → 재배포
```

### 🔴 데이터 손실
```
1. Firestore Rules → 쓰기 금지 배포
   allow write: if false;
2. gcloud firestore import gs://ariniq-backup/[날짜]
3. 사용자 공지
```

### 🔴 결제 사고
```
1. 아임포트 콘솔 → 취소
2. 카드사 신고 (1시간)
3. 관련자 대응 (24시간)
4. 3D Secure 활성화
```

### 🔴 저작권 침해
```
1. 스크린샷 · URL 캡처
2. 정중한 중단 요청
3. ADAGP Paris 신고
4. 필요 시 법률 자문
```

---

## 💰 결제 · 세금 캘린더

```
매월 15일: 아임포트 1차 정산
매월 말일: 아임포트 2차 정산
매월 25일: 세금계산서 발행
매분기 25일: 부가세 신고
연 5월: 종합소득세 신고
```

---

## 🎨 콘텐츠 등록 SOP (15분)

```
1. Admin → ➕ 새 작품
2. 이미지 준비: 2000px 이상, WebP 권장
3. 필수 입력:
   - 작품명 (규칙: "시리즈 이름 No.N")
   - 시리즈 · 연도 · 크기 · 상태
   - 이미지 업로드
4. 🤖 AI 도슨트 생성 → 검토 → 저장
5. 5개국어 도슨트 순차 생성
6. Gallery에서 표시 확인
7. Instagram 게시 (선택)
```

---

## 📊 KPI 목표 (요약)

### 3개월 목표
- MAU: 1,000
- 뉴스레터: 500
- 판매: 2점/월
- 콘텐츠: 50점

### 1년 목표
- MAU: 10,000
- 뉴스레터: 5,000
- VIP 컬렉터: 50
- 판매: 15점/월
- 콘텐츠: 200점

---

## 🔧 자주 쓰는 명령어

```bash
# 로컬 실행
bash start.sh

# 배포
bash deploy.sh

# 문법 검증
npm run check

# Firebase Rules 배포
firebase deploy --only firestore:rules,storage:rules

# 백업
gcloud firestore export gs://ariniq-backup/$(date +%Y%m%d)

# 로그 확인
netlify functions:log ai-docent
```

---

## 🌐 자주 접속하는 URL

- **관리**: https://ariniq.com/#gallery (Admin 로그인)
- **Netlify**: https://app.netlify.com/
- **Firebase**: https://console.firebase.google.com/
- **OpenAI 사용량**: https://platform.openai.com/usage
- **아임포트**: https://admin.portone.io/
- **GA4**: https://analytics.google.com/
- **Search Console**: https://search.google.com/search-console/
- **PageSpeed**: https://pagespeed.web.dev/

---

## 📞 긴급 연락처

```
Netlify Status:  https://www.netlifystatus.com/
Firebase Status: https://status.firebase.google.com/
OpenAI Status:   https://status.openai.com/
아임포트:         1670-5176
저작권위원회:      1800-5455
개인정보위원회:    118
```

---

**출력 후 관리자 데스크에 부착 권장** 🌿
