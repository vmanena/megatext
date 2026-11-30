const message=document.querySelector('#message');
const display=document.querySelector('#display');
const toolbar=document.querySelector('#toolbar');
const settingsButton=document.querySelector('#settingsButton');
const sizeInput=document.querySelector('#sizeInput');
const dyslexiaButton=document.querySelector('#dyslexiaButton');
const themeButton=document.querySelector('#themeButton');
const clearButton=document.querySelector('#clearButton');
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
  if(document.body.classList.contains('is-presenting'))leavePresentation();else setToolbar(false);
});
message.addEventListener('input',()=>{storage.set('sessionStorage',keys.text,message.value);fitText()});
sizeInput.addEventListener('input',()=>{storage.set('localStorage',keys.size,sizeInput.value);fitText()});
themeButton.addEventListener('click',()=>{
  const next=document.documentElement.dataset.theme==='light'?'dark':'light';
  storage.set('localStorage',keys.theme,next);applyTheme(next);fitText();
});
clearButton.addEventListener('click',()=>{message.value='';storage.remove('sessionStorage',keys.text);setToolbar(false);fitText();message.focus()});
fullscreenButton.addEventListener('click',enterPresentation);
display.addEventListener('click',()=>{if(document.body.classList.contains('is-presenting')&&countdown.hidden)leavePresentation()});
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
  countdownExit.hidden = false;
  countdownInterval = setInterval(() => renderCountdown(deadline), 100);
  renderCountdown(deadline);
  enterPresentation();
  countdownExit.focus({ preventScroll: true });
}

const savedTheme=storage.get('localStorage',keys.theme);
applyTheme(savedTheme==='light'?'light':'dark');
const savedSize=Number(storage.get('localStorage',keys.size));
if(savedSize>=48&&savedSize<=320)sizeInput.value=String(savedSize);
message.value=storage.get('sessionStorage',keys.text)||'';
applyTextFont(storage.get('localStorage', keys.dyslexia) === 'true');
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js'));
