const hero = document.getElementById('home');
const skipBtn = document.getElementById('skipIntroBtn');
const replayBtn = document.getElementById('replayIntroBtn');

if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}

function forceScrollTop() {
  if (window.location.hash) {
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  const prevBehavior = document.documentElement.style.scrollBehavior;
  document.documentElement.style.scrollBehavior = 'auto';
  window.scrollTo(0, 0);
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
  requestAnimationFrame(() => {
    window.scrollTo(0, 0);
    document.documentElement.style.scrollBehavior = prevBehavior;
  });
}

let timers = [];

function clearTimers() {
  timers.forEach((id) => clearTimeout(id));
  timers = [];
}

function enterHomeState() {
  clearTimers();
  hero.classList.remove('is-playing');
  hero.classList.add('is-settled', 'is-dimmed', 'show-portrait', 'is-home');
  document.documentElement.classList.add('is-scrollable');
}

function playIntro() {
  clearTimers();
  forceScrollTop();
  document.documentElement.classList.remove('is-scrollable');

  // Reset all stage classes
  hero.classList.remove(
    'is-settled',
    'is-dimmed',
    'show-portrait',
    'show-details',
    'is-home',
    'is-playing'
  );

  // Force reflow so CSS animations restart cleanly
  void hero.offsetWidth;
  hero.classList.add('is-playing');

  // Stage 2: Portrait enters after text sweep nears completion
  timers.push(
    setTimeout(() => {
      hero.classList.add('show-portrait');
    }, 2600)
  );

  // Stage 3: Dim background PORTFOLIO & reveal intro identity + skills
  timers.push(
    setTimeout(() => {
      hero.classList.add('is-dimmed', 'show-details');
    }, 3450)
  );

  // Stage 4: Hold ~2.8s so user can read, then transition to Home Hero state & unlock scroll
  timers.push(
    setTimeout(() => {
      enterHomeState();
    }, 6300)
  );
}

skipBtn.addEventListener('click', enterHomeState);
replayBtn.addEventListener('click', playIntro);

window.addEventListener('beforeunload', forceScrollTop);
window.addEventListener('load', () => {
  if (!hero.classList.contains('is-home')) {
    forceScrollTop();
  }
});
window.addEventListener('pageshow', (e) => {
  if (e.persisted) playIntro();
});

// Start staged intro on page load
playIntro();

/* ===========================
   02 — MY SKILLS 3D CAROUSEL
   =========================== */
const SKILLS = [
  {
    name: 'HTML & CSS',
    svg: `<div class="skill-card__icon--dual">
      <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg" alt="HTML5" />
      <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/css3/css3-original.svg" alt="CSS3" />
    </div>`
  },
  {
    name: 'JavaScript',
    svg: `<img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg" alt="JavaScript" style="border-radius: 14px;" />`
  },
  {
    name: 'AI Agents',
    svg: `<svg viewBox="0 0 64 64" fill="none">
      <defs>
        <linearGradient id="aiChipBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#C084FC"/>
          <stop offset="100%" stop-color="#6366F1"/>
        </linearGradient>
      </defs>
      <path d="M22 6V14M32 6V14M42 6V14M22 50V58M32 50V58M42 50V58M6 22H14M6 32H14M6 42H14M50 22H58M50 32H58M50 42H58" stroke="url(#aiChipBg)" stroke-width="3.2" stroke-linecap="round"/>
      <rect x="14" y="14" width="36" height="36" rx="9" fill="rgba(99,102,241,0.2)" stroke="url(#aiChipBg)" stroke-width="3"/>
      <rect x="20" y="20" width="24" height="24" rx="5" fill="url(#aiChipBg)"/>
      <text x="32" y="37.5" text-anchor="middle" fill="#FFFFFF" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="15">AI</text>
    </svg>`
  },
  {
    name: 'Python',
    svg: `<img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg" alt="Python" />`
  },
  {
    name: 'React & UI',
    svg: `<img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg" alt="React" />`
  },
  {
    name: 'VS Code',
    svg: `<img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vscode/vscode-original.svg" alt="VS Code" />`
  },
  {
    name: 'Git & GitHub',
    svg: `<img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/github/github-original.svg" alt="GitHub" class="skill-icon-invert" />`
  },
  {
    name: 'Prompt Engineering',
    svg: `<svg viewBox="0 0 64 64" fill="none">
      <defs>
        <linearGradient id="sparkGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FDE047"/>
          <stop offset="50%" stop-color="#F59E0B"/>
          <stop offset="100%" stop-color="#EA580C"/>
        </linearGradient>
      </defs>
      <path d="M29 7L35.2 23.8L52 30L35.2 36.2L29 53L22.8 36.2L6 30L22.8 23.8Z" fill="url(#sparkGrad)"/>
      <path d="M48 8L50.5 14.5L57 17L50.5 19.5L48 26L45.5 19.5L39 17L45.5 14.5Z" fill="#FEF08A"/>
      <circle cx="48" cy="46" r="3.5" fill="#FBBF24"/>
    </svg>`
  }
];

const skillsTrack = document.getElementById('skillsTrack');
const activeSkillTitle = document.getElementById('activeSkillTitle');
const activeSkillCount = document.getElementById('activeSkillCount');
const skillDotsWrap = document.getElementById('skillDots');
const prevSkillBtn = document.getElementById('prevSkillBtn');
const nextSkillBtn = document.getElementById('nextSkillBtn');

let currentSkill = 0;
let autoSlideTimer = null;

function startAutoSlide() {
  stopAutoSlide();
  autoSlideTimer = setInterval(() => {
    currentSkill = (currentSkill + 1) % SKILLS.length;
    updateCarousel();
  }, 2600);
}

function stopAutoSlide() {
  if (autoSlideTimer) {
    clearInterval(autoSlideTimer);
    autoSlideTimer = null;
  }
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function renderSkillsCarousel() {
  skillsTrack.innerHTML = '';
  skillDotsWrap.innerHTML = '';

  SKILLS.forEach((skill, idx) => {
    const card = document.createElement('div');
    card.className = 'skill-card';
    card.innerHTML = `
      <span class="skill-card__num">${pad2(idx + 1)}</span>
      <div class="skill-card__icon">${skill.svg}</div>
      <span class="skill-card__name">${skill.name}</span>
    `;
    card.addEventListener('click', () => {
      currentSkill = idx;
      updateCarousel();
    });
    skillsTrack.appendChild(card);

    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'carousel-dot';
    dot.setAttribute('aria-label', `Show ${skill.name}`);
    dot.addEventListener('click', () => {
      currentSkill = idx;
      updateCarousel();
    });
    skillDotsWrap.appendChild(dot);
  });

  updateCarousel();
}

function updateCarousel() {
  const total = SKILLS.length;
  const cards = skillsTrack.querySelectorAll('.skill-card');
  const dots = skillDotsWrap.querySelectorAll('.carousel-dot');

  cards.forEach((card, idx) => {
    // Circular shortest offset
    let offset = idx - currentSkill;
    if (offset > total / 2) offset -= total;
    if (offset < -total / 2) offset += total;

    const abs = Math.abs(offset);
    const isActive = offset === 0;
    card.classList.toggle('is-active', isActive);

    if (abs > 3) {
      card.style.opacity = '0';
      card.style.pointerEvents = 'none';
      card.style.transform = `translateX(${offset * 245}px) scale(0.6)`;
      card.style.zIndex = '0';
    } else {
      const step = window.innerWidth < 640 ? 150 : 245;
      const translateX = offset * step;
      const scale = isActive ? 1.06 : Math.max(0.68, 1 - abs * 0.14);
      const rotateY = offset * -14;
      const opacity = isActive ? 1 : Math.max(0.18, 0.8 - abs * 0.22);

      card.style.opacity = String(opacity);
      card.style.pointerEvents = 'auto';
      card.style.zIndex = String(10 - abs);
      card.style.transform = `translateX(${translateX}px) scale(${scale}) rotateY(${rotateY}deg)`;
    }
  });

  dots.forEach((dot, idx) => {
    dot.classList.toggle('is-active', idx === currentSkill);
  });

  activeSkillTitle.textContent = SKILLS[currentSkill].name;
  activeSkillCount.textContent = `${pad2(currentSkill + 1)} / ${pad2(total)}`;
}

prevSkillBtn.addEventListener('click', () => {
  currentSkill = (currentSkill - 1 + SKILLS.length) % SKILLS.length;
  updateCarousel();
  startAutoSlide();
});

nextSkillBtn.addEventListener('click', () => {
  currentSkill = (currentSkill + 1) % SKILLS.length;
  updateCarousel();
  startAutoSlide();
});

renderSkillsCarousel();
startAutoSlide();

/* ===========================
   03 — SCROLL-DRIVEN ARCH & REVEAL
   =========================== */
const projectsSection = document.getElementById('projects');
const archBluePath = document.getElementById('archBluePath');
const archLightPath = document.getElementById('archLightPath');
let archTicking = false;

function updateScrollArch() {
  archTicking = false;
  if (!projectsSection || !archBluePath || !archLightPath) return;

  const rect = projectsSection.getBoundingClientRect();
  const vh = window.innerHeight;
  // 0 when section top is at bottom of viewport, 1 when top reaches 25% of viewport
  const raw = (vh - rect.top) / (vh * 0.75);
  const progress = Math.max(0, Math.min(1, raw));

  // Blue arch surges upward first, followed by light gray dome
  const blueControlY = 220 - progress * 380; // 220 -> -160
  const lightControlY = 240 - progress * 270; // 240 -> -30

  archBluePath.setAttribute('d', `M0 240 Q720 ${blueControlY.toFixed(1)} 1440 240 Z`);
  archLightPath.setAttribute('d', `M0 240 Q720 ${lightControlY.toFixed(1)} 1440 240 Z`);
}

window.addEventListener('scroll', () => {
  if (!archTicking) {
    archTicking = true;
    requestAnimationFrame(updateScrollArch);
  }
}, { passive: true });

updateScrollArch();

/* ===========================
   GSAP SCROLL & PARALLAX ANIMATIONS
   =========================== */
if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);

  // Desktop subtle 3D mouse-parallax on Home Hero portrait & background PORTFOLIO
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    window.addEventListener('mousemove', (e) => {
      if (!hero.classList.contains('is-home') || window.scrollY > window.innerHeight * 0.6) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;

      gsap.to('.hero.is-home .hero__title-wrap', {
        x: nx * -14,
        y: ny * -8,
        duration: 0.9,
        ease: 'power2.out',
        overwrite: 'auto'
      });

      gsap.to('.hero.is-home .hero__portrait-img', {
        x: nx * 10,
        y: ny * 6,
        duration: 0.9,
        ease: 'power2.out',
        overwrite: 'auto'
      });
    }, { passive: true });
  }

  // 01 — About Me Left Column Stagger
  gsap.from('.about-left .about-eyebrow, .about-left .about-heading, .about-bio p, .about-exploring, .edu-card', {
    y: 34,
    opacity: 0,
    duration: 0.75,
    stagger: 0.1,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '#about',
      start: 'top 78%',
      once: true
    }
  });

  // 01 — About Me Framed Portrait & Floating Pills
  gsap.from('.about-frame', {
    x: 42,
    scale: 0.94,
    opacity: 0,
    duration: 0.9,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '.about-right',
      start: 'top 80%',
      once: true
    }
  });

  gsap.from('.frame-pill', {
    scale: 0.78,
    y: 16,
    opacity: 0,
    duration: 0.55,
    stagger: 0.12,
    delay: 0.25,
    ease: 'back.out(1.6)',
    scrollTrigger: {
      trigger: '.about-right',
      start: 'top 80%',
      once: true
    }
  });

  // 01 — Stats Strip & Count-Up Numbers
  gsap.from('.about-stats', {
    y: 32,
    opacity: 0,
    duration: 0.7,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '.about-stats',
      start: 'top 86%',
      once: true
    }
  });

  document.querySelectorAll('.stat-num[data-target]').forEach((el) => {
    const target = Number(el.dataset.target || 0);
    const suffix = el.dataset.suffix || '';
    const counter = { val: 0 };

    gsap.to(counter, {
      val: target,
      duration: 1.4,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: '.about-stats',
        start: 'top 86%',
        once: true
      },
      onUpdate: () => {
        el.textContent = `${Math.round(counter.val)}${suffix}`;
      }
    });
  });

  gsap.from('.what-heading', {
    y: 28,
    opacity: 0,
    duration: 0.65,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '.what-i-do',
      start: 'top 85%',
      once: true
    }
  });

  gsap.from('.what-card', {
    y: 34,
    scale: 0.94,
    opacity: 0,
    duration: 0.65,
    stagger: 0.1,
    ease: 'back.out(1.3)',
    scrollTrigger: {
      trigger: '.what-grid',
      start: 'top 85%',
      once: true
    }
  });

  // 02 — My Skills Reveal
  gsap.from('.skills-header > *', {
    y: 30,
    opacity: 0,
    duration: 0.7,
    stagger: 0.1,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '#skills',
      start: 'top 76%',
      once: true
    }
  });

  gsap.from('.carousel-stage, .carousel-footer', {
    y: 40,
    opacity: 0,
    duration: 0.85,
    stagger: 0.15,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '.carousel-stage',
      start: 'top 84%',
      once: true
    }
  });

  // 03 — My Projects Header, SkillZeno & Minor Cards
  gsap.from('.projects-header > *', {
    y: 32,
    opacity: 0,
    duration: 0.7,
    stagger: 0.1,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '.projects-inner',
      start: 'top 84%',
      once: true
    }
  });

  gsap.from('.major-wrap', {
    y: 48,
    scale: 0.97,
    opacity: 0,
    duration: 0.85,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '.major-wrap',
      start: 'top 84%',
      once: true
    }
  });

  gsap.from('.minor-divider', {
    y: 24,
    scaleX: 0.92,
    opacity: 0,
    duration: 0.65,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '.minor-divider',
      start: 'top 86%',
      once: true
    }
  });

  // 03 — Minor Projects Sleek Clip-Wipe Reveal
  gsap.fromTo(
    '.minor-card',
    {
      clipPath: 'inset(100% 0% 0% 0%)',
      y: 28,
      opacity: 0
    },
    {
      clipPath: 'inset(0% 0% 0% 0%)',
      y: 0,
      opacity: 1,
      duration: 0.85,
      stagger: 0.1,
      ease: 'expo.out',
      clearProps: 'clipPath,transform',
      scrollTrigger: {
        trigger: '.minor-grid',
        start: 'top 84%',
        once: true
      }
    }
  );

  // 04 — Experience & Milestones
  gsap.from('.milestones-header', {
    y: 30,
    opacity: 0,
    duration: 0.7,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '#milestones',
      start: 'top 82%',
      once: true
    }
  });

  gsap.from('.timeline-item', {
    x: -28,
    opacity: 0,
    duration: 0.7,
    stagger: 0.14,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '.timeline',
      start: 'top 84%',
      once: true
    }
  });

  // Scroll-scrubbed glowing timeline line & active dot lighting
  gsap.to('#timelineProgress', {
    height: '100%',
    ease: 'none',
    scrollTrigger: {
      trigger: '.timeline',
      start: 'top 72%',
      end: 'bottom 68%',
      scrub: true
    }
  });

  document.querySelectorAll('.timeline-item').forEach((item) => {
    ScrollTrigger.create({
      trigger: item,
      start: 'top 70%',
      onEnter: () => item.classList.add('is-lit'),
      onLeaveBack: () => item.classList.remove('is-lit')
    });
  });

  // 05 — Learning Milestones / Certifications
  gsap.from('.certs-topbar, .certs-heading', {
    y: 28,
    opacity: 0,
    duration: 0.7,
    stagger: 0.1,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '#certifications',
      start: 'top 82%',
      once: true
    }
  });

  gsap.from('.cert-card', {
    y: 38,
    scale: 0.96,
    opacity: 0,
    duration: 0.75,
    stagger: 0.15,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '.certs-grid',
      start: 'top 85%',
      once: true
    }
  });

  // 06 — Let's Connect & Footer
  gsap.from('.contact-inner > *, .site-footer', {
    y: 30,
    opacity: 0,
    duration: 0.75,
    stagger: 0.12,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '#contact',
      start: 'top 82%',
      once: true
    }
  });
}

