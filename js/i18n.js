/* ============================================================
   ARINIQ v7 · i18n Multi-language UI Switcher
   ------------------------------------------------------------
   Languages: ko (default), en, zh, fr, ja
   Elements marked with data-i18n="key" auto-translate.
   Placeholders: data-i18n-placeholder="key"
   ============================================================ */

(function () {
  'use strict';

  const DICT = {
    // ---------- Global / Nav ----------
    'nav.about':        { ko: 'About',       en: 'About',       zh: '关于',       fr: 'À propos',    ja: 'アバウト' },
    'nav.essay':        { ko: 'Photo Essay', en: 'Photo Essay', zh: '摄影随笔',   fr: 'Photo Essay', ja: 'フォトエッセイ' },
    'nav.gallery':      { ko: 'Gallery',     en: 'Gallery',     zh: '画廊',       fr: 'Galerie',     ja: 'ギャラリー' },
    'nav.vip':          { ko: 'VIP Room',    en: 'VIP Room',    zh: 'VIP室',      fr: 'Salon VIP',   ja: 'VIPルーム' },
    'nav.extension':    { ko: 'Extension',   en: 'Extension',   zh: '扩展',       fr: 'Extension',   ja: '拡張' },
    'nav.universe':     { ko: 'Universe',    en: 'Universe',    zh: '宇宙',       fr: 'Univers',     ja: 'ユニバース' },
    'nav.onechat':      { ko: 'OneChat',     en: 'OneChat',     zh: '一聊',       fr: 'OneChat',     ja: 'OneChat' },
    'nav.contact':      { ko: 'Contact',     en: 'Contact',     zh: '联系',       fr: 'Contact',     ja: 'コンタクト' },

    // ---------- Hero ----------
    'hero.eyebrow':     { ko: 'ARINIQ · Since 1994',
                          en: 'ARINIQ · Since 1994',
                          zh: 'ARINIQ · 自 1994',
                          fr: 'ARINIQ · Depuis 1994',
                          ja: 'ARINIQ · 1994年より' },
    'hero.title':       { ko: '아린스럽게, 아리니크',
                          en: 'ARINly, ARINIQ',
                          zh: '如同阿琳, 阿琳尼克',
                          fr: 'À la manière d\'ARIN, ARINIQ',
                          ja: 'アリンらしく、アリニク' },
    'hero.sub':         { ko: '자연과 인간이 함께 치유되는 예술',
                          en: 'Art where nature and humanity heal together',
                          zh: '让自然与人共同疗愈的艺术',
                          fr: 'L\'art où la nature et l\'humanité se guérissent',
                          ja: '自然と人間が共に癒される芸術' },
    'hero.cta.explore': { ko: '작품 둘러보기', en: 'Explore Works', zh: '探索作品', fr: 'Explorer les œuvres', ja: '作品を見る' },
    'hero.cta.chat':    { ko: '원챗동행 대화', en: 'Chat with OneChat', zh: '开始对话', fr: 'Discuter', ja: 'チャット' },

    // ---------- About ----------
    'about.eyebrow':    { ko: '01 · ABOUT', en: '01 · ABOUT', zh: '01 · 关于', fr: '01 · À PROPOS', ja: '01 · アバウト' },
    'about.title':      { ko: '이아린 ARIN LEE', en: 'ARIN LEE', zh: '李阿琳', fr: 'ARIN LEE', ja: 'イ・アリン' },

    // ---------- Photo Essay ----------
    'essay.eyebrow':    { ko: '02 · PHOTO ESSAY', en: '02 · PHOTO ESSAY', zh: '02 · 摄影随笔', fr: '02 · PHOTO ESSAY', ja: '02 · フォトエッセイ' },
    'essay.title':      { ko: '네 가지 자연, 네 가지 이야기',
                          en: 'Four Natures, Four Stories',
                          zh: '四种自然, 四个故事',
                          fr: 'Quatre natures, quatre histoires',
                          ja: '四つの自然、四つの物語' },
    'essay.sub':        { ko: '축적 · 공존 · 존재 · 순환',
                          en: 'Accumulation · Coexistence · Existence · Cycle',
                          zh: '积累 · 共存 · 存在 · 循环',
                          fr: 'Accumulation · Coexistence · Existence · Cycle',
                          ja: '蓄積 · 共存 · 存在 · 循環' },

    // ---------- Gallery ----------
    'gallery.eyebrow':  { ko: '03 · GALLERY & COLLECT', en: '03 · GALLERY & COLLECT', zh: '03 · 画廊 & 收藏', fr: '03 · GALERIE & COLLECT', ja: '03 · ギャラリー & コレクト' },
    'gallery.title':    { ko: '작품 갤러리 & 소장 문의',
                          en: 'Artwork Gallery & Collection Inquiry',
                          zh: '作品画廊 & 收藏咨询',
                          fr: 'Galerie & demande d\'acquisition',
                          ja: '作品ギャラリー & コレクション問合せ' },

    // ---------- VIP ----------
    'vip.eyebrow':      { ko: '04 · PRIVATE VIEWING ROOM', en: '04 · PRIVATE VIEWING ROOM', zh: '04 · 私人观赏室', fr: '04 · SALON PRIVÉ', ja: '04 · プライベートビューイングルーム' },

    // ---------- Extension (v7) ----------
    'ext.eyebrow':      { ko: '05 · ARINIQ EXTENSION', en: '05 · ARINIQ EXTENSION', zh: '05 · ARINIQ 扩展', fr: '05 · EXTENSION ARINIQ', ja: '05 · ARINIQ エクステンション' },
    'ext.title':        { ko: '아카이브 확장 프로젝트 2026',
                          en: 'Archive Expansion Project 2026',
                          zh: '档案扩展项目 2026',
                          fr: 'Projet d\'extension d\'archives 2026',
                          ja: 'アーカイブ拡張プロジェクト 2026' },
    'ext.sub':          { ko: '대형 조형물 · 굿즈 · NFT — AI가 작품을 분석해 확장 방향을 제안합니다',
                          en: 'Large sculptures · Goods · NFT — AI analyzes artwork and proposes extensions',
                          zh: '大型雕塑 · 商品 · NFT — AI分析作品并提出扩展方向',
                          fr: 'Sculptures · Produits · NFT — L\'IA analyse et propose des extensions',
                          ja: '大型立体 · グッズ · NFT — AIが作品を分析し拡張を提案' },

    // ---------- Universe (v7) ----------
    'uni.eyebrow':      { ko: '06 · ARINIQ UNIVERSE', en: '06 · ARINIQ UNIVERSE', zh: '06 · ARINIQ 宇宙', fr: '06 · UNIVERS ARINIQ', ja: '06 · ARINIQ ユニバース' },
    'uni.title':        { ko: '한국문화 AI 플랫폼',
                          en: 'Korean Culture AI Platform',
                          zh: '韩国文化AI平台',
                          fr: 'Plateforme IA de culture coréenne',
                          ja: '韓国文化AIプラットフォーム' },
    'uni.sub':          { ko: '6대 카테고리 · 5종 AI 엔진',
                          en: '6 Categories · 5 AI Engines',
                          zh: '6大类别 · 5款AI引擎',
                          fr: '6 catégories · 5 moteurs IA',
                          ja: '6大カテゴリー · 5種AIエンジン' },

    // ---------- OneChat (v7) ----------
    'oc.eyebrow':       { ko: '07 · ONECHAT × 동행', en: '07 · ONECHAT × COMPANION', zh: '07 · ONECHAT × 同行', fr: '07 · ONECHAT × COMPAGNON', ja: '07 · ONECHAT × 同行' },
    'oc.title':         { ko: '팬덤 플랫폼',
                          en: 'Fandom Platform',
                          zh: '粉丝平台',
                          fr: 'Plateforme fandom',
                          ja: 'ファンダムプラットフォーム' },
    'oc.sub':           { ko: 'REAL · WITH · TOGETHER — 3단계 신뢰 구조',
                          en: 'REAL · WITH · TOGETHER — 3-Tier Trust',
                          zh: 'REAL · WITH · TOGETHER — 三层信任',
                          fr: 'REAL · WITH · TOGETHER — Confiance à 3 niveaux',
                          ja: 'REAL · WITH · TOGETHER — 3段階の信頼構造' },

    // ---------- Contact ----------
    'contact.eyebrow':  { ko: '08 · CONTACT & GUESTBOOK', en: '08 · CONTACT & GUESTBOOK', zh: '08 · 联系 & 留言', fr: '08 · CONTACT & LIVRE D\'OR', ja: '08 · コンタクト & ゲストブック' },

    // ---------- Common ----------
    'common.learn':     { ko: '자세히 보기', en: 'Learn more', zh: '了解更多', fr: 'En savoir plus', ja: '詳しく見る' },
    'common.inquire':   { ko: '구매 문의', en: 'Inquire', zh: '咨询', fr: 'Se renseigner', ja: '問い合わせ' },
    'common.close':     { ko: '닫기', en: 'Close', zh: '关闭', fr: 'Fermer', ja: '閉じる' },
    'common.share':     { ko: '공유', en: 'Share', zh: '分享', fr: 'Partager', ja: 'シェア' },
    'common.save':      { ko: '저장', en: 'Save', zh: '保存', fr: 'Enregistrer', ja: '保存' },
    'common.cancel':    { ko: '취소', en: 'Cancel', zh: '取消', fr: 'Annuler', ja: 'キャンセル' },
    'common.submit':    { ko: '제출', en: 'Submit', zh: '提交', fr: 'Soumettre', ja: '送信' },

    // ---------- Auth ----------
    'auth.signin':      { ko: '로그인', en: 'Sign In', zh: '登录', fr: 'Se connecter', ja: 'ログイン' },
    'auth.signup':      { ko: '회원가입', en: 'Sign Up', zh: '注册', fr: 'S\'inscrire', ja: '新規登録' },
    'auth.guest':       { ko: '게스트로 둘러보기', en: 'Continue as Guest', zh: '以访客身份浏览', fr: 'Continuer en invité', ja: 'ゲストとして続ける' },
    'auth.google':      { ko: 'Google로 계속하기', en: 'Continue with Google', zh: '使用Google继续', fr: 'Continuer avec Google', ja: 'Googleで続ける' },
    'auth.email':       { ko: '이메일', en: 'Email', zh: '邮箱', fr: 'Email', ja: 'メール' },
    'auth.password':    { ko: '비밀번호', en: 'Password', zh: '密码', fr: 'Mot de passe', ja: 'パスワード' },
    'auth.name':        { ko: '이름 / 닉네임', en: 'Name / Nickname', zh: '姓名 / 昵称', fr: 'Nom / Pseudo', ja: '名前 / ニックネーム' },
    'auth.welcome':     { ko: 'ARINIQ에 오신 것을 환영합니다',
                          en: 'Welcome to ARINIQ',
                          zh: '欢迎来到ARINIQ',
                          fr: 'Bienvenue chez ARINIQ',
                          ja: 'ARINIQへようこそ' },
  };

  const LANGS = [
    { code: 'ko', label: '한국어', flag: '🇰🇷' },
    { code: 'en', label: 'English', flag: '🇬🇧' },
    { code: 'zh', label: '中文',    flag: '🇨🇳' },
    { code: 'fr', label: 'Français',flag: '🇫🇷' },
    { code: 'ja', label: '日本語',  flag: '🇯🇵' }
  ];

  window.ARINIQ_I18N = {
    lang: localStorage.getItem('ariniq_lang') || 'ko',
    dict: DICT,
    langs: LANGS,

    t(key) {
      const entry = DICT[key];
      if (!entry) return key;
      return entry[this.lang] || entry.ko || key;
    },

    setLang(code) {
      if (!LANGS.find(l => l.code === code)) return;
      this.lang = code;
      localStorage.setItem('ariniq_lang', code);
      document.documentElement.lang = code;
      this.apply();
      document.dispatchEvent(new CustomEvent('ariniq:langchange', { detail: { lang: code } }));
    },

    apply() {
      document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        const val = this.t(key);
        if (val && val !== key) el.textContent = val;
      });
      document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        const val = this.t(key);
        if (val && val !== key) el.setAttribute('placeholder', val);
      });
      // Update language switcher UI
      const sw = document.getElementById('lang-switcher-current');
      if (sw) {
        const cur = LANGS.find(l => l.code === this.lang);
        sw.innerHTML = `<span>${cur.flag}</span><span>${cur.label}</span>`;
      }
    },

    buildSwitcher(container) {
      if (!container) return;
      const cur = LANGS.find(l => l.code === this.lang);
      container.innerHTML = `
        <div class="lang-switcher">
          <button class="lang-current" id="lang-switcher-current" onclick="document.getElementById('lang-menu').classList.toggle('open')">
            <span>${cur.flag}</span><span>${cur.label}</span><span class="lang-arrow">▾</span>
          </button>
          <div class="lang-menu" id="lang-menu">
            ${LANGS.map(l => `
              <button class="lang-item ${l.code === this.lang ? 'active' : ''}" onclick="ARINIQ_I18N.setLang('${l.code}'); document.getElementById('lang-menu').classList.remove('open');">
                <span>${l.flag}</span><span>${l.label}</span>
              </button>
            `).join('')}
          </div>
        </div>`;
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    const holder = document.getElementById('lang-switcher-holder');
    if (holder) window.ARINIQ_I18N.buildSwitcher(holder);
    window.ARINIQ_I18N.apply();
    document.documentElement.lang = window.ARINIQ_I18N.lang;

    // Close menu on outside click
    document.addEventListener('click', e => {
      const menu = document.getElementById('lang-menu');
      if (!menu) return;
      if (!e.target.closest('.lang-switcher')) menu.classList.remove('open');
    });
  });
})();
