/* =========================================
   APP.JS — Bird Brain Digital
   Interactivity: theme toggle, nav scroll,
   dropdown, mobile menu, calculator,
   scroll reveals, mockup hover, canvas,
   personalization, trust badges, chatbot
   ========================================= */

(function () {
  'use strict';

  // =========================================
  // 1. THEME TOGGLE
  // =========================================
  var html = document.documentElement;
  var themeToggle = document.querySelector('[data-theme-toggle]');
  var iconSun = themeToggle && themeToggle.querySelector('.icon-sun');
  var iconMoon = themeToggle && themeToggle.querySelector('.icon-moon');

  // Theme state (in-memory only)
  var _storedTheme = 'dark';

  function applyTheme(theme) {
    html.setAttribute('data-theme', theme);
    if (themeToggle) {
      themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      if (iconSun && iconMoon) {
        if (theme === 'dark') {
          iconSun.style.display = '';
          iconMoon.style.display = 'none';
        } else {
          iconSun.style.display = 'none';
          iconMoon.style.display = '';
        }
      }
    }
  }

  applyTheme(_storedTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var current = html.getAttribute('data-theme') || 'dark';
      var next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      _storedTheme = next;
    });
  }

  // =========================================
  // 2. NAV SCROLL BEHAVIOR
  // =========================================
  var nav = document.getElementById('nav');

  function updateNavScroll() {
    if (!nav) return;
    if (window.scrollY > 20) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', updateNavScroll, { passive: true });
  updateNavScroll();

  // =========================================
  // 3. INDUSTRIES DROPDOWN
  // =========================================
  var dropdownTrigger = document.querySelector('.nav__dropdown-trigger');
  var dropdownMenu = document.querySelector('.nav__dropdown-menu');

  if (dropdownTrigger && dropdownMenu) {
    dropdownTrigger.addEventListener('click', function (e) {
      e.stopPropagation();
      var isOpen = dropdownMenu.classList.contains('open');
      if (isOpen) {
        dropdownMenu.classList.remove('open');
        dropdownTrigger.setAttribute('aria-expanded', 'false');
      } else {
        dropdownMenu.classList.add('open');
        dropdownTrigger.setAttribute('aria-expanded', 'true');
      }
    });

    document.addEventListener('click', function (e) {
      if (!dropdownTrigger.contains(e.target) && !dropdownMenu.contains(e.target)) {
        dropdownMenu.classList.remove('open');
        dropdownTrigger.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        dropdownMenu.classList.remove('open');
        dropdownTrigger.setAttribute('aria-expanded', 'false');
        dropdownTrigger.focus();
      }
    });

    dropdownMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        dropdownMenu.classList.remove('open');
        dropdownTrigger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // =========================================
  // 4. MOBILE MENU
  // =========================================
  var hamburger = document.querySelector('.nav__hamburger');
  var mobileMenu = document.getElementById('mobile-menu');

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', function () {
      var isOpen = mobileMenu.classList.contains('open');
      if (isOpen) {
        mobileMenu.classList.remove('open');
        mobileMenu.setAttribute('aria-hidden', 'true');
        hamburger.setAttribute('aria-expanded', 'false');
        hamburger.setAttribute('aria-label', 'Open menu');
      } else {
        mobileMenu.classList.add('open');
        mobileMenu.setAttribute('aria-hidden', 'false');
        hamburger.setAttribute('aria-expanded', 'true');
        hamburger.setAttribute('aria-label', 'Close menu');
      }
    });

    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mobileMenu.classList.remove('open');
        mobileMenu.setAttribute('aria-hidden', 'true');
        hamburger.setAttribute('aria-expanded', 'false');
        hamburger.setAttribute('aria-label', 'Open menu');
      });
    });
  }

  // =========================================
  // 5. REVENUE CALCULATOR
  // =========================================
  var jobValueInput = document.getElementById('jobValue');
  var jobCountInput = document.getElementById('jobCount');
  var jobValueDisplay = document.getElementById('jobValueDisplay');
  var jobCountDisplay = document.getElementById('jobCountDisplay');
  var monthlyRevenueEl = document.getElementById('monthlyRevenue');
  var yearlyRevenueEl = document.getElementById('yearlyRevenue');

  function formatDollars(n) {
    if (n >= 1000000) {
      return '$' + (n / 1000000).toFixed(1) + 'M';
    }
    return '$' + n.toLocaleString('en-US');
  }

  function animateValue(el, start, end, duration) {
    if (!el) return;
    var startTime = performance.now();
    function step(now) {
      var elapsed = now - startTime;
      var progress = Math.min(elapsed / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 4);
      var current = Math.round(start + (end - start) * eased);
      el.textContent = formatDollars(current);
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    }
    requestAnimationFrame(step);
  }

  function updateRangeProgress(input) {
    if (!input) return;
    var min = parseFloat(input.min);
    var max = parseFloat(input.max);
    var val = parseFloat(input.value);
    var pct = ((val - min) / (max - min)) * 100;
    input.style.background = 'linear-gradient(to right, var(--color-primary) ' + pct + '%, var(--color-surface-3) ' + pct + '%)';
  }

  function updateCalculator() {
    if (!jobValueInput || !jobCountInput) return;
    var jobValue = parseInt(jobValueInput.value, 10);
    var jobCount = parseInt(jobCountInput.value, 10);
    if (jobValueDisplay) jobValueDisplay.textContent = formatDollars(jobValue);
    if (jobCountDisplay) jobCountDisplay.textContent = jobCount;

    var monthly = jobValue * jobCount;
    var yearly = monthly * 12;

    var curMonthText = monthlyRevenueEl ? monthlyRevenueEl.textContent.replace(/[$,M]/g, '') : '0';
    var curYearText = yearlyRevenueEl ? yearlyRevenueEl.textContent.replace(/[$,M]/g, '') : '0';
    var currentMonthly = parseInt(curMonthText, 10) || 0;
    var currentYearly = parseInt(curYearText, 10) || 0;

    if (monthlyRevenueEl) animateValue(monthlyRevenueEl, currentMonthly, monthly, 400);
    if (yearlyRevenueEl) animateValue(yearlyRevenueEl, currentYearly, yearly, 500);

    updateRangeProgress(jobValueInput);
    updateRangeProgress(jobCountInput);
  }

  if (jobValueInput) {
    jobValueInput.addEventListener('input', updateCalculator);
    updateRangeProgress(jobValueInput);
  }
  if (jobCountInput) {
    jobCountInput.addEventListener('input', updateCalculator);
    updateRangeProgress(jobCountInput);
  }
  updateCalculator();

  // =========================================
  // 6. CONTACT FORM SUBMIT
  // =========================================
  window.handleContactSubmit = function (e) {
    e.preventDefault();
    var form = e.target;
    var submitBtn = form.querySelector('.contact__submit');
    var successEl = document.getElementById('contactSuccess');

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
    }

    var formData = new FormData(form);
    fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(formData).toString()
    })
    .then(function () {
      form.style.display = 'none';
      if (successEl) successEl.style.display = 'flex';
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Send Message'; }
    })
    .catch(function () {
      form.style.display = 'none';
      if (successEl) successEl.style.display = 'flex';
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Send Message'; }
    });
  };

  // =========================================
  // 7. SCROLL REVEAL
  // =========================================
  
  // AEO Card reveal (same observer pattern as .reveal)
  const aeoCards = document.querySelectorAll('.aeo-card');
  if (aeoCards.length > 0) {
    const aeoObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            entry.target.classList.add('revealed');
          }, i * 80);
          aeoObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    aeoCards.forEach(card => aeoObserver.observe(card));
  }

  document.body.classList.add('js-loaded');

  var revealEls = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window && revealEls.length > 0) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-anim');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  // =========================================
  // BENEFIT CARD STAGGERED ILLUMINATE
  // =========================================
  var benefitCards = document.querySelectorAll('.benefit-card--illuminate');
  if (benefitCards.length > 0 && 'IntersectionObserver' in window) {
    var benefitObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var idx = Array.prototype.indexOf.call(benefitCards, entry.target);
          setTimeout(function () {
            entry.target.classList.add('illuminate-on');
          }, idx * 160);
          benefitObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    benefitCards.forEach(function (card) {
      benefitObserver.observe(card);
    });
  }

  // =========================================
  // 8. BROWSER MOCKUP HOVER
  // =========================================
  if (window.matchMedia('(hover: hover)').matches) {
    var heroMockup = document.querySelector('.hero__mockup-primary .browser-mockup');
    if (heroMockup) {
      heroMockup.addEventListener('mouseenter', function () {
        heroMockup.style.animationPlayState = 'paused';
        heroMockup.style.transform = 'perspective(1200px) rotateY(-4deg) rotateX(2deg) translateY(-8px)';
      });
      heroMockup.addEventListener('mouseleave', function () {
        heroMockup.style.animationPlayState = '';
        heroMockup.style.transform = '';
      });
    }
  }

  // =========================================
  // 8b. SCREENSHOT CAROUSEL
  // =========================================
  function initCarousels() {
    document.querySelectorAll('.screenshot-carousel').forEach(function (carousel) {
      var viewport = carousel.closest('.browser-mockup__viewport');
      if (!viewport) return;

      var imgs = carousel.querySelectorAll('.screenshot-carousel__img');
      var dots = viewport.querySelectorAll('.carousel-dot');
      var prevBtn = viewport.querySelector('.carousel-btn--prev');
      var nextBtn = viewport.querySelector('.carousel-btn--next');
      var total = imgs.length;
      var current = 0;

      function goTo(idx) {
        if (idx < 0) idx = total - 1;
        if (idx >= total) idx = 0;
        imgs[current].classList.remove('screenshot-carousel__img--active');
        dots[current].classList.remove('carousel-dot--active');
        current = idx;
        imgs[current].classList.add('screenshot-carousel__img--active');
        dots[current].classList.add('carousel-dot--active');
      }

      if (prevBtn) {
        prevBtn.addEventListener('click', function (e) {
          e.stopPropagation();
          goTo(current - 1);
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener('click', function (e) {
          e.stopPropagation();
          goTo(current + 1);
        });
      }
      dots.forEach(function (dot, i) {
        dot.addEventListener('click', function (e) {
          e.stopPropagation();
          goTo(i);
        });
      });
    });
  }
  initCarousels();

  // =========================================
  // 9. SMOOTH SCROLL
  // =========================================
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        var navHeight = nav ? nav.offsetHeight : 0;
        var top = target.getBoundingClientRect().top + window.scrollY - navHeight - 16;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    });
  });

  // =========================================
  // 10. PRICING CARDS TILT
  // =========================================
  if (window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.pricing__card').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var rect = card.getBoundingClientRect();
        var x = (e.clientX - rect.left) / rect.width - 0.5;
        var y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform =
          'perspective(600px) rotateY(' + (x * 4) + 'deg) rotateX(' + (-y * 3) + 'deg) translateY(-4px)';
      });
      card.addEventListener('mouseleave', function () {
        if (card.classList.contains('pricing__card--popular')) {
          card.style.transform = 'translateY(-8px)';
        } else {
          card.style.transform = '';
        }
      });
    });
  }

  // =========================================
  // 11. FEATURE 2 — LOW-POLY GEOMETRIC CANVAS
  // =========================================
  (function initHeroCanvas() {
    var canvas = document.getElementById('heroCanvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var isMobile = window.innerWidth < 768;
    var PARTICLE_COUNT = isMobile ? 20 : 55;
    var CONNECT_DIST = isMobile ? 100 : 140;
    var MOUSE_RADIUS = 160;
    var mouse = { x: -9999, y: -9999 };
    var particles = [];
    var isVisible = true;

    var brandColors = [
      { r: 0, g: 208, b: 239 },   // cyan
      { r: 88, g: 34, b: 160 },    // purple
      { r: 240, g: 128, b: 0 },    // orange
      { r: 0, g: 224, b: 240 },    // light cyan
      { r: 254, g: 167, b: 26 }    // yellow
    ];

    function resize() {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    }

    function Particle() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.vx = (Math.random() - 0.5) * 0.3;
      this.vy = (Math.random() - 0.5) * 0.3;
      this.rotation = Math.random() * Math.PI * 2;
      this.rotationSpeed = (Math.random() - 0.5) * 0.008;
      this.size = Math.random() * 16 + 6;
      this.sides = Math.random() > 0.5 ? 3 : (Math.random() > 0.5 ? 4 : 5);
      this.baseOpacity = Math.random() * 0.35 + 0.15;
      this.opacity = this.baseOpacity;
      var c = brandColors[Math.floor(Math.random() * brandColors.length)];
      this.color = c;
    }

    Particle.prototype.update = function () {
      this.x += this.vx;
      this.y += this.vy;
      this.rotation += this.rotationSpeed;

      if (this.x < -20) this.x = canvas.width + 20;
      if (this.x > canvas.width + 20) this.x = -20;
      if (this.y < -20) this.y = canvas.height + 20;
      if (this.y > canvas.height + 20) this.y = -20;

      if (!isMobile) {
        var dx = mouse.x - this.x;
        var dy = mouse.y - this.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < MOUSE_RADIUS) {
          var force = (MOUSE_RADIUS - dist) / MOUSE_RADIUS;
          this.x -= dx * force * 0.025;
          this.y -= dy * force * 0.025;
          this.opacity = Math.min(this.baseOpacity + force * 0.4, 0.8);
        } else {
          this.opacity += (this.baseOpacity - this.opacity) * 0.05;
        }
      }
    };

    Particle.prototype.draw = function () {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation);
      ctx.beginPath();

      var sides = this.sides;
      var size = this.size;
      for (var i = 0; i < sides; i++) {
        var angle = (Math.PI * 2 / sides) * i - Math.PI / 2;
        var px = Math.cos(angle) * size;
        var py = Math.sin(angle) * size;
        if (i === 0) {
          ctx.moveTo(px, py);
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.closePath();

      ctx.fillStyle = 'rgba(' + this.color.r + ',' + this.color.g + ',' + this.color.b + ',' + (this.opacity * 0.7) + ')';
      ctx.fill();
      ctx.strokeStyle = 'rgba(' + this.color.r + ',' + this.color.g + ',' + this.color.b + ',' + (this.opacity * 1.2) + ')';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.restore();
    };

    function init() {
      particles = [];
      for (var i = 0; i < PARTICLE_COUNT; i++) {
        particles.push(new Particle());
      }
    }

    function drawConnections() {
      for (var i = 0; i < particles.length; i++) {
        for (var j = i + 1; j < particles.length; j++) {
          var dx = particles[i].x - particles[j].x;
          var dy = particles[i].y - particles[j].y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < CONNECT_DIST) {
            var alpha = (1 - dist / CONNECT_DIST) * 0.18;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = 'rgba(0, 208, 239, ' + alpha + ')';
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }
        }
      }
    }

    function animate() {
      if (!isVisible) {
        requestAnimationFrame(animate);
        return;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (var i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();
      }
      drawConnections();
      requestAnimationFrame(animate);
    }

    document.addEventListener('visibilitychange', function () {
      isVisible = !document.hidden;
    });

    if (!isMobile) {
      var heroSection = document.querySelector('.hero');
      if (heroSection) {
        heroSection.addEventListener('mousemove', function (e) {
          var rect = canvas.getBoundingClientRect();
          mouse.x = e.clientX - rect.left;
          mouse.y = e.clientY - rect.top;
        }, { passive: true });
        heroSection.addEventListener('mouseleave', function () {
          mouse.x = -9999;
          mouse.y = -9999;
        });
      }
    }

    window.addEventListener('resize', function () {
      isMobile = window.innerWidth < 768;
      resize();
    }, { passive: true });

    resize();
    init();
    animate();
  })();

  // =========================================
  // 12. FEATURE 4 — PERSONALIZATION BAR
  // =========================================
  (function initPersonalization() {
    var greetingEl = document.getElementById('personalGreeting');
    var taglineInner = document.getElementById('personalTaglineInner');
    if (!greetingEl || !taglineInner) return;

    var taglines = [
      'Plumbers: 73% of emergency calls start with a voice search',
      'Law Firms: AI assistants recommend firms with structured case data',
      'Vets: "Find a vet near me" is searched 200K+ times monthly',
      'Restaurants: 89% of diners check online before visiting'
    ];
    var taglineIndex = 0;

    function updateGreeting() {
      var h = new Date().getHours();
      var now = new Date();
      var timeStr = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
      var greeting = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
      greetingEl.textContent = greeting + ' \u2014 ' + timeStr;
    }

    function cycleTagline() {
      taglineInner.classList.add('slide-out');
      setTimeout(function () {
        taglineIndex = (taglineIndex + 1) % taglines.length;
        taglineInner.textContent = taglines[taglineIndex];
        taglineInner.classList.remove('slide-out');
        taglineInner.classList.add('slide-in-prep');
        void taglineInner.offsetWidth;
        taglineInner.classList.remove('slide-in-prep');
      }, 500);
    }

    updateGreeting();
    taglineInner.textContent = taglines[0];
    setInterval(updateGreeting, 30000);
    setInterval(cycleTagline, 5000);
  })();

  // =========================================
  // 13. FEATURE 5 — TRUST BADGE ENTRANCE
  // =========================================
  (function initTrustBadges() {
    var badges = document.querySelectorAll('[data-trust-pulse]');
    if (!badges.length || !('IntersectionObserver' in window)) return;

    var delays = [0, 100, 200, 300, 400];
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var badge = entry.target;
          var idx = Array.prototype.indexOf.call(badges, badge);
          var delay = delays[idx] || 0;
          setTimeout(function () {
            badge.classList.add('trust-pulse');
          }, delay);
          observer.unobserve(badge);
        }
      });
    }, { threshold: 0.2 });

    badges.forEach(function (badge) {
      observer.observe(badge);
    });
  })();

  // =========================================
  // 14. FEATURE 3 — AI CHATBOT
  // =========================================
  (function initChatbot() {
    var chatbot = document.getElementById('chatbot');
    var bubble = document.getElementById('chatbotBubble');
    var panel = document.getElementById('chatbotPanel');
    var messages = document.getElementById('chatbotMessages');
    var input = document.getElementById('chatbotInput');
    var sendBtn = document.getElementById('chatbotSend');
    if (!chatbot || !bubble || !panel || !messages || !input || !sendBtn) return;

    var iconOpen = bubble.querySelector('.chatbot__bubble-icon');
    var iconClose = bubble.querySelector('.chatbot__bubble-close');
    var isOpen = false;
    var isTyping = false;

    var responses = [
      {
        keywords: ['pricing', 'cost', 'price', 'how much', 'rate', 'rates'],
        reply: 'Our websites start at $795\u2013$1,000 (one-time build). Monthly AEO/SEO plans range from $350/mo (Visibility) to $500/mo (Growth). Want to know which plan fits your business best?'
      },
      {
        keywords: ['aeo', 'seo', 'optimization', 'answer engine', 'voice search'],
        reply: 'Answer Engine Optimization (AEO) is the new SEO \u2014 it structures your content so AI assistants like ChatGPT, Gemini, Siri, and Alexa can recommend your business. Over 50% of searches are now voice-powered!'
      },
      {
        keywords: ['portfolio', 'work', 'examples', 'template', 'sample', 'sites'],
        reply: 'We\'ve built sites for vets, law firms, plumbers, and more. Scroll up to see our Featured Work section \u2014 each site is custom-built with AEO best practices, not templated.'
      },
      {
        keywords: ['contact', 'call', 'schedule', 'talk', 'meeting', 'josh'],
        reply: 'I\'d love to connect you with Josh! Drop an email at joshua@birdbraindigital.com or use the contact form below. We\'ll typically respond within a few hours.'
      },
      {
        keywords: ['hello', 'hi', 'hey', 'howdy', 'sup', 'yo'],
        reply: 'Hey! Great to hear from you. I can help with questions about our services, pricing, or how AEO can help your local business dominate AI search. What\'s on your mind?'
      },
      {
        keywords: ['bird', 'brain', 'name', 'why'],
        reply: 'Great question! We chose the name Bird Brain Digital because we believe the best businesses don\'t take themselves too seriously. The name is a filter \u2014 if you appreciate sharp work from people who are fun to work with, you\'re in the right place.'
      }
    ];
    var fallback = "That's a great question! For detailed answers, reach out to Josh at joshua@birdbraindigital.com or use the contact form below. He typically responds same day.";

    function getResponse(text) {
      var lower = text.toLowerCase();
      for (var i = 0; i < responses.length; i++) {
        var kw = responses[i].keywords;
        for (var j = 0; j < kw.length; j++) {
          if (lower.indexOf(kw[j]) !== -1) return responses[i].reply;
        }
      }
      return fallback;
    }

    function addMessage(text, role) {
      var msg = document.createElement('div');
      msg.className = 'chat-msg chat-msg--' + role;
      var bbl = document.createElement('div');
      bbl.className = 'chat-msg__bubble';
      bbl.textContent = text;
      msg.appendChild(bbl);
      messages.appendChild(msg);
      messages.scrollTop = messages.scrollHeight;
      return msg;
    }

    function showTyping() {
      var typer = document.createElement('div');
      typer.className = 'chat-typing';
      typer.id = 'chatTyping';
      for (var i = 0; i < 3; i++) {
        var dot = document.createElement('div');
        dot.className = 'chat-typing__dot';
        typer.appendChild(dot);
      }
      messages.appendChild(typer);
      messages.scrollTop = messages.scrollHeight;
    }

    function hideTyping() {
      var t = document.getElementById('chatTyping');
      if (t) t.remove();
    }

    function sendMessage() {
      if (isTyping) return;
      var text = input.value.trim();
      if (!text) return;
      input.value = '';
      addMessage(text, 'user');
      isTyping = true;
      showTyping();
      var delay = 1000 + Math.random() * 500;
      setTimeout(function () {
        hideTyping();
        addMessage(getResponse(text), 'bot');
        isTyping = false;
      }, delay);
    }

    function openChatbot() {
      isOpen = true;
      chatbot.classList.add('open');
      panel.setAttribute('aria-hidden', 'false');
      bubble.setAttribute('aria-expanded', 'true');
      if (iconOpen) iconOpen.style.display = 'none';
      if (iconClose) iconClose.style.display = '';
      input.focus();
    }

    window.closeChatbot = function () {
      isOpen = false;
      chatbot.classList.remove('open');
      panel.setAttribute('aria-hidden', 'true');
      bubble.setAttribute('aria-expanded', 'false');
      if (iconOpen) iconOpen.style.display = '';
      if (iconClose) iconClose.style.display = 'none';
    };

    bubble.addEventListener('click', function () {
      if (isOpen) { window.closeChatbot(); } else { openChatbot(); }
    });

    bubble.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (isOpen) { window.closeChatbot(); } else { openChatbot(); }
      }
    });

    sendBtn.addEventListener('click', sendMessage);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') sendMessage();
    });

    var closeBtn = document.getElementById('chatbotClose');
    if (closeBtn) {
      closeBtn.addEventListener('click', function () { window.closeChatbot(); });
    }

    // Initial bot message
    setTimeout(function () {
      addMessage("Hey there! I'm the Bird Brain AI assistant. Don't let the name fool you \u2014 ask me about our services, pricing, or how AEO can help your business grow.", 'bot');
    }, 600);
  })();

})();