/* ===========================
   SKILLZENO DETAILS MODAL
   =========================== */
const projectModal = document.getElementById('projectModal');
const viewDetailsBtn = document.getElementById('viewDetailsBtn');
const closeModalBtn = document.getElementById('closeModalBtn');

function openModal() {
  if (!projectModal) return;
  projectModal.classList.add('is-open');
  projectModal.setAttribute('aria-hidden', 'false');
}

function closeModal() {
  if (!projectModal) return;
  projectModal.classList.remove('is-open');
  projectModal.setAttribute('aria-hidden', 'true');
}

if (viewDetailsBtn) {
  viewDetailsBtn.addEventListener('click', openModal);
}

if (closeModalBtn) {
  closeModalBtn.addEventListener('click', closeModal);
}

document.querySelectorAll('[data-close-modal]').forEach((el) => {
  el.addEventListener('click', closeModal);
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (projectModal?.classList.contains('is-open')) closeModal();
    if (resumeModal?.classList.contains('is-open')) closeResumeModal();
    if (atsModal?.classList.contains('is-open')) closeAtsModal();
    if (wdcModal?.classList.contains('is-open')) closeWdcModal();
    if (wdcDemoModal?.classList.contains('is-open')) closeWdcDemoModal();
    if (quizModal?.classList.contains('is-open')) closeQuizModal();
    if (feedbackModal?.classList.contains('is-open')) closeFeedbackModal();
    if (feedbackDemoModal?.classList.contains('is-open')) closeFeedbackDemoModal();
    if (notesModal?.classList.contains('is-open')) closeNotesModal();
    if (notesDemoModal?.classList.contains('is-open')) closeNotesDemoModal();
    if (certModal?.classList.contains('is-open')) closeCertModal();
  }
});

