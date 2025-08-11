// Grade calculator
function letterGrade(pct){
  if (pct >= 94) return 'A';
  if (pct >= 90) return 'A−';
  if (pct >= 87) return 'B+';
  if (pct >= 84) return 'B';
  if (pct >= 80) return 'B−';
  if (pct >= 77) return 'C+';
  if (pct >= 74) return 'C';
  if (pct >= 70) return 'C−';
  if (pct >= 67) return 'D+';
  if (pct >= 64) return 'D';
  if (pct >= 60) return 'D−';
  return 'F';
}

document.getElementById('calc').addEventListener('click', () => {
  const d = parseFloat(document.getElementById('g-disc').value||0);
  const m = parseFloat(document.getElementById('g-mod').value||0);
  const f = parseFloat(document.getElementById('g-final').value||0);
  if([d,m,f].some(x => isNaN(x) || x<0 || x>100)){
    document.getElementById('calc-out').textContent = 'Enter valid percentages from 0–100.';
    return;
  }
  const total = d*0.40 + m*0.35 + f*0.25;
  document.getElementById('calc-out').textContent = `Final: ${total.toFixed(2)}% (${letterGrade(total)})`;
});

// What-if simulator
function updateWhatIf(){
  const d = +document.getElementById('s-disc').value;
  const m = +document.getElementById('s-mod').value;
  const f = +document.getElementById('s-final').value;
  document.getElementById('s-disc-val').textContent = d;
  document.getElementById('s-mod-val').textContent = m;
  document.getElementById('s-final-val').textContent = f;
  const total = d*0.40 + m*0.35 + f*0.25;
  document.getElementById('whatif').textContent = `Projected: ${total.toFixed(1)}% (${letterGrade(total)})`;
}
['s-disc','s-mod','s-final'].forEach(id => document.getElementById(id).addEventListener('input', updateWhatIf));
updateWhatIf();

// Quiz
const quizData = [
  {q:'What time are assignments due on the listed date?', a:['11:59 PM (ET)','5:00 PM (ET)','No specific time'], correct:0},
  {q:'How many adjusted due dates can you request across the semester?', a:['Unlimited','3','1'], correct:1},
  {q:'When is the initial discussion post due?', a:['Sunday','Thursday','Monday'], correct:1},
  {q:'How many replies are required for each discussion?', a:['At least one','At least two','None'], correct:1},
  {q:'What happens if the final project is late?', a:['10% penalty per day','50% penalty','Assigned a 0'], correct:2},
  {q:'Which style guide is required for written work?', a:['APA 6th','APA 7th','MLA'], correct:1},
  {q:'Subject lines in emails should include…', a:['EDRD 624','Personal emojis','Your phone number'], correct:0},
  {q:'Unauthorized use of AI to create assignment content without permission and citation is…', a:['Encouraged','Neutral','Academic dishonesty'], correct:2}
];
const quizContainer = document.getElementById('quiz');
quizData.forEach((item, i) => {
  const wrap = document.createElement('div');
  wrap.className = 'q';
  const h = document.createElement('h4');
  h.textContent = `${i+1}. ${item.q}`;
  wrap.appendChild(h);
  item.a.forEach((opt, j) => {
    const id = `q${i}a${j}`;
    const label = document.createElement('label');
    label.innerHTML = `<input type="radio" name="q${i}" value="${j}"> ${opt}`;
    wrap.appendChild(label);
  });
  quizContainer.appendChild(wrap);
});
document.getElementById('check-quiz').addEventListener('click', () => {
  let score = 0;
  quizData.forEach((item, i) => {
    const chosen = document.querySelector(`input[name="q${i}"]:checked`);
    if (chosen && +chosen.value === item.correct) score++;
  });
  const percent = Math.round((score/quizData.length)*100);
  document.getElementById('quiz-result').textContent = `You scored ${score}/${quizData.length} (${percent}%). ${percent>=80?'Nice job!':'Review the sections above and try again.'}`;
});

// Drag and drop
const draggables = document.querySelectorAll('.draggable');
const dropzones = document.querySelectorAll('.dropzone');
draggables.forEach(el => {
  el.addEventListener('dragstart', e => e.dataTransfer.setData('text/plain', el.dataset.match));
});
dropzones.forEach(zone => {
  zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('over'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('over'));
  zone.addEventListener('drop', e => {
    e.preventDefault();
    const match = e.dataTransfer.getData('text/plain');
    zone.classList.remove('over');
    const card = [...draggables].find(c => c.dataset.match === match && !c.parentElement.classList.contains('dropzone'));
    if (card) zone.appendChild(card);
    zone.dataset.filled = '1';
  });
});
document.getElementById('check-dd').addEventListener('click', () => {
  let correct = 0;
  dropzones.forEach(zone => {
    const target = zone.dataset.target;
    const child = zone.querySelector('.draggable');
    if (child && child.dataset.match === target) correct++;
  });
  document.getElementById('dd-result').textContent = correct === 3 ? 'Perfect placements!' : `You have ${correct}/3 correct. Adjust and try again.`;
});

// Email etiquette check
document.getElementById('check-email').addEventListener('click', () => {
  const subj = (document.getElementById('email-subj').value || '').toLowerCase();
  const greet = (document.getElementById('email-greet').value || '').toLowerCase();
  const goodSubj = subj.includes('edrd 624');
  const goodGreet = greet.startsWith('dear ') && greet.includes('dr.') || greet.includes('dr ');
  let msg = [];
  msg.push(goodSubj ? '✅ Subject includes “EDRD 624”.' : '❌ Add “EDRD 624” to the subject.');
  msg.push(goodGreet ? '✅ Professional greeting detected.' : '❌ Use a greeting like “Dear Dr. Yu,”');
  document.getElementById('email-result').textContent = msg.join(' ');
});

// Keyword highlight
function escapeHtml(s){return s.replace(/[&<>"']/g, m=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]))}
document.getElementById('search-btn').addEventListener('click', () => {
  const kw = (document.getElementById('search').value||'').trim();
  const target = document.getElementById('syllabus-excerpt');
  const original = target.getAttribute('data-original') || target.innerHTML;
  if (!target.getAttribute('data-original')) target.setAttribute('data-original', original);
  if(!kw){ target.innerHTML = original; return; }
  // Simple highlight
  const regex = new RegExp(`(${kw.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')})`,'gi');
  target.innerHTML = original.replace(regex, '<mark>$1</mark>');
});
