// 정적 페이지 생성기: node src/build.mjs → docs/ 폴더에 HTML 생성
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { images, price, whyUs, pledges, journey, services, redirects, visitTypes, nhisOptions, languages, faq, faqFallback } from './data.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs');
// 파일 내용이 바뀌면 ?v= 값도 바뀌어서, 방문자 브라우저가 예전 파일을 쓰지 않게 함
const ver = (rel) => { const p = join(root, rel); return existsSync(p) ? createHash('md5').update(readFileSync(p)).digest('hex').slice(0, 8) : '0'; };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// b = 사이트 루트까지의 상대경로 ('./', '../', '../../')
const home = (b, hash = '') => (b === './' ? (hash || './') : `${b}${hash}`);

const eyebrow = (text, { light = false, center = false } = {}) => `
<div class="flex items-center gap-3 ${center ? 'justify-center' : ''}"><span class="h-px w-8 ${light ? 'bg-background-50/50' : 'bg-foreground-400/60'}"></span><span class="text-[10px] md:text-[11px] uppercase tracking-[0.3em] font-label ${light ? 'text-background-100' : 'text-foreground-600'}">${esc(text)}</span></div>`;

const pledgeStrip = (extra = '') => `<ul class="${extra} flex flex-wrap items-center gap-x-6 gap-y-3 text-[10px] md:text-[11px] tracking-[0.18em] uppercase text-foreground-700 font-label">${pledges.map((p) => `<li class="inline-flex items-center gap-2"><i class="ri-checkbox-circle-line text-base text-primary-600"></i>${esc(p)}</li>`).join('')}</ul>`;

const header = (b) => {
  const navCls = 'text-[13px] tracking-[0.12em] uppercase text-foreground-700 hover:text-primary-600 transition-colors whitespace-nowrap cursor-pointer';
  const mobCls = 'text-sm tracking-[0.12em] uppercase text-foreground-800 hover:text-primary-600 transition-colors cursor-pointer';
  const links = [
    ['Our services', `${b}services/`],
    ['How it works', home(b, '#journey')],
    ['Pricing', home(b, '#pricing')],
  ];
  return `
<header id="site-header" class="fixed top-0 left-0 right-0 z-50 transition-all duration-500 bg-background-50/80 backdrop-blur-sm border-b border-transparent">
  <div class="w-full px-5 md:px-10">
    <div class="flex items-center justify-between h-[72px] md:h-20">
      <a id="logo-home" class="flex items-center gap-3 md:gap-4 cursor-pointer" href="${b === './' ? './' : b}" aria-label="Care Bridge — home">
        <img alt="Care Bridge" class="h-7 md:h-9 w-auto" src="${b}assets/logo.svg" width="1910" height="360">
        <span class="hidden sm:block pl-3 md:pl-4 border-l border-foreground-950/15 text-[9px] md:text-[10px] leading-tight tracking-[0.28em] text-foreground-500 uppercase font-label">Nurse<br>Accompaniment</span>
      </a>
      <nav class="hidden lg:flex items-center gap-9">
        <div class="relative group" id="services-menu">
          <a href="${b}services/" class="${navCls} inline-flex items-center gap-1" aria-haspopup="true">Our services<i class="ri-arrow-down-s-line text-base transition-transform duration-300 group-hover:rotate-180 group-focus-within:rotate-180"></i></a>
          <div class="absolute left-1/2 -translate-x-1/2 top-full pt-4 invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:visible group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-200">
            <ul role="menu" class="w-72 bg-background-50 border border-foreground-950/10 shadow-xl rounded-lg py-2">
              ${services.map((s) => `<li role="none"><a role="menuitem" href="${b}services/${s.slug}/" class="flex items-baseline gap-3 px-5 py-3 text-[14px] text-foreground-800 hover:bg-background-200/70 hover:text-primary-700 transition-colors cursor-pointer"><span class="font-heading text-accent-700 text-sm">${s.number}</span>${esc(s.title)}</a></li>`).join('')}
              <li role="none" class="mt-1 pt-1 border-t border-foreground-950/10"><a role="menuitem" href="${b}services/" class="block px-5 py-3 text-[11px] tracking-[0.18em] uppercase text-foreground-500 hover:text-primary-700 transition-colors cursor-pointer">All services →</a></li>
            </ul>
          </div>
        </div>
        ${links.slice(1).map(([n, h]) => `<a href="${h}" class="${navCls}">${n}</a>`).join('')}
        <a href="${home(b, '#consultation')}" class="ml-2 px-6 py-3 bg-primary-700 text-background-50 text-[12px] tracking-[0.16em] uppercase rounded-full hover:bg-primary-800 transition-colors whitespace-nowrap cursor-pointer">Request a nurse</a>
      </nav>
      <button id="menu-toggle" type="button" aria-label="Toggle navigation menu" aria-expanded="false" class="lg:hidden w-10 h-10 flex items-center justify-center text-foreground-900 cursor-pointer"><i class="text-2xl ri-menu-line"></i></button>
    </div>
  </div>
  <div id="mobile-menu" class="lg:hidden overflow-hidden transition-all duration-300 bg-background-50 border-t max-h-0 opacity-0 border-transparent">
    <div class="px-6 py-6 flex flex-col gap-5">
      <a href="${b}services/" class="${mobCls}">Our services</a>
      <div class="-mt-2 pl-4 border-l border-foreground-950/15 flex flex-col gap-3">${services.map((s) => `<a href="${b}services/${s.slug}/" class="text-[14px] text-foreground-700 hover:text-primary-600 transition-colors cursor-pointer">${esc(s.title)}</a>`).join('')}</div>
      ${links.slice(1).map(([n, h]) => `<a href="${h}" class="${mobCls}">${n}</a>`).join('')}
      <a href="${home(b, '#consultation')}" class="mt-1 px-6 py-3 bg-primary-700 text-background-50 text-xs tracking-[0.16em] uppercase rounded-full text-center hover:bg-primary-800 transition-colors whitespace-nowrap cursor-pointer">Request a nurse</a>
    </div>
  </div>
</header>`;
};

