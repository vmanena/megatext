const message=document.querySelector('#message');
const display=document.querySelector('#display');
const toolbar=document.querySelector('#toolbar');
const settingsButton=document.querySelector('#settingsButton');
const sizeInput=document.querySelector('#sizeInput');
const dyslexiaButton=document.querySelector('#dyslexiaButton');
const themeButton=document.querySelector('#themeButton');
const editorClearButton = document.querySelector('#editorClearButton');
const undoClearButton = document.querySelector('#undoClearButton');
const clearStatus = document.querySelector('#clearStatus');
let clearedText = '';
let undoClearTimer;

const fullscreenButton=document.querySelector('#fullscreenButton');
const themeMeta=document.querySelector('meta[name="theme-color"]');

const storage={
  get(area,key){try{return window[area].getItem(key)}catch{return null}},
  set(area,key,value){try{window[area].setItem(key,value)}catch{}},
  remove(area,key){try{window[area].removeItem(key)}catch{}}
};
const keys={text:'megatext:text',size:'megatext:size',theme:'megatext:theme',dyslexia:'megatext:dyslexia'};

function setToolbar(open){
  toolbar.classList.toggle('is-open',open);
  settingsButton.setAttribute('aria-expanded',String(open));
  settingsButton.querySelector('.sr-only').textContent=open?'Skrýt nastavení':'Zobrazit nastavení';
}

function resizeTextarea(fontSize){
  message.style.fontSize=`${fontSize}px`;
  message.style.height='auto';
  message.style.height=`${message.scrollHeight}px`;
}

function fits(fontSize){
  resizeTextarea(fontSize);
  const displayStyle=getComputedStyle(display);
  const availableHeight=display.clientHeight
    -parseFloat(displayStyle.paddingTop)
    -parseFloat(displayStyle.paddingBottom);
  return message.scrollWidth<=message.clientWidth+1&&message.scrollHeight<=availableHeight;
}

function fitText(){
  if (!qrPanel.hidden || message.hidden) return;
  let low=24;
  let high=Number(sizeInput.value);
  let best=low;
  while(low<=high){
    const candidate=Math.floor((low+high)/2);
    if(fits(candidate)){best=candidate;low=candidate+1}else{high=candidate-1}
  }
  resizeTextarea(best);
}

function applyTheme(theme){
  const light=theme==='light';
  document.documentElement.dataset.theme=light?'light':'dark';
  themeButton.textContent=light?'Tmavý režim':'Světlý režim';
  themeMeta.content=light?'#ffffff':'#111827';
}

function applyTextFont(useOpenDyslexic) {
  document.documentElement.dataset.dyslexia = String(useOpenDyslexic);
  dyslexiaButton.setAttribute('aria-pressed', String(useOpenDyslexic));
  fitText();
  const face = useOpenDyslexic ? '400 1em "OpenDyslexic"' : '900 1em "MegaText Inter"';
  document.fonts?.load(face).then(() => {
    if (countdown.hidden && document.documentElement.dataset.dyslexia === String(useOpenDyslexic)) {
      fitText();
      fitQrDetailAddress();
    }
  }).catch(() => {});
}

dyslexiaButton.addEventListener('click', () => {
  const enabled = dyslexiaButton.getAttribute('aria-pressed') !== 'true';
  storage.set('localStorage', keys.dyslexia, String(enabled));
  applyTextFont(enabled);
});

async function enterPresentation(){
  setToolbar(false);
  document.body.classList.add('is-presenting');
  message.readOnly=true;
  message.blur();
  try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen()}catch{}
  if (countdown.hidden) fitText();
}

async function leavePresentation(){
  resetCountdown();
  document.body.classList.remove('is-presenting');
  message.readOnly=false;
  if(document.fullscreenElement){try{await document.exitFullscreen()}catch{}}
  fitText();
  message.focus({preventScroll:true});
}

settingsButton.addEventListener('click',event=>{event.stopPropagation();setToolbar(!toolbar.classList.contains('is-open'))});
document.addEventListener('click',event=>{
  if(!toolbar.classList.contains('is-open'))return;
  if(toolbar.contains(event.target)||settingsButton.contains(event.target))return;
  setToolbar(false);
});
document.addEventListener('keydown',event=>{
  if(event.key!=='Escape')return;
  if(qrDetail.open){event.preventDefault();qrDetail.close();return;}
  if(document.body.classList.contains('is-presenting'))leavePresentation();else setToolbar(false);
});
message.addEventListener('input', () => {
  dismissClearUndo();
  storage.set('sessionStorage', keys.text, message.value);
  updateQr();
  fitText();
});
sizeInput.addEventListener('input',()=>{storage.set('localStorage',keys.size,sizeInput.value);fitText()});
themeButton.addEventListener('click',()=>{
  const next=document.documentElement.dataset.theme==='light'?'dark':'light';
  storage.set('localStorage',keys.theme,next);applyTheme(next);fitText();
});
function dismissClearUndo() {
  clearTimeout(undoClearTimer);
  if (document.activeElement === undoClearButton) message.focus({ preventScroll: true });
  clearedText = '';
  undoClearButton.hidden = true;
  clearStatus.textContent = '';
}

