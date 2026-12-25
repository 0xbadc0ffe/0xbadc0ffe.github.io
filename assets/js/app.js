/* ==========================================================================
   App Controller — Michele Viscione Personal Website
   Handles:
   - 4-page routing (Home, About, Research, Blog) with persistent Life canvas
   - Dark (default) & Light theme toggle with localStorage persistence
   - Layered anti-harvesting email rendering + on-click assembly
   - Expandable paper abstracts, copy-to-clipboard email, Conway HUD controls
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.SITE_DATA;
  const VALID_PAGES = ['home', 'about', 'research', 'blog'];
  const THEME_KEY = 'mv-theme';

  // Clean inline SVG icon library (zero external icon font dependencies)
  const ICONS = {
    email:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4.5" width="19" height="15" rx="2.5"/><path d="m3.5 6.5 8.5 6 8.5-6"/></svg>',
    scholar:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3 1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09V17h2V9L12 3zm6.82 6L12 12.72 5.18 9 12 5.28 18.82 9zM17 15.99l-5 2.73-5-2.73v-3.72L12 15l5-2.73v3.72z"/></svg>',
    linkedin:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.45 12.69C20.45 9.46 18.73 8.15 16.44 8.15C14.59 8.15 13.76 9.17 13.3 9.88V8.5H9.92C9.97 9.42 9.92 19.5 9.92 19.5H13.3V13.36C13.3 13.03 13.32 12.7 13.42 12.46C13.69 11.8 14.3 11.12 15.32 11.12C16.66 11.12 17.2 12.14 17.2 13.64V19.5H20.58L20.45 12.69Z"/></svg>',
    github:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.475 2 2 6.475 2 12c0 4.425 2.862 8.162 6.837 9.487.5.088.688-.212.688-.475 0-.237-.013-1.025-.013-1.862-2.512.462-3.162-.613-3.362-1.175-.113-.288-.6-1.175-1.025-1.413-.35-.187-.85-.65-.013-.662.788-.013 1.35.725 1.538 1.025.9 1.512 2.337 1.087 2.912.825.088-.65.35-1.088.638-1.338-2.225-.25-4.55-1.112-4.55-4.937 0-1.088.387-1.988 1.025-2.688-.1-.25-.45-1.275.1-2.65 0 0 .837-.262 2.75 1.025a9.28 9.28 0 0 1 2.5-.337c.85 0 1.7.112 2.5.337 1.912-1.3 2.75-1.025 2.75-1.025.55 1.375.2 2.4.1 2.65.637.7 1.025 1.588 1.025 2.688 0 3.837-2.338 4.687-4.563 4.937.363.313.675.913.675 1.85 0 1.338-.012 2.413-.012 2.75 0 .263.187.575.687.475A10.013 10.013 0 0 0 22 12c0-5.525-4.475-10-10-10Z"/></svg>',
    lab:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6"/><path d="M10 3v6.5L5.2 18a2 2 0 0 0 1.72 3h10.16a2 2 0 0 0 1.72-3L14 9.5V3"/><path d="M7.5 14.5h9"/></svg>',
    copy:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    check:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
    external:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>',
    chevron:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>',
    play:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
    pause:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>',
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ------------------------------------------------------------------------
     Layered Anti-Harvesting Email Helpers
     1. Zero plaintext email or static mail link anywhere in HTML/JS source
     2. CSS-hidden decoy spans inside DOM (defeats raw HTML/DOM regex scrapers)
     3. Styled "user at domain dot tld" visual display (contrasting serif seps)
     4. Real address assembled in memory strictly on human click (compose/copy)
     ------------------------------------------------------------------------ */

  function decodeCodes(codes) {
    return String.fromCharCode.apply(null, codes);
  }

  function getEmailParts() {
    const c = DATA.profile.contactParts;
    return {
      u: decodeCodes(c.u),
      d: decodeCodes(c.d),
      t: decodeCodes(c.t),
    };
  }

  function assembleEmail() {
    const parts = getEmailParts();
    return parts.u + String.fromCharCode(64) + parts.d + String.fromCharCode(46) + parts.t;
  }

  function openEmailComposer() {
    const scheme = ['mai', 'lto:'].join('');
    window.location.href = scheme + assembleEmail();
  }

  function renderObfuscatedEmailHtml() {
    const parts = getEmailParts();
    return (
      '<span class="email-obf">' +
      `<span>${escapeHtml(parts.u)}</span>` +
      '<span class="email-decoy" aria-hidden="true">.invalid</span>' +
      ' <span class="email-sep">at</span> ' +
      '<span class="email-decoy" aria-hidden="true">nospam-</span>' +
      `<span>${escapeHtml(parts.d)}</span>` +
      ' <span class="email-sep">dot</span> ' +
      `<span>${escapeHtml(parts.t)}</span>` +
      '</span>'
    );
  }

  function renderEmailCopyButtonContent() {
    return (
      `${ICONS.email}` +
      `${renderObfuscatedEmailHtml()}` +
      `<span class="email-copy-cue" aria-hidden="true">${ICONS.copy}</span>`
    );
  }

  function formatAuthors(paper) {
    if (!paper.authors || paper.authors.length === 0) {
      return `<p class="paper-authors paper-authors--anon">${escapeHtml(
        paper.authorsNote || 'Double-blind submission'
      )}</p>`;
    }
    const list = paper.authors
      .map((name) =>
        name.toLowerCase().includes('michele viscione')
          ? `<strong>${escapeHtml(name)}</strong>`
          : escapeHtml(name)
      )
      .join(', ');
    return `<p class="paper-authors">${list}</p>`;
  }

  function venueBadgeClass(tone) {
    if (tone === 'warm') return 'venue-badge venue-badge--warm';
    if (tone === 'neutral') return 'venue-badge venue-badge--neutral';
    return 'venue-badge';
  }

  /* ------------------------------------------------------------------------
     Renderers
     ------------------------------------------------------------------------ */

  function renderHome() {
    const p = DATA.profile;

    const socialButtons = p.socials
      .map((item) => {
        if (item.action === 'compose-email') {
          return `
            <button type="button" class="icon-btn icon-btn--copy" data-email-copy title="Click to copy email address" aria-label="Copy email address">
              ${renderEmailCopyButtonContent()}
            </button>
          `;
        }
        const attrs = item.external
          ? 'target="_blank" rel="noopener noreferrer"'
          : '';
        return `
          <a class="icon-btn" href="${escapeHtml(item.href)}" ${attrs} aria-label="${escapeHtml(item.label)}">
            ${ICONS[item.id] || ''}
            <span>${escapeHtml(item.label)}</span>
          </a>
        `;
      })
      .join('');

    const questionCards = DATA.researchQuestions
      .map(
        (q) => `
        <a href="#research" class="glass-card glass-card--interactive question-card" data-route="research">
          <span class="question-num">${escapeHtml(q.num)}</span>
          <h3 class="question-title">${escapeHtml(q.title)}</h3>
          <p class="question-body">${escapeHtml(q.body)}</p>
        </a>
      `
      )
      .join('');

    const recentPapers = DATA.publications
      .slice(0, 3)
      .map((paper) => {
        const meta = paper.authors
          ? paper.authors
              .map((a) =>
                a.toLowerCase().includes('michele viscione')
                  ? `<strong>${escapeHtml(a)}</strong>`
                  : escapeHtml(a)
              )
              .join(', ')
          : `<span class="paper-authors--anon">${escapeHtml(
              paper.authorsNote || 'Under review'
            )}</span>`;
        return `
          <article class="glass-card glass-card--interactive compact-paper">
            <div>
              <h3 class="compact-paper-title">
                <a href="${escapeHtml(paper.primaryUrl)}" target="_blank" rel="noopener noreferrer">
                  ${escapeHtml(paper.title)}
                </a>
              </h3>
              <div class="compact-paper-meta">${meta}</div>
            </div>
            <span class="${venueBadgeClass(paper.badgeTone)}">${escapeHtml(paper.venue)}</span>
          </article>
        `;
      })
      .join('');

    const homeAffiliations = DATA.affiliations
      .map(
        (aff) => `
        <a
          href="${escapeHtml(aff.url)}"
          target="_blank"
          rel="noopener noreferrer"
          class="glass-card glass-card--interactive affiliation-compact"
        >
          <div class="affiliation-icon-box${aff.iconBleed ? ' affiliation-icon-box--bleed' : ''}">
            <img src="${escapeHtml(aff.icon)}" alt="${escapeHtml(aff.name)} logo" loading="lazy" />
          </div>
          <div class="affiliation-compact-body">
            <h3 class="affiliation-compact-name">
              <span>${escapeHtml(aff.name)}</span>
              <span class="affiliation-compact-arrow">${ICONS.external}</span>
            </h3>
            <span class="${venueBadgeClass(aff.badgeTone)}">${escapeHtml(aff.role)}</span>
          </div>
        </a>
      `
      )
      .join('');

    const container = document.getElementById('page-home');
    container.innerHTML = `
      <section class="glass-card hero-card">
        <div class="hero-grid">
          <div>
            <div class="eyebrow">
              <span class="status-dot" aria-hidden="true"></span>
              <span>${escapeHtml(p.eyebrow)}</span>
            </div>
            <h1 class="hero-name">${escapeHtml(p.name)}</h1>
            <p class="hero-role">
              ${escapeHtml(p.rolePrefix)}<a href="${escapeHtml(p.labProfileUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(p.labName)}</a> · ${escapeHtml(p.institution)}
            </p>
            <p class="hero-bio">${escapeHtml(p.bio)}</p>
            <div class="social-row">
              ${socialButtons}
            </div>
          </div>
          <div class="portrait-frame">
            <img src="${escapeHtml(p.portrait)}" alt="Portrait of ${escapeHtml(p.name)}" width="458" height="458" />
          </div>
        </div>
        <div class="hero-hint">
          <span class="hero-hint-left">
            Move your cursor across the page to spawn Conway’s Game of Life.
          </span>
          <button type="button" class="hero-hint-btn" data-life-burst>
            + spawn gliders
          </button>
        </div>
      </section>

      <section class="section-block">
        <div class="section-heading-row">
          <h2 class="section-title">Three Guiding Questions</h2>
          <a href="#research" class="section-link" data-route="research">Research direction →</a>
        </div>
        <div class="questions-grid">
          ${questionCards}
        </div>
      </section>

      <section class="section-block">
        <div class="section-heading-row">
          <h2 class="section-title">Latest Research</h2>
          <a href="#research" class="section-link" data-route="research">All ${DATA.publications.length} papers →</a>
        </div>
        <div class="compact-list">
          ${recentPapers}
        </div>
      </section>

      <section class="section-block">
        <div class="section-heading-row">
          <h2 class="section-title">Affiliations</h2>
          <a href="#about" class="section-link" data-route="about">Background &amp; details →</a>
        </div>
        <div class="affiliations-grid">
          ${homeAffiliations}
        </div>
      </section>
    `;
  }

  function renderAbout() {
    const a = DATA.about;

    const affiliationCards = DATA.affiliations
      .map(
        (aff) => `
        <article class="glass-card glass-card--interactive affiliation-card">
          <a
            href="${escapeHtml(aff.url)}"
            target="_blank"
            rel="noopener noreferrer"
            class="affiliation-icon-box${aff.iconBleed ? ' affiliation-icon-box--bleed' : ''}"
            aria-label="${escapeHtml(aff.name)}"
          >
            <img src="${escapeHtml(aff.icon)}" alt="${escapeHtml(aff.name)} logo" loading="lazy" />
          </a>
          <div>
            <div class="affiliation-head">
              <div class="affiliation-title-group">
                <h3 class="affiliation-name">
                  <a href="${escapeHtml(aff.url)}" target="_blank" rel="noopener noreferrer">
                    ${escapeHtml(aff.name)}
                  </a>
                </h3>
                <span class="${venueBadgeClass(aff.badgeTone)}">${escapeHtml(aff.role)}</span>
              </div>
              <a class="pill-link" href="${escapeHtml(aff.url)}" target="_blank" rel="noopener noreferrer">
                <span>${escapeHtml(aff.linkLabel || 'Visit')}</span>
                ${ICONS.external}
              </a>
            </div>
            ${aff.description ? `<p class="affiliation-desc">${escapeHtml(aff.description)}</p>` : ''}
          </div>
        </article>
      `
      )
      .join('');

    const container = document.getElementById('page-about');
    container.innerHTML = `
      <header class="page-header">
        <div class="eyebrow">About</div>
        <h1 class="page-title">Background &amp; Path</h1>
        <p class="page-lead">${escapeHtml(a.subtitle)}</p>
      </header>

      <section class="glass-card abstract-card">
        <blockquote class="abstract-blockquote">
          <p class="abstract-quote">“${escapeHtml(a.quote)}”</p>
          <footer class="abstract-quote-author">- ${escapeHtml(a.quoteAuthor)}</footer>
        </blockquote>
        ${a.paragraphs.map((para) => `<p>${escapeHtml(para)}</p>`).join('')}
      </section>

      <section class="section-block" id="affiliations">
        <div class="section-heading-row">
          <h2 class="section-title">Affiliations</h2>
        </div>
        <div class="affiliations-list">
          ${affiliationCards}
        </div>
      </section>
    `;
  }

  function renderResearch() {
    const p = DATA.profile;

    const questionCards = DATA.researchQuestions
      .map(
        (q) => `
        <article class="glass-card question-card">
          <span class="question-num">${escapeHtml(q.num)}</span>
          <h3 class="question-title">${escapeHtml(q.title)}</h3>
          <p class="question-body">${escapeHtml(q.body)}</p>
        </article>
      `
      )
      .join('');

    const paperCards = DATA.publications
      .map((paper, idx) => {
        const displayIndex = String(DATA.publications.length - idx).padStart(2, '0');
        const linkPills = paper.links
          .map(
            (lk) => `
            <a class="pill-link" href="${escapeHtml(lk.url)}" target="_blank" rel="noopener noreferrer">
              <span>${escapeHtml(lk.label)}</span>
              ${ICONS.external}
            </a>
          `
          )
          .join('');

        const abstractButton = paper.abstract
          ? `
            <button type="button" class="pill-link" data-abstract-toggle="abs-${escapeHtml(paper.id)}" aria-expanded="false">
              <span>${escapeHtml(paper.abstractLabel || 'Abstract')}</span>
              ${ICONS.chevron}
            </button>
          `
          : '';

        const statusBadge = paper.status
          ? `<span class="venue-badge venue-badge--neutral">${escapeHtml(paper.status)}</span>`
          : '';

        return `
          <article class="glass-card paper-card">
            <div class="paper-top">
              <div class="paper-badges">
                <span class="${venueBadgeClass(paper.badgeTone)}">${escapeHtml(paper.venue)}</span>
                ${statusBadge}
              </div>
              <span class="paper-index">#${displayIndex}</span>
            </div>
            <h3 class="paper-title">
              <a href="${escapeHtml(paper.primaryUrl)}" target="_blank" rel="noopener noreferrer">
                ${escapeHtml(paper.title)}
              </a>
            </h3>
            ${formatAuthors(paper)}
            <div class="paper-footer">
              <div class="paper-links">
                ${linkPills}
                ${abstractButton}
              </div>
              <div class="paper-topics">
                ${paper.topics.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
              </div>
            </div>
            ${
              paper.abstract
                ? `
              <div class="paper-abstract" id="abs-${escapeHtml(paper.id)}">
                <span class="paper-abstract-label">${escapeHtml(paper.abstractLabel || 'Abstract')}</span>
                ${escapeHtml(paper.abstract)}
              </div>
            `
                : ''
            }
          </article>
        `;
      })
      .join('');

    const container = document.getElementById('page-research');
    container.innerHTML = `
      <header class="page-header">
        <div class="eyebrow">Research Direction &amp; Publications</div>
        <h1 class="page-title">Understanding Intelligence</h1>
        <p class="page-lead page-lead--justified">
          ${escapeHtml(p.bio)} At the <a href="${escapeHtml(p.labProfileUrl)}" target="_blank" rel="noopener noreferrer">Grewe Lab (INI · ETH Zurich &amp; UZH)</a>, we pursue a closed-loop approach between neuroscience and machine learning, translating principles of biological learning into next-generation artificial systems.
        </p>
      </header>

      <section class="questions-grid">
        ${questionCards}
      </section>

      <aside class="collab-callout">
        <p class="collab-text">${escapeHtml(DATA.collaborationNote)}</p>
        <div class="collab-actions">
          <button type="button" class="btn-primary btn-primary--email" data-email-copy title="Click to copy email address" aria-label="Copy email address">
            ${renderEmailCopyButtonContent()}
          </button>
        </div>
      </aside>

      <section class="section-block">
        <div class="section-heading-row">
          <h2 class="section-title">Publications</h2>
          <a href="${escapeHtml(p.socials.find((s) => s.id === 'scholar').href)}" target="_blank" rel="noopener noreferrer" class="section-link">
            Google Scholar ↗
          </a>
        </div>
        <div class="papers-list">
          ${paperCards}
        </div>
      </section>
    `;
  }

  function renderBlog() {
    const b = DATA.blog;
    const container = document.getElementById('page-blog');

    container.innerHTML = `
      <header class="page-header">
        <div class="eyebrow">Writing &amp; Ideas</div>
        <h1 class="page-title">Blog</h1>
        <p class="page-lead">
          Long-form notes, visual intuitions, and open questions on learning theory, NeuroAI, and complex systems.
        </p>
      </header>

      <section class="glass-card construction-card">
        <button type="button" class="glider-button" data-life-burst title="Click to spawn gliders in Conway's Game of Life" aria-label="Spawn gliders in the background">
          <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <rect x="14" y="4" width="6" height="6" rx="1.4" fill="var(--warm)"/>
            <rect x="21" y="11" width="6" height="6" rx="1.4" fill="var(--accent)"/>
            <rect x="7" y="18" width="6" height="6" rx="1.4" fill="var(--accent)"/>
            <rect x="14" y="18" width="6" height="6" rx="1.4" fill="var(--accent)"/>
            <rect x="21" y="18" width="6" height="6" rx="1.4" fill="var(--accent)"/>
          </svg>
        </button>

        <span class="venue-badge venue-badge--warm">Under Construction</span>
        <h2 class="construction-title">First essays are in progress</h2>
        <p class="construction-body">${escapeHtml(b.note)}</p>

        <div class="upcoming-topics" aria-label="Planned topics">
          ${b.upcomingTopics.map((topic) => `<span class="tag">${escapeHtml(topic)}</span>`).join('')}
        </div>

        <div class="construction-actions">
          <a href="#research" class="btn-primary" data-route="research">Browse publications →</a>
          <button type="button" class="icon-btn" data-email-compose>
            ${ICONS.email}
            <span>Suggest a topic</span>
          </button>
        </div>
      </section>
    `;
  }

  function renderFooterIcons() {
    const target = document.getElementById('footer-icons');
    if (!target) return;
    target.innerHTML = DATA.profile.socials
      .map((item) => {
        if (item.action === 'compose-email') {
          return `
            <button type="button" class="footer-icon-link" data-email-compose title="${escapeHtml(item.label)}" aria-label="${escapeHtml(item.label)}">
              ${ICONS[item.id] || ''}
            </button>
          `;
        }
        const attrs = item.external ? 'target="_blank" rel="noopener noreferrer"' : '';
        return `
          <a class="footer-icon-link" href="${escapeHtml(item.href)}" ${attrs} title="${escapeHtml(item.label)}" aria-label="${escapeHtml(item.label)}">
            ${ICONS[item.id] || ''}
          </a>
        `;
      })
      .join('');
  }

  /* ------------------------------------------------------------------------
     Routing (4 Subpages: Home, About, Research, Blog)
     ------------------------------------------------------------------------ */

  function getRouteFromHash() {
    const raw = (window.location.hash || '').replace(/^#\/?/, '').toLowerCase().trim();
    return VALID_PAGES.includes(raw) ? raw : 'home';
  }

  function navigateTo(page, updateHash = true) {
    const target = VALID_PAGES.includes(page) ? page : 'home';

    document.querySelectorAll('.page-view').forEach((el) => {
      el.classList.toggle('is-active', el.id === `page-${target}`);
    });

    document.querySelectorAll('.nav-link').forEach((link) => {
      const isMatch = link.dataset.page === target;
      link.classList.toggle('is-active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    const titles = {
      home: 'Michele Viscione | NeuroAI & Learning Theory',
      about: 'About | Michele Viscione',
      research: 'Research | Michele Viscione',
      blog: 'Blog | Michele Viscione',
    };
    document.title = titles[target];

    if (updateHash) {
      const desiredHash = target === 'home' ? '#home' : `#${target}`;
      if (window.location.hash !== desiredHash) {
        history.pushState(null, '', desiredHash);
      }
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  /* ------------------------------------------------------------------------
     Theme Handling (Dark by default, persistent when user toggles)
     ------------------------------------------------------------------------ */

  function applyTheme(theme) {
    const resolved = theme === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.theme = resolved;
    const btn = document.getElementById('theme-toggle');
    if (btn) {
      const next = resolved === 'dark' ? 'light' : 'dark';
      btn.setAttribute('aria-label', `Switch to ${next} theme`);
      btn.setAttribute('title', `Switch to ${next} theme`);
    }
    const engine = window.LifeBackground && window.LifeBackground.get();
    if (engine && engine.paused) {
      engine.draw(0);
    }
  }

  function initTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem(THEME_KEY);
    } catch (_) {
      saved = null;
    }
    applyTheme(saved === 'light' ? 'light' : 'dark');

    const btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.addEventListener('click', () => {
        const current = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
        const next = current === 'dark' ? 'light' : 'dark';
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch (_) {
          // Ignore storage restrictions
        }
        applyTheme(next);
      });
    }
  }

  /* ------------------------------------------------------------------------
     Interactive Delegated Events (Email Compose/Copy, Abstracts, Life HUD)
     ------------------------------------------------------------------------ */

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise((resolve) => {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } catch (_) {
        // Fallback no-op
      }
      document.body.removeChild(ta);
      resolve();
    });
  }

  function bindInteractions() {
    document.addEventListener('click', (e) => {
      // Internal page links
      const routeEl = e.target.closest('[data-route], .nav-link, .brand');
      if (routeEl) {
        const page = routeEl.dataset.route || routeEl.dataset.page;
        if (page && VALID_PAGES.includes(page)) {
          e.preventDefault();
          navigateTo(page, true);
          return;
        }
      }

      // Open mail client (assembled strictly on click — no static mailto in DOM)
      const composeBtn = e.target.closest('[data-email-compose]');
      if (composeBtn) {
        openEmailComposer();
        return;
      }

      // Copy assembled email address to clipboard
      const copyBtn = e.target.closest('[data-email-copy]');
      if (copyBtn) {
        copyText(assembleEmail()).then(() => {
          copyBtn.classList.add('is-copied');
          copyBtn.innerHTML = `${ICONS.check}<span>Copied!</span>`;
          clearTimeout(copyBtn._resetTimer);
          copyBtn._resetTimer = setTimeout(() => {
            copyBtn.classList.remove('is-copied');
            copyBtn.innerHTML = renderEmailCopyButtonContent();
          }, 1800);
        });
        return;
      }

      // Abstract expand/collapse
      const absBtn = e.target.closest('[data-abstract-toggle]');
      if (absBtn) {
        const targetId = absBtn.dataset.abstractToggle;
        const panel = document.getElementById(targetId);
        if (panel) {
          const isOpen = panel.classList.toggle('is-open');
          absBtn.setAttribute('aria-expanded', String(isOpen));
        }
        return;
      }

      // Burst sparkling gliders in background
      const burstBtn = e.target.closest('[data-life-burst]');
      if (burstBtn) {
        const engine = window.LifeBackground && window.LifeBackground.get();
        if (engine) engine.seedBurst(6);
      }
    });

    window.addEventListener('hashchange', () => {
      navigateTo(getRouteFromHash(), false);
    });
  }

  function initLifeControls() {
    const canvas = document.getElementById('life-canvas');
    const engine = window.LifeBackground && window.LifeBackground.init(canvas);
    if (!engine) return;

    const genEl = document.getElementById('life-gen');
    const pauseBtn = document.getElementById('life-pause');
    const seedBtn = document.getElementById('life-seed');
    const clearBtn = document.getElementById('life-clear');
    const visBtn = document.getElementById('life-vis');

    engine.onGeneration((gen) => {
      if (genEl) genEl.textContent = `gen ${String(gen).padStart(4, '0')}`;
    });

    const syncPauseIcon = () => {
      if (!pauseBtn) return;
      pauseBtn.innerHTML = engine.paused ? ICONS.play : ICONS.pause;
      pauseBtn.setAttribute(
        'title',
        engine.paused ? 'Resume Conway’s Game of Life' : 'Pause Conway’s Game of Life'
      );
      pauseBtn.setAttribute(
        'aria-label',
        engine.paused ? 'Resume Game of Life' : 'Pause Game of Life'
      );
    };
    syncPauseIcon();

    if (pauseBtn) {
      pauseBtn.addEventListener('click', () => {
        engine.togglePause();
        syncPauseIcon();
      });
    }

    if (seedBtn) {
      seedBtn.addEventListener('click', () => engine.seedBurst(5));
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => engine.clear());
    }

    if (visBtn) {
      visBtn.addEventListener('click', () => {
        const mode = engine.cycleVisibility();
        const labels = [
          'Background: vivid (click to dim)',
          'Background: dimmed (click to hide)',
          'Background: hidden (click to show)',
        ];
        visBtn.setAttribute('title', labels[mode]);
        visBtn.style.opacity = mode === 2 ? '0.45' : '1';
      });
    }
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */

  document.addEventListener('DOMContentLoaded', () => {
    renderHome();
    renderAbout();
    renderResearch();
    renderBlog();
    renderFooterIcons();

    initTheme();
    bindInteractions();
    initLifeControls();

    // Dynamic footer year
    const yearEl = document.getElementById('footer-year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    // Open initial route without forcing hash mutation on clean root load
    navigateTo(getRouteFromHash(), false);
  });
})();