// =============================================
// PORTFOLIO SLIDERS - Enhanced Screenshot Carousel
// =============================================
(function() {
  'use strict';
  
  // Initialize all portfolio sliders
  function initPortfolioSliders() {
    const sliders = document.querySelectorAll('[data-slider]');
    
    sliders.forEach(function(slider) {
      const track = slider.querySelector('.screenshot-slider__track');
      const slides = slider.querySelectorAll('.screenshot-slider__slide');
      const dots = slider.querySelectorAll('.slider-dot');
      const prevBtn = slider.querySelector('.slider-nav--prev');
      const nextBtn = slider.querySelector('.slider-nav--next');
      
      if (!track || slides.length === 0) return;
      
      let currentIndex = 0;
      let autoplayInterval = null;
      let isHovered = false;
      
      function goToSlide(index) {
        if (index < 0) index = slides.length - 1;
        if (index >= slides.length) index = 0;
        
        currentIndex = index;
        track.style.transform = 'translateX(-' + (index * 100) + '%)';
        
        // Update dots
        dots.forEach(function(dot, i) {
          dot.classList.toggle('active', i === index);
        });
      }
      
      function nextSlide() {
        goToSlide(currentIndex + 1);
      }
      
      function prevSlide() {
        goToSlide(currentIndex - 1);
      }
      
      function startAutoplay() {
        if (autoplayInterval) clearInterval(autoplayInterval);
        autoplayInterval = setInterval(function() {
          if (!isHovered) {
            nextSlide();
          }
        }, 4000);
      }
      
      function stopAutoplay() {
        if (autoplayInterval) {
          clearInterval(autoplayInterval);
          autoplayInterval = null;
        }
      }
      
      // Event listeners
      if (prevBtn) {
        prevBtn.addEventListener('click', function(e) {
          e.stopPropagation();
          prevSlide();
          startAutoplay(); // Reset autoplay timer
        });
      }
      
      if (nextBtn) {
        nextBtn.addEventListener('click', function(e) {
          e.stopPropagation();
          nextSlide();
          startAutoplay(); // Reset autoplay timer
        });
      }
      
      dots.forEach(function(dot) {
        dot.addEventListener('click', function(e) {
          e.stopPropagation();
          var index = parseInt(dot.getAttribute('data-index'), 10);
          goToSlide(index);
          startAutoplay(); // Reset autoplay timer
        });
      });
      
      // Pause on hover
      slider.addEventListener('mouseenter', function() {
        isHovered = true;
      });
      
      slider.addEventListener('mouseleave', function() {
        isHovered = false;
      });
      
      // Touch/swipe support
      var touchStartX = 0;
      var touchEndX = 0;
      
      slider.addEventListener('touchstart', function(e) {
        touchStartX = e.changedTouches[0].screenX;
      }, { passive: true });
      
      slider.addEventListener('touchend', function(e) {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
      }, { passive: true });
      
      function handleSwipe() {
        var diff = touchStartX - touchEndX;
        if (Math.abs(diff) > 50) {
          if (diff > 0) {
            nextSlide();
          } else {
            prevSlide();
          }
          startAutoplay();
        }
      }
      
      // Start autoplay
      startAutoplay();
    });
  }
  
  // Initialize portfolio item animations
  function initPortfolioAnimations() {
    var items = document.querySelectorAll('.portfolio-item');
    
    if (!items.length) return;
    
    var observer = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });
    
    items.forEach(function(item) {
      observer.observe(item);
    });
  }
  
  // Initialize on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      initPortfolioSliders();
      initPortfolioAnimations();
    });
  } else {
    initPortfolioSliders();
    initPortfolioAnimations();
  }
})();

