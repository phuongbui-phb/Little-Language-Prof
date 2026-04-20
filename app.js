const languageSelect = document.getElementById('languageSelect');
const levelSelect = document.getElementById('levelSelect');
const modeSelect = document.getElementById('modeSelect');
const startLessonBtn = document.getElementById('startLessonBtn');
const statusPill = document.getElementById('statusPill');
const chatLog = document.getElementById('chatLog');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const voiceBtn = document.getElementById('voiceBtn');
const stopVoiceBtn = document.getElementById('stopVoiceBtn');

let speechRecognition = null;
let isLessonStarted = false;

function addMessage(role, text) {
  const p = document.createElement('p');
  p.className = 'msg';
  p.innerHTML = `<strong>${role}:</strong> ${text}`;
  chatLog.appendChild(p);
  chatLog.scrollTop = chatLog.scrollHeight;
}

function setStatus(text) {
  statusPill.textContent = text;
}

function getTeacherStyle() {
  const language = languageSelect.value;
  const level = levelSelect.value;
  const mode = modeSelect.value;

  const langLabel = language === 'chinese' ? 'Chinese' : 'Spanish';
  const levelGuidance = {
    beginner: 'Use short simple sentences, repeat key words, and give English support quickly.',
    intermediate: 'Mostly stay in target language, give English hints only when confusion appears.',
    advanced: 'Stay in target language almost all the time, explain nuance and natural phrasing.',
  }[level];

  const modeGuidance = {
    conversation: 'Keep this like a friendly real-life conversation and ask follow-up questions.',
    pronunciation: 'Focus on pronunciation corrections and ask the learner to repeat phrases.',
    grammar: 'Focus on grammar clarity with mini examples before asking learner to answer.',
  }[mode];

  return {
    language,
    level,
    mode,
    langLabel,
    teacherPrompt: `You are a ${langLabel} teacher. ${levelGuidance} ${modeGuidance}`,
  };
}

function buildTeacherReply(input) {
  const cfg = getTeacherStyle();
  const lower = input.toLowerCase();
  const struggling = lower.includes('i do not understand') || lower.includes("don't understand") || lower.includes('help');

  if (cfg.language === 'spanish') {
    if (struggling) {
      return 'Claro. Te explico en inglés rápidamente: We are practicing simple daily phrases. Ahora intentemos otra vez en español: ¿Cómo estás hoy?';
    }

    if (cfg.level === 'beginner') {
      return '¡Muy bien! En español simple: "Me gusta aprender." Ahora tú: di una frase corta sobre tu día.';
    }

    if (cfg.level === 'intermediate') {
      return 'Excelente. Cuéntame qué hiciste ayer usando el pasado. Si te trabas, te doy una pista en inglés.';
    }

    return 'Muy bien expresado. Ahora reházalo con un tono más natural, como si hablaras con un amigo cercano.';
  }

  if (struggling) {
    return '当然可以。我先用英文解释：We are practicing practical Mandarin for daily life. 现在我们再试一次：你今天怎么样？';
  }

  if (cfg.level === 'beginner') {
    return '很好！我们用简单中文："我喜欢学习中文。" 现在你说一句关于今天的话。';
  }

  if (cfg.level === 'intermediate') {
    return '不错。请你用中文说一说你昨天做了什么。需要的话我可以给你英文提示。';
  }

  return '表达得很好。现在请你用更自然的语气再说一遍，并加一个细节。';
}

function speakText(text) {
  if (!window.speechSynthesis) {
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const cfg = getTeacherStyle();

  if (cfg.language === 'spanish') {
    utterance.lang = 'es-ES';
  } else {
    utterance.lang = 'zh-CN';
  }

  utterance.rate = 0.95;
  window.speechSynthesis.speak(utterance);
}

function handleLearnerInput(text) {
  if (!isLessonStarted) {
    addMessage('System', 'Press "Start lesson" first so I can adapt to your language mode.');
    return;
  }

  if (!text.trim()) {
    return;
  }

  addMessage('You', text);
  setStatus('Teacher is replying...');

  setTimeout(() => {
    const reply = buildTeacherReply(text);
    addMessage('Teacher', reply);
    speakText(reply);
    setStatus('In lesson');
  }, 250);
}

function initSpeechRecognition() {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) {
    addMessage('System', 'Speech recognition is not available in this browser. Please type your message.');
    voiceBtn.disabled = true;
    return;
  }

  speechRecognition = new Recognition();
  speechRecognition.lang = 'en-US';
  speechRecognition.interimResults = false;

  speechRecognition.onstart = () => setStatus('Listening...');
  speechRecognition.onerror = () => setStatus('Voice error - try again');
  speechRecognition.onend = () => {
    if (isLessonStarted) {
      setStatus('In lesson');
    } else {
      setStatus('Idle');
    }
  };

  speechRecognition.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript || '';
    handleLearnerInput(transcript);
  };
}

startLessonBtn.addEventListener('click', () => {
  const cfg = getTeacherStyle();
  isLessonStarted = true;
  setStatus('In lesson');
  chatLog.innerHTML = '';

  addMessage('System', `Lesson started: ${cfg.langLabel} | ${cfg.level} | ${cfg.mode}`);
  addMessage('Teacher Prompt', cfg.teacherPrompt);

  const greeting =
    cfg.language === 'spanish'
      ? 'Hola, soy tu profesora de español. Empezamos en español y te ayudo en inglés si lo necesitas.'
      : '你好，我是你的中文老师。我们主要用中文练习，如果你有困难我会用英文帮助你。';

  addMessage('Teacher', greeting);
  speakText(greeting);
});

sendBtn.addEventListener('click', () => {
  handleLearnerInput(messageInput.value);
  messageInput.value = '';
  messageInput.focus();
});

messageInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    sendBtn.click();
  }
});

voiceBtn.addEventListener('click', () => {
  if (!speechRecognition) {
    return;
  }

  try {
    speechRecognition.start();
  } catch {
    setStatus('Already listening...');
  }
});

stopVoiceBtn.addEventListener('click', () => {
  if (speechRecognition) {
    speechRecognition.stop();
  }
  if (window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
  setStatus(isLessonStarted ? 'In lesson' : 'Idle');
});

initSpeechRecognition();