function clearText() {
  const previousText = message.value;
  dismissClearUndo();
  message.value = '';
  storage.remove('sessionStorage', keys.text);
  setToolbar(false);
  updateQr();
  fitText();
  message.focus({ preventScroll: true });

  if (previousText) {
    clearedText = previousText;
    undoClearButton.hidden = false;
    clearStatus.textContent = 'Text smazán. Smazání můžete vrátit.';
    undoClearTimer = setTimeout(dismissClearUndo, 8000);
  }
}

editorClearButton.addEventListener('click', clearText);
undoClearButton.addEventListener('click', () => {
  message.value = clearedText;
  message.dispatchEvent(new Event('input'));
  message.focus({ preventScroll: true });
  clearStatus.textContent = 'Text obnoven.';
});
fullscreenButton.addEventListener('click',enterPresentation);
display.addEventListener('click',event=>{if(document.body.classList.contains('is-presenting')&&countdown.hidden&&!event.target.closest('a, button, iframe'))leavePresentation()});
document.addEventListener('fullscreenchange',()=>{
  if(!document.fullscreenElement&&document.body.classList.contains('is-presenting')){
    leavePresentation();
  }
});
window.addEventListener('resize', () => { if (countdown.hidden) fitText(); });

const countdownButton = document.querySelector('#countdownButton');
const countdownDialog = document.querySelector('#countdownDialog');
const countdownPresets = document.querySelector('#countdownPresets');
const countdownMode = document.querySelector('#countdownMode');
const minutesInput = document.querySelector('#countdownMinutes');
const secondsInput = document.querySelector('#countdownSeconds');
const clockInput = document.querySelector('#countdownClock');
const countdownError = document.querySelector('#countdownError');
const countdown = document.querySelector('#countdown');
const countdownValue = document.querySelector('#countdownValue');
const countdownExit = document.querySelector('#countdownExit');
let countdownInterval;

function resetCountdown() {
  clearInterval(countdownInterval);
  countdown.hidden = true;
  countdownExit.hidden = true;
  message.hidden = false;
  updateQr();
}

function updateCountdownMode() {
  const useClock = countdownMode.value === 'clock';
  document.querySelector('#durationFields').hidden = useClock;
  countdownPresets.hidden = useClock;
  document.querySelector('#clockField').hidden = !useClock;
  minutesInput.disabled = useClock;
  secondsInput.disabled = useClock;
  clockInput.disabled = !useClock;
  countdownError.hidden = true;
}

function countdownDeadline(now) {
  if (countdownMode.value === 'duration') {
    return now.getTime() + (minutesInput.valueAsNumber * 60 + secondsInput.valueAsNumber) * 1000;
  }
  const [hours, minutes] = clockInput.value.split(':').map(Number);
  const target = new Date(now);
  target.setHours(hours, minutes, 0, 0);
  if (target <= now) {
    target.setDate(target.getDate() + 1);
    target.setHours(hours, minutes, 0, 0);
  }
  return target.getTime();
}

function renderCountdown(deadline) {
  const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  const hours = Math.floor(remaining / 3600);
  const minutes = Math.floor(remaining / 60) % 60;
  const seconds = remaining % 60;
  const paddedSeconds = String(seconds).padStart(2, '0');
  const formatted = hours
    ? `${hours}:${String(minutes).padStart(2, '0')}:${paddedSeconds}`
    : `${minutes}:${paddedSeconds}`;
  countdown.classList.toggle('countdown--hours', hours > 0);
  countdown.classList.toggle('countdown--finished', remaining === 0);
  if (countdownValue.textContent !== formatted) countdownValue.textContent = formatted;
  if (!remaining) clearInterval(countdownInterval);
}

