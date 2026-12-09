// ─────────────────────────────────────────────────────────────
// 자주 묻는 질문 챗봇 (사이트 안에서만 동작)
// - 답은 src/data.mjs 의 faq 목록에서 고릅니다 (문구 수정은 거기서)
// - 방문자가 입력한 글은 어디에도 보내지 않습니다. 통계에는 '어떤 주제를 눌렀는지'만 기록
// ─────────────────────────────────────────────────────────────
(function () {
  'use strict';
  var cfg = window.CB_FAQ;
  if (!cfg || !cfg.items || !cfg.items.length) return;
  var track = function (n, p) { if (window.cbTrack) window.cbTrack(n, p || {}); };

  var wrap = document.createElement('div');
  wrap.id = 'cb-chat';
  wrap.className = 'fixed bottom-4 right-4 md:bottom-6 md:right-6 z-[55] flex flex-col items-end gap-3';
  wrap.innerHTML =
    '<div id="cb-chat-panel" role="dialog" aria-label="Questions about Care Bridge" class="hidden w-[min(92vw,360px)] max-h-[70vh] flex-col bg-background-50 border border-foreground-950/10 rounded-2xl shadow-2xl overflow-hidden">' +
      '<div class="flex items-center justify-between px-5 py-4 bg-primary-700 text-background-50">' +
        '<div><p class="text-[14px] font-medium">Questions?</p><p class="text-[11px] text-background-100/80">Quick answers about our service</p></div>' +
        '<button type="button" id="cb-chat-close" aria-label="Close chat" class="w-8 h-8 flex items-center justify-center rounded-full hover:bg-background-50/15 cursor-pointer"><i class="ri-close-line text-lg"></i></button>' +
      '</div>' +
      '<div id="cb-chat-log" class="flex-1 overflow-y-auto px-4 py-4 space-y-3 text-[13px] leading-relaxed" aria-live="polite"></div>' +
      '<div id="cb-chat-chips" class="px-4 pb-3 flex flex-nowrap gap-2 overflow-x-auto"></div>' +
      '<form id="cb-chat-form" class="flex items-center gap-2 border-t border-foreground-950/10 px-3 py-3">' +
        '<label for="cb-chat-input" class="sr-only">Type a question</label>' +
        '<input id="cb-chat-input" type="text" maxlength="200" autocomplete="off" placeholder="Type a question…" class="flex-1 min-w-0 px-3 py-2 bg-background-100 border border-foreground-950/10 rounded-full text-[13px] focus:outline-none focus:border-primary-500">' +
        '<button type="submit" aria-label="Send question" class="w-9 h-9 shrink-0 flex items-center justify-center rounded-full bg-primary-700 text-background-50 hover:bg-primary-800 cursor-pointer"><i class="ri-send-plane-2-line"></i></button>' +
      '</form>' +
    '</div>' +
    '<button type="button" id="cb-chat-open" aria-expanded="false" aria-controls="cb-chat-panel" aria-label="Questions? Open chat" class="inline-flex items-center gap-2 p-3.5 sm:px-5 rounded-full bg-primary-700 text-background-50 text-[12px] tracking-[0.12em] uppercase shadow-xl hover:bg-primary-800 transition-colors cursor-pointer"><i class="ri-chat-3-line text-xl sm:text-base"></i><span class="hidden sm:inline">Questions?</span></button>';
  document.body.appendChild(wrap);

  var panel = document.getElementById('cb-chat-panel');
  var openBtn = document.getElementById('cb-chat-open');
  var log = document.getElementById('cb-chat-log');
  var chips = document.getElementById('cb-chat-chips');
  var input = document.getElementById('cb-chat-input');
  var greeted = false;

  var bubble = function (text, who) {
    var d = document.createElement('div');
    d.className = who === 'me'
      ? 'ml-auto max-w-[85%] w-fit px-4 py-2.5 rounded-2xl rounded-br-sm bg-primary-700 text-background-50'
      : 'max-w-[90%] w-fit px-4 py-2.5 rounded-2xl rounded-bl-sm bg-background-200/70 text-foreground-900';
    d.setAttribute('data-chat-msg', who);
    d.textContent = text;
    log.appendChild(d);
    return d;
  };
  var formLink = function () {
    var a = document.createElement('a');
    a.href = cfg.form;
    a.setAttribute('data-chat-form-link', '');
    a.className = 'inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-700 text-background-50 text-[11px] tracking-[0.14em] uppercase hover:bg-primary-800 cursor-pointer';
    a.innerHTML = 'Request a nurse<i class="ri-arrow-right-line"></i>';
    a.addEventListener('click', function () { setOpen(false); });
    var row = document.createElement('div'); row.appendChild(a); log.appendChild(row);
  };
  var answer = function (item) {
    bubble(item ? item.a : cfg.fallback, 'bot');
    if (!item || item.action === 'form') formLink();
    log.scrollTop = log.scrollHeight;
  };
  var match = function (text) {
    var t = text.toLowerCase(), best = null, score = 0;
    cfg.items.forEach(function (it) {
      var s = 0;
      it.keys.forEach(function (k) { if (t.indexOf(k.toLowerCase()) !== -1) s += k.length; });
      if (s > score) { score = s; best = it; }
    });
    return best;
  };

  cfg.items.forEach(function (it) {
    var c = document.createElement('button');
    c.type = 'button';
    c.setAttribute('data-chat-chip', it.id);
    c.className = 'shrink-0 whitespace-nowrap px-3 py-1.5 rounded-full border border-primary-600/40 text-[12px] text-primary-700 bg-background-50 hover:bg-primary-50 cursor-pointer';
    c.textContent = it.q;
    c.addEventListener('click', function () {
      bubble(it.q, 'me'); answer(it);
      track('chat_question', { topic: it.id, via: 'button' });
    });
    chips.appendChild(c);
  });

  var setOpen = function (open) {
    panel.classList.toggle('hidden', !open);
    panel.classList.toggle('flex', open);
    openBtn.setAttribute('aria-expanded', String(open));
    openBtn.classList.toggle('hidden', open);
    if (open) {
      if (!greeted) { greeted = true; bubble('Hi! Pick a question below or type your own.', 'bot'); }
      track('chat_open', {});
      setTimeout(function () { input.focus(); }, 50);
    }
  };
  openBtn.addEventListener('click', function () { setOpen(true); });
  document.getElementById('cb-chat-close').addEventListener('click', function () { setOpen(false); });
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.classList.contains('hidden')) setOpen(false); });

  document.getElementById('cb-chat-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var text = input.value.trim();
    if (!text) return;
    input.value = '';
    bubble(text, 'me');
    var hit = match(text);
    answer(hit);
    // 입력한 글은 보내지 않고, 어떤 주제로 답했는지만 기록
    track('chat_question', { topic: hit ? hit.id : 'unmatched', via: 'typed' });
  });
})();
