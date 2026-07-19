/* ==========================================================
   ARINIQ — 원챗동행 통합 스크립트
   ========================================================== */

// ---------- 헤더 스크롤 효과 ----------
const header = document.getElementById('site-header');
window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    header.style.padding = '12px 5%';
    header.style.boxShadow = '0 4px 20px rgba(154,127,82,0.08)';
  } else {
    header.style.padding = '18px 5%';
    header.style.boxShadow = 'none';
  }
});

// ---------- 모바일 메뉴 ----------
function toggleMenu() {
  header.classList.toggle('menu-open');
}

// ---------- 갤러리 필터 ----------
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    document.querySelectorAll('.artwork-card').forEach(card => {
      if (filter === 'all' || card.dataset.cat === filter) {
        card.style.display = '';
        card.style.animation = 'fadeUp .4s ease-out';
      } else {
        card.style.display = 'none';
      }
    });
  });
});

// ---------- 원챗동행 챗봇 ----------
const chatWindow = document.getElementById('onechat-window');
const chatBody = document.getElementById('chat-body');
const chatInput = document.getElementById('chat-input');
const chatBubble = document.getElementById('onechat-bubble');

function toggleChat() {
  chatWindow.classList.toggle('active');
  if (chatWindow.classList.contains('active')) {
    chatBubble.style.display = 'none';
    setTimeout(() => chatInput.focus(), 300);
  } else {
    chatBubble.style.display = 'flex';
  }
}

function addMessage(text, sender = 'bot') {
  const msg = document.createElement('div');
  msg.className = `chat-msg ${sender}`;
  msg.innerHTML = sender === 'bot'
    ? `<div class="msg-avatar">A</div><div class="msg-bubble">${text}</div>`
    : `<div class="msg-bubble">${text}</div>`;
  chatBody.appendChild(msg);
  chatBody.scrollTop = chatBody.scrollHeight;
}

