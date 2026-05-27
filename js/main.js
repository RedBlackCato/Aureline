/* ─── Aureline — main.js ─────────────────────────────────── */

// ── 1. Header scroll shadow ───────────────────────────────────
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 30);
}, { passive: true });

// ── 2. Burger menu ───────────────────────────────────────────
const burger = document.getElementById('burger');
const nav    = document.getElementById('mainNav');

burger?.addEventListener('click', () => {
    nav.classList.toggle('open');
    const spans = burger.querySelectorAll('span');
    const isOpen = nav.classList.contains('open');
    spans[0].style.transform = isOpen ? 'rotate(45deg) translate(5px,5px)' : '';
    spans[1].style.opacity   = isOpen ? '0' : '1';
    spans[2].style.transform = isOpen ? 'rotate(-45deg) translate(5px,-5px)' : '';
});

nav?.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        nav.classList.remove('open');
        burger.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = '1'; });
    });
});

// ── 3. Scroll Reveal ─────────────────────────────────────────
const reveals = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            const siblings = Array.from(entry.target.parentElement.querySelectorAll('.reveal'));
            const idx = siblings.indexOf(entry.target);
            entry.target.style.transitionDelay = `${idx * 0.08}s`;
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.12 });

reveals.forEach(el => revealObserver.observe(el));

// ── 4. Active nav link on scroll ────────────────────────────
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');

const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            navLinks.forEach(link => link.classList.remove('active'));
            const active = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
            active?.classList.add('active');
        }
    });
}, { rootMargin: '-40% 0px -50% 0px' });

sections.forEach(s => sectionObserver.observe(s));

// ── 5. Phone field — digits only, auto-format +38 (xxx) xxx-xx-xx
const phoneInput = document.querySelector('input[type="tel"]');

if (phoneInput) {
    phoneInput.addEventListener('keydown', (e) => {
        const allowed = ['Backspace', 'Delete', 'Tab', 'ArrowLeft', 'ArrowRight', 'Home', 'End'];
        if (allowed.includes(e.key)) return;
        if (!/^\d$/.test(e.key)) e.preventDefault();
    });

    phoneInput.addEventListener('input', () => {
        let digits = phoneInput.value.replace(/\D/g, '');

        // Normalize: strip leading country code variants
        if (digits.startsWith('380'))     digits = digits.slice(2);
        else if (digits.startsWith('38')) digits = digits.slice(2);
        else if (digits.startsWith('0'))  digits = digits.slice(1);

        digits = digits.slice(0, 9); // max 9 digits after country code

        if (digits.length === 0) { phoneInput.value = ''; return; }

        let formatted = '+38 ';
        if      (digits.length <= 3) formatted += `(${digits}`;
        else if (digits.length <= 6) formatted += `(${digits.slice(0,3)}) ${digits.slice(3)}`;
        else if (digits.length <= 8) formatted += `(${digits.slice(0,3)}) ${digits.slice(3,6)}-${digits.slice(6)}`;
        else                         formatted += `(${digits.slice(0,3)}) ${digits.slice(3,6)}-${digits.slice(6,8)}-${digits.slice(8)}`;

        phoneInput.value = formatted;
    });

    phoneInput.addEventListener('click', () => {
        const min = 4; // length of "+38 "
        if ((phoneInput.value.startsWith('+38')) && phoneInput.selectionStart < min) {
            phoneInput.setSelectionRange(min, min);
        }
    });
}

// ── 6. Email validation — must have dot + TLD after @ ────────
const emailInput = document.querySelector('input[type="email"]');
let emailError = null;

function showEmailError(msg) {
    if (!emailError) {
        emailError = document.createElement('span');
        emailError.className = 'form-error';
        emailInput.parentElement.appendChild(emailError);
    }
    emailError.textContent = msg;
    emailInput.style.borderColor = '#e05252';
}

function clearEmailError() {
    if (emailError) emailError.textContent = '';
    emailInput.style.borderColor = '';
}

function validateEmail(val) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val.trim());
}

if (emailInput) {
    emailInput.addEventListener('blur', () => {
        const val = emailInput.value.trim();
        if (!val) { clearEmailError(); return; }
        if (!validateEmail(val)) {
            showEmailError('Перевірте адресу — має бути вигляд name@domain.com');
        } else {
            emailInput.style.borderColor = 'var(--gold)';
            clearEmailError();
        }
    });

    emailInput.addEventListener('input', clearEmailError);
}

// ── 7. Contact form submit ───────────────────────────────────
const form = document.getElementById('contactForm');

form?.addEventListener('submit', (e) => {
    e.preventDefault();

    if (emailInput && !validateEmail(emailInput.value)) {
        showEmailError('Перевірте адресу — має бути вигляд name@domain.com');
        emailInput.focus();
        return;
    }

    const btn = form.querySelector('.btn--primary');
    btn.textContent = 'Надіслано ✓';
    btn.style.backgroundColor = '#4caf7d';
    btn.style.borderColor     = '#4caf7d';
    btn.disabled = true;

    setTimeout(() => {
        btn.textContent = 'Надіслати';
        btn.style.backgroundColor = '';
        btn.style.borderColor     = '';
        btn.disabled = false;
        form.reset();
        clearEmailError();
    }, 3500);
});