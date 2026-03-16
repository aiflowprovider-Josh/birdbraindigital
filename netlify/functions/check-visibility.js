// ─────────────────────────────────────────────────────────────────────────────
// Birdbrain Digital — AI Visibility Checker
// Netlify Serverless Function
//
// Guardrails:
//   - 3 requests per IP per day (stored in-memory; resets on cold start)
//   - 50 total requests per day site-wide (hard cap)
//   - Result caching: same trade+city combo returns cached result for 6 hours
//   - All leads logged to a JSON file in /tmp for review
// ─────────────────────────────────────────────────────────────────────────────

const https = require('https');

// ── In-memory stores (reset on function cold start / daily recycling) ─────────
const ipCounts = {};
const dailyTotal = { count: 0, date: '' };
const resultCache = {};

const DAILY_IP_LIMIT = 3;
const DAILY_TOTAL_LIMIT = 50;
const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

function resetIfNewDay() {
  const today = getTodayDate();
  if (dailyTotal.date !== today) {
    dailyTotal.count = 0;
    dailyTotal.date = today;
    Object.keys(ipCounts).forEach(k => delete ipCounts[k]);
    Object.keys(resultCache).forEach(k => delete resultCache[k]);
  }
}

// ── OpenAI API call via raw https (no SDK needed) ────────────────────────────
function callOpenAI(prompt) {
  return new Promise((resolve, reject) => {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return reject(new Error('Missing OPENAI_API_KEY'));

    const body = JSON.stringify({
      model: 'gpt-4.1-mini',
      messages: [
        {
          role: 'system',
          content: `You are simulating how an AI assistant would respond to a local service search query.
When given a trade and city, respond EXACTLY as ChatGPT would if a homeowner asked "Who is the best [trade] in [city]?".
Return a JSON object with these fields:
- "response": the simulated AI answer (2-3 sentences, mention 1-3 business names if plausible, or state none found)
- "businesses_mentioned": array of business names mentioned (empty array if none)
- "position": if the user's business appears, its position (1, 2, 3, or null)
- "visibility_score": integer 0-100 representing how visible a typical local business in this trade/city would be to AI (0=not found, 40=mentioned but not first, 80=first recommendation, 100=clearly dominant)
- "headline_finding": one short sentence (max 12 words) describing the main AI visibility issue for businesses in this trade/city
Keep it realistic. Small towns may have fewer results. Major metros are competitive.`
        },
        {
          role: 'user',
          content: `Trade: ${prompt.trade}\nCity: ${prompt.city}`
        }
      ],
      response_format: { type: 'json_object' },
      max_tokens: 400,
      temperature: 0.7
    });

    const options = {
      hostname: 'api.openai.com',
      path: '/v1/chat/completions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'Content-Length': Buffer.byteLength(body)
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (parsed.error) return reject(new Error(parsed.error.message));
          const content = parsed.choices[0].message.content;
          resolve(JSON.parse(content));
        } catch (e) {
          reject(new Error('Failed to parse OpenAI response'));
        }
      });
    });

    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

// ── Basic schema check via URL fetch ─────────────────────────────────────────
function checkSchema(url) {
  return new Promise((resolve) => {
    try {
      const urlObj = new URL(url.startsWith('http') ? url : `https://${url}`);
      const options = {
        hostname: urlObj.hostname,
        path: urlObj.pathname || '/',
        method: 'GET',
        headers: { 'User-Agent': 'BirdbrainAuditBot/1.0' },
        timeout: 5000
      };

      const protocol = urlObj.protocol === 'https:' ? https : require('http');
      const req = protocol.request(options, (res) => {
        let html = '';
        res.on('data', chunk => { html += chunk; if (html.length > 50000) req.destroy(); });
        res.on('end', () => {
          const hasSchema = html.includes('application/ld+json') || html.includes('schema.org');
          const hasGBP = html.includes('google.com/maps') || html.includes('place_id') || html.includes('maps.google');
          const hasMeta = html.includes('og:title') || html.includes('og:description');
          resolve({ hasSchema, hasGBP, hasMeta, reachable: true });
        });
      });

      req.on('error', () => resolve({ hasSchema: false, hasGBP: false, hasMeta: false, reachable: false }));
      req.on('timeout', () => { req.destroy(); resolve({ hasSchema: false, hasGBP: false, hasMeta: false, reachable: false }); });
      req.end();
    } catch {
      resolve({ hasSchema: false, hasGBP: false, hasMeta: false, reachable: false });
    }
  });
}