// AI 응답 데이터베이스 (아리니크 컨텍스트 기반)
const responses = {
  '아리니크': `<strong>아리니크(ARINIQ)</strong>는 이아린 작가님의 예술 세계 이름입니다 🌿<br><br>
    "아린스럽게, 아린이가 남기는 이야기"라는 의미로,<br>
    <em>축적 · 소멸 · 공존 · 순환</em>이라는 자연의 속성을 <br>
    <strong>숲(FOREST) · 바다(OCEAN) · 돌(STONE) · 바람(WIND)</strong> 네 시리즈로 담아냅니다.<br><br>
    편집 없는 사진 한 컷 위에 오랜 시간을 겹쳐, 삶의 균형과 우주를 이야기합니다.`,

  '숲': `🌲 <strong>FOREST — 숲의 안부를 묻는다</strong><br><br>
    이아린 작가의 <strong>첫 정식 시리즈</strong>. 2019년 한 해에만 6회의 집중 개인전이 이어졌습니다:<br>
    ▪ 2019.03 이중섭갤러리 · 초대전<br>
    ▪ 2019.04 비움갤러리 · 초대전<br>
    ▪ 2019.06 소월갤러리 · 초대전<br>
    ▪ 2019.07 마다가스카르 · <em>공모초대전 수상</em><br>
    ▪ 2019.08 도봉구청갤러리 · 초대전<br>
    ▪ 2019.10 서산 여미갤러리 · 초대전<br><br>
    햇살의 양분으로 잉태된 새 생명처럼, <em>상생하는 방법</em>을 고민합니다.<br>
    한지 위에 수천 장의 숲 사진을 겹쳐 <strong>모든 생명이 서로에게 건네는 안부</strong>를 담았습니다.<br>
    소장 가능 작품과 가격은 이어서 안내해드리겠습니다.`,

  '바다': `🌊 <strong>OCEAN — 나를 비추고 바다를 담고 닮는다</strong><br><br>
    이아린 작가가 <strong>2020~2021 두 해에 걸쳐 집중</strong>한 시리즈:<br>
    ▪ 2020.03 CICA미술관 · 미술관 초대전<br>
    ▪ 2020.11 인사아트프라자 · 개인전<br>
    ▪ 2021.06 혜화아트센터 · 개인전<br>
    ▪ <strong>2021.09 교보생명빌딩 광화문 랜드마크 대형 개인전</strong><br>
    ▪ 2026.03 서울아트쇼 [OCEAN] 출품<br><br>
    바다는 이중을 품습니다 — <em>생명력과 오염</em>, <em>심연과 표면</em>, <em>거절과 수용</em>.<br>
    수백 장의 바다 사진이 한지 위에 겹쳐지면 <strong>관람객 자신을 비추는 거울</strong>이 됩니다.`,

  '돌': `🪨 <strong>STONE — 존재만으로 충분하다</strong><br><br>
    생의 철학이 가장 <strong>단단하게 굳은 시리즈</strong>:<br>
    ▪ <strong>2023.07 인사 마루아트센터 · 플래그십 개인전</strong><br>
    ▪ 2023.11 대전 전민복합문화센터 · 지방 개인전<br><br>
    숲에서 낙엽이 바다로 흘러가고, 바다에서 모래가 되어 다시 <strong>돌로 굳는 순환</strong>이 이 시리즈의 서사입니다.<br>
    한지 위에 수백 장의 돌 사진을 겹치면서 생기는 <em>질감과 무게</em>는 예술보다 <strong>물질 그 자체에 가깝습니다</strong>.<br>
    "나라는 존재의 본질"을 물질로 구현한 결과입니다.`,

  '바람': `💨 <strong>WIND — 바람 결이고 싶다</strong><br><br>
    이아린 작가의 가장 <strong>은은하고 따뜻한 시리즈</strong>:<br>
    ▪ 2024.04 갤러리 아트불 청담 · 개인전<br>
    ▪ <strong>2026 가을 · 대형 개인전 준비 중</strong><br><br>
    솔다이 지나가고 나면 보이지 않지만, 그 결은 이미 마음에 남은 뒤입니다.<br>
    눈에 보이지 않는 바람을 사진으로 담는 이 작업은 <em>보이지 않는 생의 결</em>을 가시화하는 시도입니다.<br>
    2026년 가을 오프닝에는 <strong>Private Viewing Room 회원이 먼저 초대</strong>됩니다.`,

  '구매': `🎨 <strong>작품 소장 안내</strong><br><br>
    아리니크 작품은 <strong>Archival Pigment Print</strong>로 제작되며,<br>
    모든 작품에 작가 친필 서명 <em>보증서(Certificate)</em>가 함께 제공됩니다.<br><br>
    ▪ 가격 문의: 사이즈·에디션에 따라 상이<br>
    ▪ 결제: 안전 결제 시스템 + 계약서 발행<br>
    ▪ 배송: 국내 무료 액자 배송 / 해외 별도 문의<br><br>
    어떤 작품이 마음에 드셨나요?`,

  '전시': `📅 <strong>전시 일정 안내</strong><br><br>
    ▪ <strong>2026 가을</strong> — 「WIND — 바람 결이고 싶다」 개인전 (서울)<br>
    ▪ 2025.10 — 「자연, 그리고 균형」 그룹전 (부산)<br>
    ▪ 2024.11 — 「OCEAN」 개인전 (성료)<br><br>
    상세 일정과 오프닝 초대 안내를 원하시면 이메일을 남겨주세요.<br>
    작가님이 직접 큐레이션한 오프닝 리셉션도 준비 중입니다.`,

  'VIP': `🌟 <strong>Private Viewing Room 안내</strong><br><br>
    VIP 뷰잉룸은 <em>초대제 비공개 공간</em>입니다.<br>
    현재 <strong>8개국 127명</strong>의 회원이 동행중이세요.<br><br>
    ◆ <strong>3단계 멤버십 티어</strong><br>
    • Bronze Circle (1점~): 신작 프리뷰 · 보증서 발행<br>
    • Silver Circle (3점~): 아틀리에 초대 · 공간 자문<br>
    • Gold Circle (7점~): 커미션 · VIP 만찬 · 재판매 지원<br><br>
    ◆ <strong>8가지 특권</strong><br>
    우선구매권 · 친필서명 보증서 · 아틀리에 초대<br>
    공간 컨설팅 · 24/7 컨시어지 서비스 등<br><br>
    ◆ <strong>신청 프로세스</strong><br>
    ① 신청서 제출 → ② 취향 인터뷰 → ③ 승인 · 초대장 → ④ 뷰잉룸 오픈<br><br>
    ▶ <strong>바로 신청하기</strong>: 페이지 중간의 신청서를 작성해주세요.<br>
    ▶ 또는 이 방이 바로 있으니, 성함·연락처·관심 시리즈를 알려주세요.`,

  '뷰잉룸': `🌟 <strong>Private Viewing Room</strong>은 아리니크의 진짜 세계가 담긴 공간입니다.<br><br>
    공개 갤러리에서는 볼 수 없는 <em>미공개 신작과 아카이브 작품</em>을<br>
    오직 회원님에게만 보여드립니다.<br><br>
    ▪ 43점의 Private Works<br>
    ▪ 3단계 Circle 멤버십<br>
    ▪ 8가지 회원 전용 혜택<br><br>
    페이지에 있는 신청서를 작성하시면 3~5일 이내 담당 큐레이터가 연락드립니다.<br>
    승인율은 약 60% 수준이며, <em>자산보다 작품에 대한 진심</em>을 먼저 봅니다.`,

  'Bronze': `◆ <strong>Bronze Circle</strong><br><br>
    아리니크의 세계에 첫발을 들이는 컬렉터를 위한 티어입니다.<br><br>
    ▪ Private Viewing Room 접근권<br>
    ▪ 신작 프리뷰 (공개 30일 전)<br>
    ▪ 친필 보증서 발행<br>
    ▪ 원챗동행 우선 응대<br><br>
    최소 소장 조건: <strong>1점 이상</strong><br><br>
    신청을 원하시면 페이지의 신청서를 작성해주세요. 희망 티어가 자동으로 Bronze로 설정됩니다.`,

  'Silver': `◆◆ <strong>Silver Circle</strong> <em>— 가장 많이 선택하시는 티어</em><br><br>
    지속적인 컬렉션을 이어가는 애호가가 되시는 단계입니다.<br><br>
    ▪ Bronze 전 혜택 포함<br>
    ▪ 신작 프리뷰 (공개 60일 전)<br>
    ▪ 아틀리에 초대 (연 1회)<br>
    ▪ 오프닝 리셉션 2인 초대<br>
    ▪ 공간 큐레이션 자문 서비스<br><br>
    최소 소장 조건: <strong>3점 이상</strong><br><br>
    Silver 신청을 원하시면 페이지의 신청서를 작성해주세요.`,

  'Gold': `◆◆◆ <strong>Gold Circle</strong> <em>— 가장 가까운 동행자</em><br><br>
    아리니크의 예술 여정을 함께 걸는 가장 진지한 관계입니다.<br><br>
    ▪ Silver 전 혜택 포함<br>
    ▪ 커미션 워크 우선 배정<br>
    ▪ 아틀리에 초대 (연 2회)<br>
    ▪ VIP 만찬 · 작가와의 대화<br>
    ▪ 프리미엄 배송·설치·복원<br>
    ▪ 재판매 자문 지원<br><br>
    최소 소장 조건: <strong>7점 이상 또는 작가 초청</strong><br><br>
    Gold Circle은 작가님이 직접 심사한다는 점을 참고해 주세요. 상세한 신청은 원챗을 통해 구체적으로 안내드릴 수 있습니다.`,

  '멤버십': `👑 <strong>Circle 멤버십 안내</strong><br><br>
    ◆ <strong>Bronze</strong> — 소장 1점~ · 입문 멤버십<br>
    ◆◆ <strong>Silver</strong> — 소장 3점~ · 아틀리에 초대<br>
    ◆◆◆ <strong>Gold</strong> — 소장 7점~ · 커미션·재판매<br><br>
    별도 회비는 없으며, <em>컬렉션 이력으로 유지되는 관계 중심</em>입니다.<br>
    오래된 소장이 있으시면 자연스럽게 상향 조정됩니다.`,

  '신청': `✨ <strong>Private Viewing Room 신청 안내</strong><br><br>
    아래 정보를 알려주시면 신청을 도와드릴게요:<br><br>
    ① 성함<br>
    ② 연락처 (휴대폰)<br>
    ③ 이메일<br>
    ④ 희망 티어 (Bronze / Silver / Gold)<br>
    ⑤ 관심 시리즈 (Forest / Ocean / Stone / Wind)<br>
    ⑥ 예산 범위 (선택)<br>
    ⑦ 설치 공간<br><br>
    또는 페이지의 <strong>신청서 폼</strong>을 직접 작성하셔도 됩니다.<br>
    승인율은 약 <strong>60%</strong>이며, 3~5일 이내 결과 안내드립니다.`,

  '방명록': `📖 <strong>방명록 남기기</strong><br><br>
    "우린 모두가 다르기에 똑같이 건네지만<br>
    돌아온 대답은 상상할 수 없다."<br><br>
    작가님은 방명록을 가까이 두고 보고 또 봅니다.<br>
    어떤 이야기든 편하게 남겨주세요.<br>
    작품 관람 후 느낀 감정, 떠오른 기억, 궁금한 것 무엇이든 좋습니다.`,

  '제휴': `🤝 <strong>제휴 · 협업 문의</strong><br><br>
    아리니크는 다음과 같은 협업을 환영합니다:<br><br>
    ▪ 갤러리 전시 제안<br>
    ▪ 매체·잡지 인터뷰<br>
    ▪ 브랜드 콜라보 (호텔·공간·라이프스타일)<br>
    ▪ 아트 상품 라이선싱<br><br>
    소속·제안 내용을 간단히 알려주시면 담당자가 연락드립니다.`,

  '작가': `👤 <strong>이아린(ARIN LEE) 작가</strong><br><br>
    "자연과 인간이 치유되는 작품을 하는 아린."<br><br>
    ◆ <strong>아리니크(ARINIQ) 기법 창안자</strong><br>
    ◆ 고려대학교 국제미술전문가 최고위 과정 수료<br>
    ◆ (사)한지산업기술발전진흥회 <strong>한지 1호 작가</strong> 선정<br>
    ◆ ADAGP Paris에 100+ 원작 IP 국제 등록<br>
    ◆ 2026 파리 루버르 <em>Artist of the Year</em> 수상<br>
    ◆ 2024 대한민국 인물 대상 문화예술 부문<br><br>
    필요하신 정보를 더 상세히 안내드릴까요? (전시 이력, 기법 설명, 연락처 등)`,

  '이아린': `✨ <strong>이아린 작가 상세 프로필</strong><br><br>
    ▶ <strong>교육</strong>: 고려대학교 국제미술전문가 최고위 과정 수료<br>
    ▶ <strong>핵심 IP</strong>: 아리니크(ARINIQ) 기법 창안 · 30년+ 연구<br>
    ▶ <strong>소속</strong>: ADAGP · AIAM · PIAM 정회원<br>
    ▶ <strong>한국</strong>: 한국광고사진가협회 · 한국전업작가미술협회<br>
    ▶ <strong>특별</strong>: 한지산업기술발전진흥회 한지 1호 작가 · 국내외 활성위원장<br><br>
    📞 +82 10 6262 1236<br>
    ✉️ kirinlee@naver.com<br>
    📷 IG @arinlee_photo`,

  '기법': `🎨 <strong>아리니크(ARINIQ) 기법</strong><br><br>
    <em>"Not representation but accumulation, not record but sediment."</em><br>
    — 재현이 아닌 축적이며, 기록이 아닌 침전입니다.<br><br>
    ◆ 이아린 작가가 30년 이상 독자 개발한 <strong>세계 유일의 사진예술 기법</strong><br>
    ◆ 한 장의 <strong>한지(韓紙)</strong> 위에 수십에서 수천 장의 사진을 겹쳐 인화<br>
    ◆ 시간의 층위(層)를 가시화하는 침전(sediment) 기법<br>
    ◆ 어원: 아리랑(韓) + UNIQUE = ARINIQ<br>
    ◆ ADAGP Paris에 100점 이상 원작 IP 국제 등록<br><br>
    마지막 작품은 오리지널 사진이 아닌, <em>삶의 시간이 한지에 스명든 예술 오브젝트</em>가 됩니다.`,

  'ARINIQ': `🌿 <strong>ARINIQ 세계관</strong><br><br>
    아리랑(韓) + UNIQUE = ARINIQ<br>
    한국문화예술의 올바른 기준을 세계에 알리는 이름입니다.<br><br>
    핵심 철학: <em>"자연과 인간은 생의 이치와 같기에,<br>동행하며 배우며 스메들어 공존해야 한다."</em><br><br>
    ARINIQ는 예술 기법을 넘어:<br>
    ▪ <strong>ARINIQ ASSEMBLE</strong> — 대형 조형물 · 랜드마크 · 글로벌 IP<br>
    ▪ <strong>ARINIQ UNIVERSE</strong> — 한국문화예술 AI 플랫폼<br>
    ▪ <strong>ONECHAT × 동행</strong> — 아티스트 팬덤 AI<br>
    로 확장되는 <strong>종합 문화 플랫폼</strong>입니다.`,

  '수상': `🏆 <strong>이아린 작가 주요 수상 이력</strong><br><br>
    ▶ <strong>2026 Artist of the Year</strong><br>
    ㄴ 파리 루버르 카루젤 드 아트쇼핑<br>
    ㄴ 성(城) 시리즈로 글로벌 미술계 공식 인정<br><br>
    ▶ <strong>2024 대한민국 인물 대상</strong><br>
    ㄴ 문화예술 부문<br>
    ㄴ 한국 문화예술 발전 기여자로 공식 선정<br><br>
    ▶ <strong>한지 1호 작가 선정</strong><br>
    ㄴ (사)한지산업기술발전진흥회<br><br>
    ▶ <strong>2019 마다가스카르 국제 공모전 수상</strong>`,

  '전시': `📅 <strong>전시 이력</strong><br><br>
    <strong>25회 이상 개인전</strong> · <strong>5개국</strong> 해외 전시 · 다수 아트페어<br><br>
    <strong>[FOREST · 숲] 집중 개인전 (2019)</strong><br>
    ▪ 이중섭갤러리 · 비움갤러리 · 소월갤러리<br>
    ▪ 서산 여미갤러리 · 도봉구청 갤러리<br>
    ▪ 마다가스카르 공모초대전<br><br>
    <strong>[OCEAN · 바다] (2020~21)</strong><br>
    ▪ CICA미술관 · 인사아트프라자<br>
    ▪ 혜화아트센터 · 교보생명빌딩<br><br>
    <strong>[STONE · 돌] (2023)</strong><br>
    ▪ 인사 마루아트센터 · 대전 전민복합문화센터<br><br>
    <strong>[WIND · 바람] (2024)</strong><br>
    ▪ 갤러리 아트불 청담<br><br>
    <strong>[성(城) · 해외] (2026)</strong><br>
    ▪ 파리 카루젤 드 루버르 · 서울아트쇼 [OCEAN]`,

  '한지': `📜 <strong>한지 1호 작가</strong><br><br>
    이아린 작가는 (사)한지산업기술발전진흥회로부터<br>
    공식적으로 <strong>한지 1호 작가</strong>로 선정되었으며,<br>
    해당 협회의 <strong>국내외 활성위원장</strong>을 맡고 있습니다.<br><br>
    아리니크 기법은 한지를 쿼이지로 삼아:<br>
    ▪ 수십에서 수천 장의 사진을 겹치며<br>
    ▪ 한지의 숫결과 질감이 시간의 층을 담아내는<br>
    ▪ 세계 유일의 매체-기법 융합 예술입니다.<br><br>
    한지 × 사진 × 시간의 <em>세 결이 만나</em>는 곳.`,

  '프로필': `📚 <strong>이아린 작가 2026 포트폴리오</strong><br><br>
    전체 포트폴리오에는 다음이 포함됩니다:<br><br>
    ▪ 작가 약력 · 소속 협회 7개<br>
    ▪ 25회 이상 개인전 이력<br>
    ▪ 해외 5개국 전시 (러시아·태국·마다가스카르·중국·프랑스)<br>
    ▪ 4대 시리즈 입본 이매지<br>
    ▪ 아리니크 기법 도스팅<br>
    ▪ 수상 이력 · 언론 노출<br><br>
    관련 PDF 자료는 어떤 용도로 필요하신가요?<br>
    (전시 제안 / 언론 보도 / 구매 검토 / 기타)<br>
    야기해주시면 적절한 자료를 보내드리도록 담당자에게 전달해드릴게요.`,

  '가격': `💰 작품 가격은 사이즈와 에디션에 따라 다릅니다.<br><br>
    ▪ 50×70cm: 문의<br>
    ▪ 80×120cm: 문의<br>
    ▪ 100×150cm 이상: 문의<br><br>
    관심 작품 번호를 알려주시면 정확한 가격과 에디션 정보를 안내해드립니다.`,

  '기법': `🎨 <strong>작업 기법</strong><br><br>
    아리니크의 작품은 <strong>편집 없는 한 컷의 인화된 사진</strong>을 기반으로 합니다.<br><br>
    그 위에 오랜 기간 <em>겹침</em>과 <em>다양한 소재의 융합</em>을 반복하며,<br>
    역사·현재·자아·지구·우주가 소통되는 조화를 담아냅니다.<br><br>
    최종 출력은 아카이벌 피그먼트 프린트 방식입니다.`,
};

