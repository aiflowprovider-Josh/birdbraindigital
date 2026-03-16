/* ============================================================
   AI Visibility Checker — Birdbrain Digital
   Frontend handler — aligned with check-visibility function
   ============================================================ */

(function () {
  'use strict';

  const form       = document.getElementById('checker-form');
  const loading    = document.getElementById('checker-loading');
  const results    = document.getElementById('checker-results');
  const limitEl    = document.getElementById('checker-limit');
  const submitBtn  = document.getElementById('checker-submit');
  const errorEl    = document.getElementById('checker-error');
  const loadingTxt = document.getElementById('checker-loading-text');

  if (!form) return;

  // ── Submit ────────────────────────────────────────────────
  submitBtn.addEventListener('click', async function () {
    const trade   = document.getElementById('checker-trade').value.trim();
    const city    = document.getElementById('checker-city').value.trim();
    const name    = document.getElementById('checker-name').value.trim();
    const email   = document.getElementById('checker-email').value.trim();
    const website = document.getElementById('checker-website').value.trim();

    if (!trade || !city || !name || !email || !website) {
      showError('Please fill in all fields before running your check.');
      return;
    }
    if (!isValidEmail(email)) {
      showError('Please enter a valid email address.');
      return;
    }
    // Auto-prepend https:// if missing
    if (website && !website.match(/^https?:\/\//)) {
      website = 'https://' + website;
      document.getElementById('checker-website').value = website;
    }
    if (!isValidUrl(website)) {
      showError('Please enter a valid website URL (e.g. yoursite.com).');
      return;
    }

    hideError();
    showStep('loading');
    submitBtn.disabled = true;

    // Rotating loading messages
    const messages = [
      'Asking AI about ' + trade.toLowerCase() + ' in ' + city + '\u2026',
      'Scanning your website for structured data\u2026',
      'Checking AI citation signals\u2026',
      'Compiling your visibility report\u2026'
    ];
    let msgIdx = 0;
    const msgInterval = setInterval(function () {
      msgIdx = (msgIdx + 1) % messages.length;
      if (loadingTxt) loadingTxt.textContent = messages[msgIdx];
    }, 2200);

    try {
      const response = await fetch('/.netlify/functions/check-visibility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trade, city, name, email, website })
      });

      clearInterval(msgInterval);
      const data = await response.json().catch(function () { return {}; });

      if (response.status === 429) {
        showStep('limit');
        const limitMsg = document.getElementById('checker-limit-text');
        if (limitMsg) limitMsg.textContent = data.error || 'You\'ve reached the daily check limit. Contact us for your full audit.';
        return;
      }

      if (!response.ok) {
        showStep('form');
        showError(data.error || 'Something went wrong. Please try again or contact us directly.');
        submitBtn.disabled = false;
        return;
      }

      renderResults(data, city);
      showStep('results');

    } catch (err) {
      clearInterval(msgInterval);
      showStep('form');
      showError('Unable to connect. Please check your connection and try again.');
      submitBtn.disabled = false;
    }
  });

  // ── Render results ────────────────────────────────────────
  function renderResults(data, city) {
    var signal = data.signalBars || 1;
    var label  = data.signalLabel || 'Not Detected';

    // Signal bars
    var bars = document.getElementById('checker-bars');
    var statusEl = document.getElementById('checker-signal-status');
    if (bars) bars.setAttribute('data-signal', signal);
    if (statusEl) {
      statusEl.textContent = label;
      statusEl.setAttribute('data-signal', signal);
    }

    // City display
    var cityDisplay = document.getElementById('checker-city-display');
    if (cityDisplay) cityDisplay.textContent = city;

    // AI response text
    var aiText = document.getElementById('checker-ai-text');
    if (aiText) aiText.textContent = data.aiResponse || 'No AI response recorded.';

    // AI visibility finding
    var aiFindingText = document.getElementById('checker-finding-ai-text');
    if (aiFindingText) {
      aiFindingText.textContent = data.headlineFinding ||
        (signal === 1 ? 'Your business was not found in AI recommendations for your trade and city.' :
         signal === 2 ? 'Your business has partial AI visibility but isn\'t the top recommendation.' :
         'Your business has strong AI visibility signals.');
    }

    // Schema finding
    var schemaText = document.getElementById('checker-finding-schema-text');
    if (schemaText) schemaText.textContent = data.schemaFinding || 'Schema analysis unavailable.';
  }

  // ── Helpers ───────────────────────────────────────────────
  function showStep(step) {
    if (form)    form.style.display    = step === 'form'    ? '' : 'none';
    if (loading) loading.style.display = step === 'loading' ? '' : 'none';
    if (results) results.style.display = step === 'results' ? '' : 'none';
    if (limitEl) limitEl.style.display = step === 'limit'   ? '' : 'none';
  }

  function showError(msg) {
    if (errorEl) { errorEl.textContent = msg; errorEl.style.display = ''; }
  }

  function hideError() {
    if (errorEl) errorEl.style.display = 'none';
  }

  function isValidEmail(e) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
  }

  function isValidUrl(u) {
    try {
      var parsed = new URL(u);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch (e) {
      return false;
    }
  }

})();