/* ===========================
   RESUME BUILDER DETAILS MODAL
   =========================== */
const resumeModal = document.getElementById('resumeModal');
const viewResumeDetailsBtn = document.getElementById('viewResumeDetailsBtn');
const closeResumeModalBtn = document.getElementById('closeResumeModalBtn');

function openResumeModal() {
  if (!resumeModal) return;
  resumeModal.classList.add('is-open');
  resumeModal.setAttribute('aria-hidden', 'false');
}

function closeResumeModal() {
  if (!resumeModal) return;
  resumeModal.classList.remove('is-open');
  resumeModal.setAttribute('aria-hidden', 'true');
}

if (viewResumeDetailsBtn) {
  viewResumeDetailsBtn.addEventListener('click', openResumeModal);
}

if (closeResumeModalBtn) {
  closeResumeModalBtn.addEventListener('click', closeResumeModal);
}

document.querySelectorAll('[data-close-resume-modal]').forEach((el) => {
  el.addEventListener('click', closeResumeModal);
});

/* ===========================
   ATS CHECKER DETAILS MODAL
   =========================== */
const atsModal = document.getElementById('atsModal');
const viewAtsDetailsBtn = document.getElementById('viewAtsDetailsBtn');
const closeAtsModalBtn = document.getElementById('closeAtsModalBtn');