const footer = (b) => {
  const li = (n, h) => `<li><a class="text-[13px] text-background-200 hover:text-background-50 transition-colors cursor-pointer" href="${h}">${n}</a></li>`;
  return `
<footer class="bg-foreground-950 text-background-100">
  <div class="mx-auto max-w-shell px-5 md:px-10 pt-14 md:pt-16 pb-8">
    <div class="grid md:grid-cols-12 gap-10 md:gap-8">
      <div class="md:col-span-6">
        <div class="flex items-center gap-4">
          <img alt="Care Bridge" class="h-8 w-auto" src="${b}assets/logo-light.svg" width="1910" height="360">
          <span class="pl-4 border-l border-background-50/20 text-[9px] leading-tight tracking-[0.28em] uppercase text-background-400">Multilingual nurse<br>accompaniment</span>
        </div>
        <p class="mt-6 max-w-md font-heading text-xl md:text-2xl leading-snug text-background-100">For foreign residents in Korea facing surgery, cancer care or detailed tests.</p>
        <p class="mt-5 text-[11px] tracking-[0.2em] uppercase text-background-400">Seoul, Republic of Korea</p>
      </div>
      <div class="md:col-span-3">
        <h4 class="text-[10px] tracking-[0.28em] uppercase text-background-400 font-label"><a class="cursor-pointer hover:text-background-50 transition-colors" href="${b}services/">Services</a></h4>
        <ul class="mt-5 space-y-3">${services.map((s) => li(s.title, `${b}services/${s.slug}/`)).join('')}</ul>
      </div>
      <div class="md:col-span-3">
        <h4 class="text-[10px] tracking-[0.28em] uppercase text-background-400 font-label"><a class="cursor-pointer hover:text-background-50 transition-colors" href="${home(b, '#consultation')}">Enquiries</a></h4>
        <ul class="mt-5 space-y-3">${li('Our services', `${b}services/`)}${li('How it works', home(b, '#journey'))}${li('Pricing', home(b, '#pricing'))}${li('Request a nurse', home(b, '#consultation'))}</ul>
        <p class="mt-5 text-[12px] leading-relaxed text-background-400">Requests are reviewed privately, one at a time.</p>
      </div>
    </div>
    <div class="mt-12 pt-7 border-t border-background-50/15">
      <p class="max-w-3xl text-[11px] leading-relaxed text-background-400">Care Bridge coordinates non-clinical support. Diagnosis, treatment and medical decisions remain with licensed healthcare providers. Services are subject to availability. We use Google Analytics to understand how visitors use this site; the details you send in an enquiry are never shared with it. The question helper answers from a fixed list and does not send what you type anywhere.</p>
      <div class="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <p class="text-[11px] tracking-[0.1em] text-background-400">© 2026 Care Bridge. Seoul, Republic of Korea.</p>
        <p class="text-[10px] tracking-[0.22em] uppercase text-background-500">0% hospital commission · Price shown upfront</p>
      </div>
    </div>
  </div>
</footer>`;
};

