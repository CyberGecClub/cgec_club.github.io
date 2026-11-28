'use strict';
const DATA_URL = 'lessons.json';
const $ = (selector, root=document) => root.querySelector(selector);
let course = null, pyodide = null, currentId = null;
const STORAGE_KEY = 'cybergec-python-course-v1';
let progress = loadProgress();

function loadProgress(){ try{return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {done:[], quizzes:{}};}catch{return {done:[],quizzes:{}};} }
function saveProgress(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); updateProgress(); }
function escapeHTML(value){return String(value).replace(/[&<>"']/g, ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function updateProgress(){
  if(!course)return;
  const total=course.lessons.length, pct=Math.round(progress.done.length/total*100);
  $('#progress-label').textContent=`${pct}% complete`;
  $('#progress-fill').style.width=`${pct}%`;
  $('#progress-bar').setAttribute('aria-valuenow',String(pct));
  document.querySelectorAll('.nav-link[data-id]').forEach(b=>{const done=progress.done.includes(b.dataset.id);const mark=b.querySelector('.done');if(mark)mark.textContent=done?'✓':'';});
}
function renderNav(){
 const groups=new Map();
 course.lessons.forEach(l=>{if(!groups.has(l.group))groups.set(l.group,[]);groups.get(l.group).push(l);});
 $('#lesson-nav').innerHTML=[...groups].map(([group,items])=>`<div class="nav-group"><h2>${escapeHTML(group)}</h2>${items.map(l=>`<button class="nav-link" data-id="${escapeHTML(l.id)}" type="button" ${l.id===currentId?'aria-current="page"':''}>${escapeHTML(l.title)} <span class="done">${progress.done.includes(l.id)?'✓':''}</span></button>`).join('')}</div>`).join('');
 document.querySelectorAll('.nav-link[data-id]').forEach(b=>b.addEventListener('click',()=>{showLesson(b.dataset.id);$('#sidebar').classList.remove('open');$('#menu-toggle').setAttribute('aria-expanded','false');}));
 updateProgress();
}
function renderGlossary(){
 const terms=new Map();
 course.lessons.forEach(l=>(l.glossary||[]).forEach(([term,meaning])=>terms.set(term,meaning)));
 $('#content').innerHTML=`<div class="hero"><span class="eyebrow">Course dictionary</span><h1>Glossary</h1><p>New words explained in simple language. You can return here whenever a word feels unfamiliar.</p></div><div class="glossary-grid">${[...terms].sort((a,b)=>a[0].localeCompare(b[0])).map(([term,meaning])=>`<article class="glossary-item"><h3>${escapeHTML(term)}</h3><p>${escapeHTML(meaning)}</p></article>`).join('')}</div>`;
 $('#glossary-link').setAttribute('aria-current','page');document.querySelectorAll('.nav-link[data-id]').forEach(b=>b.removeAttribute('aria-current'));
}
function renderExercise(ex,index){
 const id=`${currentId}-${index}`;
 return `<article class="exercise" data-exercise="${id}"><p class="eyebrow">${escapeHTML(ex.level)} exercise</p><h3>${escapeHTML(ex.title)}</h3><p>${escapeHTML(ex.prompt)}</p><div class="code-wrap"><div class="code-head"><span>Python starter</span><span>Ctrl + Enter to run</span></div><textarea class="code-editor" id="code-${id}" spellcheck="false" aria-label="${escapeHTML(ex.title)} Python code">${escapeHTML(ex.starterCode)}</textarea><pre class="output" id="out-${id}" aria-live="polite">Your result will appear here.</pre></div><div class="action-row"><button class="button button-primary run-btn" data-id="${id}" type="button">Run code</button><button class="button button-secondary reset-btn" data-id="${id}" type="button">Reset</button><button class="button button-secondary solution-btn" data-id="${id}" type="button">Show solution</button><button class="button button-secondary check-btn" data-id="${id}" type="button">Check answer</button></div><div class="feedback" id="feedback-${id}" role="status">Try the task. You can ask for a hint at any time.</div>${ex.hints.map((hint,i)=>`<details><summary>Hint ${i+1} ${i===0?'(small clue)':i===1?'(more help)':'(strong clue)'}</summary><p>${escapeHTML(hint)}</p></details>`).join('')}<details><summary>Expected output</summary><p>${escapeHTML(ex.expectedOutput)}</p></details></article>`;
}
function showLesson(id){
 currentId=id;$('#glossary-link').removeAttribute('aria-current');
 const lesson=course.lessons.find(l=>l.id===id);if(!lesson)return;
 renderNav();
 const exerciseHTML=(lesson.exercises||[]).map(renderExercise).join('');
 const quizHTML=lesson.quiz.map((q,i)=>`<article class="quiz-card" data-quiz="${i}"><h3>${i+1}. ${escapeHTML(q.q)}</h3>${q.options.map((opt,j)=>`<button class="quiz-option" type="button" data-q="${i}" data-a="${j}">${escapeHTML(opt)}</button>`).join('')}<div class="feedback" id="quiz-feedback-${i}" role="status" aria-live="polite">Choose one answer.</div></article>`).join('');
 $('#content').innerHTML=`<div class="hero"><span class="eyebrow">${escapeHTML(lesson.group)} · ${escapeHTML(lesson.duration)}</span><h1>${escapeHTML(lesson.title)}</h1><p>${escapeHTML(lesson.explanation)}</p><div class="meta"><span>⏱ ${escapeHTML(lesson.duration)}</span><span>✓ Beginner level</span>${lesson.id==='capstone'?'<span class="capstone-tag">Final project</span>':''}</div></div>
 <section class="panel"><h2>What you will learn</h2><ul class="objective-list">${lesson.objectives.map(x=>`<li>${escapeHTML(x)}</li>`).join('')}</ul></section>
 <section class="panel"><h2>First, a real-life example</h2><div class="analogy">${escapeHTML(lesson.analogy)}</div></section>
 <section><h2>Small learning steps</h2>${lesson.steps.map((s,i)=>`<article class="step-card"><h3><span class="step-number">${i+1}</span>${escapeHTML(s.title)}</h3><p>${escapeHTML(s.body)}</p><p class="muted"><strong>Pause:</strong> Can you explain this idea in your own words before moving on?</p></article>`).join('')}</section>
 <section><h2>Guided practice</h2><p>${escapeHTML(lesson.task)}</p>${exerciseHTML}</section>
 <section class="panel mistakes"><h2>Common mistakes</h2><ul>${lesson.commonMistakes.map(x=>`<li>${escapeHTML(x)}</li>`).join('')}</ul></section>
 <section><h2>Quick quiz</h2><p>Choose an answer. You will see a simple explanation straight away.</p>${quizHTML}<div class="feedback" id="quiz-total" role="status">Complete the quiz to record your result.</div></section>
 <section class="panel"><h2>Where this is used in defensive security</h2><p>${escapeHTML(lesson.defensiveUse)}</p></section>
 <section class="panel"><h2>Learn a little more</h2><ul class="resource-list">${lesson.resources.map(([name,url])=>`<li><a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(name)}</a></li>`).join('')}</ul><p class="muted">Links are provided as learning suggestions. Check that they still work before publishing.</p></section>
 <div class="lesson-footer"><button id="prev-lesson" class="button button-secondary" type="button">← Previous lesson</button><button id="complete-lesson" class="button button-primary" type="button">${progress.done.includes(id)?'Completed ✓':'Mark lesson complete'}</button><button id="next-lesson" class="button button-secondary" type="button">Next lesson →</button></div>`;
 wireExercises(lesson);wireQuiz(lesson);
 const index=course.lessons.findIndex(l=>l.id===id);
 $('#prev-lesson').disabled=index===0;$('#next-lesson').disabled=index===course.lessons.length-1;
 $('#prev-lesson').addEventListener('click',()=>showLesson(course.lessons[index-1].id));
 $('#next-lesson').addEventListener('click',()=>showLesson(course.lessons[index+1].id));
 $('#complete-lesson').addEventListener('click',()=>{if(!progress.done.includes(id))progress.done.push(id);saveProgress();$('#complete-lesson').textContent='Completed ✓';});
 $('#main').focus({preventScroll:true});window.scrollTo({top:0,behavior:'smooth'});
}
function wireExercises(lesson){
 lesson.exercises.forEach((ex,i)=>{
  const id=`${lesson.id}-${i}`, editor=$(`#code-${id}`), output=$(`#out-${id}`), feedback=$(`#feedback-${id}`);
  const run=async()=>{if(!pyodide){output.textContent='Python is still loading. Please wait a moment and try again.';return;}try{pyodide.setStdout({batched:s=>{output.textContent+=s;}});pyodide.setStderr({batched:s=>{output.textContent+=s;}});output.textContent='';await pyodide.runPythonAsync(editor.value);if(!output.textContent)output.textContent='Code ran successfully. (No printed output.)';feedback.className='feedback';feedback.textContent='Your code ran. Now use Check answer to compare it with the task.';}catch(err){output.textContent='Python could not run this code.';feedback.className='feedback bad';feedback.textContent='A small fix is needed. Check spelling, quotation marks, brackets, and indentation. Details: '+String(err).split('\\n')[0];}};
  $(`.run-btn[data-id="${id}"]`).addEventListener('click',run);
  editor.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();run();}});
  $(`.reset-btn[data-id="${id}"]`).addEventListener('click',()=>{editor.value=ex.starterCode;output.textContent='Your result will appear here.';feedback.className='feedback';feedback.textContent='Starter code restored. Try again!';});
  $(`.solution-btn[data-id="${id}"]`).addEventListener('click',()=>{editor.value=ex.solution;feedback.textContent='Solution shown. Read each line, then run it and try to explain it.';});
  $(`.check-btn[data-id="${id}"]`).addEventListener('click',async()=>{await run();const text=output.textContent.trim();const expected=String(ex.expectedOutput).trim();const pass=ex.validation==='sha256' ? /^[a-f0-9]{64}$/i.test(text) : (ex.checks||[]).some(c=>c && text.includes(c)) || (expected.length>0 && text===expected);feedback.className='feedback '+(pass?'good':'bad');feedback.textContent=pass?'Great work! Your output matches the task. Keep going.':'Not quite yet. Compare your output with the expected result, open a hint, and check spelling and indentation.';});
 });
}
function wireQuiz(lesson){
 const answers={};
 document.querySelectorAll('.quiz-option').forEach(btn=>btn.addEventListener('click',()=>{
  const qi=Number(btn.dataset.q),ai=Number(btn.dataset.a),q=lesson.quiz[qi];answers[qi]=ai;
  const card=btn.closest('.quiz-card');card.querySelectorAll('.quiz-option').forEach(b=>{b.disabled=true;if(Number(b.dataset.a)===q.answer)b.classList.add('correct');else if(b===btn)b.classList.add('incorrect');});
  const ok=ai===q.answer,fb=$(`#quiz-feedback-${qi}`);fb.className='feedback '+(ok?'good':'bad');fb.textContent=(ok?'Correct! ':'Good try. The best answer is highlighted. ')+q.why;
  if(Object.keys(answers).length===lesson.quiz.length){const score=lesson.quiz.filter((item,i)=>answers[i]===item.answer).length;progress.quizzes[lesson.id]=score;saveProgress();$('#quiz-total').textContent=`Quiz result: ${score} out of ${lesson.quiz.length}. ${score===lesson.quiz.length?'Excellent work!':'Review the explanations and try the lesson again.'}`;}
 }));
}
async function start(){
 try{const response=await fetch(DATA_URL);if(!response.ok)throw new Error('Could not load lessons.json');course=await response.json();renderNav();showLesson(course.lessons[0].id);}
 catch(err){$('#content').innerHTML=`<div class="panel"><h1>Course could not load</h1><p>Check that you started the local web server and that lessons.json is in the same folder as index.html.</p><p class="muted">${escapeHTML(err.message)}</p></div>`;}
}
$('#glossary-link').addEventListener('click',renderGlossary);
$('#menu-toggle').addEventListener('click',()=>{const open=$('#sidebar').classList.toggle('open');$('#menu-toggle').setAttribute('aria-expanded',String(open));});
$('#theme-toggle').addEventListener('click',()=>{const dark=document.body.classList.toggle('dark');$('#theme-toggle').textContent=dark?'Use light mode':'Use dark mode';$('#theme-toggle').setAttribute('aria-pressed',String(dark));localStorage.setItem('cybergec-theme',dark?'dark':'light');});
if(localStorage.getItem('cybergec-theme')==='dark'){document.body.classList.add('dark');$('#theme-toggle').textContent='Use light mode';$('#theme-toggle').setAttribute('aria-pressed','true');}
(async()=>{try{if(typeof loadPyodide!=='function')throw new Error('Pyodide could not be reached. Check internet access.');pyodide=await loadPyodide({indexURL:'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/'});$('#runtime-status').textContent='Python is ready';}catch(e){$('#runtime-status').textContent='Python unavailable — check internet';console.warn(e);}})();
start();
