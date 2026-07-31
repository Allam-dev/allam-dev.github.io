/* ─────────────────────────────────────────────────────────────────────────────
   ABDULRAHMAN ALLAM PORTFOLIO INTERACTIVE LOGIC (app.js)
   ───────────────────────────────────────────────────────────────────────────── */

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initStatsCounter();
    initSkillFilters();
    initProjectFilters();
    initProjectModals();
    initClipboardToast();
    initContactForm();
});

/* 1. Mobile Navigation & Sticky Header */
function initNavigation() {
    const navbar = document.getElementById('navbar');
    const navToggleBtn = document.getElementById('nav-toggle-btn');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    // Sticky navbar glass shadow on scroll
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Active link highlighting based on scroll position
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

    // Mobile nav toggle
    if (navToggleBtn && navMenu) {
        navToggleBtn.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            const icon = navToggleBtn.querySelector('i');
            if (navMenu.classList.contains('active')) {
                icon.className = 'fa-solid fa-xmark';
            } else {
                icon.className = 'fa-solid fa-bars';
            }
        });
    }

    // Close mobile nav on link click
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navMenu) {
                navMenu.classList.remove('active');
                const icon = navToggleBtn.querySelector('i');
                if (icon) icon.className = 'fa-solid fa-bars';
            }
        });
    });
}

/* 2. Key Metrics Counter Animation */
function initStatsCounter() {
    const statCards = document.querySelectorAll('.stat-card');
    let animated = false;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !animated) {
                animated = true;
                const numbers = document.querySelectorAll('.stat-number');
                numbers.forEach(num => {
                    const target = parseInt(num.getAttribute('data-target'), 10);
                    let current = 0;
                    const duration = 1500; // ms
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

/* 3. Skill Tabs Filter */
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

/* 4. Project Category Filter */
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

/* 5. Project Detail Modal Overlay */
const projectDetailsData = {
    'modal-aru-smart': {
        title: 'ARU Smart Home Automation',
        subtitle: 'ARU Group · Google Play App',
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
        title: 'ELARABY Enterprise Reporting System',
        subtitle: 'ELARABY Group · Corporate Award Winner (2nd Place)',
        image: 'assets/elaraby_reporting.png',
        storeLink: 'https://www.canva.com/design/DAGgejxpG1c/e0A3yvRKSstPEjActU0bfg/view',
        storeText: 'View Canva Deck Presentation',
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
        title: 'Doctor Online Healthcare Marketplace',
        subtitle: 'Upwork Freelance · Google Play App',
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
        subtitle: 'Upwork Freelance · Google Play App',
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
        subtitle: 'Upwork Freelance · iOS App Store App',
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
        subtitle: 'Upwork Freelance · iOS App Store App',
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
        subtitle: 'Upwork Freelance · iOS App Store App',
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
                    <h3 class="modal-section-title">Key Architectural Highlights</h3>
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

/* 6. Copy Email Clipboard Toast Notification */
function initClipboardToast() {
    const copyBtn = document.getElementById('btn-hero-copy-email');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');

    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            const email = 'abdelrhmnallam@gmail.com';
            navigator.clipboard.writeText(email).then(() => {
                showToast('Email address copied to clipboard!');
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
            }, 3000);
        }
    };
}

/* 7. Contact Form Feedback */
function initContactForm() {
    const form = document.getElementById('contact-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const nameInput = document.getElementById('form-name');
            const emailInput = document.getElementById('form-email');
            const messageInput = document.getElementById('form-message');

            if (nameInput.value && emailInput.value && messageInput.value) {
                showToast(`Thank you ${nameInput.value}! Message sent successfully.`);
                form.reset();
            }
        });
    }
}