const page = ({ b, title, description, body }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<link rel="icon" type="image/svg+xml" href="${b}assets/favicon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400;1,500&family=Jost:wght@300;400;500;600&display=swap">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/remixicon@4.0.0/fonts/remixicon.css">
<link rel="stylesheet" href="${b}assets/styles.css?v=${ver('assets/styles.css')}">
</head>
<body>
<div class="min-h-screen bg-background-50 font-body">
${header(b)}
<main>
${body}
</main>
${footer(b)}
</div>
<script src="${b}assets/config.js?v=${ver('assets/config.js')}"></script>
<script src="${b}assets/analytics.js?v=${ver('assets/analytics.js')}"></script>
<script src="${b}assets/site.js?v=${ver('assets/site.js')}"></script>
<script>window.CB_FAQ = ${JSON.stringify({ items: faq, fallback: faqFallback, form: home(b, '#consultation') })};</script>
<script src="${b}assets/chat.js?v=${ver('assets/chat.js')}"></script>
</body>
</html>
`;

// ───────────────────────── 홈 ─────────────────────────
const inputCls = 'mt-2 w-full box-border px-4 py-3 bg-background-50 border border-foreground-950/15 text-sm text-foreground-900 placeholder:text-foreground-400 focus:outline-none focus:border-primary-500';
const labelCls = 'block text-[11px] tracking-[0.14em] uppercase text-foreground-600';

const radio = (name, opts, idp) => opts.map((o, i) => `<label for="${idp}-${i}" class="flex items-center gap-3 px-4 py-3 border border-foreground-950/15 bg-background-50 text-[13px] leading-snug text-foreground-800 cursor-pointer hover:border-primary-500 has-[:checked]:border-primary-600 has-[:checked]:bg-primary-50"><input id="${idp}-${i}" type="radio" name="${name}" value="${esc(o)}" class="h-4 w-4 shrink-0 accent-primary-700 cursor-pointer"><span>${esc(o)}</span></label>`).join('');

const homeBody = (b) => `
<section id="top" class="relative bg-background-50 pt-[72px] md:pt-20">
  <div class="mx-auto max-w-shell px-4 md:px-8 pt-4 md:pt-6">
    <div class="relative overflow-hidden rounded-[24px] md:rounded-[36px] border border-foreground-950/10 bg-gradient-to-br from-primary-100 via-background-100 to-accent-100">
      <div class="grid lg:grid-cols-2 items-stretch">
        <div class="px-6 py-10 md:px-10 md:py-14 lg:px-14 lg:py-16 flex flex-col justify-center">
          <span class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-background-50/80 border border-foreground-950/10 backdrop-blur-sm text-[9px] md:text-[10px] tracking-[0.2em] uppercase text-foreground-700 w-fit"><span class="w-1.5 h-1.5 rounded-full bg-primary-500"></span>For foreign residents with Korean National Health Insurance</span>
          <h1 class="mt-6 md:mt-8 font-heading text-[2.2rem] leading-[1.08] sm:text-[44px] lg:text-[48px] xl:text-[54px] tracking-[-0.01em] text-foreground-950">Surgery or cancer care in Korea?<br><span class="italic text-primary-700">A nurse who speaks your language, by your side.</span></h1>
          <p class="mt-6 max-w-[30rem] text-[14px] md:text-[15px] leading-[1.85] text-foreground-700">When the visit is too important to get wrong, we help you choose the right hospital, a licensed multilingual nurse goes with you, and we handle the documents and insurance claims afterwards. Your National Health Insurance applies as usual.</p>
          <div class="mt-7 inline-flex flex-wrap items-baseline gap-x-3 gap-y-1 px-5 py-4 bg-background-50/85 border border-foreground-950/10 rounded-2xl w-fit"><span class="font-heading text-3xl md:text-4xl text-foreground-950">${price.hourly}</span><span class="text-[13px] text-foreground-700">${price.hourlyLabel}</span><span class="text-[12px] text-foreground-500">· ${price.example} ${price.exampleLabel}</span></div>
          <div class="mt-7 flex flex-col sm:flex-row gap-3 sm:gap-4">
            <a href="#consultation" class="group inline-flex items-center justify-center gap-3 px-7 py-4 bg-primary-700 text-background-50 text-[11px] tracking-[0.18em] uppercase rounded-full hover:bg-primary-800 transition-colors whitespace-nowrap cursor-pointer">Request a nurse<i class="ri-arrow-right-line transition-transform group-hover:translate-x-1"></i></a>
            <a href="${b}services/" class="inline-flex items-center justify-center gap-3 px-7 py-4 bg-background-50/70 border border-foreground-950/20 text-foreground-900 text-[11px] tracking-[0.18em] uppercase rounded-full hover:bg-background-50 transition-colors whitespace-nowrap cursor-pointer">Our services<i class="ri-arrow-right-line"></i></a>
          </div>
        </div>
        <div class="relative w-full h-[300px] sm:h-[400px] lg:h-auto lg:min-h-[560px]">
          <img alt="A nurse waiting beside a patient in a hospital waiting room" title="Care Bridge multilingual nurse accompaniment Seoul" class="absolute inset-0 w-full h-full object-cover object-top" src="${images.hero}">
          <div class="absolute inset-0 bg-gradient-to-t from-foreground-950/40 via-transparent to-transparent lg:bg-gradient-to-r lg:from-primary-100/70 lg:via-transparent lg:to-transparent"></div>
        </div>
      </div>
    </div>
  </div>
</section>

<section id="services" class="bg-background-100 border-t border-foreground-950/10">
  <div class="mx-auto max-w-shell px-5 md:px-10 py-16 md:py-24">
    <div class="grid lg:grid-cols-12 gap-8 lg:gap-16 items-end">
      <div class="lg:col-span-7">${eyebrow('What we do')}<h2 class="mt-6 font-heading text-[2.1rem] leading-[1.12] sm:text-4xl lg:text-[52px] text-foreground-950">Before, during and after<br><span class="italic text-primary-700">the visit that matters.</span></h2></div>
      <div class="lg:col-span-5"><a href="${b}services/" class="group inline-flex items-center gap-2 text-[10px] tracking-[0.22em] uppercase text-foreground-700 hover:text-primary-700 transition-colors whitespace-nowrap cursor-pointer">See what each service includes<i class="ri-arrow-right-line transition-transform group-hover:translate-x-1"></i></a></div>
    </div>
    <div class="mt-12 md:mt-14 grid grid-cols-1 md:grid-cols-3 gap-px bg-foreground-950/10 border border-foreground-950/10">
      ${services.map((s) => `<a href="${b}services/${s.slug}/" class="group bg-background-50 p-6 md:p-8 flex flex-col transition-colors duration-300 hover:bg-background-200/60 cursor-pointer"><span class="font-heading text-2xl text-accent-700">${s.number}</span><h3 class="mt-6 font-heading text-[26px] leading-tight text-foreground-950">${esc(s.title)}</h3><p class="mt-4 text-[14px] leading-[1.8] text-foreground-600 flex-1">${esc(s.summary)}</p><span class="mt-7 pt-5 border-t border-foreground-950/10 inline-flex items-center justify-between gap-4 text-[10px] tracking-[0.18em] uppercase text-foreground-600 group-hover:text-primary-700">Details<i class="ri-arrow-right-up-line text-lg"></i></span></a>`).join('')}
    </div>
  </div>
</section>

<section id="why" class="bg-background-50 border-t border-foreground-950/10">
  <div class="mx-auto max-w-shell px-5 md:px-10 py-16 md:py-24">
    ${eyebrow('Why Care Bridge?')}
    <div class="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
      ${whyUs.map((w) => `<div><span class="w-11 h-11 flex items-center justify-center rounded-full bg-primary-50 text-primary-700"><i class="${w.icon} text-lg"></i></span><h3 class="mt-6 font-heading text-[24px] leading-tight text-foreground-950">${esc(w.title)}</h3><p class="mt-3 text-[14px] leading-[1.8] text-foreground-600">${esc(w.text)}</p></div>`).join('')}
    </div>
    ${pledgeStrip('mt-10')}
  </div>
</section>

<section id="journey" class="relative bg-foreground-950 text-background-50">
  <div class="relative mx-auto max-w-shell px-5 md:px-10 py-16 md:py-20">
    <div class="text-center">
      ${eyebrow('How it works', { light: true, center: true })}
      <h2 class="mt-5 font-heading text-[2rem] leading-[1.15] sm:text-4xl lg:text-[44px] text-background-50">One person to contact. <span class="italic text-accent-300">Four simple steps.</span></h2>
    </div>
    <div class="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
      ${journey.map((j) => `<div class="rounded-[18px] border border-background-50/15 bg-background-50/[0.04] p-6"><div class="flex items-center justify-between"><span class="w-10 h-10 flex items-center justify-center rounded-full bg-accent-300/15 text-accent-200"><i class="${j.icon} text-lg"></i></span><span class="font-heading text-lg tracking-[0.14em] text-accent-300">${j.number}</span></div><h3 class="mt-5 font-heading text-2xl leading-tight text-background-50">${esc(j.title)}</h3><p class="mt-2 text-[13px] leading-[1.75] text-background-200/85">${esc(j.text)}</p></div>`).join('')}
    </div>
  </div>
</section>

<section id="pricing" class="bg-background-50 border-t border-foreground-950/10">
  <div class="mx-auto max-w-shell px-5 md:px-10 py-16 md:py-20">
    <div class="grid lg:grid-cols-12 gap-8 lg:gap-16 items-center">
      <div class="lg:col-span-5">${eyebrow('Pricing')}<h2 class="mt-6 font-heading text-[2rem] leading-[1.12] sm:text-4xl lg:text-[46px] text-foreground-950">One clear price.<br><span class="italic text-primary-700">Shown before you book.</span></h2><p class="mt-5 text-[14px] leading-[1.85] text-foreground-600">The hospital bill is the same as for any Korean patient, with your National Health Insurance applied. Our fee is separate and agreed with you first.</p></div>
      <div class="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-px bg-foreground-950/10 border border-foreground-950/10">
        <div class="bg-background-50 p-6"><p class="text-[10px] tracking-[0.2em] uppercase text-foreground-500 font-label">Nurse accompaniment</p><p class="mt-3 font-heading text-3xl text-foreground-950">${price.hourly}</p><p class="mt-1 text-[13px] text-foreground-600">${price.hourlyLabel}</p></div>
        <div class="bg-background-50 p-6"><p class="text-[10px] tracking-[0.2em] uppercase text-foreground-500 font-label">Typical visit</p><p class="mt-3 font-heading text-3xl text-foreground-950">${price.example}</p><p class="mt-1 text-[13px] text-foreground-600">${price.exampleLabel}</p></div>
        <div class="bg-background-50 p-6"><p class="text-[10px] tracking-[0.2em] uppercase text-foreground-500 font-label">Documents & claims</p><p class="mt-3 font-heading text-3xl text-foreground-950">${price.documents}</p><p class="mt-1 text-[13px] text-foreground-600">${price.documentsLabel}</p></div>
      </div>
    </div>
  </div>
</section>

<section id="consultation" class="bg-background-100 border-t border-foreground-950/10">
  <div class="mx-auto max-w-shell px-5 md:px-10 py-16 md:py-24">
    <div class="grid lg:grid-cols-12 gap-10 lg:gap-16 items-start">
      <div class="lg:col-span-5">
        ${eyebrow('Request a nurse')}
        <h2 class="mt-6 font-heading text-[2.1rem] leading-[1.12] sm:text-4xl lg:text-[48px] text-foreground-950">Four short fields.<br><span class="italic text-primary-700">We do the rest.</span></h2>
        <p class="mt-6 max-w-md text-[15px] leading-[1.9] text-foreground-600">Tell us who you are, how to reach you and when your visit is. We will reply within 12 hours with a suggested plan and the price. Nothing is booked until you agree.</p>
        <div class="mt-8 px-5 py-4 bg-background-50 border border-foreground-950/10 w-fit"><span class="font-heading text-2xl text-foreground-950">${price.hourly}</span> <span class="text-[13px] text-foreground-600">${price.hourlyLabel} · 0% hospital commission</span></div>
        <p class="mt-6 text-[12px] leading-relaxed text-foreground-500">Non-clinical support only. Diagnosis and treatment remain with licensed healthcare providers.</p>
      </div>
      <div class="lg:col-span-7">
        <div class="bg-background-50 border border-foreground-950/10 p-6 md:p-9">
          <p class="text-[10px] tracking-[0.28em] uppercase text-foreground-500 font-label">Nurse accompaniment request</p>
          <div id="form-success" class="mt-6 hidden">
            <span class="inline-flex w-11 h-11 items-center justify-center rounded-full bg-primary-100 text-primary-700"><i class="ri-check-line text-xl"></i></span>
            <h3 class="mt-5 font-heading text-2xl text-foreground-950">Thank you. We have your request.</h3>
            <p class="mt-3 text-[14px] leading-[1.85] text-foreground-600">We will reply within 12 hours with a suggested plan and the price.</p>
            <button type="button" id="form-again" class="mt-6 px-5 py-3 border border-foreground-950/20 text-[11px] tracking-[0.16em] uppercase text-foreground-800 hover:bg-background-100 transition-colors whitespace-nowrap cursor-pointer">Send another request</button>
          </div>
          <form id="carebridge-consultation-form" class="mt-5" novalidate>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="min-w-0"><label for="cb-name" class="${labelCls}">Name</label><input id="cb-name" name="name" type="text" required autocomplete="name" placeholder="Your name" maxlength="100" class="${inputCls}"></div>
              <div class="min-w-0"><label for="cb-email" class="${labelCls}">Email</label><input id="cb-email" name="email" type="email" required autocomplete="email" placeholder="you@example.com" maxlength="150" class="${inputCls}"></div>
              <div class="min-w-0"><label for="cb-phone" class="${labelCls}">Phone</label><input id="cb-phone" name="phone" type="tel" required autocomplete="tel" inputmode="tel" placeholder="e.g. 010 1234 5678" maxlength="40" pattern="^\\+?[0-9\\(\\)\\-\\s\\.]{7,}$" title="Please enter a phone number, e.g. 010 1234 5678" class="${inputCls}"></div>
              <div class="min-w-0"><label for="cb-visit" class="${labelCls}">Visit date <span class="normal-case tracking-normal text-foreground-400">(approximate is fine)</span></label><input id="cb-visit" name="visit_date" type="date" required class="${inputCls} cursor-pointer"></div>
            </div>
            <details id="cb-more" class="mt-6 border-t border-foreground-950/10 pt-5 group">
              <summary class="flex items-center justify-between cursor-pointer list-none text-[12px] tracking-[0.12em] uppercase text-foreground-700"><span>Tell us more <span class="normal-case tracking-normal text-foreground-400">(optional)</span></span><i class="ri-add-line text-lg transition-transform group-open:rotate-45"></i></summary>
              <div class="mt-5 space-y-5">
                <fieldset class="min-w-0"><legend class="${labelCls}">What is the visit for?</legend><div class="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">${radio('service', visitTypes, 'cb-type')}</div></fieldset>
                <fieldset class="min-w-0"><legend class="${labelCls}">Korean National Health Insurance</legend><div class="mt-3 grid grid-cols-2 gap-2">${radio('nhis', nhisOptions, 'cb-nhis')}</div></fieldset>
                <fieldset class="min-w-0"><legend class="${labelCls}">Language</legend><div class="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">${radio('language', languages, 'cb-lang')}</div></fieldset>
                <div class="min-w-0"><label for="cb-message" class="${labelCls}">Anything else?</label><textarea id="cb-message" name="message" rows="3" maxlength="400" placeholder="Hospital, department or questions you already have." class="mt-2 w-full box-border px-4 py-3 bg-background-50 border border-foreground-950/15 text-sm leading-relaxed text-foreground-900 placeholder:text-foreground-400 focus:outline-none focus:border-primary-500 resize-none"></textarea></div>
              </div>
            </details>
            <div class="field-honeypot" aria-hidden="true"><label for="cb-website-alt">Company website</label><input id="cb-website-alt" name="contact_alt" type="text" tabindex="-1" autocomplete="off"></div>
            <p id="form-error" class="hidden mt-4 text-[12px] leading-relaxed text-primary-800 bg-primary-50 border border-primary-200 px-4 py-3"></p>
            <div class="mt-6 flex flex-col sm:flex-row sm:items-center gap-4">
              <button type="submit" id="form-submit" class="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-primary-700 text-background-50 text-[11px] tracking-[0.18em] uppercase hover:bg-primary-800 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"><span data-label>Send request</span><i data-arrow class="ri-arrow-right-line text-sm"></i></button>
              <p class="text-[11px] leading-relaxed text-foreground-500">${price.hourly} ${price.hourlyLabel}, confirmed with you before anything is booked. Your details are used only to reply.</p>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</section>`;

// ───────────────────────── 서비스 목록 ─────────────────────────
const servicesBody = (b) => `
<section class="bg-background-50 pt-[72px] md:pt-20 border-b border-foreground-950/10">
  <div class="mx-auto max-w-shell px-5 md:px-10 py-14 md:py-20 lg:py-24">
    ${eyebrow('Seoul · For foreign residents with Korean National Health Insurance')}
    <div class="mt-7 grid lg:grid-cols-12 gap-8 lg:gap-16 items-end">
      <div class="lg:col-span-7"><h1 class="font-heading text-[2.6rem] leading-[1.06] sm:text-6xl lg:text-[76px] text-foreground-950">Our services</h1></div>
      <div class="lg:col-span-5"><p class="text-[15px] leading-[1.9] text-foreground-600">For surgery, cancer care and detailed tests: the right hospital, a licensed nurse who speaks your language, and the paperwork afterwards. ${price.hourly} ${price.hourlyLabel}, shown before you book.</p></div>
    </div>
    <div class="mt-10 md:mt-12 pt-6 border-t border-foreground-950/10 flex flex-col md:flex-row md:items-center md:justify-between gap-4"><p class="font-heading text-xl md:text-2xl text-foreground-950">Why Care Bridge? <span class="italic text-primary-700">A nurse, on your side, price upfront.</span></p>${pledgeStrip()}</div>
  </div>
</section>
<section class="bg-background-50">
  <div class="mx-auto max-w-shell px-5 md:px-10 py-14 md:py-20">
    <div class="flex flex-col gap-14 md:gap-24">
      ${services.map((s, i) => `<article class="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
        <div class="relative w-full h-[280px] sm:h-[380px] lg:h-[460px] bg-background-200 ${i % 2 ? 'lg:order-2' : ''}"><img alt="${esc(s.title)}" title="Care Bridge ${esc(s.title)} Seoul" class="absolute inset-0 w-full h-full object-cover object-top" src="${s.image}"></div>
        <div class="${i % 2 ? 'lg:order-1' : ''}">
          <div class="flex items-baseline gap-4"><span class="font-heading text-2xl text-accent-700">${s.number}</span><span class="h-px flex-1 bg-foreground-950/15"></span></div>
          <h2 class="mt-5 font-heading text-[1.9rem] leading-[1.15] sm:text-4xl lg:text-[44px] text-foreground-950">${esc(s.title)}</h2>
          <p class="mt-4 text-[15px] leading-[1.9] text-foreground-600">${esc(s.summary)}</p>
          <ul class="mt-7 space-y-3">${s.inclusions.slice(0, 5).map((x) => `<li class="flex items-start gap-3 text-[14px] leading-relaxed text-foreground-700"><i class="ri-check-line text-primary-600 mt-0.5"></i><span>${esc(x)}</span></li>`).join('')}</ul>
          <a href="${b}services/${s.slug}/" class="group mt-8 inline-flex items-center gap-3 text-[11px] tracking-[0.2em] uppercase text-foreground-900 border-b border-foreground-950/30 pb-2 hover:border-primary-600 hover:text-primary-700 transition-colors whitespace-nowrap cursor-pointer">View service details<i class="ri-arrow-right-line transition-transform group-hover:translate-x-1"></i></a>
        </div>
      </article>`).join('')}
    </div>
    <div class="mt-16 md:mt-24 pt-10 md:pt-14 border-t border-foreground-950/10">
      <div class="grid lg:grid-cols-12 gap-8 lg:gap-16">
        <div class="lg:col-span-4">${eyebrow('Visits we accompany')}<h2 class="mt-5 font-heading text-[1.9rem] leading-[1.15] sm:text-4xl text-foreground-950">For the visits that matter most.</h2><p class="mt-4 text-[14px] leading-[1.85] text-foreground-600">Each service can be booked on its own or together, around the reason for your visit.</p></div>
        <ul class="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-px bg-foreground-950/10 border border-foreground-950/10 self-start">
          ${visitTypes.filter((t) => !/^Other/.test(t)).map((t) => `<li class="bg-background-50 px-5 py-4 flex items-start gap-3 text-[14px] leading-snug text-foreground-800"><i class="ri-check-line text-primary-600 mt-0.5"></i><span>${esc(t)}</span></li>`).join('')}<li class="bg-background-50 px-5 py-4 flex items-start gap-3 text-[14px] leading-snug text-foreground-500 italic"><i class="ri-add-line text-primary-600 mt-0.5 not-italic"></i><span>Something else? Just ask.</span></li>
        </ul>
      </div>
    </div>
    <div class="mt-16 md:mt-24 p-6 md:p-10 bg-background-100 border border-foreground-950/10">
      <div class="grid lg:grid-cols-12 gap-6 items-center">
        <div class="lg:col-span-8"><h2 class="font-heading text-2xl md:text-3xl leading-snug text-foreground-950">Have a serious visit coming up?</h2><p class="mt-3 max-w-2xl text-[14px] leading-[1.85] text-foreground-600">Send four short fields: name, email, phone and visit date. We reply within 12 hours with a plan and the price.</p></div>
        <div class="lg:col-span-4 lg:text-right"><a href="${b}#consultation" class="inline-flex items-center gap-3 px-7 py-4 bg-primary-700 text-background-50 text-[11px] tracking-[0.18em] uppercase rounded-full hover:bg-primary-800 transition-colors whitespace-nowrap cursor-pointer">Request a nurse<i class="ri-arrow-right-line"></i></a></div>
      </div>
    </div>
    <p class="mt-8 text-[12px] leading-relaxed text-foreground-500">Care Bridge coordinates non-clinical support. Diagnosis, treatment and medical decisions remain with licensed healthcare providers. Services are subject to availability. We use Google Analytics to understand how visitors use this site; the details you send in an enquiry are never shared with it.</p>
  </div>
</section>`;

// ───────────────────────── 서비스 상세 ─────────────────────────
const detailBody = (b, s) => `
<section class="bg-background-50 pt-[72px] md:pt-20">
  <div class="mx-auto max-w-shell px-5 md:px-10 py-10 md:py-14">
    <a href="${b}services/" class="inline-flex items-center gap-2 text-[10px] tracking-[0.22em] uppercase text-foreground-500 hover:text-primary-700 transition-colors whitespace-nowrap cursor-pointer"><i class="ri-arrow-left-line"></i>All services</a>
    <div class="mt-8 grid lg:grid-cols-12 gap-8 lg:gap-14 items-end">
      <div class="lg:col-span-7">${eyebrow(`Service ${s.number}`)}<h1 class="mt-6 font-heading text-[2.5rem] leading-[1.06] sm:text-5xl lg:text-[68px] text-foreground-950">${esc(s.title)}</h1></div>
      <div class="lg:col-span-5"><p class="font-heading text-xl md:text-2xl leading-snug text-primary-700 italic">${esc(s.tagline)}</p></div>
    </div>
  </div>
</section>
<section class="bg-background-50">
  <div class="mx-auto max-w-shell px-5 md:px-10"><div class="relative w-full h-[300px] sm:h-[420px] lg:h-[540px] bg-background-200"><img alt="${esc(s.title)}" title="Care Bridge ${esc(s.title)} Seoul" class="absolute inset-0 w-full h-full object-cover object-top" src="${s.image}"></div></div>
</section>
<section class="bg-background-50">
  <div class="mx-auto max-w-shell px-5 md:px-10 py-14 md:py-20">
    <div class="grid lg:grid-cols-12 gap-10 lg:gap-16">
      <div class="lg:col-span-7">
        <h2 class="font-heading text-[1.8rem] leading-snug sm:text-3xl text-foreground-950">What this looks like</h2>
        <p class="mt-5 text-[15px] leading-[2] text-foreground-600">${esc(s.intro)}</p>
        <div class="mt-10 md:mt-12">
          <p class="text-[10px] tracking-[0.28em] uppercase text-foreground-500 font-label">Included</p>
          <ul class="mt-5 divide-y divide-foreground-950/10 border-y border-foreground-950/10">${s.inclusions.map((x) => `<li class="flex items-start gap-4 py-4"><i class="ri-check-line text-primary-600 mt-0.5"></i><span class="text-[14px] leading-relaxed text-foreground-800">${esc(x)}</span></li>`).join('')}</ul>
        </div>
      </div>
      <aside class="lg:col-span-5">
        <div class="bg-background-100 border border-foreground-950/10 p-6 md:p-8">
          <p class="text-[10px] tracking-[0.28em] uppercase text-foreground-500 font-label">How it works</p>
          <div class="mt-5 space-y-6">${s.flow.map((f, i) => `<div class="flex gap-4"><span class="font-heading text-sm tracking-[0.16em] text-accent-700 mt-1">${String(i + 1).padStart(2, '0')}</span><div><h3 class="font-heading text-lg leading-snug text-foreground-950">${esc(f.title)}</h3><p class="mt-1.5 text-[13px] leading-[1.8] text-foreground-600">${esc(f.text)}</p></div></div>`).join('')}</div>
        </div>
        <div class="mt-6 bg-background-50 border border-foreground-950/10 p-6"><p class="text-[10px] tracking-[0.28em] uppercase text-foreground-500 font-label">Price</p><p class="mt-3"><span class="font-heading text-3xl text-foreground-950">${s.slug === 'documents-insurance' ? price.documents : price.hourly}</span> <span class="text-[13px] text-foreground-600">${s.slug === 'documents-insurance' ? price.documentsLabel : price.hourlyLabel}</span></p><p class="mt-2 text-[12px] leading-relaxed text-foreground-500">${s.slug === 'documents-insurance' ? 'Shown and agreed before we start.' : `${price.example} ${price.exampleLabel}. Shown and agreed before you book.`}</p></div>
        <div class="mt-6 p-5 border-l-2 border-primary-500 bg-primary-50/60"><p class="text-[12px] leading-[1.85] text-foreground-700">${esc(s.note)}</p></div>
        <a href="${b}#consultation" class="mt-6 inline-flex w-full items-center justify-center gap-3 px-7 py-4 bg-primary-700 text-background-50 text-[11px] tracking-[0.18em] uppercase hover:bg-primary-800 transition-colors whitespace-nowrap cursor-pointer">Request a nurse<i class="ri-arrow-right-line"></i></a>
      </aside>
    </div>
  </div>
</section>
<section class="bg-background-100 border-t border-foreground-950/10">
  <div class="mx-auto max-w-shell px-5 md:px-10 py-14 md:py-20">
    <div class="flex items-end justify-between gap-6"><h2 class="font-heading text-2xl md:text-[32px] text-foreground-950">Considered alongside</h2><a href="${b}services/" class="text-[10px] tracking-[0.22em] uppercase text-foreground-600 hover:text-primary-700 transition-colors whitespace-nowrap cursor-pointer">All services</a></div>
    <div class="mt-8 grid grid-cols-1 md:grid-cols-2 gap-px bg-foreground-950/10 border border-foreground-950/10">
      ${services.filter((o) => o.slug !== s.slug).map((o) => `<a href="${b}services/${o.slug}/" class="group bg-background-50 p-6 md:p-8 flex flex-col hover:bg-background-200/60 transition-colors cursor-pointer"><span class="font-heading text-xl text-accent-700">${o.number}</span><h3 class="mt-4 font-heading text-2xl leading-tight text-foreground-950">${esc(o.title)}</h3><p class="mt-3 text-[14px] leading-[1.85] text-foreground-600 flex-1">${esc(o.summary)}</p><span class="mt-6 inline-flex items-center gap-2 text-[10px] tracking-[0.2em] uppercase text-foreground-700">Details<i class="ri-arrow-right-line transition-transform group-hover:translate-x-1"></i></span></a>`).join('')}
    </div>
  </div>
</section>`;

// ───────────────────────── 쓰기 ─────────────────────────
const out = (rel, html) => { const p = join(root, rel); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, html); console.log('wrote', rel); };

out('index.html', page({ b: './', title: 'Care Bridge | Multilingual Nurse Accompaniment in Seoul, Korea', description: 'For foreign residents in Korea with National Health Insurance facing surgery, cancer care or detailed tests. Hospital matching, a licensed nurse who speaks your language, documents and insurance claims. ₩80,000 per hour.', body: homeBody('./') }));
out('services/index.html', page({ b: '../', title: 'Our services | Care Bridge Nurse Accompaniment, Seoul', description: 'Hospital matching and booking, nurse accompaniment in your language, and documents and insurance claims for foreign residents in Korea.', body: servicesBody('../') }));
for (const s of services) {
  out(`services/${s.slug}/index.html`, page({ b: '../../', title: `${s.title} | Care Bridge Nurse Accompaniment, Seoul`, description: s.summary, body: detailBody('../../', s) }));
}
// 예전 주소는 새 페이지로 자동 이동
for (const r of redirects) {
  out(`services/${r.from}/index.html`, `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Moved | Care Bridge</title><meta name="robots" content="noindex"><link rel="canonical" href="../${r.to}/"><meta http-equiv="refresh" content="0; url=../${r.to}/"></head><body><p><a href="../${r.to}/">This page has moved.</a></p></body></html>\n`);
}
writeFileSync(join(root, '.nojekyll'), '');