function findResponse(query) {
  const q = query.toLowerCase();
  for (const key in responses) {
    if (query.includes(key) || q.includes(key.toLowerCase())) {
      return responses[key];
    }
  }
  // 기본 응답
  return `말씀 감사합니다 🌿<br><br>
    말씀해주신 내용에 대해 아린 작가님께 전달드리겠습니다.<br>
    조금 더 구체적으로 알려주실 수 있을까요?<br><br>
    아래 항목 중 어떤 것에 가까우신가요?<br>
    ▪ 작품 감상·해설<br>
    ▪ 작품 구매·문의<br>
    ▪ 전시 일정<br>
    ▪ VIP 뷰잉룸<br>
    ▪ 제휴·협업<br><br>
    또는 이메일을 남겨주시면 24시간 내에 답변드립니다.`;
}

function sendChat() {
  const text = chatInput.value.trim();
  if (!text) return;
  addMessage(text, 'user');
  chatInput.value = '';

  // 타이핑 표시
  const typing = document.createElement('div');
  typing.className = 'chat-msg bot typing';
  typing.innerHTML = `<div class="msg-avatar">A</div><div class="msg-bubble">···</div>`;
  chatBody.appendChild(typing);
  chatBody.scrollTop = chatBody.scrollHeight;

  setTimeout(() => {
    typing.remove();
    addMessage(findResponse(text), 'bot');
  }, 900);
}

