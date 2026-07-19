/* ============================================================
   ARINIQ v6 EXTENSIONS
   ────────────────────────────────────────────────────────────
   1. 📁 폴더 그룹핑 시스템
   2. 📄 PDF 카탈로그 자동 생성 (jsPDF)
   3. 📱 SNS 다중 공유 (인스타·페북·틱톡·유튜브·스레드·X·카카오·라인)
   4. 🌍 AI 도슨트 다국어 확장 (한·영·중·프)
   5. 🔗 실제 공유 링크 생성
   6. ☁️ 하이브리드 백엔드 준비 (Firebase 옵션)
   7. 🎯 아티스트 매칭 AI
   ============================================================ */

// ============ 폴더 시스템 (v6-1) ============
const FOLDERS_KEY = 'ariniq_folders_v6';

const DEFAULT_FOLDERS = [
  { id: 'f_all',       name: '📁 전체 작품',      color: '#c9a876', system: true },
  { id: 'f_2026paris', name: '🏰 2026 파리 루브르', color: '#b8945a', system: false },
  { id: 'f_seoul_art', name: '🎨 서울아트쇼 2026', color: '#5a7a3d', system: false },
  { id: 'f_vip',       name: '🔒 VIP 뷰잉룸 전용',   color: '#7d6a4a', system: false }
];

function getFolders() {
  const stored = localStorage.getItem(FOLDERS_KEY);
  if (!stored) {
    localStorage.setItem(FOLDERS_KEY, JSON.stringify(DEFAULT_FOLDERS));
    return DEFAULT_FOLDERS;
  }
  try { return JSON.parse(stored); } catch(e) { return DEFAULT_FOLDERS; }
}

function saveFolders(folders) {
  localStorage.setItem(FOLDERS_KEY, JSON.stringify(folders));
  renderFolderList();
}

function createFolder() {
  const name = prompt('새 폴더 이름을 입력하세요:', '');
  if (!name || !name.trim()) return;
  const folders = getFolders();
  folders.push({
    id: 'f_' + Date.now().toString(36),
    name: '📂 ' + name.trim(),
    color: '#c9a876',
    system: false
  });
  saveFolders(folders);
  showToast('폴더가 생성되었습니다.');
}

function deleteFolder(id) {
  const folders = getFolders();
  const f = folders.find(x => x.id === id);
  if (!f || f.system) { alert('시스템 폴더는 삭제할 수 없습니다.'); return; }
  if (!confirm(`"${f.name}" 폴더를 삭제하시겠습니까?\n(작품은 삭제되지 않고 폴더에서만 제거됩니다.)`)) return;
  // 작품에서 폴더 태그 제거
  const artworks = getArtworks();
  artworks.forEach(a => {
    if (a.folders) a.folders = a.folders.filter(fid => fid !== id);
  });
  saveArtworks(artworks);
  saveFolders(folders.filter(x => x.id !== id));
  showToast('폴더가 삭제되었습니다.');
}

function toggleArtworkFolder(artworkId, folderId) {
  const artworks = getArtworks();
  const a = artworks.find(x => x.id === artworkId);
  if (!a) return;
  if (!a.folders) a.folders = [];
  if (a.folders.includes(folderId)) {
    a.folders = a.folders.filter(f => f !== folderId);
  } else {
    a.folders.push(folderId);
  }
  saveArtworks(artworks);
  renderFolderAssignList();
}