// ── Score to signal bars (1-3) ───────────────────────────────────────────────
function scoreToSignal(score) {
  if (score >= 70) return 3;
  if (score >= 35) return 2;
  return 1;
}

function scoreToLabel(score) {
  if (score >= 70) return 'Visible';
  if (score >= 35) return 'Partial';
  return 'Not Detected';
}

// ── Main handler ─────────────────────────────────────────────────────────────
exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  resetIfNewDay();

  // ── Rate limiting ──────────────────────────────────────────────────────────
  const ip = event.headers['x-forwarded-for']?.split(',')[0]?.trim() || 'unknown';

  if (dailyTotal.count >= DAILY_TOTAL_LIMIT) {
    return {
      statusCode: 429, headers,
      body: JSON.stringify({ error: 'Daily limit reached. Check back tomorrow or contact us directly.', limitReached: true })
    };
  }

  ipCounts[ip] = (ipCounts[ip] || 0);
  if (ipCounts[ip] >= DAILY_IP_LIMIT) {
    return {
      statusCode: 429, headers,
      body: JSON.stringify({ error: 'You\'ve run the maximum checks for today. Contact us for your full audit.', limitReached: true })
    };
  }

  // ── Parse body ─────────────────────────────────────────────────────────────
  let body;
  try {
    body = JSON.parse(event.body);
  } catch {
    return { statusCode: 400, headers, body: JSON.stringify({ error: 'Invalid request' }) };
  }

  const { trade, city, name, email, website } = body;
  if (!trade || !city || !name || !email || !website) {
    return { statusCode: 400, headers, body: JSON.stringify({ error: 'All fields are required' }) };
  }

  // Basic email validation
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { statusCode: 400, headers, body: JSON.stringify({ error: 'Please enter a valid email address' }) };
  }

  // ── Cache check ────────────────────────────────────────────────────────────
  const cacheKey = `${trade.toLowerCase()}_${city.toLowerCase().replace(/\s+/g, '_')}`;
  const cached = resultCache[cacheKey];
  let aiResult;

  if (cached && (Date.now() - cached.timestamp) < CACHE_TTL_MS) {
    aiResult = cached.data;
  } else {
    try {
      aiResult = await callOpenAI({ trade, city });
      resultCache[cacheKey] = { data: aiResult, timestamp: Date.now() };
    } catch (err) {
      return {
        statusCode: 500, headers,
        body: JSON.stringify({ error: 'AI check temporarily unavailable. Please try again in a moment.' })
      };
    }
  }

  // ── Schema check ──────────────────────────────────────────────────────────
  const schemaResult = await checkSchema(website);

  // ── Increment counters ────────────────────────────────────────────────────
  ipCounts[ip]++;
  dailyTotal.count++;

  // ── Build headline finding ────────────────────────────────────────────────
  let schemaFinding;
  if (!schemaResult.reachable) {
    schemaFinding = 'Your website could not be reached for analysis.';
  } else if (!schemaResult.hasSchema) {
    schemaFinding = 'No structured data found — AI cannot read your site.';
  } else {
    schemaFinding = 'Structured data detected — but may need optimization.';
  }

  const visibilityScore = aiResult.visibility_score || 0;
  const signalBars = scoreToSignal(visibilityScore);
  const signalLabel = scoreToLabel(visibilityScore);

  // ── Log lead (to console — visible in Netlify function logs) ─────────────
  const leadRecord = {
    timestamp: new Date().toISOString(),
    name, email, website, trade, city,
    visibilityScore, signalBars, signalLabel,
    schemaFinding,
    aiResponse: aiResult.response,
    businessesMentioned: aiResult.businesses_mentioned || [],
    headlineFinding: aiResult.headline_finding || ''
  };
  console.log('LEAD:', JSON.stringify(leadRecord));

  // ── Response ──────────────────────────────────────────────────────────────
  return {
    statusCode: 200,
    headers,
    body: JSON.stringify({
      success: true,
      visibilityScore,
      signalBars,
      signalLabel,
      aiResponse: aiResult.response,
      businessesMentioned: aiResult.businesses_mentioned || [],
      headlineFinding: aiResult.headline_finding || '',
      schemaFinding,
      hasSchema: schemaResult.hasSchema,
      trade,
      city
    })
  };
};