// 외부 버튼에서 챗봇 자동 열기 + 자동 질문
function askChat(question) {
  if (!chatWindow.classList.contains('active')) {
    toggleChat();
  }
  setTimeout(() => {
    chatInput.value = question;
    sendChat();
  }, 300);
}

// ---------- 전시 이력 타임라인 필터 ----------
document.querySelectorAll('.tl-filter').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tl-filter').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.tl;
    document.querySelectorAll('.tl-event').forEach(event => {
      if (filter === 'all' || event.classList.contains(filter)) {
        event.style.display = '';
      } else {
        event.style.display = 'none';
      }
    });
    // 빈 연도 숨기기
    document.querySelectorAll('.tl-year').forEach(year => {
      const visible = year.querySelectorAll('.tl-event:not([style*="none"])');
      year.style.display = visible.length > 0 ? '' : 'none';
    });
  });
});

// ---------- VIP 신청폼 관련 ----------
function scrollToApply(tier) {
  const applySection = document.getElementById('pvr-apply');
  const tierSelect = document.getElementById('tier-select');
  if (tierSelect && tier) tierSelect.value = tier;
  if (applySection) {
    applySection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    // 강조 애니메이션
    applySection.style.animation = 'glowPulse 1.5s ease-out';
    setTimeout(() => applySection.style.animation = '', 1500);
  }
}