function renderFolderList() {
  const container = document.getElementById('folder-list');
  if (!container) return;
  const folders = getFolders();
  const artworks = getArtworks();

  container.innerHTML = folders.map(f => {
    const count = f.id === 'f_all' ? artworks.length :
      artworks.filter(a => a.folders && a.folders.includes(f.id)).length;
    return `
      <div class="folder-item" style="border-left-color:${f.color}">
        <div class="folder-info">
          <strong>${escapeHtml(f.name)}</strong>
          <span>${count} 작품</span>
        </div>
        <div class="folder-actions">
          <button class="folder-btn" onclick="openFolderAssign('${f.id}')" ${f.id === 'f_all' ? 'disabled' : ''}>
            🎯 작품 지정
          </button>
          ${!f.system ? `<button class="folder-btn del" onclick="deleteFolder('${f.id}')">🗑️</button>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

let currentFolderId = null;
function openFolderAssign(folderId) {
  currentFolderId = folderId;
  document.getElementById('folder-assign-modal').classList.add('active');
  const folders = getFolders();
  const f = folders.find(x => x.id === folderId);
  document.getElementById('folder-assign-title').textContent = f ? `"${f.name}" 폴더에 작품 지정` : '작품 지정';
  renderFolderAssignList();
}

function closeFolderAssign() {
  document.getElementById('folder-assign-modal').classList.remove('active');
  currentFolderId = null;
}

function renderFolderAssignList() {
  const list = document.getElementById('folder-assign-list');
  if (!list || !currentFolderId) return;
  const artworks = getArtworks();
  list.innerHTML = artworks.map(a => {
    const inFolder = a.folders && a.folders.includes(currentFolderId);
    return `
      <label class="folder-assign-row ${inFolder ? 'checked' : ''}">
        <input type="checkbox" ${inFolder ? 'checked' : ''}
               onchange="toggleArtworkFolder('${a.id}', '${currentFolderId}')">
        <div class="assign-thumb" style="background-image:url('${escapeAttr(a.image)}')"></div>
        <div class="assign-info">
          <strong>${escapeHtml(a.title)}</strong>
          <span>${categoryLabel(a.category)} · ${a.year}</span>
        </div>
      </label>
    `;
  }).join('');
}

// ============ PDF 카탈로그 자동 생성 (v6-2) ============
async function generatePDFCatalog(folderId) {
  showToast('📄 PDF 카탈로그 생성 중... 잠시만 기다려주세요.');

  // jsPDF 로드 확인
  if (typeof window.jspdf === 'undefined') {
    alert('PDF 라이브러리를 로딩 중입니다. 잠시 후 다시 시도해주세요.');
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const artworks = getArtworks();
  const targetList = folderId && folderId !== 'f_all'
    ? artworks.filter(a => a.folders && a.folders.includes(folderId))
    : artworks;

  if (targetList.length === 0) {
    alert('해당 폴더에 작품이 없습니다.');
    return;
  }

  const folders = getFolders();
  const folder = folders.find(x => x.id === folderId);
  const catalogName = folder ? folder.name.replace(/[📁📂🏰🎨🔒]\s*/, '') : '전체 작품';

  // ===== 커버 페이지 =====
  doc.setFillColor(42, 36, 25);
  doc.rect(0, 0, 210, 297, 'F');

  doc.setTextColor(201, 168, 118);
  doc.setFontSize(10);
  doc.text('A R I N I Q · C A T A L O G U E', 105, 60, { align: 'center' });

  doc.setDrawColor(184, 148, 90);
  doc.setLineWidth(0.3);
  doc.line(60, 65, 150, 65);

  doc.setTextColor(255, 249, 236);
  doc.setFontSize(28);
  doc.text('ARINIQ', 105, 130, { align: 'center' });

  doc.setFontSize(12);
  doc.text('Arin Lee · Photo-based Mixed Media', 105, 142, { align: 'center' });

  doc.setDrawColor(184, 148, 90);
  doc.line(80, 155, 130, 155);

  doc.setTextColor(201, 168, 118);
  doc.setFontSize(11);
  doc.text(catalogName, 105, 175, { align: 'center' });

  doc.setFontSize(9);
  doc.text(`${targetList.length} works · ${new Date().toISOString().split('T')[0]}`, 105, 185, { align: 'center' });

  doc.setTextColor(184, 148, 90);
  doc.setFontSize(8);
  doc.text('ADAGP Paris · 100+ Registered IPs', 105, 275, { align: 'center' });
  doc.text('kirinlee@naver.com · +82 10 6262 1236', 105, 282, { align: 'center' });

  // ===== 각 작품 페이지 =====
  for (let i = 0; i < targetList.length; i++) {
    const a = targetList[i];
    doc.addPage();
    doc.setTextColor(42, 36, 25);
    doc.setFillColor(250, 246, 239);
    doc.rect(0, 0, 210, 297, 'F');

    // 이미지 임베드 (canvas로 변환)
    try {
      if (a.image && a.image.startsWith('http')) {
        const imgData = await loadImageAsDataURL(a.image);
        if (imgData) {
          doc.addImage(imgData, 'JPEG', 20, 25, 170, 130, undefined, 'FAST');
        }
      } else if (a.image && a.image.startsWith('data:')) {
        doc.addImage(a.image, 'JPEG', 20, 25, 170, 130, undefined, 'FAST');
      }
    } catch (e) {
      doc.setFillColor(230, 220, 200);
      doc.rect(20, 25, 170, 130, 'F');
      doc.setFontSize(10);
      doc.text('[Image]', 105, 90, { align: 'center' });
    }

    // 작품 번호
    doc.setTextColor(184, 148, 90);
    doc.setFontSize(10);
    doc.text(`No. ${String(i+1).padStart(3,'0')} / ${targetList.length}`, 20, 20);
    doc.text(catalogName, 190, 20, { align: 'right' });

    // 제목
    doc.setTextColor(42, 36, 25);
    doc.setFontSize(18);
    doc.text(safeText(a.title), 20, 175);

    // 카테고리
    doc.setTextColor(154, 127, 82);
    doc.setFontSize(9);
    doc.text(safeText(categoryLabel(a.category).replace(/[🌲🌊🪨💨🏰]\s*/, '')), 20, 183);

    // 메타 정보
    doc.setTextColor(107, 95, 76);
    doc.setFontSize(10);
    doc.text(`${a.size || ''} · ${a.year || ''} · ${a.edition || 'Unique'}`, 20, 195);
    doc.text(`Status: ${statusLabel(a.status)} · Price: ${a.price || 'Inquire'}`, 20, 202);

    // 캡션
    if (a.caption) {
      doc.setDrawColor(201, 168, 118);
      doc.setLineWidth(0.5);
      doc.line(20, 210, 60, 210);
      doc.setFontSize(9);
      const captionLines = doc.splitTextToSize(safeText(a.caption), 170);
      doc.text(captionLines.slice(0, 4), 20, 218);
    }

    // 도슨트 (있으면)
    if (a.docent) {
      const docentText = safeText(a.docent).substring(0, 400);
      doc.setFontSize(7.5);
      doc.setTextColor(140, 120, 90);
      const docentLines = doc.splitTextToSize(docentText, 170);
      doc.text(docentLines.slice(0, 8), 20, 245);
    }

    // 푸터
    doc.setTextColor(184, 148, 90);
    doc.setFontSize(7);
    doc.text('ARINIQ Catalogue · Arin Lee', 20, 285);
    doc.text('kirinlee@naver.com', 190, 285, { align: 'right' });
  }

  // 마지막 페이지 - 아리니크 기법 소개
  doc.addPage();
  doc.setFillColor(42, 36, 25);
  doc.rect(0, 0, 210, 297, 'F');
  doc.setTextColor(201, 168, 118);
  doc.setFontSize(11);
  doc.text('THE ARINIQ TECHNIQUE', 105, 60, { align: 'center' });

  doc.setTextColor(255, 249, 236);
  doc.setFontSize(14);
  doc.text('"Not representation but accumulation,', 105, 100, { align: 'center' });
  doc.text('not record but sediment."', 105, 112, { align: 'center' });

  doc.setDrawColor(184, 148, 90);
  doc.line(80, 125, 130, 125);

  doc.setTextColor(201, 168, 118);
  doc.setFontSize(9);
  const desc = [
    'The ARINIQ technique layers dozens to thousands of photographs',
    'onto a single sheet of Korean traditional paper (Hanji),',
    'making the strata of time visually manifest.',
    '',
    'Developed by Arin Lee over 30+ years,',
    'registered with ADAGP Paris as 100+ original IPs.',
    '',
    '"Hanji 1st Artist" designated by the Korean Hanji Industry Council',
    'Artist of the Year 2026 · Paris Carrousel du Louvre'
  ];
  desc.forEach((line, idx) => doc.text(line, 105, 145 + idx * 8, { align: 'center' }));

  doc.setFontSize(8);
  doc.text('kirinlee@naver.com · Instagram @arinlee_photo', 105, 275, { align: 'center' });

  // 저장
  const filename = `ARINIQ_${catalogName.replace(/[^가-힣a-zA-Z0-9]/g, '_')}_${Date.now()}.pdf`;
  doc.save(filename);
  showToast('✨ PDF 카탈로그가 생성되었습니다: ' + targetList.length + ' 작품');
}

function safeText(s) {
  return String(s || '').replace(/[^\x20-\x7E가-힣ㄱ-ㅎㅏ-ㅣ·・—–\-·]/g, '').substring(0, 200);
}

async function loadImageAsDataURL(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const scale = Math.min(1200 / img.width, 1200 / img.height, 1);
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      try {
        resolve(canvas.toDataURL('image/jpeg', 0.7));
      } catch(e) { resolve(null); }
    };
    img.onerror = () => resolve(null);
    img.src = url;
    setTimeout(() => resolve(null), 5000);
  });
}

// ============ SNS 다중 공유 (v6-3) ============
function generateShareLink(artworkId) {
  const baseUrl = window.location.origin + window.location.pathname;
  return `${baseUrl}#artwork=${artworkId}`;
}

function openShareMenu(artworkId) {
  const artworks = getArtworks();
  const a = artworks.find(x => x.id === artworkId);
  if (!a) return;

  const modal = document.getElementById('share-modal');
  if (!modal) return;

  const link = generateShareLink(artworkId);
  document.getElementById('share-link-input').value = link;
  document.getElementById('share-artwork-title').textContent = a.title;
  document.getElementById('share-artwork-cat').textContent = categoryLabel(a.category);
  document.getElementById('share-artwork-img').style.backgroundImage = `url('${a.image}')`;

  // 각 SNS 공유 링크 생성
  const shareText = encodeURIComponent(`🎨 ARINIQ · ${a.title}\n${a.caption || '아리니크 기법으로 완성된 작품입니다.'}\n#아리니크 #ARINIQ #이아린작가 #Arin_Lee`);
  const encodedUrl = encodeURIComponent(link);

  document.getElementById('share-twitter').href = `https://twitter.com/intent/tweet?text=${shareText}&url=${encodedUrl}`;
  document.getElementById('share-facebook').href = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
  document.getElementById('share-line').href = `https://social-plugins.line.me/lineit/share?url=${encodedUrl}&text=${shareText}`;
  document.getElementById('share-threads').href = `https://www.threads.net/intent/post?text=${shareText}%20${encodedUrl}`;
  document.getElementById('share-kakao').href = `javascript:shareKakao('${artworkId}')`;
  document.getElementById('share-whatsapp').href = `https://wa.me/?text=${shareText}%20${encodedUrl}`;
  document.getElementById('share-telegram').href = `https://t.me/share/url?url=${encodedUrl}&text=${shareText}`;
  document.getElementById('share-pinterest').href = `https://pinterest.com/pin/create/button/?url=${encodedUrl}&media=${encodeURIComponent(a.image)}&description=${shareText}`;

  modal.classList.add('active');
}

function closeShareMenu() {
  document.getElementById('share-modal').classList.remove('active');
}

function copyShareLink() {
  const input = document.getElementById('share-link-input');
  input.select();
  input.setSelectionRange(0, 99999);
  try {
    navigator.clipboard.writeText(input.value);
    showToast('✓ 링크가 복사되었습니다.');
  } catch(e) {
    document.execCommand('copy');
    showToast('✓ 링크가 복사되었습니다.');
  }
}

function shareInstagram(artworkId) {
  // Instagram은 웹 API 공유가 제한적이므로 이미지 다운로드 + 안내
  const artworks = getArtworks();
  const a = artworks.find(x => x.id === artworkId);
  if (!a) return;
  const link = generateShareLink(artworkId);
  navigator.clipboard.writeText(`🎨 ARINIQ · ${a.title}\n${link}\n#아리니크 #ARINIQ #이아린작가`).then(() => {
    alert('📸 인스타그램 공유:\n\n1. 캡션이 클립보드에 복사되었습니다.\n2. 이미지를 저장한 뒤 인스타그램 앱에서 새 게시물을 만들어 붙여넣기 하세요.\n\n💡 팁: 스토리 링크 스티커에 링크를 붙여넣어 공유하세요.');
  });
}

function shareTikTok(artworkId) {
  const artworks = getArtworks();
  const a = artworks.find(x => x.id === artworkId);
  const link = generateShareLink(artworkId);
  navigator.clipboard.writeText(`🎨 ARINIQ · ${a.title}\n${link}\n#아리니크 #ARINIQ #ArtOfHanji`).then(() => {
    alert('🎵 TikTok 공유:\n\n1. 캡션이 클립보드에 복사되었습니다.\n2. TikTok에서 새 영상을 만든 뒤 캡션에 붙여넣으세요.\n\n💡 팁: 작품 이미지를 활용한 짧은 슬라이드쇼 영상을 추천합니다.');
  });
}

function shareYoutube(artworkId) {
  const artworks = getArtworks();
  const a = artworks.find(x => x.id === artworkId);
  const link = generateShareLink(artworkId);
  navigator.clipboard.writeText(`🎨 ARINIQ · ${a.title}\n\n${a.caption || ''}\n\n작품 보기: ${link}\n\n#아리니크 #ARINIQ #ArinLee #KoreanArt #Hanji`).then(() => {
    alert('▶️ YouTube 공유:\n\n1. 설명이 클립보드에 복사되었습니다.\n2. YouTube Studio에서 새 영상을 업로드하며 설명란에 붙여넣으세요.\n\n💡 팁: Shorts 형식으로 도슨트 낭독 영상을 추천합니다.');
  });
}

function shareKakao(artworkId) {
  const artworks = getArtworks();
  const a = artworks.find(x => x.id === artworkId);
  const link = generateShareLink(artworkId);
  const text = `🎨 ARINIQ · ${a.title}\n${a.caption || ''}\n\n${link}`;
  navigator.clipboard.writeText(text).then(() => {
    alert('💬 카카오톡 공유:\n\n메시지가 클립보드에 복사되었습니다.\n카카오톡에서 원하는 대화에 붙여넣기 해주세요.\n\n💡 Kakao SDK를 연동하면 원클릭 공유가 가능합니다.');
  });
}

// ============ 다국어 AI 도슨트 (v6-4) ============
const DOCENT_LANGUAGES = {
  ko: { name: '한국어', flag: '🇰🇷' },
  en: { name: 'English', flag: '🇬🇧' },
  zh: { name: '中文', flag: '🇨🇳' },
  fr: { name: 'Français', flag: '🇫🇷' },
  ja: { name: '日本語', flag: '🇯🇵' }
};

const KB_MULTILANG = {
  forest: {
    ko: { symbol: '존재와 공존', title: '작품 개요', section2: '색감과 조형 언어', section3: '감성과 심리적 체험', section4: '미술사적 맥락과 평론', section5: '전시 및 컬렉션 맥락' },
    en: { symbol: 'Being & Coexistence', title: 'Overview', section2: 'Color & Formal Language', section3: 'Emotion & Psychological Experience', section4: 'Art Historical Context & Criticism', section5: 'Exhibition & Collection Context' },
    zh: { symbol: '存在与共存', title: '作品概述', section2: '色彩与造型语言', section3: '情感与心理体验', section4: '艺术史脉络与评论', section5: '展览与收藏脉络' },
    fr: { symbol: 'Être et Coexistence', title: 'Aperçu', section2: 'Couleur et Langage Formel', section3: 'Émotion et Expérience Psychologique', section4: 'Contexte et Critique Historique de l\'Art', section5: 'Exposition et Contexte de Collection' },
    ja: { symbol: '存在と共存', title: '作品概要', section2: '色彩と造形言語', section3: '感情と心理的体験', section4: '美術史的文脈と批評', section5: '展示およびコレクション文脈' }
  }
};

const DOCENT_CONTENT = {
  ko: {
    forest: {
      overview: (t,y,s) => `${t}(${y})은 아리니크(ARINIQ) FOREST 시리즈의 한 작품으로, ${s} 크기의 한지 위에 아리니크 기법으로 완성되었습니다. 시리즈의 상징은 "존재와 공존"이며, 상생하는 방법의 시각화를 담고 있습니다.`,
      colors: `이 작품의 색채는 짙은 녹음의 계층 · 스며드는 아침 안개의 은빛 · 뿌리처럼 얽힌 대지의 갈색이 층위별로 침전된 형태입니다. 한지 위에 수백에서 수천 장의 숲 사진이 겹쳐 인화되며, 각 잎사귀와 나뭇가지가 서로의 그림자를 품습니다.`,
      emotion: `관람자는 이 작품 앞에서 안온함 · 경외 · 치유의 침묵을 순차적으로 경험합니다. 겹침의 물리성이 만들어내는 미묘한 명암 변화는, 이미지를 "보는 것"에서 "머무는 것"으로 전환시킵니다.`,
      criticism: `아리니크의 FOREST는 재현주의 사진의 한계를 넘어 "생태적 시간성"을 화면으로 옮긴 사례이다. 나무 한 그루가 아니라 숲 전체의 관계망을 침전시켜, 관람자는 개별 대상이 아닌 "공존의 층위"를 마주하게 된다.`,
      references: `FOREST 시리즈는 2019년 이중섭갤러리·비움갤러리·소월갤러리·도봉구청·서산 여미갤러리에서 6회의 집중 개인전으로 발표되었으며, 마다가스카르 공모초대전에서 국제적으로 인정받았습니다.`
    },
    ocean: {
      overview: (t,y,s) => `${t}(${y})은 아리니크 OCEAN 시리즈의 작품으로, ${s} 크기의 한지에 완성되었습니다. 시리즈의 상징은 "반영과 포용"입니다.`,
      colors: `깊이가 다른 청색의 층·수평선의 회백·심연의 프러시안 블루·반사되는 은빛 파열이 층위별로 침전됩니다. 수백 장의 바다 사진이 한지 위에 겹쳐지며 파도의 결이 관람자의 감정선과 겹쳐집니다.`,
      emotion: `광활함·이중성·포용·침잠·자기 대면의 고요를 경험합니다. 바다를 보는 것이 아니라, 바다가 나를 보게 되는 지점을 만듭니다.`,
      criticism: `아리니크의 OCEAN은 단순한 풍경화가 아니라 "심리적 거울"이다. 오염과 생명력의 공존이라는 이중 서사가 겹침 인화의 물리적 두께로 구현되어, 관람자는 자기 자신의 심연을 바다에서 발견하게 된다.`,
      references: `OCEAN 시리즈는 2020 CICA미술관 초대전을 시작으로 인사아트프라자·혜화아트센터를 거쳐, 2021년 광화문 교보생명빌딩 랜드마크 대형 개인전으로 절정에 도달했습니다.`
    },
    stone: {
      overview: (t,y,s) => `${t}(${y})은 아리니크 STONE 시리즈의 작품으로, ${s} 한지 위에 아리니크 기법으로 완성되었습니다. 시리즈의 상징은 "본질과 정체성"입니다.`,
      colors: `화강암의 청회색·이끼의 초록 침전·오랜 세월의 갈색층·풍화된 표면의 백회색이 시간의 층으로 응결됩니다.`,
      emotion: `견고함·침묵의 존엄·자기수용·태고의 안정·본질의 회귀를 순차적으로 경험합니다.`,
      criticism: `아리니크의 STONE은 사진의 매체적 한계를 해체한다. 겹침의 밀도가 임계점을 넘으면서 이미지는 더 이상 재현이 아닌 "물질 그 자체"가 되며, 이는 20세기 후반 매체 특정성 논의를 21세기 아시아 미학으로 재해석한 사례로 평가된다.`,
      references: `STONE 시리즈는 2023년 인사 마루아트센터 플래그십 개인전과 대전 전민복합문화센터에서 지방 순회 전시되었습니다.`
    },
    wind: {
      overview: (t,y,s) => `${t}(${y})은 아리니크 WIND 시리즈의 작품으로, ${s} 한지 위에 완성되었습니다. 시리즈의 상징은 "위로와 위안"입니다.`,
      colors: `옅은 미색의 결·하늘의 담청·구름의 회백·노을의 부드러운 살구가 대기의 결처럼 부드럽게 겹칩니다.`,
      emotion: `부드러움·스침의 여운·치유·결의 잔상·가벼운 슬픔의 정화를 느낍니다.`,
      criticism: `아리니크의 WIND는 "부재의 미학"을 실천한다. 바람 자체를 찍을 수 없기에, 바람이 남긴 결의 흔적들을 겹쳐 놓는 이 방식은 부재의 존재화라는 한국 미학의 여백 개념을 사진으로 확장한다.`,
      references: `WIND 시리즈는 2024년 갤러리 아트불 청담 개인전으로 발표되었으며, 2026년 가을 대형 개인전이 준비 중입니다.`
    }
  },
  en: {
    forest: {
      overview: (t,y,s) => `${t} (${y}) belongs to Arin Lee's ARINIQ FOREST series, executed on Korean traditional paper (Hanji) measuring ${s} using the ARINIQ layered technique. The series embodies "Being & Coexistence" — a visualization of interdependent life.`,
      colors: `The palette layers deep forest greens, silvery morning mist, and root-like earth browns. Hundreds to thousands of forest photographs are printed atop hanji, where each leaf and branch cradles the shadow of another.`,
      emotion: `Viewers experience tranquility, awe, and a healing silence in sequence. The physical density of overlays transforms the act of seeing into an act of dwelling.`,
      criticism: `ARINIQ's FOREST transcends representational photography by rendering "ecological temporality" onto the picture plane. Not a single tree but an entire forest's network of relations is sedimented, so viewers encounter not individual subjects but the strata of coexistence itself.`,
      references: `The FOREST series debuted through six concentrated solo exhibitions in 2019 at Lee Jung-seob Gallery, Bium Gallery, Sowol Gallery, Dobong-gu Cultural Center, Yeomi Gallery, and internationally at Madagascar's invitational exhibition.`
    },
    ocean: {
      overview: (t,y,s) => `${t} (${y}) is from the ARINIQ OCEAN series, realized on ${s} hanji. The series symbol is "Reflection & Embrace" — an ocean that mirrors the viewer while containing all it receives.`,
      colors: `Layered blues of varying depth, horizon greys, prussian-blue abysses, and silvered reflective ruptures accumulate as chromatic strata.`,
      emotion: `Vastness, duality, embrace, submersion, and the stillness of self-confrontation unfold in sequence.`,
      criticism: `ARINIQ's OCEAN is not a landscape but a "psychological mirror." The dual narrative of pollution and vitality is embodied in the physical thickness of overlaid prints — viewers discover their own abyss in the sea.`,
      references: `The OCEAN series began with the 2020 CICA Museum invitational, continued through Insa Art Plaza and Hyehwa Art Center, and culminated in the 2021 large-scale solo exhibition at Kyobo Life Building in Gwanghwamun.`
    },
    stone: {
      overview: (t,y,s) => `${t} (${y}) belongs to the ARINIQ STONE series, completed on ${s} hanji. The series embodies "Essence & Identity" — that existence alone is sufficient value.`,
      colors: `Granite blue-greys, moss-green sediments, aged browns, and weathered whites congeal as layered time.`,
      emotion: `Solidity, silent dignity, self-acceptance, primordial stillness, and a return to essence.`,
      criticism: `ARINIQ's STONE dissolves the medial limits of photography. When the density of overlays crosses a threshold, the image is no longer representation but "matter itself" — a 21st-century Asian aesthetic reinterpretation of medium-specificity debates from the late 20th century.`,
      references: `STONE was presented in 2023 as a flagship solo exhibition at Insa Maru Art Center in Seoul and a touring exhibition at Daejeon Jeonmin Cultural Center.`
    },
    wind: {
      overview: (t,y,s) => `${t} (${y}) is from the ARINIQ WIND series, realized on ${s} hanji. The series symbol is "Comfort & Consolation" — the visible trace of the invisible.`,
      colors: `Faint cream grain, pale sky blues, cloud whites, and soft sunset apricots layer like the grain of the atmosphere itself.`,
      emotion: `Softness, the afterimage of passing, healing, residual grain, and the purification of light sorrow.`,
      criticism: `ARINIQ's WIND practices an "aesthetics of absence." Since wind cannot be photographed directly, layering the traces it leaves extends the Korean aesthetic concept of yeobaek (negative space) into photography.`,
      references: `The WIND series debuted in 2024 at Gallery Artboole Cheongdam, with a major solo exhibition scheduled for autumn 2026.`
    }
  },
  zh: {
    forest: {
      overview: (t,y,s) => `${t}(${y})属于ARINIQ FOREST系列,以${s}尺寸的韩纸为载体,采用ARINIQ叠印技法完成。系列象征"存在与共存"。`,
      colors: `深沉的森林绿·晨雾的银白·大地的褐色如时间的层次般沉淀。数百至数千张森林照片叠印于韩纸之上。`,
      emotion: `观者依次体验安宁·敬畏·治愈的沉默。`,
      criticism: `ARINIQ的FOREST超越了再现主义摄影,将"生态时间性"转移到画面。观者面对的不是个别对象,而是"共存的层次"本身。`,
      references: `FOREST系列于2019年在李仲燮画廊、碑云画廊、素月画廊等首尔六个空间进行集中个展,并在马达加斯加国际公募展上获得国际认可。`
    },
    ocean: {
      overview: (t,y,s) => `${t}(${y})是ARINIQ OCEAN系列作品,以${s}韩纸完成。象征"反映与包容"。`,
      colors: `不同深度的蓝层·地平线的灰白·深渊的普鲁士蓝·反射的银光碎裂,层层沉淀。`,
      emotion: `辽阔·双重性·包容·沉潜·自我面对的静谧。`,
      criticism: `ARINIQ的OCEAN不是简单的风景画,而是"心理之镜"。`,
      references: `OCEAN系列始于2020年CICA美术馆邀请展,经仁寺艺术广场、惠化艺术中心,于2021年在光化门教保生命大厦地标空间达到高潮。`
    },
    stone: {
      overview: (t,y,s) => `${t}(${y})属于ARINIQ STONE系列,${s}韩纸完成。象征"本质与身份认同"。`,
      colors: `花岗岩的青灰·苔藓的绿·久远岁月的褐层·风化表面的白灰,凝结为时间的层次。`,
      emotion: `坚固·沉默的尊严·自我接纳·太古的安定·本质的回归。`,
      criticism: `ARINIQ的STONE解构了摄影的媒介局限。当叠印密度越过临界点,图像不再是再现而是"物质本身"。`,
      references: `STONE系列于2023年在首尔仁寺Maru艺术中心作为旗舰个展发表,并在大田田民复合文化中心巡回展出。`
    },
    wind: {
      overview: (t,y,s) => `${t}(${y})属于ARINIQ WIND系列,${s}韩纸完成。象征"慰藉与安慰"。`,
      colors: `淡米色的纹理·天空的淡青·云的灰白·晚霞的柔和杏色,如大气的纹路般柔和叠加。`,
      emotion: `柔软·擦过的余韵·治愈·纹路的残像·轻微悲伤的净化。`,
      criticism: `ARINIQ的WIND实践"缺席的美学"。因为无法直接拍摄风本身,叠加风留下的纹路痕迹,将韩国美学的"余白"概念扩展到摄影领域。`,
      references: `WIND系列于2024年在Gallery Artboole Cheongdam个展发表,2026年秋季大型个展正在筹备中。`
    }
  },
  fr: {
    forest: {
      overview: (t,y,s) => `${t} (${y}) appartient à la série ARINIQ FOREST d'Arin Lee, réalisée sur papier traditionnel coréen (Hanji) de ${s} selon la technique ARINIQ. La série incarne "Être & Coexistence".`,
      colors: `La palette superpose des verts forestiers profonds, la brume argentée du matin, et des bruns terreux évoquant les racines entrelacées.`,
      emotion: `Le spectateur ressent successivement quiétude, révérence, et un silence guérisseur.`,
      criticism: `Le FOREST d'ARINIQ transcende la photographie représentationnelle en inscrivant la "temporalité écologique" sur le plan de l'image.`,
      references: `La série FOREST a été présentée lors de six expositions individuelles concentrées en 2019 à Séoul, ainsi qu'à l'exposition invitationnelle de Madagascar.`
    },
    ocean: {
      overview: (t,y,s) => `${t} (${y}) provient de la série ARINIQ OCEAN, réalisée sur hanji ${s}. La série symbolise "Réflexion & Étreinte".`,
      colors: `Des bleus stratifiés de profondeurs variées, les gris de l'horizon, les bleus prussien des abysses.`,
      emotion: `Immensité, dualité, étreinte, submersion, et le calme de l'auto-confrontation.`,
      criticism: `L'OCEAN d'ARINIQ n'est pas un paysage mais un "miroir psychologique".`,
      references: `La série OCEAN a débuté avec l'invitation du CICA Museum en 2020, culminant en 2021 au bâtiment Kyobo Life de Gwanghwamun.`
    },
    stone: {
      overview: (t,y,s) => `${t} (${y}) appartient à la série ARINIQ STONE, complété sur hanji ${s}. La série incarne "Essence & Identité".`,
      colors: `Gris-bleus de granit, sédiments verts de mousse, bruns anciens, et blancs érodés.`,
      emotion: `Solidité, dignité silencieuse, acceptation de soi, tranquillité primordiale.`,
      criticism: `Le STONE d'ARINIQ dissout les limites médiatiques de la photographie.`,
      references: `STONE a été présenté en 2023 comme exposition individuelle phare à Insa Maru Art Center à Séoul.`
    },
    wind: {
      overview: (t,y,s) => `${t} (${y}) provient de la série ARINIQ WIND, réalisée sur hanji ${s}. La série symbolise "Réconfort & Consolation".`,
      colors: `Grain crème pâle, bleus ciel pâles, blancs nuages, et abricots doux du coucher de soleil.`,
      emotion: `Douceur, arrière-image du passage, guérison, grain résiduel, purification d'une légère mélancolie.`,
      criticism: `Le WIND d'ARINIQ pratique une "esthétique de l'absence".`,
      references: `La série WIND a débuté en 2024 à Gallery Artboole Cheongdam, avec une grande exposition individuelle prévue pour l'automne 2026.`
    }
  }
};

function generateAIDocentMultilang(lang) {
  const title = document.getElementById('form-title-input').value.trim();
  const category = document.getElementById('form-category').value;
  const year = document.getElementById('form-year').value;
  const size = document.getElementById('form-size').value.trim();
  const caption = document.getElementById('form-caption').value.trim();

  if (!title || !category) {
    alert('먼저 작품명과 시리즈를 입력해주세요.');
    return;
  }

  const btn = document.querySelector(`.btn-lang-docent[data-lang="${lang}"]`);
  if (btn) { btn.style.opacity = '.6'; btn.textContent = '⏳ 생성 중...'; }

  setTimeout(() => {
    const content = DOCENT_CONTENT[lang]?.[category];
    if (!content) {
      alert('해당 시리즈의 도슨트가 아직 준비되지 않았습니다.');
      if (btn) { btn.style.opacity = '1'; btn.innerHTML = DOCENT_LANGUAGES[lang].flag + ' ' + DOCENT_LANGUAGES[lang].name; }
      return;
    }

    const sectionTitles = {
      ko: ['【작품 개요】', '【색감과 조형 언어】', '【감성과 심리적 체험】', '【미술사적 맥락과 평론】', '【전시 및 컬렉션 맥락】'],
      en: ['【Overview】', '【Color & Formal Language】', '【Emotion & Psychological Experience】', '【Art Historical Context & Criticism】', '【Exhibition & Collection Context】'],
      zh: ['【作品概述】', '【色彩与造型语言】', '【情感与心理体验】', '【艺术史脉络与评论】', '【展览与收藏脉络】'],
      fr: ['【Aperçu】', '【Couleur et Langage Formel】', '【Émotion et Expérience Psychologique】', '【Contexte et Critique Historique】', '【Exposition et Contexte de Collection】'],
      ja: ['【作品概要】', '【色彩と造形言語】', '【感情と心理的体験】', '【美術史的文脈と批評】', '【展示およびコレクション文脈】']
    };
    const titles = sectionTitles[lang];

    const signature = {
      ko: '\n\n— AI 도슨트 · ARINIQ Curation Assistant',
      en: '\n\n— AI Docent · ARINIQ Curation Assistant',
      zh: '\n\n— AI 讲解员 · ARINIQ 策展助手',
      fr: '\n\n— Docent IA · Assistant de Curation ARINIQ',
      ja: '\n\n— AI ドセント · ARINIQ キュレーションアシスタント'
    };

    const docent = `${titles[0]}\n${content.overview(title, year, size)}\n\n${titles[1]}\n${content.colors}\n\n${titles[2]}\n${content.emotion}\n\n${titles[3]}\n${content.criticism}\n\n${titles[4]}\n${content.references}${signature[lang]}`;

    document.getElementById('form-docent').value = docent;
    if (btn) { btn.style.opacity = '1'; btn.innerHTML = DOCENT_LANGUAGES[lang].flag + ' ' + DOCENT_LANGUAGES[lang].name; }
    showToast('✨ ' + DOCENT_LANGUAGES[lang].name + ' 도슨트가 생성되었습니다.');
  }, 800);
}

// ============ 아티스트 매칭 AI (v6-7) ============
function openArtistMatching() {
  document.getElementById('matching-modal').classList.add('active');
  document.body.style.overflow = 'hidden';
}
function closeArtistMatching() {
  document.getElementById('matching-modal').classList.remove('active');
  document.body.style.overflow = '';
}

function runArtistMatch() {
  const purpose = document.getElementById('match-purpose').value;
  const budget = document.getElementById('match-budget').value;
  const genre = document.getElementById('match-genre').value;
  const region = document.getElementById('match-region').value;

  const resultDiv = document.getElementById('match-result');
  resultDiv.innerHTML = '<div class="matching-loading">🤖 매칭 알고리즘 실행 중...</div>';

  setTimeout(() => {
    // 룰 기반 매칭 (실제 구현 시 백엔드 API로 대체)
    let score = 50;
    const reasons = [];

    if (purpose === 'exhibition') { score += 20; reasons.push('전시 목적 · 아리니크는 25회+ 개인전 이력 보유'); }
    if (purpose === 'collection') { score += 25; reasons.push('컬렉션 목적 · ADAGP 등록 IP 100+로 안정적 자산'); }
    if (purpose === 'commission') { score += 15; reasons.push('커미션 가능 · Gold Circle 회원 우선 배정'); }
    if (purpose === 'collab') { score += 18; reasons.push('브랜드 콜라보 · KAPPA·Lasara 등 협업 이력'); }

    if (budget === 'high') { score += 15; reasons.push('예산 3,000만원+ · 대형작·에디션 우선 매칭'); }
    if (budget === 'mid') { score += 10; reasons.push('예산 500~3,000만원 · 중형작 다수 소장 가능'); }
    if (budget === 'entry') { score += 5; reasons.push('입문 예산 · 소형 에디션·프린트 상담 가능'); }

    if (genre === 'photo-mixed') { score += 20; reasons.push('사진·혼합매체 최적 · 아리니크 기법 정합'); }
    if (genre === 'installation') { score += 12; reasons.push('설치 확장 가능 · 2027 랜드마크 프로젝트 참여'); }
    if (genre === 'landscape') { score += 15; reasons.push('풍경·자연 계열 · 4대 시리즈 완벽 매칭'); }

    if (region === 'global') { score += 10; reasons.push('글로벌 · 파리 루브르 Artist of the Year 인정'); }
    if (region === 'kr') { score += 8; reasons.push('국내 · 한지 1호 작가 헤리티지'); }

    score = Math.min(98, score);

    const grade = score >= 85 ? '⭐ 매우 높음' : score >= 70 ? '✓ 높음' : score >= 55 ? '△ 중간' : '· 낮음';
    const color = score >= 85 ? '#c9a876' : score >= 70 ? '#5a7a3d' : score >= 55 ? '#7a6a5a' : '#a89b83';

    resultDiv.innerHTML = `
      <div class="match-score-card">
        <div class="match-score-header">
          <span class="match-score-label">매칭 점수</span>
          <span class="match-grade" style="color:${color}">${grade}</span>
        </div>
        <div class="match-score-value" style="color:${color}">${score}<em>/100</em></div>
        <div class="match-score-bar">
          <div class="match-score-fill" style="width:${score}%;background:${color}"></div>
        </div>

        <div class="match-reasons">
          <h5>매칭 이유</h5>
          <ul>
            ${reasons.map(r => `<li>✓ ${escapeHtml(r)}</li>`).join('')}
          </ul>
        </div>

        <div class="match-recommendation">
          <h5>추천 진행 절차</h5>
          <ol>
            <li>원챗동행으로 초기 상담 (24시간 응대)</li>
            <li>${purpose === 'collection' ? 'Private Viewing Room 방문' : purpose === 'exhibition' ? '전시 큐레이션 미팅' : '작가 스튜디오 방문'} 예약</li>
            <li>${budget === 'high' ? 'Gold Circle' : budget === 'mid' ? 'Silver Circle' : 'Bronze Circle'} 티어 등록 검토</li>
            <li>계약·설치·인수 (2~4주 소요)</li>
          </ol>
        </div>

        <div class="match-actions">
          <button class="btn btn-gold" onclick="closeArtistMatching(); askChat('아티스트 매칭 결과 ${score}점을 받았습니다. 다음 단계를 안내해주세요.')">
            💬 원챗으로 상담 시작하기
          </button>
        </div>
      </div>
    `;
  }, 1200);
}

// ============ Firebase 백엔드 준비 (v6-6, 옵션 훅) ============
// 실제 프로덕션 시 아래 SDK를 로드하여 클라우드 저장 활성화 가능
window.ARINIQ_BACKEND = {
  provider: 'local', // 'local' | 'firebase' | 'supabase'
  ready: false,
  init(config) {
    console.log('[ARINIQ Backend] 준비 완료. 옵션:', this.provider);
    console.log('[ARINIQ Backend] Firebase/Supabase 연동 시 이 함수에서 인증·CRUD 훅 설정');
  }
};

// ============ 초기화 ============
document.addEventListener('DOMContentLoaded', () => {
  renderFolderList();
  console.log('%c✅ ARINIQ v6 Extensions loaded', 'color:#b8945a;font-size:14px;font-weight:bold;');
  console.log('%c📁 Folders · 📄 PDF Catalog · 📱 SNS Share · 🌍 Multilang Docent · 🎯 Artist Match', 'color:#9a7f52;');
});