function openAtsModal() {
  if (!atsModal) return;
  atsModal.classList.add('is-open');
  atsModal.setAttribute('aria-hidden', 'false');
}

function closeAtsModal() {
  if (!atsModal) return;
  atsModal.classList.remove('is-open');
  atsModal.setAttribute('aria-hidden', 'true');
}

if (viewAtsDetailsBtn) {
  viewAtsDetailsBtn.addEventListener('click', openAtsModal);
}

if (closeAtsModalBtn) {
  closeAtsModalBtn.addEventListener('click', closeAtsModal);
}

document.querySelectorAll('[data-close-ats-modal]').forEach((el) => {
  el.addEventListener('click', closeAtsModal);
});

/* ===========================
   WDC CERTMAILER MODALS
   =========================== */
const wdcModal = document.getElementById('wdcModal');
const viewWdcDetailsBtn = document.getElementById('viewWdcDetailsBtn');
const closeWdcModalBtn = document.getElementById('closeWdcModalBtn');

function openWdcModal() {
  if (!wdcModal) return;
  wdcModal.classList.add('is-open');
  wdcModal.setAttribute('aria-hidden', 'false');
}

function closeWdcModal() {
  if (!wdcModal) return;
  wdcModal.classList.remove('is-open');
  wdcModal.setAttribute('aria-hidden', 'true');
}

