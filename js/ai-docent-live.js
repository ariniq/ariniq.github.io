/* ============================================================
   ARINIQ v8 · AI Docent Live (OpenAI/Claude API 통합)
   ------------------------------------------------------------
   config.aiDocent.enabled === true 인 경우 실제 API 호출
   false 인 경우 gallery-admin.js 의 로컬 KB 사용 (자동 폴백)
   ============================================================ */

(function () {
  'use strict';

  const SYSTEM_PROMPT_KO = `당신은 이아린(ARIN LEE) 작가의 공식 AI 도슨트입니다.
아리니크(ARINIQ) 기법의 창시자이며, 4대 자연 시리즈(FOREST·OCEAN·STONE·WIND)로 유명한 작가입니다.

작가의 철학: 자연과 인간이 함께 치유되는 예술. 사진 위에 한지·재료를 층층이 얹어 시간의 결을 시각화합니다.

요청받은 작품에 대해 다음 5개 섹션으로 작성해주세요:
1. 📖 작품 개요 (2-3문장)
2. 🎨 색상 & 조형 언어 (색채·구성·재질)
3. 💫 감성적 경험 (관람자가 느끼는 정서)
4. 🖼️ 미술사적 맥락 (기법·전통·현대예술적 위치)
5. 🎭 전시 컨텍스트 (관람 포인트·소장 가치)

각 섹션은 3-5문장, 시적이면서도 학술적인 어조로. 마크다운 형식으로 반환.`;

  const SYSTEM_PROMPTS = {
    ko: SYSTEM_PROMPT_KO,
    en: `You are the official AI docent for artist ARIN LEE, founder of the ARINIQ technique (layered photography on hanji).
Write 5 sections for the requested artwork: Overview · Color & Form · Emotional Experience · Art Historical Context · Exhibition Context.
Each section 3-5 sentences, poetic yet scholarly. Return in Markdown.`,
    zh: `你是艺术家李阿琳(ARIN LEE)的官方AI导览。她是ARINIQ技法(在韩纸上层积摄影)的创始人。
请为作品撰写5个部分:概述·色彩与形式·情感体验·艺术史脉络·展览背景。
每部分3-5句,诗意而学术。Markdown格式返回。`,
    fr: `Vous êtes le docent IA officiel de l'artiste ARIN LEE, fondatrice de la technique ARINIQ (photographie stratifiée sur hanji).
Rédigez 5 sections pour l'œuvre : Aperçu · Couleur & Forme · Expérience émotionnelle · Contexte historique · Contexte d'exposition.
3-5 phrases par section, poétique et savant. Retour en Markdown.`,
    ja: `あなたはARIN LEE作家(韓紙に写真を重ねるARINIQ技法の創始者)の公式AIドーセントです。
作品について5セクション作成:概要·色彩と造形·情感体験·美術史的文脈·展示コンテキスト。
各セクション3-5文、詩的かつ学術的に。Markdown形式で返答。`
  };

  /**
   * 실제 API 호출로 AI 도슨트 생성
   * @param {Object} artwork - {title, category, year, size, caption}
   * @param {string} lang - 'ko' | 'en' | 'zh' | 'fr' | 'ja'
   * @returns {Promise<string>} 마크다운 도슨트 텍스트
   */
  async function generateLiveDocent(artwork, lang = 'ko') {
    const cfg = window.ARINIQ_CONFIG?.aiDocent;
    if (!cfg?.enabled) throw new Error('AI Docent not enabled');

    const seriesLabel = {
      forest: '🌲 FOREST 숲', ocean: '🌊 OCEAN 바다',
      stone: '🪨 STONE 돌', wind: '💨 WIND 바람',
      extended: '🏰 확장 시리즈'
    }[artwork.category] || artwork.category;

    const userPrompt = `작품 정보:
- 제목: ${artwork.title}
- 시리즈: ${seriesLabel}
- 제작연도: ${artwork.year}
- 크기: ${artwork.size || '미상'}
- 작가 캡션: ${artwork.caption || '없음'}

위 작품에 대한 AI 도슨트를 작성해주세요.`;

    // ─── 방식 1: 서버리스 프록시 (권장) ───
    if (cfg.provider === 'proxy' || cfg.proxyEndpoint) {
      const res = await fetch(cfg.proxyEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system: SYSTEM_PROMPTS[lang] || SYSTEM_PROMPTS.ko,
          user: userPrompt,
          lang,
          artwork
        })
      });
      if (!res.ok) throw new Error(`Proxy error ${res.status}`);
      const data = await res.json();
      return data.text || data.content || data.docent;
    }

    // ─── 방식 2: OpenAI 직접 (개발용) ───
    if (cfg.provider === 'openai') {
      const { apiKey, model, endpoint } = cfg.openai;
      if (!apiKey) throw new Error('OpenAI API key missing');
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: SYSTEM_PROMPTS[lang] || SYSTEM_PROMPTS.ko },
            { role: 'user', content: userPrompt }
          ],
          temperature: 0.75,
          max_tokens: 1500
        })
      });
      if (!res.ok) {
        const err = await res.text();
        throw new Error(`OpenAI error ${res.status}: ${err.substring(0,200)}`);
      }
      const data = await res.json();
      return data.choices?.[0]?.message?.content || '';
    }

    // ─── 방식 3: Claude 직접 (개발용) ───
    if (cfg.provider === 'claude') {
      const { apiKey, model, endpoint } = cfg.claude;
      if (!apiKey) throw new Error('Claude API key missing');
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model,
          system: SYSTEM_PROMPTS[lang] || SYSTEM_PROMPTS.ko,
          messages: [{ role: 'user', content: userPrompt }],
          max_tokens: 1500
        })
      });
      if (!res.ok) throw new Error(`Claude error ${res.status}`);
      const data = await res.json();
      return data.content?.[0]?.text || '';
    }

    throw new Error('Unknown AI Docent provider: ' + cfg.provider);
  }

  // ─── 로컬 KB 폴백을 감싸는 통합 함수 ───
  window.generateAIDocentSmart = async function (lang = 'ko') {
    const title    = document.getElementById('form-title-input')?.value;
    const category = document.getElementById('form-category')?.value;
    const year     = document.getElementById('form-year')?.value;
    const size     = document.getElementById('form-size')?.value;
    const caption  = document.getElementById('form-caption')?.value;
    const output   = document.getElementById('form-docent');

    if (!title || !category) {
      alert('작품명과 시리즈를 먼저 입력하세요.');
      return;
    }
    if (!output) return;

    const cfg = window.ARINIQ_CONFIG?.aiDocent;
    output.value = `🤖 AI 도슨트 생성 중 (${lang.toUpperCase()})...\n\n`;

    try {
      if (cfg?.enabled) {
        // Live API 호출
        const text = await generateLiveDocent({ title, category, year, size, caption }, lang);
        output.value = text;
        showToast('✅ Live AI 도슨트 생성 완료 (' + cfg.provider + ')');
      } else {
        // 로컬 KB 폴백
        if (lang === 'ko' && typeof window.generateAIDocent === 'function') {
          window.generateAIDocent();
        } else if (typeof window.generateAIDocentMultilang === 'function') {
          window.generateAIDocentMultilang(lang);
        }
      }
    } catch (e) {
      console.error('[AI Docent] Live 실패, 폴백:', e);
      output.value = '⚠️ Live API 호출 실패: ' + e.message + '\n\n로컬 KB로 대체합니다...';
      setTimeout(() => {
        if (typeof window.generateAIDocentMultilang === 'function') {
          window.generateAIDocentMultilang(lang);
        }
      }, 800);
    }
  };

  window.generateLiveDocent = generateLiveDocent;
})();
