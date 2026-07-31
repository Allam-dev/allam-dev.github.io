/* ─────────────────────────────────────────────────────────────────────────────
   AUTHENTIC HOGWARTS MAGICAL INTERACTIVE LOGIC (app.js)
   ───────────────────────────────────────────────────────────────────────────── */

document.addEventListener('DOMContentLoaded', () => {
    initLumosCursor();
    initMagicCanvas();
    initNavigation();
    initStatsCounter();
    initSkillFilters();
    initProjectFilters();
    initProjectModals();
    initClipboardToast();
    initContactForm();
});

/* 0. Lumos Cursor Follower Glow */
function initLumosCursor() {
    const cursor = document.getElementById('lumos-cursor');
    if (!cursor) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let cursorX = mouseX;
    let cursorY = mouseY;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    function render() {
        cursorX += (mouseX - cursorX) * 0.1;
        cursorY += (mouseY - cursorY) * 0.1;
        cursor.style.left = `${cursorX}px`;
        cursor.style.top = `${cursorY}px`;
        requestAnimationFrame(render);
    }

    render();
}

/* 1. HTML5 Magic Canvas Lumos Particles Engine */
function initMagicCanvas() {
    const canvas = document.getElementById('magic-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    });

    const particles = [];
    const isMobile = width <= 768;
    const particleCount = Math.min(Math.floor(width / (isMobile ? 25 : 20)), isMobile ? 35 : 75);
    const colors = [
        'rgba(56, 189, 248, ',   // Lumos Sapphire Blue
        'rgba(200, 111, 52, ',   // Antique Bronze Gold
        'rgba(251, 191, 36, ',   // Starlight Amber
        'rgba(43, 83, 132, '     // Deep Sapphire Blue
    ];

    for (let i = 0; i < particleCount; i++) {
        particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            radius: Math.random() * 2.2 + 0.6,
            color: colors[Math.floor(Math.random() * colors.length)],
            alpha: Math.random() * 0.8 + 0.2,
            speedY: -(Math.random() * 0.5 + 0.2),
            speedX: (Math.random() - 0.5) * 0.35,
            pulse: Math.random() * 0.02 + 0.005
        });
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);

        particles.forEach(p => {
            p.y += p.speedY;
            p.x += p.speedX;
            p.alpha += Math.sin(Date.now() * 0.002) * 0.005;

            if (p.y < -10) {
                p.y = height + 10;
                p.x = Math.random() * width;
            }
            if (p.x < -10) p.x = width + 10;
            if (p.x > width + 10) p.x = -10;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fillStyle = p.color + Math.max(0, Math.min(1, p.alpha)) + ')';
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#38bdf8';
            ctx.fill();
        });

        requestAnimationFrame(animate);
    }

    animate();
}

/* 2. Mobile Navigation & Sticky Header */
function initNavigation() {
    const navbar = document.getElementById('navbar');
    const navToggleBtn = document.getElementById('nav-toggle-btn');
    const navMenu = document.getElementById('nav-menu');
    const navBackdrop = document.getElementById('nav-backdrop');
    const navLinks = document.querySelectorAll('.nav-link');

    function openMenu() {
        if (navMenu) navMenu.classList.add('active');
        if (navBackdrop) navBackdrop.classList.add('active');
        if (navToggleBtn) {
            const icon = navToggleBtn.querySelector('i');
            if (icon) icon.className = 'fa-solid fa-xmark';
        }
        document.body.style.overflow = 'hidden';
    }

    function closeMenu() {
        if (navMenu) navMenu.classList.remove('active');
        if (navBackdrop) navBackdrop.classList.remove('active');
        if (navToggleBtn) {
            const icon = navToggleBtn.querySelector('i');
            if (icon) icon.className = 'fa-solid fa-bars';
        }
        document.body.style.overflow = '';
    }

    if (navToggleBtn && navMenu) {
        navToggleBtn.addEventListener('click', () => {
            if (navMenu.classList.contains('active')) {
                closeMenu();
            } else {
                openMenu();
            }
        });
    }

    if (navBackdrop) {
        navBackdrop.addEventListener('click', closeMenu);
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navMenu && navMenu.classList.contains('active')) {
            closeMenu();
        }
    });

    navLinks.forEach(link => {
        link.addEventListener('click', closeMenu);
    });

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        const sections = document.querySelectorAll('section[id]');
        const scrollPosition = window.scrollY + 200;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');
            const correspondingLink = document.querySelector(`.nav-link[href="#${sectionId}"]`);

            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                navLinks.forEach(link => link.classList.remove('active'));
                if (correspondingLink) {
                    correspondingLink.classList.add('active');
                }
            }
        });
    });
}

