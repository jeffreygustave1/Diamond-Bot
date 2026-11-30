(() => {
  const script = document.currentScript;
  const siteKey = script?.dataset.siteKey || '';
  if (!siteKey || window.__diamondBotWidgetLoaded) return;
  window.__diamondBotWidgetLoaded = true;
  const api = 'https://diamond-bot-api.jeffreygustave1.workers.dev';
  const storageKey = 'diamond-bot-conversation-' + siteKey.slice(0, 18);
  const root = document.createElement('div');
  root.id = 'diamond-bot-widget-root';
  root.style.cssText = 'position:fixed;right:22px;bottom:22px;z-index:2147483000;font-family:Inter,system-ui,-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;color:#19324d';
  const shadow = root.attachShadow({ mode: 'open' });
  shadow.innerHTML = `
    <style>
      *{box-sizing:border-box} .launcher{width:60px;height:60px;border:0;border-radius:50%;background:#2563eb;color:#fff;box-shadow:0 8px 28px #102b4b40;font-size:27px;cursor:pointer}
      .panel{display:none;position:absolute;right:0;bottom:74px;width:min(360px,calc(100vw - 28px));height:min(520px,calc(100vh - 120px));background:#fff;border:1px solid #dce8f5;border-radius:20px;box-shadow:0 18px 55px #102b4b30;overflow:hidden;flex-direction:column}
      .panel.open{display:flex}.head{padding:17px 18px;background:#f1f8ff;border-bottom:1px solid #e4edf7;display:flex;align-items:center;justify-content:space-between}
      .brand{font-size:14px;font-weight:750}.sub{font-size:11px;color:#71849b;margin-top:3px}.close{border:0;background:transparent;font-size:22px;color:#62758d;cursor:pointer}
      .messages{flex:1;overflow:auto;padding:16px;display:flex;flex-direction:column;gap:10px;background:#fbfdff}
      .bubble{max-width:88%;padding:10px 12px;border-radius:14px;font-size:13px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}
      .assistant{align-self:flex-start;background:#edf5fd;color:#29445e;border-bottom-left-radius:4px}.visitor{align-self:flex-end;background:var(--accent);color:#fff;border-bottom-right-radius:4px}
      .notice{padding:8px 15px;font-size:10px;color:#7d8da1;background:#fff;border-top:1px solid #edf1f6}
      .form{display:flex;gap:8px;padding:12px;border-top:1px solid #e9eff6;background:#fff}.input{flex:1;min-width:0;border:1px solid #dbe5f0;border-radius:11px;padding:11px;font:inherit;font-size:13px;outline:none}.input:focus{border-color:var(--accent)}
      .send{border:0;border-radius:11px;background:var(--accent);color:white;padding:0 14px;font-weight:700;cursor:pointer}.send:disabled{opacity:.5;cursor:wait}
      .error{font-size:11px;color:#b54747;padding:0 14px 8px}
      @media(max-width:520px){:host{} #diamond-bot-widget-root{right:14px;bottom:14px}.panel{right:-2px;width:min(360px,calc(100vw - 28px));height:min(70vh,560px)}}
    </style>
    <section class="panel" role="dialog" aria-label="Diamond Bot chat" aria-modal="false">
      <header class="head"><div><div class="brand">◇ Diamond Bot</div><div class="sub">Website assistant</div></div><button class="close" type="button" aria-label="Close chat">×</button></header>
      <div class="messages" aria-live="polite"></div>
      <div class="notice">Diamond Bot · Website support chat</div>
      <div class="error" role="status"></div>
      <form class="form"><input class="input" maxlength="2000" placeholder="Write a message…" aria-label="Write a message" required><button class="send" type="submit">Send</button></form>
    </section>
    <button class="launcher" type="button" aria-label="Open Diamond Bot chat">◇</button>
  `;
  document.body.appendChild(root);
  const panel = shadow.querySelector('.panel');
  const launcher = shadow.querySelector('.launcher');
  const close = shadow.querySelector('.close');
  const form = shadow.querySelector('.form');
  const input = shadow.querySelector('.input');
  const send = shadow.querySelector('.send');
  const messages = shadow.querySelector('.messages');
  const error = shadow.querySelector('.error');
  let config = null;
  let conversationId = '';
  try { conversationId = sessionStorage.getItem(storageKey) || ''; } catch {}
  const addMessage = (role, body) => {
    const item = document.createElement('div');
    item.className = 'bubble ' + (role === 'visitor' ? 'visitor' : 'assistant');
    item.textContent = body;
    messages.appendChild(item);
    messages.scrollTop = messages.scrollHeight;
  };
  const setOpen = (open) => {
    panel.classList.toggle('open', open);
    launcher.style.display = open ? 'none' : 'block';
    if (open) {
      input.focus();
      void refreshConversation();
    }
  };
  let lastSeenMessageIds = new Set();
  let refreshInFlight = false;
  const refreshConversation = async () => {
    if (!conversationId || !panel.classList.contains('open') || refreshInFlight) return;
    refreshInFlight = true;
    try {
      const response = await fetch(api + '/api/widget/messages?site_key=' + encodeURIComponent(siteKey) + '&conversation_id=' + encodeURIComponent(conversationId), { cache: 'no-store' });
      if (!response.ok) return;
      const saved = await response.json();
      (saved.messages || []).forEach((message) => {
        const id = message.id || (message.role + ':' + message.created_at + ':' + message.body);
        if (lastSeenMessageIds.has(id)) return;
        lastSeenMessageIds.add(id);
        if (message.role === 'assistant' || message.role === 'visitor' || message.role === 'owner') {
          const bubbleRole = message.role === 'visitor' ? 'visitor' : 'assistant';
          const alreadyVisible = [...messages.children].some((node) => node.classList.contains(bubbleRole) && node.textContent === message.body);
          if (!alreadyVisible) addMessage(bubbleRole, message.body);
        }
      });
    } catch {} finally {
      refreshInFlight = false;
    }
  };
  launcher.addEventListener('click', () => setOpen(true));
  close.addEventListener('click', () => setOpen(false));
  const load = async () => {
    const response = await fetch(api + '/api/widget/config?site_key=' + encodeURIComponent(siteKey));
    if (!response.ok) throw new Error('This website is not authorized for this Diamond Bot installation.');
    const data = await response.json();
    config = data.site;
    shadow.host.style.setProperty('--accent', config.theme_color || '#2563eb');
    shadow.querySelector('.brand').textContent = '◇ ' + (config.name || 'Diamond Bot');
    addMessage('assistant', config.welcome_message || 'Hi! How can I help?');
    if (conversationId) {
      const history = await fetch(api + '/api/widget/messages?site_key=' + encodeURIComponent(siteKey) + '&conversation_id=' + encodeURIComponent(conversationId));
      if (history.ok) {
        const saved = await history.json();
        messages.textContent = '';
        (saved.messages || []).forEach((message) => { addMessage(message.role, message.body); lastSeenMessageIds.add(message.id || (message.role + ':' + message.created_at + ':' + message.body)); });
      }
    }
  };
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const message = input.value.trim();
    if (!message || !config) return;
    error.textContent = '';
    addMessage('visitor', message);
    input.value = '';
    send.disabled = true;
    try {
      const response = await fetch(api + '/api/widget/messages', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ site_key: siteKey, message, conversation_id: conversationId || undefined })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Could not send your message.');
      conversationId = data.conversation_id;
      try { sessionStorage.setItem(storageKey, conversationId); } catch {}
      const reply = data.messages?.[1]?.body || 'Message received.';
      addMessage('assistant', reply);
      lastSeenMessageIds.add('assistant:' + reply);
    } catch (cause) {
      error.textContent = cause instanceof Error ? cause.message : 'Could not send your message.';
    } finally {
      send.disabled = false;
      input.focus();
    }
  });
  window.setInterval(() => { void refreshConversation(); }, 4000);
  load().catch((cause) => {
    error.textContent = cause instanceof Error ? cause.message : 'Diamond Bot could not load.';
    launcher.title = 'Diamond Bot is not available on this website';
  });
})();
