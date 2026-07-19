/* ============================================================
   ARINIQ v8 · Vision API Live (GPT-4V / Google Vision)
   ------------------------------------------------------------
   실제 이미지를 AI로 분석해 시리즈·색상·감성을 자동 판별
   ============================================================ */

(function () {
  'use strict';

  const VISION_PROMPT_KO = `이 사진 작품을 분석하여 다음을 JSON으로 반환해주세요:
{
  "series": "forest | ocean | stone | wind | extended",  // 4대 자연 시리즈 중 가장 가까운 것
  "dominantColors": ["#hex1", "#hex2", "#hex3"],           // 지배적 색상 3개
  "keywords": ["키워드1", "키워드2", "키워드3", "키워드4", "키워드5"],
  "mood": "감성 한 줄 요약",
  "composition": "구도 특징 (수평/수직/대각선/원형 등)",
  "materials": "재질감/텍스처 관찰",
  "suggestedTitle": "작품 제안 제목 (한국어)",
  "extensionRecommendation": {
    "sculpture": "이 작품에 어울리는 조형물 방향",
    "goods": "굿즈 아이디어 3개",
    "nft": "NFT 컨셉"
  }
}

이아린 작가의 ARINIQ 기법(사진+한지 층적)의 관점에서 분석해주세요.
JSON만 반환하세요. 다른 설명은 넣지 마세요.`;

  /**
   * 이미지 URL(base64 또는 http)을 받아 AI Vision 분석
   * @param {string} imageUrl - data:image/... 또는 https://...
   * @returns {Promise<Object>} 분석 결과 JSON
   */
  async function analyzeImage(imageUrl) {
    const cfg = window.ARINIQ_CONFIG?.vision;
    if (!cfg?.enabled) throw new Error('Vision API not enabled');

    // ─── 방식 1: 서버리스 프록시 (권장) ───
    if (cfg.provider === 'proxy' || cfg.proxyEndpoint) {
      const res = await fetch(cfg.proxyEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: imageUrl, prompt: VISION_PROMPT_KO })
      });
      if (!res.ok) throw new Error(`Vision proxy ${res.status}`);
      return await res.json();
    }

    // ─── 방식 2: GPT-4 Vision 직접 호출 ───
    if (cfg.provider === 'gpt4v') {
      const { apiKey, model, endpoint } = cfg.gpt4v;
      if (!apiKey) throw new Error('GPT-4V API key missing');

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model,
          messages: [{
            role: 'user',
            content: [
              { type: 'text', text: VISION_PROMPT_KO },
              { type: 'image_url', image_url: { url: imageUrl, detail: 'high' } }
            ]
          }],
          max_tokens: 1000,
          response_format: { type: 'json_object' }
        })
      });
      if (!res.ok) {
        const err = await res.text();
        throw new Error(`GPT-4V ${res.status}: ${err.substring(0,200)}`);
      }
      const data = await res.json();
      const content = data.choices?.[0]?.message?.content || '{}';
      try {
        return JSON.parse(content);
      } catch (e) {
        // Extract JSON block from possible markdown wrapping
        const match = content.match(/```json\s*([\s\S]*?)\s*```/) || content.match(/\{[\s\S]*\}/);
        return JSON.parse(match ? (match[1] || match[0]) : '{}');
      }
    }

    // ─── 방식 3: Google Vision API (labels + colors + safe search) ───
    if (cfg.provider === 'google-vision') {
      const { apiKey, endpoint } = cfg.googleVision;
      if (!apiKey) throw new Error('Google Vision API key missing');
      // Base64 화
      let content = imageUrl;
      if (imageUrl.startsWith('data:')) content = imageUrl.split(',')[1];
      else {
        // Fetch URL as base64
        const blob = await (await fetch(imageUrl)).blob();
        content = await new Promise((res, rej) => {
          const r = new FileReader();
          r.onload = e => res(e.target.result.split(',')[1]);
          r.onerror = rej;
          r.readAsDataURL(blob);
        });
      }
      const res = await fetch(`${endpoint}?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requests: [{
            image: { content },
            features: [
              { type: 'LABEL_DETECTION', maxResults: 10 },
              { type: 'IMAGE_PROPERTIES' },
              { type: 'OBJECT_LOCALIZATION', maxResults: 5 }
            ]
          }]
        })
      });
      if (!res.ok) throw new Error(`Google Vision ${res.status}`);
      const raw = await res.json();
      return normalizeGoogleVision(raw.responses?.[0] || {});
    }

    throw new Error('Unknown Vision provider: ' + cfg.provider);
  }

  // Google Vision 응답을 ARINIQ 표준 포맷으로 정규화
  function normalizeGoogleVision(r) {
    const labels = (r.labelAnnotations || []).map(l => l.description.toLowerCase());
    const colors = (r.imagePropertiesAnnotation?.dominantColors?.colors || []).slice(0, 3);
    const hexColors = colors.map(c => {
      const cc = c.color || {};
      const toHex = n => Math.round(n || 0).toString(16).padStart(2, '0');
      return `#${toHex(cc.red)}${toHex(cc.green)}${toHex(cc.blue)}`;
    });

    // 시리즈 자동 분류
    let series = 'forest';
    if (labels.some(l => /water|ocean|sea|wave|beach/.test(l))) series = 'ocean';
    else if (labels.some(l => /rock|stone|mountain|mineral/.test(l))) series = 'stone';
    else if (labels.some(l => /wind|sky|cloud|air/.test(l))) series = 'wind';
    else if (labels.some(l => /tree|forest|wood|leaf/.test(l))) series = 'forest';

    return {
      series,
      dominantColors: hexColors,
      keywords: labels.slice(0, 5),
      mood: labels.slice(0, 3).join(' · '),
      composition: '자동 감지 불가 (GPT-4V 필요)',
      materials: labels.filter(l => /wood|paper|metal|glass|fabric/.test(l)).join(', ') || '미상',
      suggestedTitle: `${labels[0] || '작품'} No.${Math.floor(Math.random() * 99) + 1}`,
      _raw: r
    };
  }

  window.analyzeImageLive = analyzeImage;

  // ─── Extension 섹션 통합: Live 분석 or 로컬 KB 폴백 ───
  window.analyzeAndProposeLive = async function (artwork) {
    const area = document.getElementById('ext-result-area');
    if (!area) return;
    const cfg = window.ARINIQ_CONFIG?.vision;

    if (!cfg?.enabled) {
      // Live 비활성 → 로컬 KB 사용
      if (typeof window.analyzeAndPropose === 'function') {
        window.analyzeAndPropose(artwork);
      }
      return;
    }

    // Live 분석
    area.innerHTML = `
      <div class="ext-loading">
        <div class="ext-spinner"></div>
        <p>🤖 ${cfg.provider === 'gpt4v' ? 'GPT-4 Vision' : cfg.provider}가 이미지를 분석 중...</p>
        <span>색상·구성·재질을 실제 AI가 판별합니다 (약 5-15초)</span>
      </div>`;

    try {
      const result = await analyzeImage(artwork.image);

      // 결과와 로컬 KB 병합
      const kb = window.EXTENSION_KB?.[result.series || artwork.category] || window.EXTENSION_KB?.forest;
      const merged = {
        ...artwork,
        category: result.series || artwork.category,
        _live: result,
        _kb: kb
      };

      renderLiveAnalysis(merged, area);
    } catch (e) {
      console.error('[Vision] Live 실패, 폴백:', e);
      area.innerHTML = `<div class="ext-loading"><p>⚠️ Live 분석 실패, 로컬 KB로 폴백...</p><span>${e.message}</span></div>`;
      setTimeout(() => window.analyzeAndPropose?.(artwork), 800);
    }
  };

  function renderLiveAnalysis(artwork, area) {
    const live = artwork._live;
    const kb = artwork._kb;
    const colorSwatch = (live.dominantColors || kb.colors).map(c =>
      `<span style="background:${c}" title="${c}"></span>`
    ).join('');
    const keywords = (live.keywords || kb.keywords).map(k => `<em>${k}</em>`).join(' · ');

    area.innerHTML = `
      <div class="ext-analysis">
        <div class="ext-live-badge">✨ Live AI Analysis · ${window.ARINIQ_CONFIG.vision.provider}</div>
        <div class="ext-analysis-head">
          <div class="ext-preview" style="background-image:url('${artwork.image}')"></div>
          <div class="ext-analysis-info">
            <span class="ext-cat-badge" style="background:${kb.colors[0]}">${kb.symbol} ${kb.name}</span>
            <h3>${live.suggestedTitle || artwork.title}</h3>
            <p><strong>🎨 AI 감지 키워드:</strong> ${keywords}</p>
            <p><strong>💫 감성:</strong> ${live.mood || '분석 중'}</p>
            <p><strong>🖼️ 구도:</strong> ${live.composition || '-'}</p>
            <p><strong>🎭 재질감:</strong> ${live.materials || '-'}</p>
            <div class="ext-color-swatch">${colorSwatch}</div>
          </div>
        </div>

        <div class="ext-live-recommendation">
          <h4>🤖 AI 확장 추천</h4>
          <div class="ext-live-recs">
            <div class="ext-live-rec"><strong>🗿 조형물</strong><p>${live.extensionRecommendation?.sculpture || kb.sculptureDesc}</p></div>
            <div class="ext-live-rec"><strong>🛍️ 굿즈</strong><p>${live.extensionRecommendation?.goods || kb.goods.slice(0,3).join(' · ')}</p></div>
            <div class="ext-live-rec"><strong>⛓️ NFT</strong><p>${live.extensionRecommendation?.nft || kb.nftConcept}</p></div>
          </div>
        </div>

        <div class="ext-cta-row">
          <button class="btn btn-gold" onclick="askChat('${artwork.title} 확장 프로젝트 전체 상담 요청')">💬 원챗으로 종합 상담</button>
          <button class="btn btn-outline" onclick="analyzeAndPropose({title:'${artwork.title}',category:'${artwork.category}',year:'${artwork.year}',image:'${artwork.image}'})">📋 로컬 KB 상세 보기</button>
        </div>
      </div>
    `;
  }
})();