/* 3. Key Metrics Counter Animation */
function initStatsCounter() {
    let animated = false;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !animated) {
                animated = true;
                const numbers = document.querySelectorAll('.stat-number');
                numbers.forEach(num => {
                    const target = parseInt(num.getAttribute('data-target'), 10);
                    let current = 0;
                    const duration = 1500;
                    const stepTime = Math.abs(Math.floor(duration / target));

                    const timer = setInterval(() => {
                        current += 1;
                        num.textContent = current;
                        if (current >= target) {
                            num.textContent = target;
                            clearInterval(timer);
                        }
                    }, Math.max(stepTime, 30));
                });
            }
        });
    }, { threshold: 0.5 });

    const statsSection = document.getElementById('about');
    if (statsSection) {
        observer.observe(statsSection);
    }
}

/* 4. Skill Tabs Filter */
function initSkillFilters() {
    const tabBtns = document.querySelectorAll('.skill-tab-btn');
    const skillCards = document.querySelectorAll('.skill-card');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const category = btn.getAttribute('data-category');

            skillCards.forEach(card => {
                const cardCat = card.getAttribute('data-category');
                if (category === 'all' || cardCat === category) {
                    card.style.display = 'block';
                    card.style.opacity = '1';
                } else {
                    card.style.display = 'none';
                    card.style.opacity = '0';
                }
            });
        });
    });
}

/* 5. Project Category Filter */
function initProjectFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.getAttribute('data-filter');

            projectCards.forEach(card => {
                const cardCat = card.getAttribute('data-category');
                if (filter === 'all' || cardCat === filter) {
                    card.style.display = 'flex';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0)';
                    }, 50);
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'translateY(20px)';
                    setTimeout(() => {
                        card.style.display = 'none';
                    }, 200);
                }
            });
        });
    });
}