if (viewWdcDetailsBtn) viewWdcDetailsBtn.addEventListener('click', openWdcModal);
if (closeWdcModalBtn) closeWdcModalBtn.addEventListener('click', closeWdcModal);
document.querySelectorAll('[data-close-wdc-modal]').forEach((el) => {
  el.addEventListener('click', closeWdcModal);
});

const wdcDemoModal = document.getElementById('wdcDemoModal');
const wdcDemoBtn = document.getElementById('wdcDemoBtn');
const closeWdcDemoBtn = document.getElementById('closeWdcDemoBtn');

function openWdcDemoModal() {
  if (!wdcDemoModal) return;
  wdcDemoModal.classList.add('is-open');
  wdcDemoModal.setAttribute('aria-hidden', 'false');
}

function closeWdcDemoModal() {
  if (!wdcDemoModal) return;
  wdcDemoModal.classList.remove('is-open');
  wdcDemoModal.setAttribute('aria-hidden', 'true');
}

if (wdcDemoBtn) wdcDemoBtn.addEventListener('click', openWdcDemoModal);
if (closeWdcDemoBtn) closeWdcDemoBtn.addEventListener('click', closeWdcDemoModal);
document.querySelectorAll('[data-close-wdc-demo]').forEach((el) => {
  el.addEventListener('click', closeWdcDemoModal);
});

