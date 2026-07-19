/* ============================================================
   ARINIQ v8 · Payment Gateway (아임포트 · Stripe)
   ------------------------------------------------------------
   컬렉터 티어 / 개별 작품 구매 / VIP 멤버십 결제
   ============================================================ */

(function () {
  'use strict';

  // 아임포트 SDK 자동 로드
  function loadIamportSDK() {
    return new Promise((resolve, reject) => {
      if (window.IMP) return resolve(window.IMP);
      const cfg = window.ARINIQ_CONFIG?.payment;
      if (!cfg?.enabled || cfg.provider !== 'iamport') return reject('Iamport disabled');

      // jQuery (아임포트 요구사항)
      if (!window.jQuery) {
        const jq = document.createElement('script');
        jq.src = 'https://code.jquery.com/jquery-1.12.4.min.js';
        document.head.appendChild(jq);
      }

      const s = document.createElement('script');
      s.src = 'https://cdn.iamport.kr/js/iamport.payment-1.2.1.js';
      s.onload = () => {
        window.IMP.init(cfg.iamport.merchantCode);
        resolve(window.IMP);
      };
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  function loadStripeSDK() {
    return new Promise((resolve, reject) => {
      if (window.Stripe) return resolve(window.Stripe);
      const cfg = window.ARINIQ_CONFIG?.payment;
      if (!cfg?.enabled || cfg.provider !== 'stripe') return reject('Stripe disabled');

      const s = document.createElement('script');
      s.src = 'https://js.stripe.com/v3/';
      s.onload = () => resolve(window.Stripe(cfg.stripe.publishableKey));
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  /**
   * 결제 요청
   * @param {Object} order - {itemName, amount, buyerName, buyerEmail, buyerTel}
   */
  window.requestPayment = async function (order) {
    const cfg = window.ARINIQ_CONFIG?.payment;
    if (!cfg?.enabled) {
      // 데모 모드
      const modal = createDemoModal(order);
      document.body.appendChild(modal);
      return;
    }

    if (cfg.provider === 'iamport') {
      const IMP = await loadIamportSDK();
      const orderNo = `ARINIQ_${Date.now()}`;
      IMP.request_pay({
        pg: cfg.iamport.pg,
        pay_method: 'card',
        merchant_uid: orderNo,
        name: order.itemName || 'ARINIQ 소장·멤버십',
        amount: order.amount,
        buyer_name: order.buyerName || '',
        buyer_email: order.buyerEmail || '',
        buyer_tel: order.buyerTel || '',
        m_redirect_url: window.location.origin + '/payment/complete'
      }, async function (rsp) {
        if (rsp.success) {
          // 서버 검증 필요
          try {
            const verify = await fetch(cfg.verifyEndpoint, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ imp_uid: rsp.imp_uid, merchant_uid: rsp.merchant_uid })
            });
            const result = await verify.json();
            if (result.verified) {
              showToast('✅ 결제 완료: ' + orderNo);
              onPaymentSuccess(order, rsp);
            } else {
              alert('결제 검증 실패');
            }
          } catch (e) {
            console.warn('검증 서버 없음 — 클라이언트만 성공 처리:', e);
            showToast('✅ 결제 성공 (검증 서버 미연결)');
            onPaymentSuccess(order, rsp);
          }
        } else {
          alert('결제 실패: ' + rsp.error_msg);
        }
      });
      return;
    }

    if (cfg.provider === 'stripe') {
      const stripe = await loadStripeSDK();
      // Checkout session은 서버에서 생성해야 함
      const res = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order)
      });
      const { sessionId } = await res.json();
      await stripe.redirectToCheckout({ sessionId });
    }
  };

  function onPaymentSuccess(order, rsp) {
    // 사용자 프로필에 구매 기록 저장
    if (window.ARINIQ_BACKEND?.user) {
      const history = JSON.parse(localStorage.getItem('ariniq_purchases') || '[]');
      history.unshift({
        ...order,
        rsp,
        date: new Date().toISOString(),
        user: window.ARINIQ_BACKEND.user.uid
      });
      localStorage.setItem('ariniq_purchases', JSON.stringify(history.slice(0, 50)));
    }
    // AI 챗봇으로 감사 안내
    setTimeout(() => askChat('결제 완료 감사합니다! 다음 안내 부탁드립니다.'), 800);
  }

  // 데모 모드용 모달
  function createDemoModal(order) {
    const modal = document.createElement('div');
    modal.className = 'payment-demo-modal';
    modal.innerHTML = `
      <div class="modal-backdrop" onclick="this.parentElement.remove()"></div>
      <div class="payment-demo-box">
        <button class="modal-close" onclick="this.closest('.payment-demo-modal').remove()">×</button>
        <div class="payment-demo-head">
          <span class="payment-demo-icon">💳</span>
          <h3>결제 데모 모드</h3>
          <p>실제 결제는 이루어지지 않습니다. 프로덕션 활성화는 config.js에서 payment.enabled = true 로 설정하세요.</p>
        </div>
        <div class="payment-demo-info">
          <div><strong>상품</strong> <span>${order.itemName || '-'}</span></div>
          <div><strong>금액</strong> <span>${(order.amount || 0).toLocaleString('ko-KR')}원</span></div>
          <div><strong>구매자</strong> <span>${order.buyerName || '-'}</span></div>
        </div>
        <div class="payment-demo-methods">
          <button class="pm-btn"><span>💳</span>신용카드</button>
          <button class="pm-btn"><span>🏦</span>계좌이체</button>
          <button class="pm-btn"><span>📱</span>카카오페이</button>
          <button class="pm-btn"><span>💰</span>토스페이</button>
        </div>
        <button class="btn btn-gold" style="width:100%;margin-top:20px" onclick="
          const modal = this.closest('.payment-demo-modal');
          modal.querySelector('.payment-demo-box').innerHTML = '<div style=\\'text-align:center;padding:40px 20px\\'><div style=\\'font-size:64px\\'>✅</div><h3 style=\\'font-family:Cormorant Garamond,Noto Serif KR,serif;font-size:24px;color:#2a2419;margin:16px 0\\'>결제 완료 (데모)</h3><p style=\\'color:#7d6a4a\\'>주문번호: ARINIQ_' + Date.now() + '</p><button onclick=\\'this.closest(&quot;.payment-demo-modal&quot;).remove()\\' class=\\'btn btn-outline\\' style=\\'margin-top:20px\\'>닫기</button></div>';
          setTimeout(() => modal.remove(), 4000);
        ">데모 결제 완료</button>
      </div>
    `;
    return modal;
  }

  // 컬렉터 티어 결제 헬퍼
  window.subscribeTier = function (tier) {
    const cfg = window.ARINIQ_CONFIG?.payment;
    const price = cfg?.tiers?.[tier];
    if (!price) return alert('가격 정보를 찾을 수 없습니다.');
    const names = {
      light: 'Light 구독', premium: 'Premium 구독',
      vipBronze: 'VIP Bronze', vipSilver: 'VIP Silver', vipGold: 'VIP Gold Circle'
    };
    window.requestPayment({
      itemName: `ARINIQ ${names[tier]}`,
      amount: price,
      buyerName: window.ARINIQ_BACKEND?.user?.displayName || '',
      buyerEmail: window.ARINIQ_BACKEND?.user?.email || ''
    });
  };

  // 개별 작품 구매 헬퍼
  window.purchaseArtwork = function (artworkId) {
    const artworks = JSON.parse(localStorage.getItem('ariniq_artworks') || '[]');
    const a = artworks.find(x => x.id === artworkId);
    if (!a) return alert('작품을 찾을 수 없습니다.');
    if (a.status === 'sold') return alert('이 작품은 이미 판매되었습니다.');
    const price = parseInt((a.price || '0').replace(/[^0-9]/g, '')) || 0;
    if (!price) {
      // 가격 미공개 → 원챗 상담으로 유도
      window.askChat?.(`${a.title} 작품 소장 문의드립니다. 가격 안내 부탁드립니다.`);
      return;
    }
    window.requestPayment({
      itemName: a.title,
      amount: price,
      buyerName: window.ARINIQ_BACKEND?.user?.displayName || '',
      buyerEmail: window.ARINIQ_BACKEND?.user?.email || ''
    });
  };
})();