/* 6. Project Detail Modal Overlay */
const projectDetailsData = {
    'modal-aru-smart': {
        title: 'ARU Smart Home Automation',
        subtitle: 'ARU Group Guild · Google Play App Artifact',
        image: 'assets/ARU Smark.png',
        storeLink: 'https://play.google.com/store/apps/details?id=com.arugroups.smartHome&hl=en_US',
        storeText: 'Google Play Listing',
        storeIcon: 'fa-brands fa-google-play',
        description: 'ARU Smart is a complete cross-platform smart home automation platform designed for seamless multi-property device control, scene creation, and real-time sensor state monitoring.',
        bullets: [
            'Architected mobile codebase from scratch using Flutter & Clean Architecture principles.',
            'Engineered native Android Bluetooth Low Energy (BLE) integration without third-party bridge libraries to achieve instant hardware pairing & sub-100ms response times.',
            'Integrated Socket.io real-time pipelines & REST APIs for live telemetry data and multi-device state synchronization across hundreds of hardware modules per property.',
            'Led technical performance reviews and hardware interface testing with cross-functional IoT firmware teams.'
        ],
        tech: ['Flutter', 'Dart', 'Native BLE (Java/Kotlin)', 'Socket.io', 'REST API', 'IoT Architecture']
    },
    'modal-elaraby-system': {
        title: 'ELARABY Enterprise Industrial Platform',
        subtitle: 'ELARABY Group · Corporate Award Winner (2nd Place)',
        image: 'assets/elaraby_reporting.png',
        storeLink: 'https://www.canva.com/design/DAGgejxpG1c/e0A3yvRKSstPEjActU0bfg/view',
        storeText: 'View Canva Presentation Deck',
        storeIcon: 'fa-solid fa-file-powerpoint',
        description: 'An industrial enterprise mobile reporting platform built during ELARABY Group internship to digitize manual factory floor fault reports and spare-part retrieval lifecycles.',
        bullets: [
            '🏆 Awarded 2nd Place out of all corporate intern submissions in Media / Featured Category for measurable business impact.',
            'Eliminated 867–1,483 EGP in daily operational paper losses (316,000–540,000 EGP per year).',
            'Accelerated multi-department workflow velocity by reducing per-report processing time from 5–10 minutes down to a single digital submission.',
            'Centralized breakdown lifecycles (fault submission, multi-tier manager approvals, spare-part coordination, resolution) into a unified Flutter and Supabase platform, saving up to 6 hours daily manual entry.'
        ],
        tech: ['Flutter', 'Supabase', 'PostgreSQL', 'Real-Time Workflows', 'Multi-Tier Approvals']
    },
    'modal-doctor-online': {
        title: 'Doctor Online Healer Marketplace',
        subtitle: 'Upwork Freelance Guild · Google Play App Artifact',
        image: 'assets/doctor.png',
        storeLink: 'https://play.google.com/store/apps/details?id=com.banna.doctoronline',
        storeText: 'Google Play Store',
        storeIcon: 'fa-brands fa-google-play',
        description: 'A comprehensive healthcare marketplace app connecting patients with medical specialists for remote consultations across 4 medical disciplines.',
        bullets: [
            'Implemented Firebase real-time data synchronization for consultation scheduling and live doctor status.',
            'Integrated In-App Purchase (IAP) payment checkout pipeline for digital consultation bookings.',
            'Built intuitive UI for patient medical history uploads, prescription viewing, and consultation ratings.'
        ],
        tech: ['Flutter', 'Firebase Realtime', 'In-App Purchase', 'Healthcare UX']
    },
    'modal-el-herafyeen': {
        title: 'El Herafyeen Automotive Service Network',
        subtitle: 'Upwork Freelance Guild · Google Play App Artifact',
        image: 'assets/elherfayen.png',
        storeLink: 'https://play.google.com/store/apps/details?id=com.elherafyeen.elherafyeen',
        storeText: 'Google Play Store',
        storeIcon: 'fa-brands fa-google-play',
        description: 'Automotive service marketplace enabling vehicle drivers in emergency situations to discover nearby towing, repair centers, and car shipping providers.',
        bullets: [
            'Configured real-time GPS geolocation and dynamic Google Maps marker clustering for nearby service providers.',
            'Built emergency roadside dispatch request flow with live provider distance tracking.',
            'Implemented service center catalog, booking schedules, and user review ratings.'
        ],
        tech: ['Flutter', 'Google Maps SDK', 'Geolocator API', 'GPS Dispatch']
    },
    'modal-safir-chat': {
        title: 'Safir Chat Instant Messenger',
        subtitle: 'Upwork Freelance Guild · iOS App Store Artifact',
        image: 'assets/chat.png',
        storeLink: 'https://apps.apple.com/eg/app/safir-chat/id6754294350',
        storeText: 'Apple App Store',
        storeIcon: 'fa-brands fa-apple',
        description: 'A sleek, real-time messaging application delivering instant message routing, media attachments, and background push notifications.',
        bullets: [
            'Designed reactive Supabase backend architecture with real-time socket subscriptions for sub-second chat updates.',
            'Configured Firebase Cloud Messaging (FCM) and Apple Push Notification Service (APNs) for instant offline alerts.',
            'Implemented message delivery receipts (sent, delivered, read) and media caching.'
        ],
        tech: ['Flutter', 'Supabase Realtime', 'FCM Push Notifications', 'APNs']
    },
    'modal-commute-travel': {
        title: 'Commute Travel Mobility Platform',
        subtitle: 'Upwork Freelance Guild · iOS App Store Artifact',
        image: 'assets/comuute_travel.png',
        storeLink: 'https://apps.apple.com/eg/app/commute-travel/id6783740562',
        storeText: 'Apple App Store',
        storeIcon: 'fa-brands fa-apple',
        description: 'A ride-sharing mobility platform connecting passengers and drivers with trip booking, live status tracking, and a dual-rating trust system.',
        bullets: [
            'Built OTP-verified phone authentication & driver/vehicle document verification workflow.',
            'Engineered real-time trip lifecycle management (booking, driver dispatch, live location pickup, trip completion).',
            'Implemented dual-rating trust scoring for drivers and riders.'
        ],
        tech: ['Flutter', 'OTP Verification', 'Live Location Tracking', 'Dual-Rating System']
    },
    'modal-loop-market': {
        title: 'Loop Market Peer-to-Peer E-Commerce',
        subtitle: 'Upwork Freelance Guild · iOS App Store Artifact',
        image: 'assets/loog_market.png',
        storeLink: 'https://apps.apple.com/eg/app/loop-market/id6779143704',
        storeText: 'Apple App Store',
        storeIcon: 'fa-brands fa-apple',
        description: 'A community marketplace app for buying and selling local pre-owned goods with direct buyer-seller live chat and seller trust scoring.',
        bullets: [
            'Built real-time buyer-seller in-app chat with image attachment sharing.',
            'Configured faceted product search, location-based filtering, and category navigation.',
            'Implemented user reporting, item flagging, and trust rating system.'
        ],
        tech: ['Flutter', 'In-App Chat', 'Faceted Search', 'E-Commerce UX']
    }
};