/* ===========================
   QUIZNOVA HUB DETAILS MODAL
   =========================== */
const quizModal = document.getElementById('quizModal');
const viewQuizDetailsBtn = document.getElementById('viewQuizDetailsBtn');
const closeQuizModalBtn = document.getElementById('closeQuizModalBtn');

function openQuizModal() {
  if (!quizModal) return;
  quizModal.classList.add('is-open');
  quizModal.setAttribute('aria-hidden', 'false');
}

function closeQuizModal() {
  if (!quizModal) return;
  quizModal.classList.remove('is-open');
  quizModal.setAttribute('aria-hidden', 'true');
}

if (viewQuizDetailsBtn) viewQuizDetailsBtn.addEventListener('click', openQuizModal);
if (closeQuizModalBtn) closeQuizModalBtn.addEventListener('click', closeQuizModal);
document.querySelectorAll('[data-close-quiz-modal]').forEach((el) => {
  el.addEventListener('click', closeQuizModal);
});

/* ===========================
   FEEDBACK PORTAL MODALS
   =========================== */
const feedbackModal = document.getElementById('feedbackModal');
const viewFeedbackDetailsBtn = document.getElementById('viewFeedbackDetailsBtn');
const closeFeedbackModalBtn = document.getElementById('closeFeedbackModalBtn');

function openFeedbackModal() {
  if (!feedbackModal) return;
  feedbackModal.classList.add('is-open');
  feedbackModal.setAttribute('aria-hidden', 'false');
}

function closeFeedbackModal() {
  if (!feedbackModal) return;
  feedbackModal.classList.remove('is-open');
  feedbackModal.setAttribute('aria-hidden', 'true');
}

if (viewFeedbackDetailsBtn) viewFeedbackDetailsBtn.addEventListener('click', openFeedbackModal);
if (closeFeedbackModalBtn) closeFeedbackModalBtn.addEventListener('click', closeFeedbackModal);
document.querySelectorAll('[data-close-feedback-modal]').forEach((el) => {
  el.addEventListener('click', closeFeedbackModal);
});

const feedbackDemoModal = document.getElementById('feedbackDemoModal');
const feedbackDemoBtn = document.getElementById('feedbackDemoBtn');
const closeFeedbackDemoBtn = document.getElementById('closeFeedbackDemoBtn');

function openFeedbackDemoModal() {
  if (!feedbackDemoModal) return;
  feedbackDemoModal.classList.add('is-open');
  feedbackDemoModal.setAttribute('aria-hidden', 'false');
}

function closeFeedbackDemoModal() {
  if (!feedbackDemoModal) return;
  feedbackDemoModal.classList.remove('is-open');
  feedbackDemoModal.setAttribute('aria-hidden', 'true');
}

