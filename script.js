/*!
 * Vertex Web — Pure Vanilla JavaScript (ES6+)
 * Zero external libraries or runtime frameworks.
 */
(function () {
  'use strict';

  var WHATSAPP_NUMBER = '556174012179';

  function buildWhatsAppLink(message) {
    return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(message);
  }

  function formatBRL(value) {
    return Number(value).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      maximumFractionDigits: 0,
    });
  }

  /* ========================================================================
     1. Smooth Anchor Scrolling (easeInOutQuint + interruptible + accessible)
     ======================================================================== */
  function initSmoothScroll() {
    var INTERRUPT_KEYS = {
      ArrowUp: true,
      ArrowDown: true,
      PageUp: true,
      PageDown: true,
      Home: true,
      End: true,
      ' ': true,
    };

    var activeRafId = null;
    var activeAbortCleanup = null;

    function easeInOutQuint(t) {
      return t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;
    }

    function cancelActiveScroll() {
      if (activeRafId !== null) {
        window.cancelAnimationFrame(activeRafId);
        activeRafId = null;
      }
      if (activeAbortCleanup) {
        activeAbortCleanup();
        activeAbortCleanup = null;
      }
    }

    function getHeaderOffset(extraOffset) {
      if (window.innerWidth < 768) {
        return Math.min(extraOffset, 20);
      }
      var header = document.getElementById('site-header') || document.querySelector('header');
      if (!header) return 96;
      return Math.round(Math.max(96, header.getBoundingClientRect().bottom + extraOffset));
    }

    function focusTargetElement(target) {
      var hadTabIndex = target.hasAttribute('tabindex');
      if (!hadTabIndex) {
        target.setAttribute('tabindex', '-1');
      }
      if (typeof target.focus === 'function') {
        target.focus({ preventScroll: true });
      }
      if (!hadTabIndex) {
        var cleanupTabIndex = function () {
          target.removeAttribute('tabindex');
          target.removeEventListener('blur', cleanupTabIndex);
        };
        target.addEventListener('blur', cleanupTabIndex);
      }
    }

    function scrollToTarget(hashOrId) {
      var normalizedId = hashOrId.charAt(0) === '#' ? hashOrId.slice(1) : hashOrId;
      if (!normalizedId) return false;

      var target = document.getElementById(normalizedId);
      if (!target) return false;

      cancelActiveScroll();

      var headerOffset = normalizedId === 'inicio' ? 0 : getHeaderOffset(20);
      var rawTop = target.getBoundingClientRect().top + window.scrollY - headerOffset;
      var maxScrollableY = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      var targetY =
        normalizedId === 'inicio'
          ? 0
          : Math.min(maxScrollableY, Math.max(0, Math.round(rawTop)));

      var hash = '#' + normalizedId;
      if (window.location.hash !== hash && window.history && window.history.pushState) {
        window.history.pushState(null, '', hash);
      }

      var prefersReducedMotion =
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      var startY = window.scrollY;
      var distance = targetY - startY;

      if (prefersReducedMotion || Math.abs(distance) < 2) {
        window.scrollTo({ top: targetY, behavior: 'auto' });
        focusTargetElement(target);
        return true;
      }

      var duration = Math.min(1150, Math.max(680, Math.round(520 + Math.abs(distance) * 0.22)));
      var startTime = null;

      var onInterrupt = function () {
        cancelActiveScroll();
      };
      var onKeyDown = function (e) {
        if (INTERRUPT_KEYS[e.key]) {
          cancelActiveScroll();
        }
      };

      window.addEventListener('wheel', onInterrupt, { passive: true });
      window.addEventListener('touchstart', onInterrupt, { passive: true });
      window.addEventListener('keydown', onKeyDown, { passive: true });

      activeAbortCleanup = function () {
        window.removeEventListener('wheel', onInterrupt);
        window.removeEventListener('touchstart', onInterrupt);
        window.removeEventListener('keydown', onKeyDown);
      };

      function step(timestamp) {
        if (startTime === null) startTime = timestamp;
        var elapsed = timestamp - startTime;
        var progress = Math.min(1, elapsed / duration);
        var eased = easeInOutQuint(progress);

        window.scrollTo({
          top: startY + distance * eased,
          behavior: 'instant',
        });

        if (progress < 1) {
          activeRafId = window.requestAnimationFrame(step);
        } else {
          window.scrollTo({ top: targetY, behavior: 'instant' });
          cancelActiveScroll();
          focusTargetElement(target);
        }
      }

      activeRafId = window.requestAnimationFrame(step);
      return true;
    }

    document.addEventListener('click', function (event) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      var target = event.target;
      if (!target || !target.closest) return;
      var anchor = target.closest('a[href^="#"]');
      if (!anchor) return;

      var href = anchor.getAttribute('href');
      if (!href || href.length <= 1) return;

      if (scrollToTarget(href)) {
        event.preventDefault();
      }
    });
  }

  /* ========================================================================
     2. Scroll Reveal (Blur-to-Sharp Stagger)
     ======================================================================== */
  function initScrollReveal() {
    var targets = document.querySelectorAll('[data-reveal]');
    if (!targets.length) return;

    function revealImmediatelyInViewport() {
      var vh = window.innerHeight || 800;
      targets.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.top < vh && rect.bottom > 0) {
          el.classList.add('is-visible');
        }
      });
    }

    if (typeof IntersectionObserver === 'undefined') {
      targets.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    revealImmediatelyInViewport();

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '0px 0px -16px 0px' }
    );

    targets.forEach(function (el) {
      if (!el.classList.contains('is-visible')) {
        observer.observe(el);
      }
    });
  }

  /* ========================================================================
     3. Navbar Scroll Morphing
     ======================================================================== */
  function initNavbar() {
    var header = document.getElementById('site-header');
    if (!header) return;

    var rafId = null;
    var lastState = null;

    function syncScroll() {
      rafId = null;
      var next = window.scrollY > 48;
      if (next !== lastState) {
        lastState = next;
        header.classList.toggle('is-scrolled', next);
      }
    }

    function onScroll() {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(syncScroll);
      }
    }

    syncScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ========================================================================
     4. Scroll-Illuminated Word Manifesto (#depoimentos)
     ======================================================================== */
  function initManifestoWords() {
    var triggerEl = document.getElementById('manifesto-trigger');
    var textEl = document.getElementById('manifesto-text');
    if (!triggerEl || !textEl) return;

    var rawText = textEl.textContent.trim().replace(/\s+/g, ' ');
    if (!rawText) return;

    var words = rawText.split(' ');
    var fragment = document.createDocumentFragment();
    var spans = [];

    words.forEach(function (word, idx) {
      var span = document.createElement('span');
      span.className = 'manifesto-word';
      span.style.opacity = '0.25';
      span.textContent = word + (idx < words.length - 1 ? ' ' : '');
      spans.push(span);
      fragment.appendChild(span);
    });

    textEl.textContent = '';
    textEl.appendChild(fragment);

    var rafId = null;
    var lastProgress = -1;
    var viewportH = window.innerHeight || 800;
    var isObservingScroll = false;

    function updateProgress() {
      rafId = null;
      var rect = triggerEl.getBoundingClientRect();
      var start = viewportH * 0.82;
      var end = viewportH * 0.22;
      var progress = Math.min(1, Math.max(0, (start - rect.top) / Math.max(1, start - end)));

      if (Math.abs(progress - lastProgress) < 0.005 && progress !== 0 && progress !== 1) {
        return;
      }
      lastProgress = progress;

      for (var i = 0; i < spans.length; i++) {
        var wordStart = i / spans.length;
        var wordEnd = (i + 1.5) / spans.length;
        var local = Math.min(1, Math.max(0, (progress - wordStart) / Math.max(0.01, wordEnd - wordStart)));
        spans[i].style.opacity = (0.25 + local * 0.75).toFixed(3);
      }
    }

    function onScroll() {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    }

    function setScrollListening(active) {
      if (active === isObservingScroll) return;
      isObservingScroll = active;
      if (active) {
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
      } else {
        window.removeEventListener('scroll', onScroll);
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      }
    }

    if (window.addEventListener) {
      window.addEventListener(
        'resize',
        function () {
          viewportH = window.innerHeight || 800;
          if (isObservingScroll) onScroll();
        },
        { passive: true }
      );
    }

    updateProgress();

    if (typeof IntersectionObserver !== 'undefined') {
      var manifestoObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            setScrollListening(entry.isIntersecting);
          });
        },
        { rootMargin: '120px 0px 120px 0px' }
      );
      manifestoObserver.observe(triggerEl);
    } else {
      setScrollListening(true);
    }
  }

  /* ========================================================================
     5. Portfolio Showcase, 3D Phone & Lightbox Modal (#portfolio)
     ======================================================================== */
  function initPortfolioShowcase() {
    var NICHE_SHOWCASES = {
      estetica: {
        segment: 'Saúde & Estética Avançada',
        brandName: 'Bella Estética · Saúde & Beleza',
        previewImage: './assets/images/portfolio/estetica.webp',
        previewAlt: 'Preview do site Bella Estética desenvolvido para clínica de estética',
        headline: 'Cuidado que gera desejo e agenda no primeiro clique.',
        ctaText: 'Chamar no WhatsApp',
        liveUrl: null,
        focusLabel: 'Foco estratégico',
        focusDetail: 'Acolhimento visual e agendamento direto de avaliação no WhatsApp.',
        highlights: [
          'Procedimentos claros que quebram dúvidas e aumentam o desejo',
          'Botão direto por tratamento para facilitar o contato imediato',
        ],
        mobileActions: ['Harmonização Facial', 'Tratamentos', 'Agendar Avaliação'],
        whatsappMessage:
          'Olá! Vi o projeto Bella Estética no portfólio e quero solicitar um orçamento assim.',
      },
      barbearia: {
        segment: 'Cuidados & Assinatura',
        brandName: 'Projeto Barbearia',
        previewImage: './assets/images/portfolio/barbearia.webp',
        previewAlt: 'Preview do site Projeto Barbearia desenvolvido pela Vertex Web',
        headline: 'Presença forte que lota a agenda e valoriza seu espaço.',
        ctaText: 'Chamar no WhatsApp',
        liveUrl: null,
        focusLabel: 'Foco estratégico',
        focusDetail: 'Autoridade da marca e reserva de horário sem atrito no celular.',
        highlights: [
          'Visual marcante que diferencia seu espaço da barbearia comum',
          'Serviços, produtos e planos apresentados com clique direto',
        ],
        mobileActions: ['Agendar Horário', 'Ver Serviços', 'Planos VIP'],
        whatsappMessage:
          'Olá! Vi o Projeto Barbearia no portfólio e quero solicitar um orçamento assim.',
      },
      consultoria: {
        segment: 'Corporativo & B2B',
        brandName: 'Consultoria B2B · Estratégia & Processos',
        previewImage: './assets/images/portfolio/consultoria-b2b.webp',
        previewAlt: 'Preview do site de Consultoria B2B desenvolvido pela Vertex Web',
        headline: 'Posicionamento executivo que fecha reuniões maiores.',
        ctaText: 'Chamar no WhatsApp',
        liveUrl: null,
        focusLabel: 'Foco estratégico',
        focusDetail: 'Credibilidade imediata para agendar reuniões qualificadas B2B.',
        highlights: [
          'Estrutura direta orientada a clareza de entrega e confiança',
          'Diferenciais e provas já visíveis logo na primeira tela',
        ],
        mobileActions: ['Agendar Reunião', 'Cases B2B', 'Nossa Abordagem'],
        whatsappMessage:
          'Olá! Vi o projeto Consultoria B2B no portfólio e quero solicitar um orçamento assim.',
      },
    };

    var currentNicheKey = 'estetica';
    var lastFocusedBeforeModal = null;

    var tabs = document.querySelectorAll('[data-niche]');
    var segmentEl = document.getElementById('portfolio-segment');
    var previewImg = document.getElementById('portfolio-preview-img');
    var brandEl = document.getElementById('portfolio-brand');
    var headlineEl = document.getElementById('portfolio-headline');
    var liveBtn = document.getElementById('portfolio-live-btn');
    var waBtn = document.getElementById('portfolio-wa-btn');
    var ctaLabelEl = document.getElementById('portfolio-cta-label');
    var focusLabelEl = document.getElementById('portfolio-focus-label');
    var focusDetailEl = document.getElementById('portfolio-focus-detail');
    var hl0El = document.getElementById('portfolio-hl-0');
    var hl1El = document.getElementById('portfolio-hl-1');
    var phoneImg = document.getElementById('phone-preview-img');
    var phoneBrandEl = document.getElementById('phone-brand');
    var phoneActionItems = document.querySelectorAll('#phone-actions-list [data-action-idx]');

    var zoomBtn = document.getElementById('portfolio-zoom-btn');
    var openProjectBtns = document.querySelectorAll('[data-open-project]');
    var modal = document.getElementById('project-modal');
    var modalCloseBtn = document.getElementById('project-modal-close');
    var modalBackdrop = modal ? modal.querySelector('[data-modal-close]') : null;
    var modalSegmentEl = document.getElementById('project-modal-segment');
    var modalTitleEl = document.getElementById('project-modal-title');
    var modalImgEl = document.getElementById('project-modal-img');
    var modalDescEl = document.getElementById('project-modal-desc');
    var modalLiveEl = document.getElementById('project-modal-live');
    var modalWaEl = document.getElementById('project-modal-wa');

    function syncLiveButton(anchorEl, url) {
      if (!anchorEl) return;
      if (typeof url === 'string' && /^https?:\/\//i.test(url.trim())) {
        anchorEl.href = url.trim();
        anchorEl.hidden = false;
      } else {
        anchorEl.href = '#';
        anchorEl.hidden = true;
      }
    }

    function selectNiche(key) {
      var resolvedKey = NICHE_SHOWCASES[key] ? key : 'estetica';
      var niche = NICHE_SHOWCASES[resolvedKey];
      currentNicheKey = resolvedKey;

      tabs.forEach(function (tab) {
        var active = tab.getAttribute('data-niche') === resolvedKey;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      if (segmentEl) segmentEl.textContent = niche.segment;
      if (previewImg) {
        previewImg.src = niche.previewImage;
        previewImg.alt = niche.previewAlt;
      }
      if (brandEl) brandEl.textContent = niche.brandName;
      if (headlineEl) headlineEl.textContent = niche.headline;
      syncLiveButton(liveBtn, niche.liveUrl);
      if (waBtn) waBtn.href = buildWhatsAppLink(niche.whatsappMessage);
      if (ctaLabelEl) ctaLabelEl.textContent = niche.ctaText;
      if (focusLabelEl) focusLabelEl.textContent = niche.focusLabel;
      if (focusDetailEl) focusDetailEl.textContent = niche.focusDetail;
      if (hl0El) hl0El.textContent = niche.highlights[0];
      if (hl1El) hl1El.textContent = niche.highlights[1];
      if (phoneImg) {
        phoneImg.src = niche.previewImage;
        phoneImg.alt = niche.brandName;
      }
      if (phoneBrandEl) phoneBrandEl.textContent = niche.brandName;

      phoneActionItems.forEach(function (item, idx) {
        var labelSpan = item.querySelector('.phone-action-label');
        if (labelSpan && niche.mobileActions[idx]) {
          labelSpan.textContent = niche.mobileActions[idx];
        }
        item.classList.toggle('is-selected', idx === 0);
      });
    }

    function openProjectModal(key, triggerEl) {
      if (!modal) return;
      var resolvedKey = NICHE_SHOWCASES[key] ? key : currentNicheKey;
      selectNiche(resolvedKey);

      var niche = NICHE_SHOWCASES[resolvedKey];
      if (modalSegmentEl) modalSegmentEl.textContent = niche.segment;
      if (modalTitleEl) modalTitleEl.textContent = niche.brandName;
      if (modalImgEl) {
        modalImgEl.src = niche.previewImage;
        modalImgEl.alt = niche.previewAlt;
      }
      if (modalDescEl) {
        modalDescEl.textContent = niche.headline + ' ' + niche.focusDetail;
      }
      syncLiveButton(modalLiveEl, niche.liveUrl);
      if (modalWaEl) {
        modalWaEl.href = buildWhatsAppLink(niche.whatsappMessage);
      }

      lastFocusedBeforeModal = triggerEl || document.activeElement;
      modal.hidden = false;
      if (modalCloseBtn && typeof modalCloseBtn.focus === 'function') {
        modalCloseBtn.focus();
      }
    }

    function closeProjectModal() {
      if (!modal || modal.hidden) return;
      modal.hidden = true;
      if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
        lastFocusedBeforeModal.focus();
      }
      lastFocusedBeforeModal = null;
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var key = tab.getAttribute('data-niche');
        if (key) selectNiche(key);
      });
    });

    if (zoomBtn) {
      zoomBtn.addEventListener('click', function () {
        openProjectModal(currentNicheKey, zoomBtn);
      });
    }

    openProjectBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-open-project');
        if (key) openProjectModal(key, btn);
      });
    });

    if (modalCloseBtn) {
      modalCloseBtn.addEventListener('click', closeProjectModal);
    }

    if (modalBackdrop) {
      modalBackdrop.addEventListener('click', closeProjectModal);
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal && !modal.hidden) {
        closeProjectModal();
      }
    });

    selectNiche('estetica');

    // 3D Titanium Phone Pointer Tilt
    var phoneScene = document.getElementById('phone-scene');
    var phoneTilt = document.getElementById('phone-tilt');
    var tiltRafId = null;

    if (phoneScene && phoneTilt) {
      phoneScene.addEventListener('pointermove', function (e) {
        var clientX = e.clientX;
        var clientY = e.clientY;
        if (tiltRafId !== null) return;
        tiltRafId = window.requestAnimationFrame(function () {
          tiltRafId = null;
          phoneScene.classList.add('is-interacting');
          var rect = phoneScene.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          var nx = ((clientX - rect.left) / rect.width) * 2 - 1;
          var ny = ((clientY - rect.top) / rect.height) * 2 - 1;
          phoneScene.style.setProperty('--gx', ((nx + 1) * 50).toFixed(1) + '%');
          phoneScene.style.setProperty('--gy', ((ny + 1) * 50).toFixed(1) + '%');
          phoneTilt.style.transform =
            'rotateX(' +
            (-ny * 12).toFixed(2) +
            'deg) rotateY(' +
            (nx * 12).toFixed(2) +
            'deg) translateZ(10px)';
        });
      });

      phoneScene.addEventListener('pointerleave', function () {
        if (tiltRafId !== null) {
          window.cancelAnimationFrame(tiltRafId);
          tiltRafId = null;
        }
        phoneScene.classList.remove('is-interacting');
        phoneTilt.style.transform = '';
      });
    }
  }

  /* ========================================================================
     6. Leads & Revenue Simulator (#simulador)
     ======================================================================== */
  function initSimulator() {
    var form = document.getElementById('simulator-form');
    var visitorsInput = document.getElementById('sim-visitors');
    var ticketInput = document.getElementById('sim-ticket');
    var currentRateInput = document.getElementById('sim-current-rate');
    var closeRateInput = document.getElementById('sim-close-rate');

    var visitorsDisplay = document.getElementById('sim-visitors-display');
    var ticketDisplay = document.getElementById('sim-ticket-display');
    var submitBtn = document.getElementById('sim-submit-btn');

    var outputCard = form.parentElement
      ? form.parentElement.querySelector('.sim-output-card')
      : null;
    var simBars = outputCard ? outputCard.querySelectorAll('.sim-bar') : [];

    var projectedRateEl = document.getElementById('sim-projected-rate');
    var vertexLeadsEl = document.getElementById('sim-vertex-leads');
    var extraLeadsEl = document.getElementById('sim-extra-leads');
    var estimatedClientsEl = document.getElementById('sim-estimated-clients');
    var closeBaseEl = document.getElementById('sim-close-base');
    var estimatedRevenueEl = document.getElementById('sim-estimated-revenue');
    var waCtaEl = document.getElementById('sim-wa-cta');

    if (!form || !visitorsInput || !ticketInput || !currentRateInput || !closeRateInput) {
      return;
    }

    var prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var countRafId = null;
    var feedbackTimer = null;
    var refreshTimer = null;

    function getCurrentRateValue(commitClamp) {
      var parsed = parseFloat(String(currentRateInput.value).replace(',', '.'));
      if (!isFinite(parsed)) parsed = 1.2;
      var clamped = Math.min(5, Math.max(0.3, parsed));
      if (commitClamp) {
        currentRateInput.value = String(clamped);
      }
      return clamped;
    }

    function getCloseRateValue(commitClamp) {
      var parsed = parseFloat(String(closeRateInput.value).replace(',', '.'));
      if (!isFinite(parsed)) parsed = 25;
      var clamped = Math.min(80, Math.max(5, parsed));
      if (commitClamp) {
        closeRateInput.value = String(clamped);
      }
      return clamped;
    }

    function syncInputDisplays() {
      var visitorsVal = Number(visitorsInput.value) || 1200;
      var ticketVal = Number(ticketInput.value) || 450;
      if (visitorsDisplay) {
        visitorsDisplay.textContent = visitorsVal.toLocaleString('pt-BR') + ' visitas';
      }
      if (ticketDisplay) {
        ticketDisplay.textContent = formatBRL(ticketVal);
      }
    }

    function updateComparativeBars(currentLeads, vertexLeads) {
      if (!simBars || simBars.length < 6) return;
      var basePct = Math.min(58, Math.max(22, Math.round((currentLeads / Math.max(1, vertexLeads)) * 96)));
      var heights = [
        basePct,
        Math.min(72, Math.round(basePct + (96 - basePct) * 0.22)),
        Math.min(68, Math.round(basePct + (96 - basePct) * 0.14)),
        Math.min(84, Math.round(basePct + (96 - basePct) * 0.56)),
        Math.min(90, Math.round(basePct + (96 - basePct) * 0.74)),
        96,
      ];
      for (var i = 0; i < 6; i++) {
        simBars[i].style.height = heights[i] + '%';
      }
    }

    function renderNumbers(vertexLeads, estimatedClients, estimatedRevenue) {
      if (vertexLeadsEl) vertexLeadsEl.textContent = String(vertexLeads);
      if (estimatedClientsEl) estimatedClientsEl.textContent = String(estimatedClients);
      if (estimatedRevenueEl) estimatedRevenueEl.textContent = formatBRL(estimatedRevenue);
    }

    function animateNumbers(currentLeads, vertexLeads, estimatedClients, estimatedRevenue, ticket) {
      if (countRafId !== null) {
        window.cancelAnimationFrame(countRafId);
        countRafId = null;
      }

      if (prefersReducedMotion || typeof window.requestAnimationFrame !== 'function') {
        renderNumbers(vertexLeads, estimatedClients, estimatedRevenue);
        return;
      }

      var startLeads = Math.min(vertexLeads, Math.max(1, currentLeads));
      var startClients = Math.max(1, Math.round((startLeads / Math.max(1, vertexLeads)) * estimatedClients));
      var startRevenue = startClients * ticket;
      var duration = 320;
      var startTime = null;

      function step(ts) {
        if (startTime === null) startTime = ts;
        var p = Math.min(1, (ts - startTime) / duration);
        var eased = 1 - Math.pow(1 - p, 3);

        var curL = Math.round(startLeads + (vertexLeads - startLeads) * eased);
        var curC = Math.round(startClients + (estimatedClients - startClients) * eased);
        var curR = Math.round(startRevenue + (estimatedRevenue - startRevenue) * eased);

        renderNumbers(curL, curC, curR);

        if (p < 1) {
          countRafId = window.requestAnimationFrame(step);
        } else {
          countRafId = null;
          renderNumbers(vertexLeads, estimatedClients, estimatedRevenue);
        }
      }

      countRafId = window.requestAnimationFrame(step);
    }

    function resetButtonFeedback() {
      if (feedbackTimer !== null) {
        window.clearTimeout(feedbackTimer);
        feedbackTimer = null;
      }
      if (submitBtn) {
        submitBtn.classList.remove('is-updated');
        submitBtn.textContent = 'Simular agora';
      }
    }

    function calculateAndRender(commitClamp, fromSubmit) {
      syncInputDisplays();

      var visitors = Number(visitorsInput.value) || 1200;
      var ticket = Number(ticketInput.value) || 450;
      var currentRate = getCurrentRateValue(Boolean(commitClamp));
      var closeRate = getCloseRateValue(Boolean(commitClamp));

      var optimizedRate = Number(Math.max(currentRate * 2.8, 3.8).toFixed(1));
      var vertexRate = Math.min(9.5, optimizedRate);

      var currentLeads = Math.max(1, Math.round((visitors * currentRate) / 100));
      var vertexLeads = Math.max(2, Math.round((visitors * vertexRate) / 100));
      var estimatedClients = Math.max(1, Math.round((vertexLeads * closeRate) / 100));
      var estimatedRevenue = estimatedClients * ticket;
      var extraLeads = Math.max(0, vertexLeads - currentLeads);

      if (projectedRateEl) {
        projectedRateEl.textContent = 'Taxa projetada: ' + vertexRate.toFixed(1) + '%';
      }
      if (extraLeadsEl) {
        extraLeadsEl.textContent = '+' + extraLeads + ' vs. atual (' + currentLeads + ')';
      }
      if (closeBaseEl) closeBaseEl.textContent = 'Base ' + closeRate + '% fechamento';

      if (waCtaEl) {
        waCtaEl.href = buildWhatsAppLink(
          'Olá! Simulei ' +
            vertexLeads +
            ' contatos/mês (' +
            visitors +
            ' visitas) e quero solicitar um orçamento personalizado.'
        );
      }

      updateComparativeBars(currentLeads, vertexLeads);

      if (fromSubmit) {
        animateNumbers(currentLeads, vertexLeads, estimatedClients, estimatedRevenue, ticket);

        if (outputCard) {
          outputCard.classList.add('is-refreshed');
          if (refreshTimer !== null) window.clearTimeout(refreshTimer);
          refreshTimer = window.setTimeout(function () {
            outputCard.classList.remove('is-refreshed');
          }, 650);
        }

        if (submitBtn) {
          if (feedbackTimer !== null) window.clearTimeout(feedbackTimer);
          submitBtn.classList.add('is-updated');
          submitBtn.textContent = 'Simulação atualizada ✓';
          feedbackTimer = window.setTimeout(resetButtonFeedback, 1600);
        }

        if (outputCard && window.innerWidth < 1024 && typeof outputCard.scrollIntoView === 'function') {
          var rect = outputCard.getBoundingClientRect();
          var vh = window.innerHeight || 800;
          if (rect.top > vh * 0.72 || rect.bottom < 0) {
            outputCard.scrollIntoView({
              behavior: prefersReducedMotion ? 'auto' : 'smooth',
              block: 'nearest',
            });
          }
        }
      } else {
        if (countRafId !== null) {
          window.cancelAnimationFrame(countRafId);
          countRafId = null;
        }
        renderNumbers(vertexLeads, estimatedClients, estimatedRevenue);
        resetButtonFeedback();
      }
    }

    visitorsInput.addEventListener('input', function () {
      calculateAndRender(false, false);
    });
    visitorsInput.addEventListener('change', function () {
      calculateAndRender(true, false);
    });

    ticketInput.addEventListener('input', function () {
      calculateAndRender(false, false);
    });
    ticketInput.addEventListener('change', function () {
      calculateAndRender(true, false);
    });

    currentRateInput.addEventListener('input', function () {
      calculateAndRender(false, false);
    });
    currentRateInput.addEventListener('change', function () {
      calculateAndRender(true, false);
    });

    closeRateInput.addEventListener('input', function () {
      calculateAndRender(false, false);
    });
    closeRateInput.addEventListener('change', function () {
      calculateAndRender(true, false);
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      calculateAndRender(true, true);
    });

    calculateAndRender(true, false);
  }

  /* ========================================================================
     7. Process Comparison Switcher (#diferenciais)
     ======================================================================== */
  function initProcessComparator() {
    var COMPARISON_DATA = {
      geral: {
        traditionalBadge: 'Modelo Lento',
        vertexBadge: 'Proposta Sob Medida',
        traditional: [
          'Valores engessados que não consideram a complexidade real do negócio',
          'Templates genéricos que deixam você igual à concorrência',
          'Formulários frios que esfriam o pedido na hora',
        ],
        vertex: [
          'Orçamento personalizado conforme complexidade e funcionalidades',
          'Visual exclusivo adaptado à identidade do seu negócio',
          'Botão direto para o WhatsApp e bônus Link na Bio grátis',
        ],
      },
      tempo: {
        traditionalBadge: 'Demora Semanas',
        vertexBadge: 'Até 7 dias úteis*',
        traditional: [
          'Reuniões longas antes de ver qualquer prévia visual',
          'Retrabalho lento para o site abrir bem no celular',
          'Semanas sem clareza de prazo nem de revisões inclusas',
        ],
        vertex: [
          'Entrega em até 7 dias úteis* mediante envio de materiais e aprovações',
          '2 rodadas de revisão inclusas antes da publicação final',
          '15 dias de suporte após a entrega para ajustes pós-publicação',
        ],
      },
      risco: {
        traditionalBadge: 'Custos Ocultos',
        vertexBadge: 'Decisão Segura',
        traditional: [
          'Dúvidas sobre quem paga domínio, hospedagem e serviços externos',
          'Falta de clareza sobre suporte pós-entrega e garantia',
          'Sites montados em pacotes genéricos de plataforma pronta',
        ],
        vertex: [
          'Desenvolvimento 100% feito pelo nosso time com orçamento personalizado',
          'Bônus Link na Bio grátis via Wix (1 ano R$ 16/mês ou 3 anos R$ 11/mês)',
          'Hospedagem/domínio contratados direto pelo cliente com nossa orientação',
        ],
      },
    };

    var dimBtns = document.querySelectorAll('[data-comp-dim]');
    var tradBadgeEl = document.getElementById('comp-trad-badge');
    var vertexBadgeEl = document.getElementById('comp-vertex-badge');
    var tradListEl = document.getElementById('comp-trad-list');
    var vertexListEl = document.getElementById('comp-vertex-list');

    function createIconSvg(isCheck) {
      var svgNS = 'http://www.w3.org/2000/svg';
      var svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('class', 'icon-12');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('fill', 'none');
      svg.setAttribute('stroke', 'currentColor');
      svg.setAttribute('stroke-width', '2.5');
      svg.setAttribute('stroke-linecap', 'round');
      svg.setAttribute('stroke-linejoin', 'round');

      if (isCheck) {
        var p = document.createElementNS(svgNS, 'path');
        p.setAttribute('d', 'M20 6 9 17l-5-5');
        svg.appendChild(p);
      } else {
        var p1 = document.createElementNS(svgNS, 'path');
        p1.setAttribute('d', 'M18 6 6 18');
        var p2 = document.createElementNS(svgNS, 'path');
        p2.setAttribute('d', 'm6 6 12 12');
        svg.appendChild(p1);
        svg.appendChild(p2);
      }
      return svg;
    }

    function renderList(listEl, lines, isVertex) {
      if (!listEl) return;
      var frag = document.createDocumentFragment();
      lines.forEach(function (line) {
        var li = document.createElement('li');
        li.className = isVertex ? 'comp-item-dark' : 'comp-item-light';

        var iconWrap = document.createElement('span');
        iconWrap.className = isVertex ? 'comp-icon-check' : 'comp-icon-x';
        iconWrap.setAttribute('aria-hidden', 'true');
        iconWrap.appendChild(createIconSvg(isVertex));

        var textSpan = document.createElement('span');
        textSpan.textContent = line;

        li.appendChild(iconWrap);
        li.appendChild(textSpan);
        frag.appendChild(li);
      });
      listEl.textContent = '';
      listEl.appendChild(frag);
    }

    function selectDimension(dim) {
      var data = COMPARISON_DATA[dim] || COMPARISON_DATA.geral;

      dimBtns.forEach(function (btn) {
        var active = btn.getAttribute('data-comp-dim') === dim;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      if (tradBadgeEl) tradBadgeEl.textContent = data.traditionalBadge;
      if (vertexBadgeEl) vertexBadgeEl.textContent = data.vertexBadge;
      renderList(tradListEl, data.traditional, false);
      renderList(vertexListEl, data.vertex, true);
    }

    dimBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var dim = btn.getAttribute('data-comp-dim');
        if (dim) selectDimension(dim);
      });
    });
  }

  /* ========================================================================
     8. Qualification Scratch Card & Gift Drawer (#qualificacao)
     ======================================================================== */
  function initQualificationScratch() {
    var canvas = document.getElementById('scratch-canvas');
    var stage = document.getElementById('scratch-stage');
    var prizeLayer = stage ? stage.querySelector('.scratch-prize-layer') : null;
    var badge = document.getElementById('scratch-badge');
    var resetBtn = document.getElementById('scratch-reset-btn');
    var copyBtn = document.getElementById('copy-coupon-btn');
    var copyText = document.getElementById('copy-coupon-text');
    var copyIconCopy = document.getElementById('copy-coupon-icon-copy');
    var copyIconCheck = document.getElementById('copy-coupon-icon-check');
    var footerNoteEl = document.getElementById('scratch-footer-note');
    var scratchWaCtaEl = document.getElementById('scratch-wa-cta');

    var giftToggle = document.getElementById('gift-drawer-toggle');
    var giftPanel = document.getElementById('gift-drawer-panel');
    var giftPlus = document.getElementById('gift-drawer-plus');
    var giftReserveBtn = document.getElementById('gift-reserve-btn');
    var giftCodeLabel = document.getElementById('gift-code-label');

    var giftOpen = false;
    function setGiftOpen(open) {
      giftOpen = open;
      if (giftToggle) giftToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (giftPanel) giftPanel.hidden = !open;
      if (giftPlus) giftPlus.textContent = open ? '−' : '+';
    }

    if (giftToggle) {
      giftToggle.addEventListener('click', function () {
        setGiftOpen(!giftOpen);
      });
    }

    if (giftReserveBtn) {
      giftReserveBtn.addEventListener('click', function () {
        giftReserveBtn.textContent = 'Reservado ✓';
      });
    }

    function copyTextFallback(text) {
      var textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } catch (_) {}
      document.body.removeChild(textarea);
    }

    var copyTimer = null;
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        if (copyBtn.disabled) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText('LINKBIO').catch(function () {
            copyTextFallback('LINKBIO');
          });
        } else {
          copyTextFallback('LINKBIO');
        }

        if (copyText) copyText.textContent = 'LINKBIO copiado!';
        if (copyIconCopy) copyIconCopy.hidden = true;
        if (copyIconCheck) copyIconCheck.hidden = false;

        if (copyTimer !== null) window.clearTimeout(copyTimer);
        copyTimer = window.setTimeout(function () {
          if (copyText) copyText.textContent = 'Código: LINKBIO';
          if (copyIconCopy) copyIconCopy.hidden = false;
          if (copyIconCheck) copyIconCheck.hidden = true;
        }, 1800);
      });
    }

    if (!canvas) return;
    var ctx = null;
    try {
      ctx = canvas.getContext('2d', { willReadFrequently: true });
    } catch (_) {
      ctx = null;
    }
    if (!ctx) return;

    var isDrawing = false;
    var lastPoint = null;
    var strokeCount = 0;
    var isRevealed = false;

    function updateScratchUI(percent, revealed) {
      if (badge) {
        badge.textContent = revealed ? '100% · Liberado' : percent + '% raspado';
        badge.classList.toggle('is-revealed', revealed);
      }
      if (stage) stage.classList.toggle('is-revealed', revealed);
      if (prizeLayer) prizeLayer.setAttribute('aria-hidden', revealed ? 'false' : 'true');
      if (copyBtn) copyBtn.disabled = !revealed;
      canvas.classList.toggle('is-revealed', revealed);

      if (giftCodeLabel) {
        giftCodeLabel.textContent = revealed
          ? 'Código liberado: LINKBIO'
          : 'Código revelado após raspar o cartão';
      }
      if (footerNoteEl) {
        footerNoteEl.textContent = revealed
          ? 'Envie o código LINKBIO ao solicitar seu orçamento.'
          : 'Raspe o cartão acima para revelar o código do seu bônus.';
      }
      if (scratchWaCtaEl) {
        scratchWaCtaEl.href = buildWhatsAppLink(
          revealed
            ? 'Olá! Liberei o código LINKBIO e gostaria de solicitar um orçamento personalizado para desenvolver meu site + bônus Link na Bio grátis.'
            : 'Olá! Gostaria de solicitar um orçamento personalizado para desenvolver meu site com a Vertex Web.'
        );
      }
    }

    var logicalWidth = 720;
    var logicalHeight = 304;

    function initScratchLayer() {
      isRevealed = false;
      isDrawing = false;
      lastPoint = null;
      strokeCount = 0;
      updateScratchUI(0, false);

      var rect = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (rect && rect.width > 40 && rect.height > 40) {
        logicalWidth = Math.round(rect.width);
        logicalHeight = Math.round(rect.height);
      } else {
        logicalWidth = 720;
        logicalHeight = 304;
        dpr = 1;
      }

      canvas.width = Math.round(logicalWidth * dpr);
      canvas.height = Math.round(logicalHeight * dpr);

      if (ctx.setTransform) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      ctx.globalCompositeOperation = 'source-over';
      var grad = ctx.createLinearGradient(0, 0, logicalWidth, logicalHeight);
      grad.addColorStop(0, '#1D1D24');
      grad.addColorStop(0.28, '#2E2E38');
      grad.addColorStop(0.5, '#3E3E4B');
      grad.addColorStop(0.72, '#2B2B34');
      grad.addColorStop(1, '#1A1A20');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, logicalWidth, logicalHeight);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
      ctx.lineWidth = 1;
      for (var i = -logicalHeight; i < logicalWidth + logicalHeight; i += 9) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i - logicalHeight * 0.45, logicalHeight);
        ctx.stroke();
      }

      var inset = logicalWidth < 400 ? 10 : 14;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(inset, inset, logicalWidth - inset * 2, logicalHeight - inset * 2);

      var titleSize = logicalWidth < 380 ? 14.5 : logicalWidth < 520 ? 17 : 20;
      var subSize = logicalWidth < 380 ? 12 : 13.5;

      ctx.fillStyle = '#F4F4F5';
      ctx.font = '600 ' + titleSize + 'px "Montserrat", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Raspe aqui para liberar seu bônus', logicalWidth / 2, logicalHeight / 2 - 12);

      ctx.fillStyle = '#A1A1AA';
      ctx.font = '500 ' + subSize + 'px "Montserrat", system-ui, sans-serif';
      ctx.fillText('Deslize com o dedo ou o mouse', logicalWidth / 2, logicalHeight / 2 + 14);

      if (stage) stage.classList.add('is-ready');
    }

    function evaluateProgress() {
      if (isRevealed) return;
      var pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      var transparent = 0;
      var sampled = 0;
      for (var i = 3; i < pixels.length; i += 32) {
        sampled++;
        if (pixels[i] < 128) transparent++;
      }
      var percent = Math.min(100, Math.round((transparent / Math.max(1, sampled)) * 100));

      if (percent >= 48) {
        isRevealed = true;
        updateScratchUI(100, true);
        setGiftOpen(true);
      } else {
        updateScratchUI(percent, false);
      }
    }

    function getCoords(e) {
      var rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return { x: 0, y: 0 };
      return {
        x: ((e.clientX - rect.left) / rect.width) * logicalWidth,
        y: ((e.clientY - rect.top) / rect.height) * logicalHeight,
      };
    }

    function scratchTo(point) {
      var brushSize = logicalWidth < 400 ? 38 : 48;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = brushSize;
      ctx.beginPath();
      if (lastPoint) {
        ctx.moveTo(lastPoint.x, lastPoint.y);
        ctx.lineTo(point.x, point.y);
        ctx.stroke();
      } else {
        ctx.arc(point.x, point.y, brushSize / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      lastPoint = point;
      strokeCount += 1;
      if (strokeCount % 6 === 0) {
        evaluateProgress();
      }
    }

    canvas.addEventListener('pointerdown', function (e) {
      if (isRevealed) return;
      isDrawing = true;
      lastPoint = null;
      if (canvas.setPointerCapture) {
        try {
          canvas.setPointerCapture(e.pointerId);
        } catch (_) {}
      }
      scratchTo(getCoords(e));
    });

    canvas.addEventListener('pointermove', function (e) {
      if (isDrawing && !isRevealed) {
        scratchTo(getCoords(e));
      }
    });

    function finishScratch() {
      if (!isDrawing) return;
      isDrawing = false;
      lastPoint = null;
      evaluateProgress();
    }

    canvas.addEventListener('pointerup', finishScratch);
    canvas.addEventListener('pointercancel', finishScratch);

    if (resetBtn) {
      resetBtn.addEventListener('click', initScratchLayer);
    }

    initScratchLayer();
    var lastCanvasWidth = logicalWidth;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        if (!isRevealed && strokeCount === 0) {
          initScratchLayer();
          lastCanvasWidth = logicalWidth;
        }
      });
    }
    if (window.addEventListener) {
      window.addEventListener('resize', function () {
        if (isRevealed || strokeCount > 0) return;
        var nextRect = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null;
        if (nextRect && nextRect.width > 40 && Math.abs(Math.round(nextRect.width) - lastCanvasWidth) > 8) {
          initScratchLayer();
          lastCanvasWidth = logicalWidth;
        }
      });
    }
  }

  /* ========================================================================
     9. FAQ Accordion (#faq — multiple items open simultaneously)
     ======================================================================== */
  function initFaqAccordion() {
    var faqList = document.getElementById('faq-list');
    if (!faqList) return;

    var items = faqList.querySelectorAll('.faq-item');
    items.forEach(function (item) {
      var trigger = item.querySelector('.faq-trigger');
      var panel = item.querySelector('.faq-answer-panel');
      if (!trigger || !panel) return;

      trigger.addEventListener('click', function () {
        var nextOpen = !item.classList.contains('is-open');
        item.classList.toggle('is-open', nextOpen);
        trigger.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
        panel.hidden = !nextOpen;
      });
    });
  }

  /* ========================================================================
     10. Floating Scroll-Up Commercial Bar (#sctaMilestone65)
     ======================================================================== */
  function initMilestone65Bar() {
    var bar = document.getElementById('sctaMilestone65');
    var btn = bar ? bar.querySelector('[data-m65-morph]') : null;
    var label = btn ? btn.querySelector('.scta-label') : null;
    if (!bar || !btn || !label) return;

    btn.href = buildWhatsAppLink(
      'Olá! Gostaria de solicitar um orçamento personalizado para desenvolver meu site com a Vertex Web.'
    );

    var showCta = false;
    var paused = false;
    var hasScrolledUp = false;
    var isHeroCtaVisible = true;
    var isClosingCtaVisible = false;
    var isFooterCtaVisible = false;
    var lastY = Math.max(0, window.scrollY || 0);
    var rafId = null;

    var heroCta = document.querySelector('#inicio .hero-primary-cta');
    var closingCtaSection = document.getElementById('oferta-final');
    var footerTopBar = document.querySelector('.footer-top-bar');
    var projectModal = document.getElementById('project-modal');

    var prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function isElementInViewport(el) {
      if (!el) return false;
      var rect = el.getBoundingClientRect();
      var vh = window.innerHeight || document.documentElement.clientHeight || 800;
      return rect.top < vh - 24 && rect.bottom > 24;
    }

    isHeroCtaVisible = isElementInViewport(heroCta);
    isClosingCtaVisible = isElementInViewport(closingCtaSection);
    isFooterCtaVisible = isElementInViewport(footerTopBar);

    function syncVisibility() {
      var y = Math.max(0, window.scrollY || 0);
      var modalOpen = Boolean(projectModal && !projectModal.hidden);
      var shouldHide =
        !hasScrolledUp ||
        y < 140 ||
        isHeroCtaVisible ||
        isClosingCtaVisible ||
        isFooterCtaVisible ||
        modalOpen;

      bar.classList.toggle('is-hidden', shouldHide);
    }

    if (!prefersReducedMotion) {
      window.setInterval(function () {
        if (paused || document.hidden || bar.classList.contains('is-hidden')) return;
        showCta = !showCta;
        btn.classList.toggle('is-cta', showCta);
        label.textContent = showCta ? 'Chamar agora →' : 'Pedir orçamento';
      }, 2800);
    }

    ['mouseenter', 'focusin', 'touchstart'].forEach(function (ev) {
      btn.addEventListener(
        ev,
        function () {
          paused = true;
        },
        ev === 'touchstart' ? { passive: true } : false
      );
    });

    ['mouseleave', 'focusout'].forEach(function (ev) {
      btn.addEventListener(ev, function () {
        paused = false;
      });
    });

    if (typeof IntersectionObserver !== 'undefined') {
      var ctaObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.target === heroCta) {
              isHeroCtaVisible = entry.isIntersecting;
            } else if (entry.target === closingCtaSection) {
              isClosingCtaVisible = entry.isIntersecting;
            } else if (entry.target === footerTopBar) {
              isFooterCtaVisible = entry.isIntersecting;
            }
          });
          syncVisibility();
        },
        { threshold: 0.05 }
      );

      if (heroCta) ctaObserver.observe(heroCta);
      if (closingCtaSection) ctaObserver.observe(closingCtaSection);
      if (footerTopBar) ctaObserver.observe(footerTopBar);
    } else {
      isHeroCtaVisible = isElementInViewport(heroCta);
      isClosingCtaVisible = isElementInViewport(closingCtaSection);
      isFooterCtaVisible = isElementInViewport(footerTopBar);
    }

    if (projectModal && typeof MutationObserver !== 'undefined') {
      var modalObserver = new MutationObserver(syncVisibility);
      modalObserver.observe(projectModal, {
        attributes: true,
        attributeFilter: ['hidden'],
      });
    }

    function onScrollFrame() {
      rafId = null;
      var y = Math.max(0, window.scrollY || 0);
      if (y < lastY - 4) {
        hasScrolledUp = true;
      } else if (y > lastY + 4) {
        hasScrolledUp = false;
      }

      if (typeof IntersectionObserver === 'undefined') {
        isHeroCtaVisible = isElementInViewport(heroCta);
        isClosingCtaVisible = isElementInViewport(closingCtaSection);
        isFooterCtaVisible = isElementInViewport(footerTopBar);
      }

      lastY = y;
      syncVisibility();
    }

    window.addEventListener(
      'scroll',
      function () {
        if (rafId === null) {
          rafId = window.requestAnimationFrame(onScrollFrame);
        }
      },
      { passive: true }
    );
  }

  /* ========================================================================
     11. Dynamic Footer Year
     ======================================================================== */
  function initFooterYear() {
    var yearEl = document.getElementById('footer-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  /* ========================================================================
     Bootstrap
     ======================================================================== */
  function boot() {
    initSmoothScroll();
    initScrollReveal();
    initNavbar();
    initManifestoWords();
    initPortfolioShowcase();
    initSimulator();
    initProcessComparator();
    initQualificationScratch();
    initFaqAccordion();
    initMilestone65Bar();
    initFooterYear();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
