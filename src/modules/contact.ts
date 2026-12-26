import { profile } from '../data/profile';
import { icons } from './icons';
import { showToast } from './toast';

function copyEmail(): void {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard
      .writeText(profile.email)
      .then(() => showToast('Email copied to clipboard'))
      .catch(() => fallbackCopy(profile.email));
    return;
  }
  fallbackCopy(profile.email);
}

function fallbackCopy(text: string): void {
  const input = document.createElement('textarea');
  input.value = text;
  input.setAttribute('readonly', '');
  input.style.position = 'fixed';
  input.style.opacity = '0';
  document.body.appendChild(input);
  input.select();
  try {
    document.execCommand('copy');
    showToast('Email copied to clipboard');
  } catch {
    showToast(text);
  }
  document.body.removeChild(input);
}

export function renderHeroSocials(): void {
  const container = document.getElementById('hero-socials');
  if (!container) return;

  const links = [
    { href: `mailto:${profile.email}`, label: 'Email', icon: icons.mail, external: false },
    { href: profile.whatsappUrl, label: 'WhatsApp', icon: icons.whatsapp, external: true },
    { href: profile.linkedinUrl, label: 'LinkedIn', icon: icons.linkedin, external: true },
    { href: profile.githubUrl, label: 'GitHub', icon: icons.github, external: true },
  ];

  const fragment = document.createDocumentFragment();
  links.forEach(({ href, label, icon, external }) => {
    const a = document.createElement('a');
    a.href = href;
    a.className = 'social-link';
    if (external) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
    a.innerHTML = `${icon}<span></span>`;
    const span = a.querySelector('span');
    if (span) span.textContent = label;
    fragment.appendChild(a);
  });

  container.replaceChildren(fragment);
}

export function renderContactChannels(): void {
  const container = document.getElementById('contact-channels');
  if (!container) return;

  const channels = [
    {
      label: 'Email',
      value: profile.email,
      href: `mailto:${profile.email}`,
      icon: icons.mail,
      external: false,
      copyable: true,
    },
    {
      label: 'WhatsApp',
      value: profile.phoneDisplay,
      href: profile.whatsappUrl,
      icon: icons.whatsapp,
      external: true,
      copyable: false,
    },
    {
      label: 'LinkedIn',
      value: 'linkedin.com/in/allam-dev',
      href: profile.linkedinUrl,
      icon: icons.linkedin,
      external: true,
      copyable: false,
    },
    {
      label: 'GitHub',
      value: 'github.com/allam-dev',
      href: profile.githubUrl,
      icon: icons.github,
      external: true,
      copyable: false,
    },
    {
      label: 'Location',
      value: profile.location,
      href: undefined,
      icon: icons.pin,
      external: false,
      copyable: false,
    },
  ];

  const fragment = document.createDocumentFragment();

  channels.forEach((channel) => {
    const row = document.createElement('div');
    row.className = 'channel-row';

    const content = channel.href ? document.createElement('a') : document.createElement('div');
    content.className = 'channel-link';
    if (content instanceof HTMLAnchorElement && channel.href) {
      content.href = channel.href;
      if (channel.external) {
        content.target = '_blank';
        content.rel = 'noopener noreferrer';
      }
    }

    const iconWrap = document.createElement('span');
    iconWrap.className = 'channel-icon';
    iconWrap.setAttribute('aria-hidden', 'true');
    iconWrap.innerHTML = channel.icon;

    const textWrap = document.createElement('span');
    textWrap.className = 'channel-text';

    const label = document.createElement('span');
    label.className = 'channel-label';
    label.textContent = channel.label;

    const value = document.createElement('span');
    value.className = 'channel-value';
    value.textContent = channel.value;

    textWrap.append(label, value);
    content.append(iconWrap, textWrap);
    row.appendChild(content);

    if (channel.copyable) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'copy-btn';
      btn.setAttribute('aria-label', 'Copy email address');
      btn.innerHTML = `${icons.copy}<span>Copy</span>`;
      btn.addEventListener('click', copyEmail);
      row.appendChild(btn);
    }

    fragment.appendChild(row);
  });

  container.replaceChildren(fragment);
}

export function initContactForm(): void {
  const form = document.getElementById('contact-form') as HTMLFormElement | null;
  const submitBtn = document.getElementById('contact-submit') as HTMLButtonElement | null;
  const statusEl = document.getElementById('form-status');

  if (!form || !submitBtn || !statusEl) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!form.checkValidity()) {
      statusEl.className = 'form-note error';
      statusEl.textContent = 'Please fill in your name, a valid email, and a message.';
      form.reportValidity();
      return;
    }

    const formData = new FormData(form);
    const name = String(formData.get('name') ?? '').trim();
    const email = String(formData.get('email') ?? '').trim();
    const message = String(formData.get('message') ?? '').trim();

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';
    statusEl.className = 'form-note';
    statusEl.textContent = '';

    try {
      const response = await fetch(profile.formEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          message,
          _subject: `Portfolio inquiry from ${name}`,
          _template: 'table',
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      form.reset();
      statusEl.className = 'form-note success';
      statusEl.textContent = 'Message sent. I will get back to you soon.';
      showToast('Message sent successfully');
    } catch {
      statusEl.className = 'form-note error';
      statusEl.textContent = `Could not send right now. Please email ${profile.email} directly.`;
      showToast('Failed to send message');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Message';
    }
  });
}