if (feedbackDemoBtn) feedbackDemoBtn.addEventListener('click', openFeedbackDemoModal);
if (closeFeedbackDemoBtn) closeFeedbackDemoBtn.addEventListener('click', closeFeedbackDemoModal);
document.querySelectorAll('[data-close-feedback-demo]').forEach((el) => {
  el.addEventListener('click', closeFeedbackDemoModal);
});

/* ===========================
   B.TECH NOTES HUB MODALS
   =========================== */
const notesModal = document.getElementById('notesModal');
const viewNotesDetailsBtn = document.getElementById('viewNotesDetailsBtn');
const closeNotesModalBtn = document.getElementById('closeNotesModalBtn');

function openNotesModal() {
  if (!notesModal) return;
  notesModal.classList.add('is-open');
  notesModal.setAttribute('aria-hidden', 'false');
}

function closeNotesModal() {
  if (!notesModal) return;
  notesModal.classList.remove('is-open');
  notesModal.setAttribute('aria-hidden', 'true');
}

if (viewNotesDetailsBtn) viewNotesDetailsBtn.addEventListener('click', openNotesModal);
if (closeNotesModalBtn) closeNotesModalBtn.addEventListener('click', closeNotesModal);
document.querySelectorAll('[data-close-notes-modal]').forEach((el) => {
  el.addEventListener('click', closeNotesModal);
});

const notesDemoModal = document.getElementById('notesDemoModal');
const notesDemoBtn = document.getElementById('notesDemoBtn');
const closeNotesDemoBtn = document.getElementById('closeNotesDemoBtn');

function openNotesDemoModal() {
  if (!notesDemoModal) return;
  notesDemoModal.classList.add('is-open');
  notesDemoModal.setAttribute('aria-hidden', 'false');
}

function closeNotesDemoModal() {
  if (!notesDemoModal) return;
  notesDemoModal.classList.remove('is-open');
  notesDemoModal.setAttribute('aria-hidden', 'true');
}

if (notesDemoBtn) notesDemoBtn.addEventListener('click', openNotesDemoModal);
if (closeNotesDemoBtn) closeNotesDemoBtn.addEventListener('click', closeNotesDemoModal);
document.querySelectorAll('[data-close-notes-demo]').forEach((el) => {
  el.addEventListener('click', closeNotesDemoModal);
});

/* ===========================
   04 — TIMELINE ACCORDION
   =========================== */
document.querySelectorAll('.timeline-toggle').forEach((btn) => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.timeline-item');
    if (!item) return;
    const expanded = item.classList.toggle('is-expanded');
    btn.setAttribute('aria-expanded', String(expanded));
    btn.textContent = expanded ? 'HIDE DETAILS \u2212' : 'READ DETAILS +';
  });
});

/* ===========================
   05 — CERTIFICATE LIGHTBOX
   =========================== */
const certModal = document.getElementById('certModal');
const certModalImg = document.getElementById('certModalImg');
const certModalSub = document.getElementById('certModalSub');
const closeCertModalBtn = document.getElementById('closeCertModalBtn');

function openCertModal(src, title) {
  if (!certModal || !certModalImg) return;
  certModalImg.src = src;
  if (certModalSub) certModalSub.textContent = title || 'VERIFIED CREDENTIAL';
  certModal.classList.add('is-open');
  certModal.setAttribute('aria-hidden', 'false');
}

function closeCertModal() {
  if (!certModal) return;
  certModal.classList.remove('is-open');
  certModal.setAttribute('aria-hidden', 'true');
}

document.querySelectorAll('.inspect-cert-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    openCertModal(btn.dataset.certSrc, btn.dataset.certTitle);
  });
});

if (closeCertModalBtn) closeCertModalBtn.addEventListener('click', closeCertModal);
document.querySelectorAll('[data-close-cert-modal]').forEach((el) => {
  el.addEventListener('click', closeCertModal);
});

/* ===========================
   NAVBAR ACTIVE SCROLLSPY
   =========================== */
