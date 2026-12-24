// ==================== PORTFOLIO SCRIPT ====================
document.addEventListener('DOMContentLoaded', () => {
    const root = document.documentElement;
    const header = document.getElementById('header');
    const nav = document.getElementById('nav');
    const menuToggle = document.getElementById('menu-toggle');
    const themeToggle = document.getElementById('theme-toggle');
    const toastEl = document.getElementById('toast');
    const progressBar = document.getElementById('scroll-progress');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    // ===== Toast =====
    let toastTimer;
    function showToast(message) {
        if (!toastEl) return;
        toastEl.textContent = message;
        toastEl.classList.add('is-visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2800);
    }

    // ===== Theme toggle =====
    function syncThemeIcon() {
        const isDark = root.getAttribute('data-theme') === 'dark';
        themeToggle.innerHTML = `<i class="fas fa-${isDark ? 'sun' : 'moon'}" aria-hidden="true"></i>`;
        themeToggle.setAttribute('aria-label', `Switch to ${isDark ? 'light' : 'dark'} theme`);
        document.querySelector('meta[name="theme-color"]')
            ?.setAttribute('content', isDark ? '#071423' : '#eef7fd');
    }
    if (themeToggle) {
        syncThemeIcon();
        themeToggle.addEventListener('click', () => {
            const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            root.setAttribute('data-theme', next);
            try { localStorage.setItem('theme', next); } catch (e) { /* storage unavailable */ }
            syncThemeIcon();
        });
    }

    // ===== Header state + scroll progress =====
    let lastY = window.scrollY;
    let ticking = false;
    function onScroll() {
        const y = window.scrollY;
        header.classList.toggle('is-scrolled', y > 12);
        // Hide header when scrolling down, show when scrolling up
        const menuOpen = nav.classList.contains('is-open');
        header.classList.toggle('is-hidden', !menuOpen && y > lastY && y > 400);
        lastY = y;

        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (progressBar) progressBar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
        ticking = false;
    }
    window.addEventListener('scroll', () => {
        if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
    }, { passive: true });

    // ===== Mobile menu =====
    function setMenu(open) {
        nav.classList.toggle('is-open', open);
        header.classList.toggle('menu-open', open);
        if (open) header.classList.remove('is-hidden');
        menuToggle.setAttribute('aria-expanded', String(open));
        menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        menuToggle.innerHTML = `<i class="fas fa-${open ? 'xmark' : 'bars'}" aria-hidden="true"></i>`;
    }
    if (menuToggle && nav) {
        menuToggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
        nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
        document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
        window.addEventListener('resize', () => { if (window.innerWidth > 900) setMenu(false); });
    }

    // ===== Active nav link =====
    const navLinks = [...document.querySelectorAll('.nav-link')];
    const sections = navLinks.map(l => document.querySelector(l.getAttribute('href'))).filter(Boolean);
    const sectionObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            navLinks.forEach(link =>
                link.classList.toggle('is-active', link.getAttribute('href') === `#${entry.target.id}`));
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => sectionObserver.observe(s));

    // ===== Typing effect for hero role =====
    const typedEl = document.getElementById('typed');
    const roles = ['Python Backend Developer', 'FastAPI & REST APIs', 'MySQL & Data Processing', 'Reporting Automation'];
    if (typedEl && !reduceMotion) {
        let roleIndex = 0, charIndex = roles[0].length, deleting = true;
        const tick = () => {
            const word = roles[roleIndex];
            if (deleting) {
                charIndex--;
                if (charIndex === 0) { deleting = false; roleIndex = (roleIndex + 1) % roles.length; }
            } else {
                charIndex++;
            }
            typedEl.textContent = roles[roleIndex].slice(0, charIndex) || '\u200b';
            let delay = deleting ? 35 : 70;
            if (!deleting && charIndex === roles[roleIndex].length) { deleting = true; delay = 2200; }
            setTimeout(tick, delay);
        };
        setTimeout(tick, 2600);
    }

    // ===== Count-up numbers =====
    function countUp(el) {
        const target = parseFloat(el.dataset.count);
        const from = parseFloat(el.dataset.from || '0');
        const decimals = parseInt(el.dataset.decimals || '0', 10);
        if (reduceMotion) { el.textContent = target.toFixed(decimals); return; }
        const duration = 1600;
        const start = performance.now();
        const step = now => {
            const t = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - t, 3);
            el.textContent = (from + (target - from) * eased).toFixed(decimals);
            if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    }

    // ===== Reveal on scroll =====
    document.querySelectorAll('.skills-grid, .projects-grid, .featured-grid, .exp-points, .stats')
        .forEach(group => {
            [...group.querySelectorAll('.reveal')].forEach((el, i) => el.style.setProperty('--delay', `${i * 0.1}s`));
        });

    const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            el.classList.add('is-visible', 'revealed');
            revealObserver.unobserve(el);
            el.querySelectorAll('[data-count]').forEach(countUp);
            // Hand control back to the element's own hover transitions once revealed
            const delay = parseFloat(el.style.getPropertyValue('--delay')) || 0;
            setTimeout(() => {
                el.classList.remove('reveal', 'is-visible');
                el.style.removeProperty('--delay');
            }, 900 + delay * 1000);
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

    onScroll();

    // ===== Pointer effects (desktop only) =====
    if (finePointer && !reduceMotion) {
        // Spotlight that follows the cursor
        document.querySelectorAll('.spotlight').forEach(card => {
            card.addEventListener('pointermove', e => {
                const r = card.getBoundingClientRect();
                card.style.setProperty('--mx', `${e.clientX - r.left}px`);
                card.style.setProperty('--my', `${e.clientY - r.top}px`);
            });
        });

        // Subtle 3D tilt
        document.querySelectorAll('.tilt').forEach(card => {
            card.addEventListener('pointermove', e => {
                const r = card.getBoundingClientRect();
                const x = (e.clientX - r.left) / r.width - 0.5;
                const y = (e.clientY - r.top) / r.height - 0.5;
                card.style.transform = `perspective(900px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-4px)`;
            });
            card.addEventListener('pointerleave', () => { card.style.transform = ''; });
        });

        // Magnetic buttons
        document.querySelectorAll('.magnetic').forEach(btn => {
            btn.addEventListener('pointermove', e => {
                const r = btn.getBoundingClientRect();
                const x = e.clientX - r.left - r.width / 2;
                const y = e.clientY - r.top - r.height / 2;
                btn.style.transform = `translate(${x * 0.18}px, ${y * 0.25}px)`;
            });
            btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
        });
    }

    // ===== Project filtering =====
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => {
                btn.classList.remove('is-active');
                btn.setAttribute('aria-pressed', 'false');
            });
            button.classList.add('is-active');
            button.setAttribute('aria-pressed', 'true');

            const filter = button.dataset.filter;
            projectCards.forEach(card => {
                const show = filter === 'all' || card.dataset.category.split(' ').includes(filter);
                card.classList.toggle('is-hidden', !show);
                if (show) {
                    if (card.classList.contains('reveal')) {
                        card.classList.remove('reveal', 'is-visible');
                        revealObserver.unobserve(card);
                    }
                    card.classList.remove('pop');
                    void card.offsetWidth; // restart animation
                    card.classList.add('pop');
                }
            });
        });
    });

    // ===== Copy email =====
    document.querySelectorAll('.copy-email').forEach(btn => {
        btn.addEventListener('click', async () => {
            const email = btn.dataset.email;
            try {
                await navigator.clipboard.writeText(email);
                showToast('Email copied to clipboard');
            } catch (e) {
                window.location.href = `mailto:${email}`;
            }
        });
    });

    // ===== Contact form (Formspree) =====
    const form = document.querySelector('.contact-form');
    if (form) {
        const status = form.querySelector('.form-status');
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalLabel = submitBtn.innerHTML;
        const setStatus = (msg, type) => {
            status.textContent = msg;
            status.className = `form-status${type ? ` is-${type}` : ''}`;
        };

        form.querySelectorAll('input, textarea').forEach(field => {
            field.addEventListener('input', () => field.closest('.field')?.classList.remove('has-error'));
        });

        form.addEventListener('submit', async e => {
            e.preventDefault();
            let firstInvalid = null;
            form.querySelectorAll('[required]').forEach(field => {
                const valid = field.checkValidity() && field.value.trim() !== '';
                const wrap = field.closest('.field');
                wrap?.classList.remove('has-error');
                if (!valid) {
                    void wrap?.offsetWidth;
                    wrap?.classList.add('has-error');
                    if (!firstInvalid) firstInvalid = field;
                }
            });
            if (firstInvalid) {
                setStatus('Please fill in all fields with a valid email.', 'error');
                firstInvalid.focus();
                return;
            }

            submitBtn.disabled = true;
            submitBtn.innerHTML = 'Sending… <i class="fas fa-spinner fa-spin" aria-hidden="true"></i>';
            setStatus('', null);
            try {
                const response = await fetch(form.action, {
                    method: 'POST',
                    body: new FormData(form),
                    headers: { Accept: 'application/json' }
                });
                if (!response.ok) throw new Error('Request failed');
                form.reset();
                setStatus("Thanks! Your message was sent. I'll get back to you soon.", 'success');
            } catch (err) {
                setStatus('Something went wrong. Please try again or email me directly.', 'error');
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalLabel;
            }
        });
    }

    // ===== Resume section: switch between resume, course certificates and degree =====
    const stage = document.getElementById('resume-stage');
    if (stage) {
        const panels = stage.querySelectorAll('.stage-panel');
        const viewButtons = document.querySelectorAll('.rf-item[data-view]');
        const dl = document.getElementById('stage-download');
        const open = document.getElementById('stage-open');
        const frames = [...stage.querySelectorAll('.cert-stack .cert-frame')];
        const tabs = [...stage.querySelectorAll('.cert-tab')];
        const certTitle = document.getElementById('cert-title');
        const certMeta = document.getElementById('cert-meta');
        let current = 0;

        const setActions = (href, label, downloadName) => {
            dl.href = href; open.href = href;
            dl.setAttribute('download', downloadName);
            dl.querySelector('span').textContent = label;
        };

        const showCert = i => {
            current = (i + frames.length) % frames.length;
            frames.forEach((f, k) => f.dataset.pos = String((k - current + frames.length) % frames.length));
            tabs.forEach((t, k) => t.classList.toggle('is-active', k === current));
            const f = frames[current];
            certTitle.innerHTML = f.dataset.title;
            certMeta.innerHTML = `${f.dataset.org} &middot; ${f.dataset.date}`;
            const file = f.dataset.file;
            if (stage.dataset.view === 'certs') {
                setActions(file, 'Download Certificate', file.split('/').pop());
            }
        };

        const setView = view => {
            stage.dataset.view = view;
            panels.forEach(p => {
                const on = p.dataset.panel === view;
                p.classList.toggle('is-active', on);
                p.setAttribute('aria-hidden', String(!on));
            });
            viewButtons.forEach(b => {
                const on = b.dataset.view === view;
                b.classList.toggle('is-active', on);
                b.setAttribute('aria-pressed', String(on));
            });
            if (view === 'resume') setActions('Resume/Vishva_Resume.pdf', 'Download Resume', 'Vishva_S_Resume.pdf');
            if (view === 'degree') setActions('img/certs/bca-provisional-certificate.jpg', 'Download Certificate', 'Vishva_S_BCA_Provisional_Certificate.jpg');
            if (view === 'certs') showCert(current);
            // On small screens the stage sits below the cards; bring it into view
            if (view !== 'resume' && window.innerWidth <= 1024) {
                stage.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
            }
        };

        viewButtons.forEach(b => b.addEventListener('click', () => {
            setView(stage.dataset.view === b.dataset.view ? 'resume' : b.dataset.view);
        }));
        document.getElementById('stage-back')?.addEventListener('click', () => setView('resume'));

        frames.forEach(f => f.addEventListener('click', () => {
            if (f.dataset.pos !== '0') { showCert(Number(f.dataset.i)); return; }
            if (reduceMotion) { showCert(current + 1); return; }
            f.classList.add('is-leaving');
            setTimeout(() => { f.classList.remove('is-leaving'); showCert(current + 1); }, 260);
        }));
        tabs.forEach(t => t.addEventListener('click', () => showCert(Number(t.dataset.i))));

        showCert(0);
    }

    // ===== Big faded section numbers (taken from each eyebrow, e.g. "03 · Projects") =====
    document.querySelectorAll('.section-head').forEach(head => {
        const m = head.querySelector('.eyebrow')?.textContent.trim().match(/^(\d{2})/);
        if (m) head.dataset.num = m[1];
    });

    // ===== Cursor glow (desktop only) =====
    if (finePointer && !reduceMotion) {
        const glow = document.createElement('div');
        glow.className = 'cursor-glow';
        glow.setAttribute('aria-hidden', 'true');
        document.body.prepend(glow);
        let gx = 0, gy = 0, raf = 0;
        window.addEventListener('pointermove', e => {
            gx = e.clientX; gy = e.clientY;
            glow.classList.add('is-on');
            if (!raf) raf = requestAnimationFrame(() => {
                glow.style.transform = `translate(${gx}px, ${gy}px)`;
                raf = 0;
            });
        }, { passive: true });
        document.addEventListener('pointerleave', () => glow.classList.remove('is-on'));
    }

    // ===== Footer year =====
    const year = document.getElementById('current-year');
    if (year) year.textContent = new Date().getFullYear();
});