// =========================================
// HERO SEARCH PHRASE CYCLER
// =========================================
(function () {
  var phrases = [
    // Typed searches
    'plumber near me',
    'best HVAC company near me',
    'electrician near me',
    'roofer near me',
    'pest control near me',
    'emergency AC repair near me',
    'licensed plumber in my area',
    'HVAC tune-up near me',
    'electrician for panel upgrade near me',
    'pest control company near me',
    // Social / word of mouth
    'does anyone have a good plumber?',
    "who's a good electrician around here?",
    'who do you use for HVAC?',
    'best roofing contractor in [city]',
    // Hey Siri
    'Hey Siri, who\'s a good contractor near me?',
    'Hey Siri, find me a plumber near me',
    'Hey Siri, best HVAC company near me',
    'Hey Siri, electrician near me',
    // OK Google / Hey Google
    'OK Google, find a plumber near me',
    'Hey Google, who\'s a good roofer near me?',
    'OK Google, best pest control near me',
    'Hey Google, emergency AC repair near me',
    // Alexa
    'Alexa, find a plumber near me',
    'Alexa, who\'s a good electrician near me?',
    'Alexa, best HVAC contractor near me'
  ];

  var el = document.getElementById('heroSearchText');
  var phraseEl = document.getElementById('heroSearchPhrase');
  if (!el || !phraseEl) return;

  var current = 0;

  function cyclePhrase() {
    // Fade out
    phraseEl.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
    phraseEl.style.opacity = '0';
    phraseEl.style.transform = 'translateY(8px)';

    setTimeout(function () {
      current = (current + 1) % phrases.length;
      el.textContent = phrases[current];

      // Fade in
      phraseEl.style.transition = 'opacity 0.45s ease, transform 0.45s ease';
      phraseEl.style.opacity = '1';
      phraseEl.style.transform = 'translateY(0)';
    }, 380);
  }

  // Initial visible state
  phraseEl.style.opacity = '1';
  phraseEl.style.transform = 'translateY(0)';

  setInterval(cyclePhrase, 2800);
})();
