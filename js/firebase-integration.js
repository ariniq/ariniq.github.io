/* ============================================================
   ARINIQ v7 · Firebase Integration (Auth + Firestore + Storage)
   ------------------------------------------------------------
   Real cloud backend with graceful fallback to localStorage.
   - Auth: Google OAuth + Email/Password + Anonymous guest
   - Firestore: artworks, folders, guestbook, matching results
   - Storage: image uploads (base64 → Storage URL)
   - Real-time sync via onSnapshot
   ============================================================ */

(function () {
  'use strict';

  // ---------- Config (DEMO — replace with real project) ----------
  const FIREBASE_CONFIG = {
    apiKey: "DEMO_KEY_ariniq_2026",
    authDomain: "ariniq-demo.firebaseapp.com",
    projectId: "ariniq-demo",
    storageBucket: "ariniq-demo.appspot.com",
    messagingSenderId: "000000000000",
    appId: "1:000000000000:web:demo"
  };

  // ---------- Global Backend Hub ----------
  window.ARINIQ_BACKEND = {
    provider: 'local',      // 'local' | 'firebase'
    ready: false,
    user: null,
    isGuest: true,
    _listeners: new Set(),
    _syncTimer: null,

    async init(config) {
      // Real Firebase requires SDK loaded via <script>
      if (typeof firebase === 'undefined') {
        console.info('[ARINIQ] Firebase SDK not loaded — running in local demo mode.');
        this.provider = 'local';
        this.ready = true;
        this._simulateAuth();
        return false;
      }

      try {
        firebase.initializeApp(config || FIREBASE_CONFIG);
        this.db = firebase.firestore();
        this.auth = firebase.auth();
        this.storage = firebase.storage();

        this.auth.onAuthStateChanged(user => {
          this.user = user;
          this.isGuest = !user || user.isAnonymous;
          this._notify('auth', { user, isGuest: this.isGuest });
          if (user && !user.isAnonymous) {
            this._startRealtimeSync();
          }
        });

        this.provider = 'firebase';
        this.ready = true;
        console.info('[ARINIQ] Firebase connected ✅');
        return true;
      } catch (e) {
        console.warn('[ARINIQ] Firebase init failed, falling back:', e);
        this.provider = 'local';
        this.ready = true;
        this._simulateAuth();
        return false;
      }
    },

    // ---------- Fallback simulator ----------
    _simulateAuth() {
      const stored = localStorage.getItem('ariniq_demo_user');
      if (stored) {
        try { this.user = JSON.parse(stored); this.isGuest = false; }
        catch (e) { this.user = null; }
      } else {
        this.user = null;
        this.isGuest = true;
      }
      setTimeout(() => this._notify('auth', { user: this.user, isGuest: this.isGuest }), 100);
    },

    // ---------- Auth actions ----------
    async signUp(email, password, displayName) {
      if (this.provider === 'firebase') {
        const cred = await this.auth.createUserWithEmailAndPassword(email, password);
        if (displayName) await cred.user.updateProfile({ displayName });
        return cred.user;
      }
      const user = {
        uid: 'demo-' + Date.now(),
        email, displayName: displayName || email.split('@')[0],
        photoURL: null, isAnonymous: false, _demo: true
      };
      localStorage.setItem('ariniq_demo_user', JSON.stringify(user));
      this.user = user; this.isGuest = false;
      this._notify('auth', { user, isGuest: false });
      return user;
    },

    async signIn(email, password) {
      if (this.provider === 'firebase') {
        const cred = await this.auth.signInWithEmailAndPassword(email, password);
        return cred.user;
      }
      const user = {
        uid: 'demo-' + btoa(email).substring(0, 10),
        email, displayName: email.split('@')[0],
        photoURL: null, isAnonymous: false, _demo: true
      };
      localStorage.setItem('ariniq_demo_user', JSON.stringify(user));
      this.user = user; this.isGuest = false;
      this._notify('auth', { user, isGuest: false });
      return user;
    },

    async signInWithGoogle() {
      if (this.provider === 'firebase') {
        const provider = new firebase.auth.GoogleAuthProvider();
        const cred = await this.auth.signInWithPopup(provider);
        return cred.user;
      }
      const user = {
        uid: 'demo-google-' + Date.now(),
        email: 'demo@gmail.com', displayName: 'Demo User',
        photoURL: 'https://ui-avatars.com/api/?name=Demo+User&background=c9a876&color=fff',
        isAnonymous: false, _demo: true
      };
      localStorage.setItem('ariniq_demo_user', JSON.stringify(user));
      this.user = user; this.isGuest = false;
      this._notify('auth', { user, isGuest: false });
      return user;
    },

    async signInAsGuest() {
      if (this.provider === 'firebase') {
        const cred = await this.auth.signInAnonymously();
        return cred.user;
      }
      const user = {
        uid: 'guest-' + Date.now(),
        email: null, displayName: 'Guest Visitor',
        isAnonymous: true, _demo: true
      };
      this.user = user; this.isGuest = true;
      this._notify('auth', { user, isGuest: true });
      return user;
    },

    async signOut() {
      if (this.provider === 'firebase') {
        await this.auth.signOut();
      } else {
        localStorage.removeItem('ariniq_demo_user');
      }
      this.user = null; this.isGuest = true;
      this._notify('auth', { user: null, isGuest: true });
    },

    // ---------- Data operations ----------
    async saveArtwork(artwork) {
      if (this.provider === 'firebase' && this.user) {
        artwork.updatedAt = firebase.firestore.FieldValue.serverTimestamp();
        artwork.owner = this.user.uid;
        if (artwork.id) {
          await this.db.collection('artworks').doc(artwork.id).set(artwork, { merge: true });
        } else {
          const ref = await this.db.collection('artworks').add(artwork);
          artwork.id = ref.id;
        }
        return artwork;
      }
      // Local fallback — gallery-admin.js already handles it
      return artwork;
    },

    async submitGuestbook(entry) {
      entry.createdAt = new Date().toISOString();
      entry.author = this.user?.displayName || 'Anonymous';
      entry.authorUid = this.user?.uid || 'guest';

      if (this.provider === 'firebase') {
        await this.db.collection('guestbook').add(entry);
      } else {
        const list = JSON.parse(localStorage.getItem('ariniq_guestbook') || '[]');
        list.unshift({ ...entry, id: 'g' + Date.now() });
        localStorage.setItem('ariniq_guestbook', JSON.stringify(list.slice(0, 100)));
      }
      this._notify('guestbook', entry);
      return entry;
    },

    async getGuestbook(limit = 20) {
      if (this.provider === 'firebase') {
        const snap = await this.db.collection('guestbook').orderBy('createdAt', 'desc').limit(limit).get();
        return snap.docs.map(d => ({ id: d.id, ...d.data() }));
      }
      return JSON.parse(localStorage.getItem('ariniq_guestbook') || '[]').slice(0, limit);
    },

    async uploadImage(file) {
      if (this.provider === 'firebase' && this.user) {
        const ref = this.storage.ref(`artworks/${this.user.uid}/${Date.now()}_${file.name}`);
        const snap = await ref.put(file);
        return await snap.ref.getDownloadURL();
      }
      // Local base64 fallback
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = e => resolve(e.target.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    },

    _startRealtimeSync() {
      if (this._syncTimer) return;
      if (this.provider !== 'firebase') return;

      // Listen to artworks collection
      this.db.collection('artworks').where('owner', '==', this.user.uid)
        .onSnapshot(snap => {
          const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
          this._notify('artworks:sync', list);
        });
    },

    on(event, callback) {
      const wrapped = (e, data) => { if (e === event) callback(data); };
      this._listeners.add(wrapped);
      return () => this._listeners.delete(wrapped);
    },

    _notify(event, data) {
      this._listeners.forEach(fn => { try { fn(event, data); } catch (e) { console.error(e); } });
    }
  };

  // ---------- Auth UI helpers ----------
  window.showAuthModal = function (mode = 'signin') {
    const modal = document.getElementById('auth-modal');
    if (!modal) return;
    modal.classList.add('active');
    switchAuthMode(mode);
  };

  window.closeAuthModal = function () {
    document.getElementById('auth-modal')?.classList.remove('active');
  };

  window.switchAuthMode = function (mode) {
    document.querySelectorAll('.auth-tab').forEach(t => t.classList.toggle('active', t.dataset.mode === mode));
    document.querySelectorAll('.auth-form').forEach(f => f.classList.toggle('active', f.dataset.mode === mode));
  };

  window.handleAuthSubmit = async function (event, mode) {
    event.preventDefault();
    const form = event.target;
    const email = form.querySelector('[name="email"]').value;
    const password = form.querySelector('[name="password"]').value;
    const nameInput = form.querySelector('[name="displayName"]');
    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.textContent;
    btn.disabled = true; btn.textContent = '처리 중...';

    try {
      const backend = window.ARINIQ_BACKEND;
      if (mode === 'signup') {
        await backend.signUp(email, password, nameInput?.value);
      } else {
        await backend.signIn(email, password);
      }
      closeAuthModal();
      showToast('✅ 환영합니다, ' + (backend.user.displayName || email) + '님!');
    } catch (e) {
      alert('오류: ' + e.message);
    } finally {
      btn.disabled = false; btn.textContent = originalText;
    }
  };

  window.handleGoogleSignIn = async function () {
    try {
      await window.ARINIQ_BACKEND.signInWithGoogle();
      closeAuthModal();
      showToast('✅ Google 로그인 완료');
    } catch (e) { alert('Google 로그인 실패: ' + e.message); }
  };

  window.handleGuestSignIn = async function () {
    await window.ARINIQ_BACKEND.signInAsGuest();
    closeAuthModal();
    showToast('👋 게스트로 둘러보는 중');
  };

  window.handleSignOut = async function () {
    await window.ARINIQ_BACKEND.signOut();
    showToast('👋 로그아웃되었습니다');
  };

  window.showToast = function (msg, duration = 3000) {
    let toast = document.getElementById('aq-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'aq-toast';
      toast.className = 'aq-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toast.classList.remove('show'), duration);
  };

  // ---------- SDK Loader ----------
  function loadFirebaseSDK() {
    return new Promise((resolve) => {
      if (window.firebase) return resolve(true);
      const scripts = [
        'https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js',
        'https://www.gstatic.com/firebasejs/9.23.0/firebase-auth-compat.js',
        'https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore-compat.js',
        'https://www.gstatic.com/firebasejs/9.23.0/firebase-storage-compat.js'
      ];
      let loaded = 0;
      const done = () => { if (++loaded === scripts.length) resolve(true); };
      scripts.forEach(src => {
        const s = document.createElement('script');
        s.src = src;
        s.onload = done;
        s.onerror = () => resolve(false);
        document.head.appendChild(s);
      });
    });
  }

  // ---------- Auto-init ----------
  document.addEventListener('DOMContentLoaded', async () => {
    const cfg = window.ARINIQ_CONFIG?.firebase;
    if (cfg?.enabled && cfg.config?.apiKey && !cfg.config.apiKey.includes('YOUR_')) {
      console.info('[ARINIQ] Loading Firebase SDK...');
      await loadFirebaseSDK();
      await window.ARINIQ_BACKEND.init(cfg.config);
    } else {
      await window.ARINIQ_BACKEND.init(FIREBASE_CONFIG);
    }

    // Update user chip in header on auth change
    window.ARINIQ_BACKEND.on('auth', ({ user, isGuest }) => {
      const chip = document.getElementById('user-chip');
      if (!chip) return;
      if (user && !isGuest) {
        chip.innerHTML = `
          <span class="user-avatar">${(user.displayName || 'U')[0].toUpperCase()}</span>
          <span class="user-name">${user.displayName || user.email}</span>
          <button class="user-logout" onclick="handleSignOut()">로그아웃</button>`;
        chip.classList.add('logged-in');
      } else {
        chip.innerHTML = `<button class="user-login-btn" onclick="showAuthModal('signin')">🔐 로그인 / 회원가입</button>`;
        chip.classList.remove('logged-in');
      }
    });
  });
})();