countdownButton.addEventListener('click', () => {
  setToolbar(false);
  countdownMode.value = 'duration';
  updateCountdownMode();
  countdownDialog.showModal();
});
countdownMode.addEventListener('change', updateCountdownMode);
countdownPresets.querySelectorAll('button').forEach(button => {
  button.addEventListener('click', () => {
    startCountdown(Date.now() + Number(button.dataset.minutes) * 60_000);
  });
});
document.querySelector('#countdownForm').addEventListener('input', () => { countdownError.hidden = true; });
document.querySelector('#countdownCancel').addEventListener('click', () => countdownDialog.close());
countdownExit.addEventListener('click', leavePresentation);
document.querySelector('#countdownForm').addEventListener('submit', event => {
  event.preventDefault();
  const now = new Date();
  const deadline = countdownDeadline(now);
  if (deadline <= now.getTime()) {
    countdownError.textContent = 'Zadejte odpočet alespoň na jednu sekundu.';
    countdownError.hidden = false;
    return;
  }
  startCountdown(deadline);
});

function startCountdown(deadline) {
  countdownDialog.close();
  message.hidden = true;
  countdown.hidden = false;
  updateQr();
  countdownExit.hidden = false;
  countdownInterval = setInterval(() => renderCountdown(deadline), 100);
  renderCountdown(deadline);
  enterPresentation();
  countdownExit.focus({ preventScroll: true });
}

const qrPanel = document.querySelector('#qrPanel');
const qrCanvas = document.querySelector('#qrCanvas');
const qrAddress = document.querySelector('#qrAddress');
const qrDetail = document.querySelector('#qrDetail');
const qrDetailCanvas = document.querySelector('#qrDetailCanvas');
const qrDetailAddress = document.querySelector('#qrDetailAddress');
const qrDetailContent = document.querySelector('#qrDetailContent');

