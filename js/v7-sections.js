/* ============================================================
   ARINIQ v7 · Section Modules
   - Extension (image analysis + sculpture/goods/NFT proposal)
   - Universe (6 categories + 5 AI engines)
   - OneChat (REAL·WITH·TOGETHER)
   ============================================================ */

(function () {
  'use strict';

  // ============================================================
  // 1. EXTENSION — AI Image Analysis for Archive Expansion
  // ============================================================

  const EXTENSION_KB = {
    forest: {
      symbol: '🌲', name: 'FOREST 숲',
      colors: ['#5a7a3d', '#7ea061', '#3d5228'],
      keywords: ['생명', '보호', '공존', '리질리언스', '순환'],
      sculptureType: 'Type-B 층적형',
      sculptureDesc: '숲의 나이테를 층층이 쌓아올린 나선형 조형물. 강화 아크릴 + STS304 스테인리스.',
      sizes: ['소형 1-3m (실내)', '중형 3-8m (로비)', '대형 8m+ (랜드마크)'],
      goods: ['한지 스카프 (실크블렌드)', '숲의 향 캔들 (편백·삼나무)', 'A2 프린트 (아카이브 페이퍼)', '숲 다이어리 (한지 표지)'],
      nftConcept: '4계절 동적 NFT — 계절마다 색과 밀도가 변화하는 AR 지원 컬렉터블.',
      beauty: '숲향 퍼퓸 (편백+시더우드 노트), 스킨케어 (자작나무 수액 라인)',
      collab: 'Hyundai Card GREEN Edition, MUJI 캔들 협업'
    },
    ocean: {
      symbol: '🌊', name: 'OCEAN 바다',
      colors: ['#3d6a7a', '#5a8ea3', '#234958'],
      keywords: ['포용', '깊이', '반영', '연대', '유동'],
      sculptureType: 'Type-C 파도형 투명 층적',
      sculptureDesc: '유리와 강화 아크릴로 파도의 결을 재현. 조명 반사로 물결이 살아나는 대형 설치작.',
      sizes: ['소형 1-3m', '중형 3-8m', '대형 8m+'],
      goods: ['에코백 (재활용 어망 원단)', '바다 소금 캔들', '실크 스카프 (파도무늬)', '유리 오브제 세트'],
      nftConcept: '해양 데이터 연동 NFT — 실제 조수 데이터에 따라 색상이 변화하는 오라클 NFT.',
      beauty: '바다 미네랄 앰플, 해초 클레이 마스크',
      collab: 'AMEX Platinum Ocean Series, 아모레퍼시픽 협업'
    },
    stone: {
      symbol: '🪨', name: 'STONE 돌',
      colors: ['#7a6a5a', '#a89578', '#4a3d28'],
      keywords: ['존재', '본질', '시간', '견고', '침묵'],
      sculptureType: 'Type-A 나선 층적형',
      sculptureDesc: '수천 겹의 사진을 한지에 얹어 만든 돌의 결. 서서히 회전하는 나선 축.',
      sizes: ['소형 1-3m', '중형 3-8m', '대형 8m+'],
      goods: ['가죽 카드지갑 (핸드메이드)', '무쇠 티코스터', '한지 명함 세트', '골동 문진(문서용 돌)'],
      nftConcept: '영속 NFT — 소유자 변경 시 각인이 누적되는 온체인 히스토리 NFT.',
      beauty: '돌기름 스킨 (미네랄 리치), 매트 립스틱 (석회석 톤)',
      collab: 'VISA Infinite Stone Card, 이솝 협업'
    },
    wind: {
      symbol: '💨', name: 'WIND 바람',
      colors: ['#a89578', '#c9b48a', '#7d6a4a'],
      keywords: ['이동', '변화', '자유', '정화', '연결'],
      sculptureType: 'Type-C 웨이브 투명 층적 + 키네틱',
      sculptureDesc: '바람에 반응하는 키네틱 조형. 아크릴 날개가 미세 회전하며 그림자를 만듦.',
      sizes: ['소형 1-3m (실내 팬 구동)', '중형 3-8m (야외)', '대형 8m+ (해안 랜드마크)'],
      goods: ['시폰 스카프 (초경량)', '풍향계 오브제', '아로마 디퓨저 (바람의 결)', '한지 부채'],
      nftConcept: '실시간 기상 연동 NFT — 소유자 위치의 풍속·풍향에 따라 애니메이션.',
      beauty: '미스트 토너 (바람 시리즈), 헤어 오일',
      collab: '루브르 파리 카루젤 정식 라이선스'
    }
  };

  window.EXTENSION_KB = EXTENSION_KB;

  window.openExtensionAnalyzer = function (preselectId) {
    const modal = document.getElementById('extension-analyzer-modal');
    if (!modal) return;
    modal.classList.add('active');

    // Populate existing artwork list
    const list = document.getElementById('ext-artwork-list');
    if (list) {
      const artworks = JSON.parse(localStorage.getItem('ariniq_artworks') || '[]');
      list.innerHTML = artworks.length === 0
        ? '<p class="ext-empty">등록된 작품이 없습니다. 파일을 업로드하세요.</p>'
        : artworks.map(a => `
          <div class="ext-art-item" onclick="selectExtArtwork('${a.id}')">
            <div class="ext-art-thumb" style="background-image:url('${a.image}')"></div>
            <div class="ext-art-info">
              <strong>${a.title}</strong>
              <span>${a.category ? EXTENSION_KB[a.category]?.symbol || '' : ''} ${a.category || ''} · ${a.year || ''}</span>
            </div>
          </div>
        `).join('');
    }

    // Clear results
    document.getElementById('ext-result-area').innerHTML = '';

    if (preselectId) selectExtArtwork(preselectId);
  };

  window.closeExtensionAnalyzer = function () {
    document.getElementById('extension-analyzer-modal')?.classList.remove('active');
  };

  window.selectExtArtwork = function (id) {
    const artworks = JSON.parse(localStorage.getItem('ariniq_artworks') || '[]');
    const a = artworks.find(x => x.id === id);
    if (!a) return;
    document.querySelectorAll('.ext-art-item').forEach(el => el.classList.remove('selected'));
    event?.currentTarget?.classList.add('selected');
    // Live Vision 활성 시 사용, 아니면 로컬 KB
    if (window.ARINIQ_CONFIG?.vision?.enabled && typeof window.analyzeAndProposeLive === 'function') {
      window.analyzeAndProposeLive(a);
    } else {
      analyzeAndPropose(a);
    }
  };

  window.handleExtUpload = function (event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
      // Guess category from filename or default to forest
      const name = file.name.toLowerCase();
      let cat = 'forest';
      if (name.includes('ocean') || name.includes('sea') || name.includes('바다')) cat = 'ocean';
      else if (name.includes('stone') || name.includes('돌')) cat = 'stone';
      else if (name.includes('wind') || name.includes('바람')) cat = 'wind';
      const artwork = {
        title: file.name.replace(/\.[^.]+$/, ''),
        category: cat,
        year: new Date().getFullYear(),
        image: e.target.result,
        _uploaded: true
      };
      // Live Vision 활성 시 실제 AI 분석, 아니면 로컬
      if (window.ARINIQ_CONFIG?.vision?.enabled && typeof window.analyzeAndProposeLive === 'function') {
        window.analyzeAndProposeLive(artwork);
      } else {
        analyzeAndPropose(artwork);
      }
    };
    reader.readAsDataURL(file);
  };

  function analyzeAndPropose(artwork) {
    const area = document.getElementById('ext-result-area');
    if (!area) return;
    area.innerHTML = `
      <div class="ext-loading">
        <div class="ext-spinner"></div>
        <p>🤖 AI가 작품을 분석하는 중...</p>
        <span>색상·구성·시리즈 특성을 추출하여 확장 방향을 계산합니다</span>
      </div>`;

    setTimeout(() => {
      const kb = EXTENSION_KB[artwork.category] || EXTENSION_KB.forest;
      const budget = { small: '3,000-8,000만원', medium: '2-6억원', large: '10-30억원' };

      area.innerHTML = `
        <div class="ext-analysis">
          <div class="ext-analysis-head">
            <div class="ext-preview" style="background-image:url('${artwork.image}')"></div>
            <div class="ext-analysis-info">
              <span class="ext-cat-badge" style="background:${kb.colors[0]}">${kb.symbol} ${kb.name}</span>
              <h3>${artwork.title}</h3>
              <p>AI가 감지한 핵심 키워드: ${kb.keywords.map(k => `<em>${k}</em>`).join(' · ')}</p>
              <div class="ext-color-swatch">
                ${kb.colors.map(c => `<span style="background:${c}" title="${c}"></span>`).join('')}
              </div>
            </div>
          </div>

          <div class="ext-proposals">

            <!-- 조형물 -->
            <div class="ext-proposal-card" style="border-top-color:${kb.colors[0]}">
              <div class="ext-proposal-head">
                <span class="ext-proposal-num">01</span>
                <h4>🗿 대형 조형물</h4>
              </div>
              <p class="ext-proposal-type"><strong>추천 타입:</strong> ${kb.sculptureType}</p>
              <p class="ext-proposal-desc">${kb.sculptureDesc}</p>
              <div class="ext-proposal-list">
                <h5>사이즈 옵션 & 예산</h5>
                <ul>
                  <li><strong>소형 ${kb.sizes[0].split('(')[1]?.replace(')','') || '실내'}</strong> ${kb.sizes[0].split('(')[0]} <em>${budget.small}</em></li>
                  <li><strong>중형</strong> ${kb.sizes[1] || '3-8m'} <em>${budget.medium}</em></li>
                  <li><strong>대형 랜드마크</strong> ${kb.sizes[2] || '8m+'} <em>${budget.large}</em></li>
                </ul>
              </div>
              <button class="btn btn-outline btn-sm" onclick="askChat('${artwork.title} 조형물 제작 문의드립니다')">💬 조형물 상담</button>
            </div>

            <!-- 굿즈 -->
            <div class="ext-proposal-card" style="border-top-color:${kb.colors[1]}">
              <div class="ext-proposal-head">
                <span class="ext-proposal-num">02</span>
                <h4>🛍️ 라이프스타일 굿즈</h4>
              </div>
              <p class="ext-proposal-desc">이 작품의 색·재질·정서를 살린 총 <strong>${kb.goods.length + 4}종</strong> 굿즈 라인업 제안:</p>
              <div class="ext-goods-grid">
                ${kb.goods.map(g => `<div class="ext-good-chip">✧ ${g}</div>`).join('')}
                <div class="ext-good-chip beauty">💄 ${kb.beauty}</div>
              </div>
              <p class="ext-collab"><strong>🤝 협업 후보:</strong> ${kb.collab}</p>
              <button class="btn btn-outline btn-sm" onclick="askChat('${artwork.title} 굿즈 제작·라이선스 문의드립니다')">💬 굿즈 상담</button>
            </div>

            <!-- NFT -->
            <div class="ext-proposal-card" style="border-top-color:${kb.colors[2]}">
              <div class="ext-proposal-head">
                <span class="ext-proposal-num">03</span>
                <h4>⛓️ NFT & 디지털 아트</h4>
              </div>
              <p class="ext-proposal-desc"><strong>컨셉:</strong> ${kb.nftConcept}</p>
              <div class="ext-proposal-list">
                <h5>NFT 발행 계획</h5>
                <ul>
                  <li><strong>1/1 Genesis</strong> 원본 오너 인증 · 1점 · 5-10 ETH</li>
                  <li><strong>Limited Series</strong> 에디션 25점 · 0.5-1 ETH</li>
                  <li><strong>Open Edition</strong> 무제한 · AR 뷰어 포함 · 0.05 ETH</li>
                </ul>
              </div>
              <p class="ext-nft-note">💡 ADAGP Paris 정식 등록 IP → 위조 방지 온체인 인증 자동 발행</p>
              <button class="btn btn-outline btn-sm" onclick="askChat('${artwork.title} NFT 발행 관련 문의드립니다')">💬 NFT 상담</button>
            </div>

          </div>

          <div class="ext-summary">
            <h4>📋 통합 확장 로드맵 (2026 Q3 → 2028)</h4>
            <div class="ext-roadmap">
              <div class="ext-road-step">
                <span>2026 Q3</span>
                <strong>프로토타입 제작</strong>
                <p>제주 AI 미디어 IP 스튜디오에서 소형 조형물 & 굿즈 목업</p>
              </div>
              <div class="ext-road-step">
                <span>2026 Q4</span>
                <strong>KAPPA 패션쇼 런칭</strong>
                <p>굿즈 라인 정식 출시 + NFT Genesis 발행</p>
              </div>
              <div class="ext-road-step">
                <span>2027</span>
                <strong>서울·제주 랜드마크</strong>
                <p>중대형 조형물 설치 + 해외 라이선스 확장</p>
              </div>
              <div class="ext-road-step">
                <span>2028+</span>
                <strong>글로벌 뮤지엄 파트너십</strong>
                <p>루브르·MoMA·V&A 순회 전시 & 영구 소장 협의</p>
              </div>
            </div>
          </div>
        </div>
      `;
    }, 1400);
  }


  // ============================================================
  // 2. UNIVERSE — Korean Culture AI Platform
  // ============================================================

  const UNIVERSE_CATEGORIES = [
    { icon: '🗣️', name: '한글 Hangul', desc: '세종대왕의 문자 예술 · AI 서예 & 캘리그래피', color: '#7a3d5a' },
    { icon: '👘', name: '한복 Hanbok', desc: '전통 의상 아카이브 · AI 스타일 매칭', color: '#c9576a' },
    { icon: '🍚', name: '한식 Hansik', desc: '음식 미학 · AI 레시피 큐레이션', color: '#e0904a' },
    { icon: '🏛️', name: '한옥 Hanok', desc: '건축 유산 · VR 투어 & 공간 AI', color: '#7a6a5a' },
    { icon: '🎬', name: '한류 Hallyu', desc: 'K-Culture · 크리에이터 매칭 AI', color: '#3d6a7a' },
    { icon: '📜', name: '한지 Hanji', desc: '전통 종이 예술 · 아리니크 기법 원료', color: '#c9a876' }
  ];

  const UNIVERSE_AI_ENGINES = [
    { icon: '👑', name: '세종대왕 GPT', role: '한국 문화 총괄 대화형 AI', color: '#7a3d5a', features: ['조선 왕조 지식베이스', '한자·한글 병기 응답', '역사적 맥락 해설'] },
    { icon: '🎨', name: 'Artist Matching AI', role: '수요자-작가 매칭', color: '#c9a876', features: ['4축 스코어링', '티어별 추천', '원챗 상담 연결'] },
    { icon: '🖼️', name: 'Culture Curation AI', role: '전시·큐레이션 자동화', color: '#3d6a7a', features: ['테마 자동 생성', '작품 시퀀스 최적화', '도슨트 자동 작성'] },
    { icon: '🏛️', name: 'Exhibition & Market AI', role: '전시·판매 예측', color: '#5a7a3d', features: ['수요 예측', '가격 시뮬레이션', '컬렉터 매칭'] },
    { icon: '🔐', name: 'Copyright Guardian AI', role: 'IP 보호·NFT 자동화', color: '#4a3d28', features: ['ADAGP 자동 등록', '무단 사용 감지', '온체인 인증'] }
  ];

  window.UNIVERSE_CATEGORIES = UNIVERSE_CATEGORIES;
  window.UNIVERSE_AI_ENGINES = UNIVERSE_AI_ENGINES;


  // ============================================================
  // 3. ONECHAT — Fandom Platform (REAL · WITH · TOGETHER)
  // ============================================================

  const ONECHAT_LAYERS = [
    {
      code: 'REAL', korean: '진심',
      color: '#c94d5a',
      icon: '💖',
      def: '작가가 직접 쓴 메시지만 전달되는 최고 신뢰 계층',
      how: '작가가 스튜디오에서 작성 → 검토 → 팬 앱 발송',
      example: '"오늘 숲을 걷다가 안개 사이로 빛이 스며들었어요. 이번 새 시리즈의 시작이 될지도 몰라요." — 이아린',
      metrics: ['오리지널 텍스트 100%', '주 3-5회 발송', '오픈률 82%']
    },
    {
      code: 'WITH', korean: '동행',
      color: '#c9a876',
      icon: '🤝',
      def: '공식 정보 기반의 AI 챗봇이 팬과 1:1로 응답하는 계층',
      how: '작가 승인 지식베이스 + 최신 전시 데이터 → AI가 팬 질문에 실시간 응답',
      example: '팬: "이번 전시 관람 시간은?" → WITH AI: "루브르 카루젤 2026.10.22–26 매일 11:00-19:00. 아침 방문 시 조명이 가장 아름답습니다 ✨"',
      metrics: ['평균 응답 3초', '24/7 가동', '지식베이스 500+ 문항']
    },
    {
      code: 'TOGETHER', korean: '공감',
      color: '#5a7a3d',
      icon: '🌿',
      def: 'AI가 다수 팬 메시지를 요약 → 작가가 확인 후 응답하는 양방향 계층',
      how: '팬 메시지 대량 수집 → AI가 주제·감정 클러스터링 → 작가 응답 → 개인화 회신',
      example: 'AI 요약: "이번 주 팬 234명이 새 시리즈 관련 질문을 남겼습니다. 주요 관심사: 색감(38%), 촬영 장소(29%), 다음 전시(20%)"',
      metrics: ['월 1회 정기 대화', '개인 이름·입장 스토리 기억', '팬 → 동행자 전환 21%']
    }
  ];

  window.ONECHAT_LAYERS = ONECHAT_LAYERS;

  window.renderOneChatDiagram = function () {
    const el = document.getElementById('onechat-diagram');
    if (!el) return;
    el.innerHTML = ONECHAT_LAYERS.map((l, i) => `
      <div class="oc-layer" style="--oc-color:${l.color}">
        <div class="oc-layer-head">
          <span class="oc-icon">${l.icon}</span>
          <div>
            <span class="oc-code">${l.code}</span>
            <strong>${l.korean}</strong>
          </div>
          <span class="oc-num">0${i + 1}</span>
        </div>
        <p class="oc-def">${l.def}</p>
        <div class="oc-how">
          <span>흐름</span>
          <p>${l.how}</p>
        </div>
        <blockquote class="oc-example">${l.example}</blockquote>
        <div class="oc-metrics">
          ${l.metrics.map(m => `<span class="oc-metric">✓ ${m}</span>`).join('')}
        </div>
      </div>
    `).join('');
  };

  document.addEventListener('DOMContentLoaded', () => {
    // Auto-render OneChat diagram
    setTimeout(() => window.renderOneChatDiagram(), 500);

    // Render Universe grids
    const cg = document.getElementById('universe-categories');
    if (cg) {
      cg.innerHTML = UNIVERSE_CATEGORIES.map(c => `
        <div class="uni-cat" style="--uc-color:${c.color}">
          <span class="uni-cat-icon">${c.icon}</span>
          <strong>${c.name}</strong>
          <p>${c.desc}</p>
        </div>
      `).join('');
    }
    const ag = document.getElementById('universe-ai-engines');
    if (ag) {
      ag.innerHTML = UNIVERSE_AI_ENGINES.map((e, i) => `
        <div class="uni-engine" style="--ue-color:${e.color}">
          <div class="uni-engine-head">
            <span class="uni-engine-icon">${e.icon}</span>
            <div>
              <span class="uni-engine-tag">AI ENGINE ${i + 1}/5</span>
              <strong>${e.name}</strong>
            </div>
          </div>
          <p class="uni-engine-role">${e.role}</p>
          <ul class="uni-engine-features">
            ${e.features.map(f => `<li>${f}</li>`).join('')}
          </ul>
        </div>
      `).join('');
    }
  });
})();
