(function () {
  'use strict';

  if (window.CADRO_SALES_CHAT) return;
  window.CADRO_SALES_CHAT = true;

  var apiBase = window.CADRO_CONFIG && window.CADRO_CONFIG.api && window.CADRO_CONFIG.api.baseUrl
    ? window.CADRO_CONFIG.api.baseUrl.replace(/\/$/, '')
    : 'https://api.cadro.io';
  var endpoint = apiBase + '/api/v1/public/sales-chat';
  var sessionKey = 'cadro_sales_chat_session';
  var idleTimeout = 60 * 1000;
  var idleTimer = null;
  var sessionId = localStorage.getItem(sessionKey) || (window.crypto && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()));
  localStorage.setItem(sessionKey, sessionId);
  var history = [];

  var style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = (document.currentScript && document.currentScript.src ? document.currentScript.src.replace(/sales-chat\.js(?:\?.*)?$/, 'sales-chat.css') : './sales-chat.css');
  document.head.appendChild(style);

  var root = document.createElement('div');
  root.className = 'sales-chat is-collapsed';
  root.innerHTML = '<button class="sales-chat-launcher" type="button" aria-label="CADRO Asistan" aria-expanded="false" aria-controls="sales-chat-dialog"><span class="sales-chat-launcher-text">CADRO\'ya sorun</span></button>' +
    '<section class="sales-chat-dialog" id="sales-chat-dialog" role="dialog" aria-modal="false" aria-labelledby="sales-chat-title" hidden>' +
    '<header class="sales-chat-header"><div><strong id="sales-chat-title">CADRO Asistan</strong><span>Ürün ve demo sorularınızı yanıtlarım.</span></div><button class="sales-chat-close" type="button" aria-label="Sohbeti kapat">×</button></header>' +
    '<div class="sales-chat-messages" aria-live="polite"></div>' +
    '<div class="sales-chat-quick"><button type="button" data-message="CADRO puantaj ve QR yoklama hakkında ne sağlar?">Puantaj ve QR</button><button type="button" data-message="Fiyatlandırma hakkında bilgi verebilir misiniz?">Fiyatlar</button><button type="button" data-message="Demo nasıl planlanır?">Demo</button></div>' +
    '<form class="sales-chat-form"><label class="sales-chat-label" for="sales-chat-input">Mesajınız</label><div class="sales-chat-compose"><input id="sales-chat-input" name="message" maxlength="1200" autocomplete="off" required><button type="submit">Gönder</button></div></form>' +
    '<p class="sales-chat-privacy">Kişisel bilgi paylaşmayın. <a href="privacy.html">Gizlilik Politikası</a></p>' +
    '</section>';
  document.body.appendChild(root);

  var launcher = root.querySelector('.sales-chat-launcher');
  var dialog = root.querySelector('.sales-chat-dialog');
  var close = root.querySelector('.sales-chat-close');
  var messages = root.querySelector('.sales-chat-messages');
  var form = root.querySelector('.sales-chat-form');
  var input = root.querySelector('#sales-chat-input');

  function addMessage(text, role, cta) {
    var item = document.createElement('div');
    item.className = 'sales-chat-message sales-chat-message-' + role;
    item.textContent = text;
    messages.appendChild(item);
    if (cta === 'demo') {
      var link = document.createElement('a');
      link.className = 'sales-chat-cta';
      link.href = './demo.html?source=sales-chat';
      link.textContent = 'Demo talep et';
      messages.appendChild(link);
    }
    messages.scrollTop = messages.scrollHeight;
  }

  function openChat() {
    window.clearTimeout(idleTimer);
    idleTimer = null;
    root.classList.remove('is-collapsed');
    dialog.hidden = false;
    launcher.setAttribute('aria-expanded', 'true');
    input.focus();
    if (!messages.childElementCount) addMessage('Merhaba, CADRO ile puantaj ve bordro süreçlerinizi nasıl kolaylaştırabiliriz?', 'assistant');
    scheduleIdleCollapse();
  }

  function closeChat(restoreFocus) {
    window.clearTimeout(idleTimer);
    idleTimer = null;
    dialog.hidden = true;
    root.classList.add('is-collapsed');
    launcher.setAttribute('aria-expanded', 'false');
    if (restoreFocus !== false) launcher.focus();
  }

  function scheduleIdleCollapse() {
    window.clearTimeout(idleTimer);
    idleTimer = null;
    if (dialog.hidden) return;
    idleTimer = window.setTimeout(function () {
      closeChat(dialog.contains(document.activeElement));
    }, idleTimeout);
  }

  async function sendMessage(message) {
    addMessage(message, 'user');
    input.value = '';
    input.disabled = true;
    window.clearTimeout(idleTimer);
    idleTimer = null;
    try {
      var response = await fetch(endpoint, { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: message, session_id: sessionId, locale: 'tr', history: history.slice(-8) }) });
      if (!response.ok) throw new Error('sales_chat_failed');
      var data = await response.json();
      addMessage(data.answer, 'assistant', data.cta);
      history.push({ role: 'user', content: message }, { role: 'assistant', content: data.answer });
    } catch (_) {
      addMessage('Şu anda yanıt veremiyorum. Ürün ekibimizle görüşmek için demo talep edebilirsiniz.', 'assistant', 'demo');
    } finally {
      input.disabled = false;
      if (!dialog.hidden) {
        input.focus();
        scheduleIdleCollapse();
      }
    }
  }

  launcher.addEventListener('click', openChat);
  close.addEventListener('click', closeChat);
  root.addEventListener('pointerdown', scheduleIdleCollapse);
  root.addEventListener('keydown', scheduleIdleCollapse);
  root.addEventListener('input', scheduleIdleCollapse);
  document.addEventListener('keydown', function (event) { if (event.key === 'Escape' && !dialog.hidden) closeChat(); });
  form.addEventListener('submit', function (event) { event.preventDefault(); var message = input.value.trim(); if (message) sendMessage(message); });
  root.querySelectorAll('[data-message]').forEach(function (button) { button.addEventListener('click', function () { openChat(); sendMessage(button.getAttribute('data-message')); }); });
}());
