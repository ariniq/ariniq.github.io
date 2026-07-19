/**
 * ARINIQ · Vision Analyze Serverless Function (Netlify)
 * Frontend → /api/vision-analyze → GPT-4 Vision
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
    const { image, prompt } = JSON.parse(event.body || '{}');
    const OPENAI_KEY = process.env.OPENAI_API_KEY;
    if (!OPENAI_KEY) return { statusCode: 500, headers: CORS, body: JSON.stringify({ error: 'OPENAI_API_KEY not set' }) };
    if (!image)      return { statusCode: 400, headers: CORS, body: JSON.stringify({ error: 'image required' }) };

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-4-vision-preview',
        messages: [{
          role: 'user',
          content: [
            { type: 'text', text: prompt || '이 이미지를 분석하여 JSON으로 시리즈, 색상, 키워드, 감성을 반환.' },
            { type: 'image_url', image_url: { url: image, detail: 'high' } }
          ]
        }],
        max_tokens: 1000,
        response_format: { type: 'json_object' }
      })
    });

    if (!res.ok) {
      const err = await res.text();
      return { statusCode: res.status, headers: CORS, body: JSON.stringify({ error: err }) };
    }

    const data = await res.json();
    const content = data.choices[0].message.content;
    let parsed;
    try { parsed = JSON.parse(content); }
    catch { parsed = { raw: content }; }

    return {
      statusCode: 200,
      headers: { ...CORS, 'Content-Type': 'application/json' },
      body: JSON.stringify(parsed)
    };
  } catch (e) {
    return { statusCode: 500, headers: CORS, body: JSON.stringify({ error: e.message }) };
  }
};