function fitQrDetailAddress() {
  if (!qrDetail.open || qrDetailAddress.hidden) return;
  let low = 1, high = 1000, best = 1;
  while (low <= high) {
    const size = Math.floor((low + high) / 2);
    qrDetailAddress.style.fontSize = size + 'px';
    if (qrDetailAddress.scrollHeight <= qrDetailContent.clientHeight && qrDetailAddress.scrollWidth <= qrDetailContent.clientWidth + 1) {
      best = size; low = size + 1;
    } else high = size - 1;
  }
  qrDetailAddress.style.fontSize = best + 'px';
}
function refreshQrDetailAddress() {
  if (!qrDetail.open || qrDetailAddress.hidden) return;
  qrDetailAddress.textContent = qrAddress.dataset.url.replace(/^https:\/\//, '').replace(/\/$/, '');
  fitQrDetailAddress();
}
function openQrDetail(address) {
  qrDetailCanvas.hidden = address;
  qrDetailAddress.hidden = !address;
  if (!address) {
    qrDetailCanvas.width = qrCanvas.width;
    qrDetailCanvas.height = qrCanvas.height;
    qrDetailCanvas.getContext('2d').drawImage(qrCanvas, 0, 0);
  }
  qrDetail.showModal();
  refreshQrDetailAddress();
}
document.querySelector('#qrZoom').addEventListener('click', () => openQrDetail(false));
qrAddress.addEventListener('click', () => openQrDetail(true));
document.querySelector('#qrDetailClose').addEventListener('click', () => qrDetail.close());
window.addEventListener('resize', fitQrDetailAddress);

const shortenButton = document.querySelector('#shortenButton');
const shortenChallenge = document.querySelector('#shortenChallenge');
const shortenStatus = document.querySelector('#shortenStatus');
const shortenEndpoint = 'https://docasny-zkracovac.vaclav-453.workers.dev/api/megatext/links';
const turnstileSiteKey = '0x4AAAAAAGbo94wAgE-FGyjK';
let qrTarget;
let challenge;
let turnstileLoading;
let shortLinkTimer;
let requestVersion = 0;

function qrUrl(text) {
  const match = /^@([^\s]+)$/.exec(text.trim());
  if (!match) return null;
  const input = match[1];
  const hasScheme = /^https?:\/\//i.test(input);
  if (!hasScheme && !/^[^:/?#]+(?::\d+)?(?:[/?#]|$)/.test(input)) return null;
  try {
    const url = new URL(hasScheme ? input : 'https://' + input);
    return url.hostname.includes('.') && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

function showOriginalAddress(url) {
  qrAddress.dataset.url = url.href;
  qrAddress.textContent = url.href.replace(/^https:\/\//, '').replace(/\/$/, '');
  const longAddress = qrAddress.textContent.length > 12;
  if (longAddress) {
    const hasPage = url.pathname !== "/" || url.search || url.hash;
    qrAddress.textContent = hasPage ? url.host + "/…" : url.host;
  }
  shortenButton.hidden = !longAddress;
  refreshQrDetailAddress();
}

function showShortenStatus(text) {
  shortenStatus.textContent = text;
  shortenStatus.hidden = !text;
}

function removeChallenge() {
  if (challenge === undefined) return;
  window.turnstile.remove(challenge);
  challenge = undefined;
}

function updateQr() {
  const url = qrUrl(message.value);
  const target = url?.href;
  if (qrTarget !== target) {
    requestVersion++;
    clearTimeout(shortLinkTimer);
    removeChallenge();
    showShortenStatus('');
    shortenButton.disabled = false;
    qrTarget = undefined;
    if (url) {
      try {
        const qr = qrcode(0, 'M');
        qr.addData(target);
        qr.make();
        const size = qr.getModuleCount();
        const scale = 8;
        qrCanvas.width = qrCanvas.height = (size + 8) * scale;
        const context = qrCanvas.getContext('2d');
        context.fillStyle = '#fff';
        context.fillRect(0, 0, qrCanvas.width, qrCanvas.height);
        context.fillStyle = '#000';
        for (let row = 0; row < size; row++) {
          for (let col = 0; col < size; col++) {
            if (qr.isDark(row, col)) context.fillRect((col + 4) * scale, (row + 4) * scale, scale, scale);
          }
        }
        showOriginalAddress(url);
        qrTarget = target;
      } catch {
        // Keep oversized or unsupported input editable as ordinary text.
      }
    }
  }
  qrPanel.hidden = !qrTarget || !countdown.hidden;
  const clearLabel = qrPanel.hidden ? 'Smazat text' : 'Smazat adresu';
  editorClearButton.hidden = !message.value;
  editorClearButton.title = clearLabel;
  editorClearButton.setAttribute('aria-label', clearLabel);
  display.classList.toggle('display--qr', !qrPanel.hidden);
}

function loadTurnstile() {
  if (window.turnstile) return Promise.resolve();
  if (!turnstileLoading) {
    turnstileLoading = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.onload = resolve;
      script.onerror = () => {
        script.remove();
        reject(new Error('Turnstile nedostupný'));
      };
      document.head.append(script);
    }).catch(error => {
      turnstileLoading = undefined;
      throw error;
    });
  }
  return turnstileLoading;
}

document.querySelector('#qrBack').addEventListener('click', () => {
  message.value = message.value.replace(/^(\s*)@/, '$1');
  message.dispatchEvent(new Event('input'));
  message.focus({ preventScroll: true });
});

shortenButton.addEventListener('click', async () => {
  const url = qrTarget;
  const version = ++requestVersion;
  shortenButton.disabled = true;
  showShortenStatus('Ověřuji požadavek…');

  function failed() {
    if (version !== requestVersion) return;
    removeChallenge();
    shortenButton.disabled = false;
    showShortenStatus('Adresu se nepodařilo zkrátit. Zkuste to znovu.');
  }

  try {
    await loadTurnstile();
    if (version !== requestVersion) return;
    challenge = window.turnstile.render(shortenChallenge, {
      sitekey: turnstileSiteKey,
      action: 'shorten',
      appearance: 'interaction-only',
      'error-callback': failed,
      'expired-callback': failed,
      async callback(turnstileToken) {
        try {
          const response = await fetch(shortenEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url, turnstileToken }),
          });
          if (!response.ok) throw new Error('Zkracovač odmítl požadavek');
          const { shortUrl, expiresAt } = await response.json();
          if (version !== requestVersion) return;
          const link = new URL(shortUrl);
          const remaining = Date.parse(expiresAt) - Date.now();
          if (link.origin !== 'https://zuvu.cz' || !(remaining > 0)) {
            throw new Error('Neplatný odkaz');
          }
          removeChallenge();
          qrAddress.dataset.url = link.href;
          qrAddress.textContent = link.host + link.pathname;
          refreshQrDetailAddress();
          shortenButton.hidden = true;
          showShortenStatus('Platí do ' + new Date(expiresAt).toLocaleTimeString('cs-CZ', {
            hour: '2-digit', minute: '2-digit',
          }));
          shortLinkTimer = setTimeout(() => {
            showOriginalAddress(new URL(url));
            shortenButton.disabled = false;
            showShortenStatus('Platnost krátkého odkazu vypršela.');
          }, remaining);
        } catch {
          failed();
        }
      },
    });
  } catch {
    failed();
  }
});

const savedTheme=storage.get('localStorage',keys.theme);
applyTheme(savedTheme==='light'?'light':'dark');
const savedSize=Number(storage.get('localStorage',keys.size));
if(savedSize>=48&&savedSize<=320)sizeInput.value=String(savedSize);
message.value=storage.get('sessionStorage',keys.text)||'';
updateQr();
applyTextFont(storage.get('localStorage', keys.dyslexia) === 'true');
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js'));