function initProjectModals() {
    const modalOverlay = document.getElementById('modal-overlay');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const modalBody = document.getElementById('modal-body');
    const detailBtns = document.querySelectorAll('.btn-details');

    detailBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const modalId = btn.getAttribute('data-modal');
            const data = projectDetailsData[modalId];

            if (data) {
                modalBody.innerHTML = `
                    <h2 class="modal-title">${data.title}</h2>
                    <div class="modal-subtitle">${data.subtitle}</div>
                    <img src="${data.image}" alt="${data.title}" class="modal-img">
                    <p class="modal-text">${data.description}</p>
                    <h3 class="modal-section-title">✦ Key Architectural Incantations</h3>
                    <ul class="modal-bullets">
                        ${data.bullets.map(b => `<li>${b}</li>`).join('')}
                    </ul>
                    <div class="project-tech" style="margin-bottom: 1.5rem;">
                        ${data.tech.map(t => `<span>${t}</span>`).join('')}
                    </div>
                    <a href="${data.storeLink}" target="_blank" rel="noopener" class="btn btn-primary" style="width: 100%;">
                        <i class="${data.storeIcon}"></i> Open ${data.storeText}
                    </a>
                `;
                modalOverlay.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        });
    });

    if (modalCloseBtn) {
        modalCloseBtn.addEventListener('click', closeModal);
    }

    if (modalOverlay) {
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) {
                closeModal();
            }
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
            closeModal();
        }
    });

    function closeModal() {
        modalOverlay.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

/* 7. Copy Email Clipboard Toast Notification */
function initClipboardToast() {
    const copyBtn = document.getElementById('btn-hero-copy-email');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');

    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            const email = 'abdelrhmnallam@gmail.com';
            navigator.clipboard.writeText(email).then(() => {
                showToast('Accio Email! Copied to clipboard 🪄');
            }).catch(err => {
                showToast('Email: abdelrhmnallam@gmail.com');
            });
        });
    }

    window.showToast = function(msg) {
        if (toast && toastMessage) {
            toastMessage.textContent = msg;
            toast.classList.add('show');
            setTimeout(() => {
                toast.classList.remove('show');
            }, 3500);
        }
    };
}

/* 8. Direct Contact Email Dispatcher (Working Mailto + Formspree fallback) */
function initContactForm() {
    const form = document.getElementById('contact-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            const nameInput = document.getElementById('form-name');
            const emailInput = document.getElementById('form-email');
            const messageInput = document.getElementById('form-message');

            const name = nameInput ? nameInput.value : '';
            const email = emailInput ? emailInput.value : '';
            const message = messageInput ? messageInput.value : '';

            if (name && email && message) {
                // Construct direct mailto URI so it launches the user's email client directly to abdelrhmnallam@gmail.com!
                const mailtoUrl = `mailto:abdelrhmnallam@gmail.com?subject=${encodeURIComponent(`Owl Post from ${name}`)}&body=${encodeURIComponent(`From: ${name} (${email})\n\nMessage:\n${message}`)}`;
                
                showToast(`Accio Owl! Opening mail client for ${name}... 🦉`);
                
                setTimeout(() => {
                    window.location.href = mailtoUrl;
                }, 800);
            }
        });
    }
}
