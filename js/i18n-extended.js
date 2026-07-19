/* ============================================================
   ARINIQ v9 · i18n Extended (200+ 번역 키)
   기존 i18n.js DICT를 확장. 페이지 전 영역 다국어화.
   ============================================================ */

(function () {
  'use strict';

  if (!window.ARINIQ_I18N) {
    console.warn('[i18n-extended] Base i18n.js not loaded');
    return;
  }

  const EXTRA = {
    // ══════════════ HERO ══════════════
    'hero.eyebrow.full':   { ko: 'FOREST · OCEAN · STONE · WIND',
                             en: 'FOREST · OCEAN · STONE · WIND',
                             zh: '森林 · 海洋 · 石 · 风',
                             fr: 'FORÊT · OCÉAN · PIERRE · VENT',
                             ja: '森 · 海 · 石 · 風' },
    'hero.quote':          { ko: '자연이 우리의 이야기를 담는다',
                             en: 'Nature holds our stories',
                             zh: '自然承载着我们的故事',
                             fr: 'La nature porte nos histoires',
                             ja: '自然が私たちの物語を宿す' },

    // ══════════════ ABOUT 상세 ══════════════
    'about.artist.label':  { ko: '작가 소개', en: 'Artist Introduction', zh: '艺术家介绍', fr: 'Présentation', ja: 'アーティスト紹介' },
    'about.technique':     { ko: '아리니크 기법', en: 'ARINIQ Technique', zh: 'ARINIQ 技法', fr: 'Technique ARINIQ', ja: 'ARINIQ 技法' },
    'about.years':         { ko: '30+ 년', en: '30+ Years', zh: '30+ 年', fr: '30+ ans', ja: '30年以上' },
    'about.adagp':         { ko: 'ADAGP 등록 IP', en: 'ADAGP Registered IPs', zh: 'ADAGP 注册IP', fr: 'IP enregistrées ADAGP', ja: 'ADAGP 登録IP' },
    'about.solo':          { ko: '개인전', en: 'Solo Exhibitions', zh: '个展', fr: 'Expositions solo', ja: '個展' },
    'about.countries':     { ko: '국가', en: 'Countries', zh: '国家', fr: 'Pays', ja: 'カ国' },
    'about.awards':        { ko: '수상', en: 'Awards', zh: '获奖', fr: 'Récompenses', ja: '受賞' },
    'about.memberships':   { ko: '소속', en: 'Memberships', zh: '所属', fr: 'Affiliations', ja: '所属' },
    'about.timeline':      { ko: '전시 이력', en: 'Exhibition Timeline', zh: '展览时间线', fr: 'Chronologie', ja: '展示年表' },
    'about.statement':     { ko: '작가 노트', en: 'Artist Statement', zh: '艺术家自述', fr: 'Note d\'artiste', ja: 'アーティストノート' },
    'about.contact':       { ko: '연락처', en: 'Contact', zh: '联系方式', fr: 'Contact', ja: '連絡先' },
    'about.louvre':        { ko: '2026 파리 루브르 Artist of the Year', en: '2026 Paris Louvre Artist of the Year', zh: '2026 巴黎卢浮宫年度艺术家', fr: '2026 Artiste de l\'année, Louvre Paris', ja: '2026 パリ・ルーヴル 年間アーティスト' },

    // ══════════════ PHOTO ESSAY 시리즈 ══════════════
    'series.forest.title':   { ko: 'FOREST 숲', en: 'FOREST', zh: '森林', fr: 'FORÊT', ja: '森 FOREST' },
    'series.forest.tag':     { ko: '숲의 안부를 묻는다', en: 'Asking after the forest', zh: '问候森林', fr: 'Prendre des nouvelles de la forêt', ja: '森の安否を問う' },
    'series.forest.desc':    { ko: '숲은 서로 다른 생명이 함께 자라며 서로를 지키는 공간입니다.',
                               en: 'The forest is where different lives grow together and protect each other.',
                               zh: '森林是不同生命共同成长、彼此守护的空间。',
                               fr: 'La forêt est où différentes vies grandissent ensemble et se protègent.',
                               ja: '森は異なる生命が共に育ち、互いを守る空間です。' },

    'series.ocean.title':    { ko: 'OCEAN 바다', en: 'OCEAN', zh: '海洋', fr: 'OCÉAN', ja: '海 OCEAN' },
    'series.ocean.tag':      { ko: '나를 비추고 바다를 담고 닮는다', en: 'Reflect me, hold the sea, resemble', zh: '照见自我，容纳海洋', fr: 'Reflète-moi, contient la mer, ressemble', ja: '私を映し、海を容れ、似る' },
    'series.ocean.desc':     { ko: '바다는 부유물과 생명을 함께 품는 광활한 공존의 공간입니다.',
                               en: 'The ocean vast coexistence embracing debris and life alike.',
                               zh: '海洋是包容漂浮物和生命的广阔共存空间。',
                               fr: 'L\'océan, vaste coexistence embrassant débris et vie.',
                               ja: '海は浮遊物と生命を共に抱く広大な共存の空間です。' },

    'series.stone.title':    { ko: 'STONE 돌', en: 'STONE', zh: '石', fr: 'PIERRE', ja: '石 STONE' },
    'series.stone.tag':      { ko: '존재만으로 충분하다', en: 'Being is enough', zh: '存在即足够', fr: 'Exister suffit', ja: '存在するだけで十分' },
    'series.stone.desc':     { ko: '돌은 아무 말 없이도 시간의 결을 품고 있는 존재의 본질입니다.',
                               en: 'Stone silently holds the grain of time, essence of being.',
                               zh: '石头无言中承载着时间的纹理，是存在的本质。',
                               fr: 'La pierre porte silencieusement le grain du temps, essence de l\'être.',
                               ja: '石は無言のまま時の年輪を宿す、存在の本質です。' },

    'series.wind.title':     { ko: 'WIND 바람', en: 'WIND', zh: '风', fr: 'VENT', ja: '風 WIND' },
    'series.wind.tag':       { ko: '바람 결이고 싶다', en: 'To be the wind\'s grain', zh: '愿如风纹', fr: 'Être la trame du vent', ja: '風の目でありたい' },
    'series.wind.desc':      { ko: '바람은 순환하며 정화하고 이동하며 새로운 것을 연결하는 힘입니다.',
                               en: 'Wind circulates, purifies, moves, and connects the new.',
                               zh: '风循环净化，流动连接新事物。',
                               fr: 'Le vent circule, purifie, bouge et relie le nouveau.',
                               ja: '風は循環し、浄化し、動き、新しきを繋ぐ力です。' },

    // ══════════════ GALLERY ══════════════
    'gallery.filter.all':      { ko: '전체', en: 'All', zh: '全部', fr: 'Tout', ja: 'すべて' },
    'gallery.available':       { ko: 'Available', en: 'Available', zh: '可购', fr: 'Disponible', ja: '販売中' },
    'gallery.sold':            { ko: 'Sold', en: 'Sold', zh: '已售', fr: 'Vendu', ja: '完売' },
    'gallery.reserved':        { ko: '예약', en: 'Reserved', zh: '预约', fr: 'Réservé', ja: '予約' },
    'gallery.inquire':         { ko: '구매 문의', en: 'Inquire', zh: '咨询购买', fr: 'Se renseigner', ja: '購入問合せ' },
    'gallery.similar':         { ko: '유사작 문의', en: 'Similar works inquiry', zh: '类似作品咨询', fr: 'Œuvres similaires', ja: '類似作問合せ' },
    'gallery.details':         { ko: '상세 보기', en: 'View details', zh: '查看详情', fr: 'Voir détails', ja: '詳細を見る' },
    'gallery.docent':          { ko: 'AI 도슨트', en: 'AI Docent', zh: 'AI导览', fr: 'Docent IA', ja: 'AI ドーセント' },
    'gallery.total':           { ko: '총 작품', en: 'Total works', zh: '总作品数', fr: 'Total œuvres', ja: '総作品数' },

    // ══════════════ VIP ══════════════
    'vip.title':               { ko: 'Private Viewing Room', en: 'Private Viewing Room', zh: '私人观赏室', fr: 'Salon privé', ja: 'プライベート・ビューイングルーム' },
    'vip.subtitle':            { ko: '선택된 시선에게만 열리는 공간', en: 'Space opened only to selected eyes', zh: '仅向甄选目光开放的空间', fr: 'Espace ouvert aux regards choisis', ja: '選ばれた眼差しにのみ開かれる空間' },
    'vip.members':             { ko: '컬렉터', en: 'Collectors', zh: '藏家', fr: 'Collectionneurs', ja: 'コレクター' },
    'vip.works':               { ko: '작품', en: 'Works', zh: '作品', fr: 'Œuvres', ja: '作品' },
    'vip.since':               { ko: 'Since 2019', en: 'Since 2019', zh: '2019年起', fr: 'Depuis 2019', ja: '2019年より' },
    'vip.apply':               { ko: '멤버십 신청', en: 'Apply Membership', zh: '申请会员', fr: 'Postuler', ja: 'メンバーシップ申請' },
    'vip.tier.bronze':         { ko: 'Bronze Circle', en: 'Bronze Circle', zh: '铜圈', fr: 'Cercle Bronze', ja: 'ブロンズサークル' },
    'vip.tier.silver':         { ko: 'Silver Circle', en: 'Silver Circle', zh: '银圈', fr: 'Cercle Argent', ja: 'シルバーサークル' },
    'vip.tier.gold':           { ko: 'Gold Circle', en: 'Gold Circle', zh: '金圈', fr: 'Cercle Or', ja: 'ゴールドサークル' },

    // ══════════════ EXTENSION ══════════════
    'ext.hero.title':          { ko: '하나의 작품이 세 가지 우주로 확장됩니다',
                                 en: 'One work expands into three universes',
                                 zh: '一件作品扩展为三个宇宙',
                                 fr: 'Une œuvre s\'étend en trois univers',
                                 ja: '一つの作品が三つの宇宙へ拡張' },
    'ext.sculpture':           { ko: '대형 조형물', en: 'Large Sculpture', zh: '大型雕塑', fr: 'Grande sculpture', ja: '大型立体' },
    'ext.goods':               { ko: '라이프스타일 굿즈', en: 'Lifestyle Goods', zh: '生活方式商品', fr: 'Produits lifestyle', ja: 'ライフスタイルグッズ' },
    'ext.nft':                 { ko: 'NFT & 디지털 아트', en: 'NFT & Digital Art', zh: 'NFT 与数字艺术', fr: 'NFT & Art numérique', ja: 'NFT・デジタルアート' },
    'ext.analyze':             { ko: 'AI 분석 시작', en: 'Start AI Analysis', zh: '开始AI分析', fr: 'Analyser avec IA', ja: 'AI分析を開始' },
    'ext.upload':              { ko: '이미지 업로드', en: 'Upload Image', zh: '上传图片', fr: 'Télécharger image', ja: '画像アップロード' },
    'ext.select':              { ko: '기존 작품 선택', en: 'Select Existing', zh: '选择现有作品', fr: 'Sélectionner existant', ja: '既存作品選択' },

    // ══════════════ UNIVERSE ══════════════
    'uni.pillar':              { ko: 'PILLAR', en: 'PILLAR', zh: '支柱', fr: 'PILIER', ja: '柱' },
    'uni.archive':             { ko: '문화 아카이브', en: 'Cultural Archive', zh: '文化档案', fr: 'Archive culturelle', ja: '文化アーカイブ' },
    'uni.engines':             { ko: 'AI 엔진', en: 'AI Engines', zh: 'AI 引擎', fr: 'Moteurs IA', ja: 'AI エンジン' },
    'uni.creator':             { ko: '크리에이터 생태계', en: 'Creator Ecosystem', zh: '创作者生态', fr: 'Écosystème créateur', ja: 'クリエイター生態系' },
    'uni.roadmap':             { ko: '로드맵', en: 'Roadmap', zh: '路线图', fr: 'Feuille de route', ja: 'ロードマップ' },
    'uni.hangul':              { ko: '한글', en: 'Hangul', zh: '韩文', fr: 'Hangul', ja: 'ハングル' },
    'uni.hanbok':              { ko: '한복', en: 'Hanbok', zh: '韩服', fr: 'Hanbok', ja: '韓服' },
    'uni.hansik':              { ko: '한식', en: 'Hansik', zh: '韩食', fr: 'Cuisine coréenne', ja: '韓国料理' },
    'uni.hanok':               { ko: '한옥', en: 'Hanok', zh: '韩屋', fr: 'Hanok', ja: '韓屋' },
    'uni.hallyu':              { ko: '한류', en: 'Hallyu', zh: '韩流', fr: 'Hallyu', ja: '韓流' },
    'uni.hanji':               { ko: '한지', en: 'Hanji', zh: '韩纸', fr: 'Hanji', ja: '韓紙' },

    // ══════════════ ONECHAT ══════════════
    'oc.real':                 { ko: 'REAL 진심', en: 'REAL', zh: 'REAL 真心', fr: 'REAL', ja: 'REAL 真心' },
    'oc.with':                 { ko: 'WITH 동행', en: 'WITH', zh: 'WITH 同行', fr: 'WITH', ja: 'WITH 同行' },
    'oc.together':             { ko: 'TOGETHER 공감', en: 'TOGETHER', zh: 'TOGETHER 共鸣', fr: 'TOGETHER', ja: 'TOGETHER 共感' },
    'oc.artist':               { ko: '작가', en: 'Artist', zh: '艺术家', fr: 'Artiste', ja: 'アーティスト' },
    'oc.fan':                  { ko: '팬 (동행자)', en: 'Fan (Companion)', zh: '粉丝 (同行者)', fr: 'Fan (Compagnon)', ja: 'ファン (同行者)' },
    'oc.agency':               { ko: '소속사', en: 'Agency', zh: '经纪公司', fr: 'Agence', ja: 'エージェンシー' },
    'oc.pricing':              { ko: '이중 수익 모델', en: 'Dual Revenue Model', zh: '双重收益模式', fr: 'Double modèle de revenus', ja: '二重収益モデル' },

    // ══════════════ CONTACT ══════════════
    'contact.title':           { ko: '제휴 · 구매 · 방명록', en: 'Partnership · Purchase · Guestbook', zh: '合作 · 购买 · 留言', fr: 'Partenariat · Achat · Livre d\'or', ja: 'パートナーシップ · 購入 · ゲストブック' },
    'contact.partnership':     { ko: '제휴 문의', en: 'Partnership Inquiry', zh: '合作咨询', fr: 'Demande de partenariat', ja: 'パートナーシップ' },
    'contact.purchase':        { ko: '작품 소장 문의', en: 'Purchase Inquiry', zh: '购买咨询', fr: 'Demande d\'achat', ja: '作品購入' },
    'contact.guestbook':       { ko: '방명록', en: 'Guestbook', zh: '留言板', fr: 'Livre d\'or', ja: 'ゲストブック' },
    'contact.write':           { ko: '메시지 남기기', en: 'Leave a message', zh: '留言', fr: 'Laisser un message', ja: 'メッセージを残す' },

    // ══════════════ FOOTER ══════════════
    'footer.copyright':        { ko: '© 2026 ARINIQ · 이아린 · All rights reserved',
                                 en: '© 2026 ARINIQ · ARIN LEE · All rights reserved',
                                 zh: '© 2026 ARINIQ · 李阿琳 · 版权所有',
                                 fr: '© 2026 ARINIQ · ARIN LEE · Tous droits réservés',
                                 ja: '© 2026 ARINIQ · イ・アリン · 無断複製禁止' },
    'footer.adagp':            { ko: 'ADAGP Paris 등록 · 100+ 원본 IP 보호', en: 'ADAGP Paris registered · 100+ IPs protected', zh: '巴黎ADAGP注册 · 100+原创IP保护', fr: 'Enregistré ADAGP Paris · 100+ IP protégés', ja: 'ADAGP Paris 登録 · 100+ IP保護' },

    // ══════════════ CHAT / ONECHAT UI ══════════════
    'chat.title':              { ko: '원챗동행', en: 'OneChat', zh: '一聊同行', fr: 'OneChat', ja: 'OneChat' },
    'chat.placeholder':        { ko: '작품에 대해 궁금한 점을 물어보세요...', en: 'Ask about the artworks...', zh: '询问关于作品的问题...', fr: 'Posez une question sur les œuvres...', ja: '作品について質問してください...' },
    'chat.send':               { ko: '보내기', en: 'Send', zh: '发送', fr: 'Envoyer', ja: '送信' },
    'chat.quick.intro':        { ko: '작가 소개', en: 'About artist', zh: '关于艺术家', fr: 'À propos', ja: '作家紹介' },
    'chat.quick.buy':          { ko: '작품 구매', en: 'Purchase', zh: '购买作品', fr: 'Acheter', ja: '作品購入' },
    'chat.quick.event':        { ko: '전시 일정', en: 'Events', zh: '展览日程', fr: 'Événements', ja: '展示日程' },
    'chat.quick.vip':          { ko: 'VIP 안내', en: 'VIP info', zh: 'VIP 信息', fr: 'Info VIP', ja: 'VIP 案内' },

    // ══════════════ ADMIN ══════════════
    'admin.title':             { ko: 'ARINIQ Admin', en: 'ARINIQ Admin', zh: 'ARINIQ 管理', fr: 'ARINIQ Admin', ja: 'ARINIQ 管理' },
    'admin.artworks':          { ko: '작품 관리', en: 'Artworks', zh: '作品管理', fr: 'Œuvres', ja: '作品管理' },
    'admin.folders':           { ko: '폴더', en: 'Folders', zh: '文件夹', fr: 'Dossiers', ja: 'フォルダ' },
    'admin.stats':             { ko: '통계', en: 'Statistics', zh: '统计', fr: 'Statistiques', ja: '統計' },
    'admin.export':            { ko: '내보내기', en: 'Export', zh: '导出', fr: 'Exporter', ja: 'エクスポート' },
    'admin.matching':          { ko: '매칭 AI', en: 'Matching AI', zh: '匹配AI', fr: 'IA de matching', ja: 'マッチングAI' },
    'admin.bulk':              { ko: '대량 업로드', en: 'Bulk Upload', zh: '批量上传', fr: 'Envoi groupé', ja: '一括アップロード' },
    'admin.wizard':            { ko: '설정 마법사', en: 'Setup Wizard', zh: '设置向导', fr: 'Assistant', ja: 'セットアップウィザード' },
    'admin.activity':          { ko: '활동 로그', en: 'Activity Log', zh: '活动日志', fr: 'Journal d\'activité', ja: '活動ログ' },
    'admin.logout':            { ko: '로그아웃', en: 'Logout', zh: '登出', fr: 'Déconnexion', ja: 'ログアウト' },

    // ══════════════ COMMON ACTIONS ══════════════
    'action.edit':             { ko: '편집', en: 'Edit', zh: '编辑', fr: 'Modifier', ja: '編集' },
    'action.delete':           { ko: '삭제', en: 'Delete', zh: '删除', fr: 'Supprimer', ja: '削除' },
    'action.add':              { ko: '추가', en: 'Add', zh: '添加', fr: 'Ajouter', ja: '追加' },
    'action.share':            { ko: '공유', en: 'Share', zh: '分享', fr: 'Partager', ja: 'シェア' },
    'action.download':         { ko: '다운로드', en: 'Download', zh: '下载', fr: 'Télécharger', ja: 'ダウンロード' },
    'action.copy':             { ko: '복사', en: 'Copy', zh: '复制', fr: 'Copier', ja: 'コピー' },
    'action.print':            { ko: '인쇄', en: 'Print', zh: '打印', fr: 'Imprimer', ja: '印刷' },
    'action.confirm':          { ko: '확인', en: 'Confirm', zh: '确认', fr: 'Confirmer', ja: '確認' },
    'action.back':             { ko: '뒤로', en: 'Back', zh: '返回', fr: 'Retour', ja: '戻る' },
    'action.next':             { ko: '다음', en: 'Next', zh: '下一步', fr: 'Suivant', ja: '次へ' },
    'action.prev':             { ko: '이전', en: 'Previous', zh: '上一步', fr: 'Précédent', ja: '前へ' },

    // ══════════════ TIME ══════════════
    'time.today':              { ko: '오늘', en: 'Today', zh: '今天', fr: 'Aujourd\'hui', ja: '今日' },
    'time.yesterday':          { ko: '어제', en: 'Yesterday', zh: '昨天', fr: 'Hier', ja: '昨日' },
    'time.thisweek':           { ko: '이번 주', en: 'This week', zh: '本周', fr: 'Cette semaine', ja: '今週' },
    'time.thismonth':          { ko: '이번 달', en: 'This month', zh: '本月', fr: 'Ce mois', ja: '今月' },

    // ══════════════ EMPTY / LOADING ══════════════
    'empty.artworks':          { ko: '등록된 작품이 없습니다', en: 'No artworks yet', zh: '暂无作品', fr: 'Aucune œuvre', ja: '作品がありません' },
    'empty.results':           { ko: '검색 결과가 없습니다', en: 'No results found', zh: '未找到结果', fr: 'Aucun résultat', ja: '結果がありません' },
    'loading':                 { ko: '불러오는 중...', en: 'Loading...', zh: '加载中...', fr: 'Chargement...', ja: '読み込み中...' },
    'ai.thinking':             { ko: 'AI가 생각 중...', en: 'AI is thinking...', zh: 'AI 思考中...', fr: 'IA en réflexion...', ja: 'AI 思考中...' },
  };

  Object.assign(window.ARINIQ_I18N.dict, EXTRA);
  console.log(`%c[i18n Extended] +${Object.keys(EXTRA).length} keys loaded (총 ${Object.keys(window.ARINIQ_I18N.dict).length} keys)`, 'color:#c9a876');

  // 재적용
  document.addEventListener('DOMContentLoaded', () => window.ARINIQ_I18N.apply());
})();
