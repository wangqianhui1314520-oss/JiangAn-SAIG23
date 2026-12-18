/* User-initiated Web Speech only. A transcript is a draft, never a submission. */
(() => {
  'use strict';

  const recognitionAPI = () => window.SpeechRecognition || window.webkitSpeechRecognition;
  const locale = lang => lang === 'en' ? 'en-US' : 'zh-CN';
  let active = null;

  function supported() {
    const synth = window.speechSynthesis;
    return {
      dictate: window.isSecureContext !== false && typeof recognitionAPI() === 'function',
      read: typeof window.SpeechSynthesisUtterance === 'function' &&
            typeof synth?.speak === 'function' && typeof synth.cancel === 'function'
    };
  }

  // One owner for the microphone and speaker. Retire it before abort/cancel:
  // some engines dispatch an error and an end event during cancellation.
  function finish(job, message, cancel = false, draft = '') {
    if (active !== job) return;
    active = null;
    clearTimeout(job.timer);
    if (cancel) {
      try { job.cancel?.(); } catch { /* The device already stopped. */ }
    }
    job.events.onBusy?.(false);
    if (draft) job.events.onText?.(draft);
    job.events.onInfo?.(message);
  }

  function stop() {
    if (active) finish(active, '', true);
  }

  function begin(kind, lang, events, text) {
    if (active?.kind === kind && active.lang === lang && active.text === text) return;
    stop();
    const job = { kind, lang, events, text };
    active = job;
    events.onBusy?.(true);
    return job;
  }

  function deadline(job, ms, message) {
    clearTimeout(job.timer);
    job.timer = setTimeout(() => finish(job, message, true), ms);
  }

  function dictate(lang, events = {}) {
    const job = begin('dictate', lang, events);
    if (!job) return;
    const t = (zh, en) => lang === 'en' ? en : zh;
    if (window.isSecureContext === false) {
      return finish(job, t('请用 HTTPS 打开页面后再听写，或直接打字。', 'Open the HTTPS page to dictate, or type instead.'));
    }
    if (!supported().dictate) {
      return finish(job, t('浏览器不支持听写，请打字或用键盘上的麦克风。', 'Dictation is unavailable. Type or use your keyboard mic.'));
    }

    const silence = t('没听清，请靠近麦克风再试一次。', 'No speech detected. Move closer to the mic and try again.');
    const retry = t('听写中断，请重试或打字。', 'Dictation stopped. Try again or type.');
    const timeout = t('听写超时，请重试或打字。', 'Dictation timed out. Try again or type.');
    function fail(code) {
      let message = retry;
      if (['not-allowed', 'NotAllowedError', 'SecurityError'].includes(code)) {
        message = t('请在浏览器和系统设置中允许麦克风，再重试。', 'Allow microphone access in browser and device settings, then retry.');
      } else if (['audio-capture', 'NotFoundError', 'NotReadableError'].includes(code)) {
        message = t('麦克风不可用，请检查设备或关闭占用麦克风的应用再试。', 'Check your mic or close other apps using it, then retry.');
      } else if (code === 'network' || code === 'NetworkError') {
        message = t('听写服务连接失败，请检查网络后重试或打字。', 'Dictation service unreachable. Check your connection and retry, or type.');
      } else if (code === 'service-not-allowed' || code === 'language-not-supported') {
        message = t('当前听写服务不可用，请用键盘听写或打字。', 'This dictation service is unavailable. Use your keyboard mic or type.');
      } else if (code === 'no-speech') {
        message = silence;
      }
      finish(job, message, true);
    }

    try {
      const Recognition = recognitionAPI();
      const mic = new Recognition();
      job.cancel = () => mic.abort();
      mic.lang = locale(lang);
      mic.continuous = false;
      mic.interimResults = false;
      mic.maxAlternatives = 1;
      mic.onstart = () => {
        if (active !== job) return;
        deadline(job, 20000, timeout);
        events.onInfo?.(t('正在听，请用普通话提问。', 'Listening. Ask your question in English.'));
      };
      mic.onspeechend = () => {
        if (active !== job) return;
        deadline(job, 8000, timeout);
        events.onInfo?.(t('正在识别…', 'Transcribing…'));
      };
      mic.onresult = event => {
        if (active !== job) return;
        const draft = Array.from(event.results)
          .filter(result => result.isFinal !== false)
          .map(result => result[0]?.transcript?.trim())
          .filter(Boolean).join(lang === 'en' ? ' ' : '');
        if (draft) finish(job, t('已填入问题，请核对后发送。', 'Check your question before sending.'), true, draft);
      };
      mic.onerror = event => fail(event.error);
      mic.onend = () => finish(job, silence);
      deadline(job, 15000, timeout);
      events.onInfo?.(t('正在启动听写，请允许使用麦克风。', 'Starting dictation. Please allow microphone access.'));
      mic.start();
    } catch (error) {
      fail(error.name);
    }
  }

  function chooseVoice(synth, lang) {
    let best, score = -1;
    for (const voice of synth.getVoices?.() || []) {
      const tag = voice.lang.toLowerCase().replace(/_/g, '-').replace(/^cmn\b/, 'zh').replace(/^zh-hans\b/, 'zh');
      if (tag.split('-')[0] !== lang || /^zh-(hant-)?(hk|mo)\b/.test(tag)) continue;
      const rank = (tag === locale(lang).toLowerCase() ? 4 : 0) + (voice.localService ? 2 : 0) + (voice.default ? 1 : 0);
      if (rank > score) { best = voice; score = rank; }
    }
    return best;
  }

  function read(text, lang, events = {}) {
    const content = String(text ?? '').trim();
    const job = begin('read', lang, events, content);
    if (!job) return;
    const t = (zh, en) => lang === 'en' ? en : zh;
    if (!content) return finish(job, t('还没有可朗读的回答。', 'There is no answer to read yet.'));
    if (!supported().read) return finish(job, t('浏览器不支持朗读，请查看文字回答。', 'Read-aloud is unavailable. Please read the text.'));

    const synth = window.speechSynthesis;
    const timeout = t('朗读超时，请点按重试。', 'Read-aloud timed out. Tap to retry.');
    const failed = t('朗读中断，请点按重试。', 'Read-aloud stopped. Tap to retry.');
    job.cancel = () => synth.cancel();
    // Short utterances avoid truncating longer stories. Start the first one
    // in the tap handler even if the system voice list has not loaded yet.
    const parts = content.replace(/([。！？；!?]|\.(?=\s|$))/g, '$1\n').split('\n').map(s => s.trim()).filter(Boolean);
    function next() {
      if (!parts.length) return finish(job, t('朗读结束。', 'Finished reading.'));
      try {
        const line = new window.SpeechSynthesisUtterance(parts.shift());
        job.line = line;
        const current = () => active === job && job.line === line;
        line.lang = locale(lang);
        const voice = chooseVoice(synth, lang);
        if (voice) line.voice = voice;
        line.onstart = () => {
          if (!current()) return;
          deadline(job, 30000, timeout);
          events.onInfo?.(t('正在朗读回答…', 'Reading the answer…'));
        };
        line.onend = () => { if (current()) next(); };
        line.onerror = event => {
          if (!current()) return;
          let message = failed;
          if (event.error === 'network') message = t('朗读连接失败，请检查网络后重试。', 'Check your connection and try reading again.');
          if (['language-unavailable', 'voice-unavailable', 'synthesis-unavailable'].includes(event.error)) {
            message = t('请在系统设置中安装普通话语音后重试。', 'Install an English voice in device settings and retry.');
          }
          finish(job, message, true);
        };
        deadline(job, 10000, timeout);
        synth.speak(line);
      } catch {
        finish(job, failed, true);
      }
    }
    events.onInfo?.(t('正在准备朗读…', 'Preparing to read…'));
    next();
  }

  window.addEventListener('pagehide', stop);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.WalkVoice = { dictate, read, stop, supported };
})();
