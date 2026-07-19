/**
 * ARINIQ · AI Docent Serverless Function (Netlify)
 * Frontend → /api/ai-docent → OpenAI (API 키는 서버 환경변수)
 *
 * 설정:
 *   1) Netlify Dashboard → Site Settings → Environment variables
 *   2) OPENAI_API_KEY = sk-xxxxxxxxxxxxxxxxxxxxx
 *   3) (선택) CLAUDE_API_KEY = sk-ant-xxx
 */

exports.handler = async (event) => {
  const CORS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: CORS };
  }
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers: CORS, body: 'Method Not Allowed' };
  }

  try {
    const { system, user, lang, artwork } = JSON.parse(event.body || '{}');
    const OPENAI_KEY = process.env.OPENAI_API_KEY;
    if (!OPENAI_KEY) {
      return { statusCode: 500, headers: CORS, body: JSON.stringify({ error: 'OPENAI_API_KEY not set' }) };
    }

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-4-turbo-preview',
        messages: [
          { role: 'system', content: system },
          { role: 'user',   content: user }
        ],
        temperature: 0.75,
        max_tokens: 1500
      })
    });

    if (!res.ok) {
      const err = await res.text();
      return { statusCode: res.status, headers: CORS, body: JSON.stringify({ error: err }) };
    }

    const data = await res.json();
    return {
      statusCode: 200,
      headers: { ...CORS, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: data.choices[0].message.content,
        lang,
        artwork: artwork?.title,
        usage: data.usage
      })
    };
  } catch (e) {
    return { statusCode: 500, headers: CORS, body: JSON.stringify({ error: e.message }) };
  }
};