function submitApplication(e) {
  e.preventDefault();
  const form = e.target;
  const data = new FormData(form);
  const name = data.get('name');
  const tier = data.get('tier');
  const series = data.getAll('series').join(', ') || '선택 안함';
  const budget = data.get('budget') || '미지정';
  const space = data.get('space') || '미지정';

  // 성공 모달 생성
  const modal = document.createElement('div');
  modal.className = 'success-modal';
  modal.innerHTML = `
    <div class="success-inner">
      <div class="success-icon">✨</div>
      <h3>신청이 접수되었습니다</h3>
      <p><strong>${name}</strong>님의 <strong>${tier} Circle</strong> 신청이<br>안전하게 전달되었습니다.</p>
      <div class="success-summary">
        <div><span>희망 티어</span><strong>${tier}</strong></div>
        <div><span>관심 시리즈</span><strong>${series}</strong></div>
        <div><span>예산</span><strong>${budget}</strong></div>
        <div><span>설치 공간</span><strong>${space}</strong></div>
      </div>
      <p class="success-note">담당 큐레이터가 <strong>3~5일 이내</strong>에 연락드립니다.<br>급한 문의는 원챗동행으로 직접 이어드릴 수 있어요.</p>
      <div class="success-actions">
        <button class="btn btn-gold" onclick="this.closest('.success-modal').remove(); askChat('방금 Private Viewing Room ${tier} Circle 신청을 마친 ${name}입니다. 진행 상황을 안내받고 싶어요')">💬 원챗동행과 이어서 대화하기</button>
        <button class="btn btn-outline" onclick="this.closest('.success-modal').remove();">닫기</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  form.reset();
  setTimeout(() => modal.classList.add('active'), 10);
}

// ---------- Intersection Observer 애니메이션 ----------
const observerOpts = { threshold: 0.15 };
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.style.animation = 'fadeUp 1s ease-out both';
      io.unobserve(e.target);
    }
  });
}, observerOpts);

document.querySelectorAll('.essay-card, .artwork-card, .pvr-feature, .news-item, .contact-card').forEach(el => {
  el.style.opacity = '0';
  io.observe(el);
});

// 첫 로드 시 챗봇 알림 (5초 후)
setTimeout(() => {
  if (!chatWindow.classList.contains('active')) {
    chatBubble.style.animation = 'shake .5s ease-in-out';
    setTimeout(() => chatBubble.style.animation = '', 500);
  }
}, 5000);

// shake 애니메이션 + 모달 스타일 CSS 주입
const styleShake = document.createElement('style');
styleShake.textContent = `
  @keyframes shake {
    0%, 100% { transform: rotate(0); }
    25% { transform: rotate(-10deg); }
    75% { transform: rotate(10deg); }
  }
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(30px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes glowPulse {
    0% { box-shadow: 0 0 0 0 rgba(184, 148, 90, 0.6); }
    100% { box-shadow: 0 0 0 40px rgba(184, 148, 90, 0); }
  }
  /* 성공 모달 */
  .success-modal {
    position: fixed; inset: 0;
    background: rgba(26, 22, 16, 0.85);
    backdrop-filter: blur(10px);
    z-index: 9999;
    display: flex; align-items: center; justify-content: center;
    padding: 20px;
    opacity: 0; transition: opacity .3s;
  }
  .success-modal.active { opacity: 1; }
  .success-inner {
    max-width: 520px; width: 100%;
    background: linear-gradient(180deg, #26200f 0%, #1a1610 100%);
    border: 1px solid rgba(184, 148, 90, 0.4);
    border-radius: 20px;
    padding: 50px 40px;
    text-align: center;
    color: #fff9ec;
    animation: fadeUp .5s ease-out;
    max-height: 90vh; overflow-y: auto;
  }
  .success-icon { font-size: 60px; margin-bottom: 20px; }
  .success-inner h3 {
    font-family: 'Cormorant Garamond', serif;
    font-size: 28px;
    color: #c9a876; letter-spacing: 2px;
    margin-bottom: 16px;
  }
  .success-inner > p {
    color: rgba(255,249,236,.8);
    line-height: 1.8;
    margin-bottom: 24px;
    font-size: 15px;
  }
  .success-inner strong { color: #c9a876; font-weight: 500; }
  .success-summary {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    padding: 20px;
    background: rgba(184, 148, 90, 0.08);
    border-radius: 10px;
    margin-bottom: 24px;
    text-align: left;
  }
  .success-summary > div { padding: 6px 0; }
  .success-summary span {
    display: block;
    font-family: 'Cormorant Garamond', serif;
    font-size: 10px;
    letter-spacing: 2px;
    color: rgba(255,249,236,.5);
    text-transform: uppercase;
    margin-bottom: 3px;
  }
  .success-summary strong {
    display: block;
    font-size: 13px;
    color: #fff9ec;
  }
  .success-note {
    font-size: 13px;
    color: rgba(255,249,236,.6);
    line-height: 1.8;
    padding-top: 20px;
    border-top: 1px solid rgba(184, 148, 90, 0.2);
    margin-bottom: 24px;
  }
  .success-actions {
    display: flex; gap: 12px;
    justify-content: center; flex-wrap: wrap;
  }
  @media (max-width: 480px) {
    .success-summary { grid-template-columns: 1fr; }
    .success-inner { padding: 30px 20px; }
  }
`;
document.head.appendChild(styleShake);

console.log('%c🌿 ARINIQ × 원챗동행', 'font-size:18px;color:#9a7f52;font-family:serif;');
console.log('%c아린스럽게, 아리니크로', 'color:#c9a876;');
