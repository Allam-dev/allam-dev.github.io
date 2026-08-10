/* ─────────────────────────────────────────────────────────────────────────────
   PORTFOLIO LOGIC & INTERACTION ENGINE (portfolio.js)
   Skills Filtering, FormSubmit Contact AJAX, Copy Email & Toasts
   ───────────────────────────────────────────────────────────────────────────── */

document.addEventListener('DOMContentLoaded', () => {
    initSkillsFilter();
    initContactForm();
    initEmailCopyButtons();
    initMobileNav();
});

// Toast System
window.showToast = function(msg) {
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toast-message');
    if (toast && toastMsg) {
        toastMsg.textContent = msg;
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3200);
    }
};

function initSkillsFilter() {
    const skillPills = document.querySelectorAll('.skill-filter-pill');
    const skillCards = document.querySelectorAll('.skill-card');

    skillPills.forEach(pill => {
        pill.addEventListener('click', () => {
            const cat = pill.getAttribute('data-cat');

            skillPills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');

            skillCards.forEach(card => {
                const cardCat = card.getAttribute('data-cat');
                if (cat === 'all' || cardCat === cat) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });
}

function initContactForm() {
    const contactForm = document.getElementById('contact-form');
    const submitBtn = document.getElementById('btn-submit-contact');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const nameVal = document.getElementById('contact-name')?.value || '';
            const emailVal = document.getElementById('contact-email')?.value || '';
            const messageVal = document.getElementById('contact-message')?.value || '';

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> TRANSMITTING...';
            }

            fetch('https://formsubmit.co/ajax/abdelrhmnallam@gmail.com', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    name: nameVal,
                    email: emailVal,
                    message: messageVal,
                    _subject: `🚀 Portfolio Message from ${nameVal}`,
                    _template: 'table'
                })
            })
            .then(res => res.json())
            .then(() => {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> TRANSMIT SIGNAL NOW';
                }
                contactForm.reset();
                window.showToast('Signal transmitted successfully to abdelrhmnallam@gmail.com! 📡');
            })
            .catch(err => {
                console.error('Contact form submission error:', err);
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> TRANSMIT SIGNAL NOW';
                }
                window.showToast('Transmission failed. Please email abdelrhmnallam@gmail.com directly. ⚠️');
            });
        });
    }
}

function initEmailCopyButtons() {
    const copyEmailHandler = () => {
        navigator.clipboard.writeText('abdelrhmnallam@gmail.com').then(() => {
            window.showToast('Email copied to clipboard: abdelrhmnallam@gmail.com 📋');
        });
    };

    const copyBtns = document.querySelectorAll('.btn-copy-email');
    copyBtns.forEach(btn => btn.addEventListener('click', copyEmailHandler));
}

function initMobileNav() {
    const navToggle = document.getElementById('mobile-nav-toggle');
    const navLinks = document.getElementById('nav-links');

    if (navToggle && navLinks) {
        navToggle.addEventListener('click', () => {
            navLinks.classList.toggle('mobile-open');
        });

        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('mobile-open');
            });
        });
    }
}
