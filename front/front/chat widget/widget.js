const panel = document.getElementById("scw-panel");
const btn = document.getElementById("scw-button");
const closeBtn = document.getElementById("scw-close");
const sendBtn = document.getElementById("scw-send");
const input = document.getElementById("scw-input");
const msgs = document.getElementById("scw-messages");
const langSel = document.getElementById("scw-lang");
const handoffBtn = document.getElementById("scw-handoff");
const statusEl = document.getElementById("scw-status");

// لاحقًا لما يجهز الباك: حطي رابط الـ API هنا
const API_BASE = ""; // مثال: "http://localhost:8000"

let lang = "fr";
let welcomed = false;

const TEXT = {
  fr: {
    online: "En ligne",
    placeholder: "Écrivez votre question...",
    send: "Envoyer",
    handoff: "Parler à un agent",
    welcome: "Bonjour 👋 Je suis le bot de SupNum. Posez votre question (spécialités, inscription, contact…).",
    typing: "Le bot écrit…",
    error: "Erreur de connexion. Réessayez.",
    handoffMsg: "Transfert vers un agent…",
    demoReply: "Réponse de test 🤖 (on connectera l’API بعدين)."
  },
  ar: {
    online: "متصل",
    placeholder: "اكتب سؤالك...",
    send: "إرسال",
    handoff: "التحدث مع مسؤول",
    welcome: "مرحباً 👋 أنا بوت SupNum. اسألني عن التخصصات أو التسجيل أو التواصل.",
    typing: "البوت يكتب…",
    error: "خطأ في الاتصال. حاول مرة أخرى.",
    handoffMsg: "جاري تحويلك لمسؤول…",
    demoReply: "رد تجريبي 🤖 (لاحقًا نربطه بالـ API)."
  }
};

// ✅ نجيب رسالة الترحيب إذا موجودة
function getWelcomeEl() {
  return msgs.querySelector('[data-kind="welcome"]');
}

// ✅ إضافة رسالة + خيار kind لتمييز الترحيب
function addMsg(type, textOrNode, kind) {
  const div = document.createElement("div");
  div.className = `scw-msg ${type === "user" ? "scw-user" : "scw-bot"}`;
  if (kind) div.dataset.kind = kind;

  if (typeof textOrNode === "string") div.textContent = textOrNode;
  else div.appendChild(textOrNode);

  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
  return div;
}

function typingBubble() {
  const wrap = document.createElement("span");
  wrap.className = "scw-typing";
  wrap.textContent = TEXT[lang].typing;
  return addMsg("bot", wrap);
}

function setLang(newLang) {
  lang = newLang;
  panel.dir = (lang === "ar") ? "rtl" : "ltr";
  input.placeholder = TEXT[lang].placeholder;
  sendBtn.textContent = TEXT[lang].send;
  handoffBtn.textContent = TEXT[lang].handoff;
  statusEl.textContent = TEXT[lang].online;

  // ✅ حدّث رسالة الترحيب إذا موجودة
  const w = getWelcomeEl();
  if (w) w.textContent = TEXT[lang].welcome;
}

function openChat() {
  panel.classList.remove("hidden");
  input.focus();

  // ✅ إذا الترحيب موجود حدثيه، وإذا مو موجود ضيفيه
  let w = getWelcomeEl();
  if (!w) {
    w = addMsg("bot", TEXT[lang].welcome, "welcome");
  } else {
    w.textContent = TEXT[lang].welcome;
  }

  // نخلي welcomed true للمنطق القديم (ما يضر)
  welcomed = true;
}

function closeChat() {
  panel.classList.add("hidden");
}

async function send() {
  const text = input.value.trim();
  if (!text) return;

  addMsg("user", text);
  input.value = "";
  sendBtn.disabled = true;

  const typingEl = typingBubble();

  try {
    // إذا ما فيه API لسه: رد تجريبي
    if (!API_BASE) {
      await new Promise(r => setTimeout(r, 700));
      typingEl.remove();
      addMsg("bot", TEXT[lang].demoReply);
      return;
    }

    // لما يجهز الباك:
    const res = await fetch(`${API_BASE}/api/chat/message`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, lang })
    });
    const data = await res.json();
    typingEl.remove();
    addMsg("bot", data.reply ?? TEXT[lang].demoReply);
  } catch (e) {
    typingEl.remove();
    addMsg("bot", TEXT[lang].error);
  } finally {
    sendBtn.disabled = false;
    input.focus();
  }
}

btn.addEventListener("click", () => {
  if (panel.classList.contains("hidden")) openChat();
  else closeChat();
});
closeBtn.addEventListener("click", closeChat);
sendBtn.addEventListener("click", send);
input.addEventListener("keydown", (e) => { if (e.key === "Enter") send(); });

langSel.addEventListener("change", () => {
  setLang(langSel.value);
});

handoffBtn.addEventListener("click", () => {
  addMsg("bot", TEXT[lang].handoffMsg);
  // لاحقًا: call endpoint /api/handoff لو تبغون
});

// init
setLang("fr");
closeChat();