const navLinks = document.querySelectorAll('.navbar__link');
const pageCurrent = document.getElementById('pageCurrent');
const pageLineFill = document.getElementById('pageLineFill');
const spySections = [
  { id: 'home', link: document.querySelector('.navbar__link[href="#home"]') },
  { id: 'about', link: document.querySelector('.navbar__link[href="#about"]') },
  { id: 'skills', link: document.querySelector('.navbar__link[href="#skills"]') },
  { id: 'projects', link: document.querySelector('.navbar__link[href="#projects"]') },
  { id: 'milestones', link: document.querySelector('.navbar__link[href="#milestones"]') },
  { id: 'certifications', link: document.querySelector('.navbar__link[href="#certifications"]') },
  { id: 'contact', link: document.querySelector('.navbar__link[href="#contact"]') }
];

function updateActiveNav() {
  const scrollMid = window.scrollY + window.innerHeight * 0.42;
  let currentId = 'home';
  let currentIdx = 0;

  spySections.forEach(({ id }, idx) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (scrollMid >= el.offsetTop) {
      currentId = id;
      currentIdx = idx;
    }
  });

  navLinks.forEach((link) => {
    const target = link.getAttribute('href')?.replace('#', '');
    link.classList.toggle('is-active', target === currentId);
  });

  if (pageCurrent) {
    pageCurrent.textContent = pad2(currentIdx + 1);
  }
  if (pageLineFill) {
    pageLineFill.style.height = `${((currentIdx + 1) / spySections.length) * 100}%`;
  }
}

window.addEventListener('scroll', updateActiveNav, { passive: true });
window.addEventListener('resize', updateCarousel, { passive: true });
updateActiveNav();

/* ===========================
   MOBILE MENU DRAWER
   =========================== */
const navToggleBtn = document.getElementById('navToggleBtn');
const mobileMenu = document.getElementById('mobileMenu');

if (navToggleBtn && mobileMenu) {
  navToggleBtn.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('is-open');
    navToggleBtn.setAttribute('aria-expanded', String(open));
    mobileMenu.setAttribute('aria-hidden', String(!open));
  });

  mobileMenu.querySelectorAll('.mobile-menu__link').forEach((link) => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('is-open');
      navToggleBtn.setAttribute('aria-expanded', 'false');
      mobileMenu.setAttribute('aria-hidden', 'true');
    });
  });
}

/* ===========================
   SPARKLE TRAIL & CLICK BURST CURSOR
   =========================== */
const cursorDot = document.getElementById('cursorDot');
const cursorRing = document.getElementById('cursorRing');
const cursorCanvas = document.getElementById('cursorCanvas');

if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && cursorDot && cursorRing && cursorCanvas) {
  const ctx = cursorCanvas.getContext('2d');
  let mouseX = -100;
  let mouseY = -100;
  let ringX = -100;
  let ringY = -100;
  const particles = [];
  const colors = ['#7dd3fc', '#38bdf8', '#60a5fa', '#a5f3fc', '#ffffff'];

  function resizeCursorCanvas() {
    cursorCanvas.width = window.innerWidth;
    cursorCanvas.height = window.innerHeight;
  }
  resizeCursorCanvas();
  window.addEventListener('resize', resizeCursorCanvas, { passive: true });

  function spawnParticles(x, y, count = 2, speed = 1.4) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const vel = (Math.random() * 0.8 + 0.3) * speed;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * vel,
        vy: Math.sin(angle) * vel,
        size: Math.random() * 2.6 + 1.2,
        alpha: 1,
        decay: Math.random() * 0.025 + 0.022,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
  }

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
    spawnParticles(mouseX, mouseY, 2, 1.3);
  }, { passive: true });

  window.addEventListener('mousedown', (e) => {
    spawnParticles(e.clientX, e.clientY, 14, 3.2);
  });

  function renderCursorFrame() {
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;
    cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;

    ctx.clearRect(0, 0, cursorCanvas.width, cursorCanvas.height);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.shadowBlur = 10;
      ctx.shadowColor = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    requestAnimationFrame(renderCursorFrame);
  }
  renderCursorFrame();

  const hoverSelector = 'a, button, .skill-card, .what-card, .minor-card, .major-card, .cert-card, .timeline-card';
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(hoverSelector)) cursorRing.classList.add('is-hover');
  });
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(hoverSelector)) cursorRing.classList.remove('is-hover');
  });
}
