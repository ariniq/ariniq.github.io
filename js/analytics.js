/* ============================================================
   ARINIQ v8 · Analytics Loader (GA4 · GTM · Hotjar · Pixel · Sentry)
   config.js 에서 각 서비스 enabled = true 시 자동 로드
   ============================================================ */

(function () {
  'use strict';
  document.addEventListener('DOMContentLoaded', () => {
    const a = window.ARINIQ_CONFIG?.analytics;
    if (!a) return;

    // Google Analytics 4
    if (a.ga4.enabled && a.ga4.measurementId) {
      const s = document.createElement('script');
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${a.ga4.measurementId}`;
      document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      function gtag(){ dataLayer.push(arguments); }
      window.gtag = gtag;
      gtag('js', new Date());
      gtag('config', a.ga4.measurementId, { send_page_view: true });
    }

    // Google Tag Manager
    if (a.gtm.enabled && a.gtm.containerId) {
      (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start': new Date().getTime(),event:'gtm.js'});
      var f=d.getElementsByTagName(s)[0], j=d.createElement(s), dl=l!='dataLayer'?'&l='+l:'';
      j.async=true; j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;
      f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer',a.gtm.containerId);
    }

    // Hotjar
    if (a.hotjar.enabled && a.hotjar.siteId) {
      (function(h,o,t,j,a2,r){h.hj=h.hj||function(){(h.hj.q=h.hj.q||[]).push(arguments)};
      h._hjSettings={hjid:a.hotjar.siteId, hjsv:6};a2=o.getElementsByTagName('head')[0];
      r=o.createElement('script');r.async=1;r.src=t+h._hjSettings.hjid+j+h._hjSettings.hjsv;
      a2.appendChild(r);})(window,document,'https://static.hotjar.com/c/hotjar-','.js?sv=');
    }

    // Kakao Pixel
    if (a.kakaoPix.enabled && a.kakaoPix.pixelId) {
      const s = document.createElement('script');
      s.src = 'https://t1.daumcdn.net/kas/static/kp.js';
      s.onload = () => { window.kakaoPixel && window.kakaoPixel(a.kakaoPix.pixelId).pageView(); };
      document.head.appendChild(s);
    }

    // Facebook Pixel
    if (a.facebook.enabled && a.facebook.pixelId) {
      !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
      n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
      n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
      t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script',
      'https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', a.facebook.pixelId);
      window.fbq('track', 'PageView');
    }

    // Sentry
    if (a.sentry.enabled && a.sentry.dsn) {
      const s = document.createElement('script');
      s.src = 'https://browser.sentry-cdn.com/7.100.0/bundle.tracing.min.js';
      s.crossOrigin = 'anonymous';
      s.onload = () => {
        window.Sentry?.init({ dsn: a.sentry.dsn, tracesSampleRate: 0.2 });
      };
      document.head.appendChild(s);
    }
  });

  // 이벤트 트래킹 유틸
  window.trackEvent = function (eventName, params = {}) {
    if (window.gtag) window.gtag('event', eventName, params);
    if (window.fbq)  window.fbq('trackCustom', eventName, params);
    if (window.kakaoPixel) window.kakaoPixel(window.ARINIQ_CONFIG?.analytics?.kakaoPix?.pixelId)?.event?.(eventName, params);
    console.log('[Track]', eventName, params);
  };

  // 주요 이벤트 자동 트래킹
  document.addEventListener('DOMContentLoaded', () => {
    // Gallery view
    document.querySelectorAll('.artwork-card').forEach(c => {
      c.addEventListener('click', () => trackEvent('view_artwork'));
    });
    // Inquire clicks
    document.body.addEventListener('click', e => {
      if (e.target.closest('.btn-inquire')) trackEvent('artwork_inquire');
      if (e.target.closest('.btn-share-card')) trackEvent('artwork_share');
      if (e.target.closest('.btn-onechat')) trackEvent('open_onechat');
    });
  });
})();
