/**
 * ARINIQ · 아임포트 결제 검증 Serverless Function
 * Frontend → /api/payment/verify → 아임포트 REST API로 실제 결제 검증
 *
 * 필수 환경변수:
 *   IAMPORT_KEY    (아임포트 REST API 키)
 *   IAMPORT_SECRET (아임포트 REST API 시크릿)
 */

exports.handler = async (event) => {
  const CORS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  };
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: CORS };
  if (event.httpMethod !== 'POST')    return { statusCode: 405, headers: CORS, body: 'Method Not Allowed' };

  try {
    const { imp_uid, merchant_uid } = JSON.parse(event.body || '{}');
    const KEY    = process.env.IAMPORT_KEY;
    const SECRET = process.env.IAMPORT_SECRET;
    if (!KEY || !SECRET) return { statusCode: 500, headers: CORS, body: JSON.stringify({ error: 'IAMPORT keys missing' }) };

    // 1) 토큰 발급
    const tokenRes = await fetch('https://api.iamport.kr/users/getToken', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imp_key: KEY, imp_secret: SECRET })
    });
    const tokenData = await tokenRes.json();
    const accessToken = tokenData?.response?.access_token;
    if (!accessToken) return { statusCode: 500, headers: CORS, body: JSON.stringify({ error: 'iamport token fail' }) };

    // 2) 결제 상세 조회
    const payRes = await fetch(`https://api.iamport.kr/payments/${imp_uid}`, {
      headers: { 'Authorization': accessToken }
    });
    const payData = await payRes.json();
    const p = payData?.response;
    if (!p) return { statusCode: 404, headers: CORS, body: JSON.stringify({ error: 'payment not found' }) };

    // 3) 검증: merchant_uid 일치 + 상태 paid
    const verified = p.merchant_uid === merchant_uid && p.status === 'paid';

    return {
      statusCode: 200,
      headers: { ...CORS, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        verified,
        amount: p.amount,
        buyer_name: p.buyer_name,
        pay_method: p.pay_method,
        pg_provider: p.pg_provider,
        paid_at: p.paid_at,
        merchant_uid: p.merchant_uid
      })
    };
  } catch (e) {
    return { statusCode: 500, headers: CORS, body: JSON.stringify({ error: e.message }) };
  }
};
