(() => {
'use strict';
const DATA=window.TEST_DATA, app=document.getElementById('app'), timer=document.getElementById('timer');
const STORE='freshman_mock_03_v1';
let state=JSON.parse(localStorage.getItem(STORE)||'null')||{id:null,page:0,answers:{R:{},G:{},C:{}},essay:'',serverOffset:0};
let busy=false, autoInProgress=false;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const save=()=>localStorage.setItem(STORE,JSON.stringify(state));
const time=()=>Date.now()+(state.serverOffset||0);
function bindClock(res){if(res.serverNow)state.serverOffset=Date.parse(res.serverNow)-Date.now();}
async function api(action,extra={}){
 const res=await fetch('/.netlify/functions/test',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,id:state.id,...extra})});
 const data=await res.json().catch(()=>({ok:false,error:'Server returned an unreadable response.'}));
 if(!res.ok||!data.ok)throw Error(data.error||'Could not save your work. Check your connection.');
 bindClock(data);return data;
}
function error(err){let m=document.getElementById('msg');if(m){m.textContent=err.message||String(err);m.classList.remove('hidden');}else alert(err.message||String(err));}
function resetMessage(){const m=document.getElementById('msg');if(m)m.classList.add('hidden');}
function setBusy(value){busy=value;document.querySelectorAll('button').forEach(x=>x.disabled=value);const el=document.getElementById('saveStatus');if(el)el.textContent=value?'Saving to Google Sheets…':'Answers saved on this device';}
function applyRemote(d){
 state.id=d.id;state.page=d.page;state.status=d.status;state.name=d.name;
 state.objectiveDeadline=d.objectiveDeadline;state.essayDeadline=d.essayDeadline;
 if(d.scores)state.scores=d.scores;if(d.correct)state.correct=d.correct;
 save();
}
function startScreen(){timer.classList.add('hidden');app.innerHTML=`<div class="card intro"><div class="eyebrow">Online examination</div><h2>English Mock Test 03</h2><p class="muted">60 minutes in total: 30 minutes for the three objective-test pages, followed immediately by 30 minutes for the essay.</p><p><strong>Objective section:</strong> Reading Comprehension (6 questions, 12 points); Use of English Part 1 (25 questions, 25 points); Use of English Part 2 (13 questions, 13 points).</p><p><strong>Important:</strong> Once you proceed to the next page, you cannot return. At the end of each 30-minute countdown, that section is submitted automatically. The objective answer key appears <strong>only after</strong> you submit the essay.</p><div class="fields"><div class="field"><label for="name">Full name</label><input id="name" autocomplete="name" maxlength="120" placeholder="Your full name"></div><div class="field"><label for="student">Student ID or email</label><input id="student" maxlength="120" placeholder="Student ID or email address"></div></div><button id="start">Start Mock Test</button><p class="warning">Use the same browser and device throughout the test. Do not clear browsing data during the exam.</p><div id="msg" class="message hidden"></div></div>`;
 document.getElementById('start').onclick=async()=>{
  const name=document.getElementById('name').value.trim(),student=document.getElementById('student').value.trim();
  if(!name||!student){error(Error('Please enter your full name and Student ID / email.'));return;}
  setBusy(true);resetMessage();
  try{const d=await api('start',{name,student});applyRemote(d);render();}catch(e){setBusy(false);error(e);}
 };
}
function passageHTML(sec){if(!sec.passage.length)return '';return `<div class="passage"><h3>${esc(sec.passage[0])}</h3>${sec.passage.slice(1).map(p=>`<p>${esc(p)}</p>`).join('')}</div>`;}
function questionHTML(q,k){const chosen=state.answers[k]?.[q.number]||'';return `<section class="card qcard"><div class="qnum">Question ${q.number}</div><div class="qtext">${esc(q.text)}</div><div class="choices">${q.options.map((opt,i)=>{let letter='abcd'[i];return `<label class="option"><input type="radio" name="${q.id}" data-kind="${k}" data-no="${q.number}" value="${letter}" ${chosen===letter?'checked':''}><span><strong>${letter.toUpperCase()}.</strong> ${esc(opt)}</span></label>`}).join('')}</div></section>`;}
function stepHTML(page){return `<div class="stepbar">${[1,2,3].map(i=>`<div class="step ${i<=page?'on':''}"></div>`).join('')}</div>`;}
function objectiveScreen(){
 const ix=state.page-1,sec=DATA.sections[ix],k=['R','G','C'][ix];timer.classList.remove('hidden');
 const count=Object.keys(state.answers[k]||{}).length;
 app.innerHTML=`${stepHTML(state.page)}<div class="card"><div class="headerrow"><div><div class="eyebrow">Objective section · Page ${state.page} / 3</div><h2>${esc(sec.title)}</h2><p class="muted">${esc(sec.intro)}</p></div><span class="pill" id="answered">${count}/${sec.questions.length} answered</span></div><p class="warning">Moving forward locks this page permanently. The 30-minute timer covers all three objective pages.</p>${passageHTML(sec)}</div>${sec.questions.map(q=>questionHTML(q,k)).join('')}<div class="bottom"><div><strong>Page ${state.page} of 3</strong><div class="save" id="saveStatus">Answers saved on this device</div></div><button id="next">${state.page===3?'Submit objective section →':'Save & continue →'}</button></div><div id="msg" class="message hidden"></div>`;
 document.querySelectorAll('input[type=radio]').forEach(input=>input.onchange=()=>{
  if(!state.answers[k])state.answers[k]={};state.answers[k][input.dataset.no]=input.value;save();
  document.getElementById('answered').textContent=`${Object.keys(state.answers[k]).length}/${sec.questions.length} answered`;
 });
 document.getElementById('next').onclick=()=>nextPage(false);
}
async function nextPage(auto){
 if(busy||state.page<1||state.page>3)return;
 const ix=state.page-1,k=['R','G','C'][ix];
 if(!auto && time()>=Date.parse(state.objectiveDeadline))auto=true;
 if(!auto){const missing=DATA.sections[ix].questions.length-Object.keys(state.answers[k]||{}).length;
  const question=missing>0?`You have ${missing} unanswered question(s). Continue without answering them?`:'Move to the next page? You cannot return to this page.';
  if(!confirm(question))return;
 }
 setBusy(true);resetMessage();
 try{
  let d;
  if(auto||state.page===3)d=await api('finishObjective',{answers:state.answers});
  else d=await api('advance',{page:state.page,answers:state.answers});
  applyRemote(d);window.scrollTo(0,0);render();
 }catch(e){setBusy(false);error(e);}
}
function essayScreen(){timer.classList.remove('hidden');const essay=state.essay||'';
 app.innerHTML=`<div class="card"><div class="eyebrow">Essay · 30 minutes</div><h2>Writing Task</h2><p class="muted">Write an essay of at least 150 words. Your objective section has already been submitted and cannot be reopened.</p><div class="essayprompt"><strong>Essay topic</strong><p>${esc(DATA.essay)}</p></div><div class="headerrow"><label for="essay" style="font-weight:700">Your essay</label><span class="pill" id="wordCount">${wordCount(essay)} words</span></div><textarea id="essay" spellcheck="true" placeholder="Write your essay here…">${esc(essay)}</textarea><p class="save">Your text is saved on this device as you type. The final essay is sent to Google Sheets when you submit.</p><button id="submit">Submit Essay & See Answer Key</button><div id="msg" class="message hidden"></div></div>`;
 document.getElementById('essay').oninput=e=>{state.essay=e.target.value;save();document.getElementById('wordCount').textContent=`${wordCount(state.essay)} words`;};
 document.getElementById('submit').onclick=()=>submitEssay(false);
}
function wordCount(txt){return txt.trim()?txt.trim().split(/\s+/).length:0;}
async function submitEssay(auto){
 if(busy||state.page!==4)return;
 if(!auto && time()>=Date.parse(state.essayDeadline))auto=true;
 if(!auto&&!confirm('Submit your essay now? You will not be able to edit it afterwards.'))return;
 setBusy(true);resetMessage();
 try{const d=await api('submitEssay',{essay:state.essay});applyRemote(d);window.scrollTo(0,0);render();}
 catch(e){setBusy(false);error(e);}
}
function resultScreen(){timer.classList.add('hidden');let s=state.scores||{},keys=state.correct||{};
 app.innerHTML=`<div class="card"><div class="eyebrow">Submission confirmed</div><h2>Mock Test 03 · Completed</h2><p>Your objective answers and essay have been received. Your essay will be evaluated separately by your teacher.</p><div class="resultgrid"><div class="result"><span>Reading</span><strong>${s.R??'–'}/12</strong></div><div class="result"><span>Use of English 1</span><strong>${s.G??'–'}/25</strong></div><div class="result"><span>Use of English 2</span><strong>${s.C??'–'}/13</strong></div><div class="result"><span>Total</span><strong>${s.total??'–'}/50</strong></div></div></div><div class="card"><h2>Objective Answer Key</h2><p class="muted">Correct answers are provided after completion of both sections. Your choice appears beside each answer.</p>${DATA.sections.map((sec,ix)=>{const k=['R','G','C'][ix];return `<h3>${esc(sec.title)}</h3>${sec.questions.map(q=>{const correct=(keys[k]||'')[q.number-1],selected=state.answers[k]?.[q.number]||'–',ok=selected===correct;return `<div class="answerline"><strong>${q.number}.</strong> <span class="${ok?'right':'wrong'}">${ok?'✓':'✗'} Your answer: ${selected.toUpperCase()}</span> · Correct: <strong>${(correct||'–').toUpperCase()}</strong> — ${esc(q.options['abcd'.indexOf(correct)]||'')}</div>`}).join('')}`}).join('')}</div>`;
}
function render(){busy=false; if(!state.id){startScreen();return;}if(state.page>=5){resultScreen();return;}if(state.page===4){essayScreen();return;}objectiveScreen();clock();}
function clock(){if(!state.id||state.page>=5)return;
 const deadline=state.page===4?state.essayDeadline:state.objectiveDeadline;
 if(!deadline)return;
 const secs=Math.max(0,Math.ceil((Date.parse(deadline)-time())/1000));
 timer.textContent=`${String(Math.floor(secs/60)).padStart(2,'0')}:${String(secs%60).padStart(2,'0')}`;
 timer.classList.toggle('danger',secs<=120);
 if(secs===0 && !busy && !autoInProgress){
  autoInProgress=true;
  (state.page===4?submitEssay(true):nextPage(true)).finally(()=>{autoInProgress=false;});
 }
}
window.addEventListener('beforeunload',()=>save());
async function init(){
 if(!state.id){startScreen();return;}
 app.innerHTML='<div class="card">Restoring your exam session…</div>';
 try{const d=await api('resume');applyRemote(d);render();}
 catch(e){app.innerHTML=`<div class="card"><h2>Connection problem</h2><p id="msg" class="message">${esc(e.message)}</p><button id="retry">Retry connection</button></div>`;document.getElementById('retry').onclick=init;}
}
setInterval(clock,500);init();
})();
