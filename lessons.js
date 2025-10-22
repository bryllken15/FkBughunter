// Lessons module with mock data and quiz-based unlocking
import { auth } from './supabase-client.js';

const qs = (s)=>document.querySelector(s);
const qsa = (s)=>Array.from(document.querySelectorAll(s));

// Mock course data
const courses = {
  html: [
    { id: 'html-1', title: 'Intro to HTML', content: 'HTML structures content with elements and tags.', quiz: { question: 'What does HTML stand for?', options: ['Hyperlinks and Text Markup Language','Hyper Text Markup Language','Home Tool Markup Language'], answerIndex: 1 } },
    { id: 'html-2', title: 'HTML Elements', content: 'Common elements include <p>, <a>, <img>, <div>.', quiz: { question: 'Which tag creates a hyperlink?', options: ['<link>','<a>','<href>'], answerIndex: 1 } },
    { id: 'html-3', title: 'Forms & Inputs', content: 'Forms collect user input using <form> and <input>.', quiz: { question: 'Which attribute is needed to send form data?', options: ['method','alt','src'], answerIndex: 0 } }
  ],
  css: [
    { id: 'css-1', title: 'Intro to CSS', content: 'CSS styles HTML elements using selectors.', quiz: { question: 'Which property changes text color?', options: ['background','font-style','color'], answerIndex: 2 } },
    { id: 'css-2', title: 'Box Model', content: 'Content, padding, border, margin make the box model.', quiz: { question: 'Which is outside the border?', options: ['padding','margin','content'], answerIndex: 1 } },
    { id: 'css-3', title: 'Flexbox Basics', content: 'Flexbox aligns items along main and cross axes.', quiz: { question: 'Which enables Flexbox?', options: ['display: grid','display: flex','position: flex'], answerIndex: 1 } }
  ],
  javascript: [
    { id: 'js-1', title: 'Intro to JS', content: 'JavaScript adds interactivity to web pages.', quiz: { question: 'How do you declare a variable?', options: ['var x = 1;','int x = 1;','let x: number = 1'], answerIndex: 0 } },
    { id: 'js-2', title: 'Functions', content: 'Functions encapsulate reusable logic.', quiz: { question: 'How to define a function?', options: ['function f(){}','def f():','func f(){}'], answerIndex: 0 } },
    { id: 'js-3', title: 'Arrays', content: 'Arrays store ordered lists of values.', quiz: { question: 'Which creates an array?', options: ['{}','[]','()'], answerIndex: 1 } }
  ]
};

const screens = {
  languages: null, // Language grid is always visible in left column
  lessons: qs('#screen-lessons'),
  detail: qs('#screen-detail')
};

const langGrid = qs('#lang-grid');
const lessonCards = qs('#lesson-cards');
const lessonsLanguage = qs('#lessons-language');

const state = {
  language: null,
  difficulty: 'easy',
  lessons: [],
  currentIndex: 0,
  userId: null,
  selectedOption: null
};

function getProgress(lang){
  try { return new Set(JSON.parse(localStorage.getItem(`lessonProgress:${lang}`) || '[]')); } catch { return new Set(); }
}

function setProgress(lang, set){
  localStorage.setItem(`lessonProgress:${lang}`, JSON.stringify([...set]));
}

function show(screen){
  // Hide all screens except languages (which is always visible)
  if (screens.lessons) screens.lessons.classList.remove('active');
  if (screens.detail) screens.detail.classList.remove('active');
  
  if (screens[screen]) {
    screens[screen].classList.add('active');
  }
}

function renderLangGrid(){
  const languages = ['html','css','javascript'];
  const titles = { html:'HTML', css:'CSS', javascript:'JavaScript' };
  langGrid.innerHTML = languages.map(lang=>{
    const progress = getProgress(lang);
    const total = courses[lang].length;
    const done = progress.size;
    const pct = total? Math.round((done/total)*100):0;
    return `<div class="card" data-lang="${lang}">
      <div class="title">${titles[lang]}</div>
      <div class="meta">${pct}% complete</div>
      <div class="progress"><div style="width:${pct}%"></div></div>
    </div>`;
  }).join('');
  qsa('#lang-grid .card').forEach(card=>card.addEventListener('click', ()=>{
    const lang = card.getAttribute('data-lang');
    openLessons(lang);
  }));
}

function openLessons(language){
  state.language = language;
  lessonsLanguage.textContent = {html:'HTML', css:'CSS', javascript:'JavaScript'}[language] || language;
  loadLessons();
  show('lessons');
}

function loadLessons(){
  state.lessons = courses[state.language];
  const progress = getProgress(state.language);
  lessonCards.innerHTML = state.lessons.map((l, idx)=>{
    const unlocked = idx===0 || progress.has(state.lessons[idx-1].id);
    const lock = unlocked? '' : '<span class="meta">Locked</span>';
    const btn = unlocked? `<button class="play-now-btn start-lesson" data-idx="${idx}">Start Lesson</button>`:'';
    return `<div class="card">
      <div class="title">${l.title}</div>
      <div class="meta">Lesson ${idx+1} of ${state.lessons.length}</div>
      ${lock}
      ${btn}
    </div>`;
  }).join('');
  qsa('.start-lesson').forEach(btn=>btn.addEventListener('click', ()=>{
    const idx = parseInt(btn.getAttribute('data-idx'),10);
    openDetail(idx);
  }));
}

function openDetail(idx){
  state.currentIndex = idx;
  state.selectedOption = null;
  const l = state.lessons[idx];
  qs('#detail-title').textContent = l.title;
  qs('#concept-title').textContent = 'Concept';
  qs('#concept-text').textContent = l.content;
  qs('#buggy-code').textContent = '/* Example for practice only */\n// No live editor in this mock';
  qs('#correct-code').textContent = '/* Example solution */\n// Learn by reading and taking quiz';
  renderQuiz(l.quiz);
  updateDetailFooter();
  show('detail');
}

function renderQuiz(quiz){
  const questionEl = qs('#quiz-question');
  const optionsEl = qs('#quiz-options');
  const feedbackEl = qs('#quiz-feedback');
  questionEl.textContent = quiz.question;
  feedbackEl.textContent = '';
  feedbackEl.className = 'quiz-feedback';
  optionsEl.innerHTML = quiz.options.map((opt, i)=>`<div class="option" data-idx="${i}">${opt.replace(/</g,'&lt;').replace(/>/g,'&gt;')}</div>`).join('');
  qsa('#quiz-options .option').forEach(opt=>opt.addEventListener('click', ()=>{
    qsa('#quiz-options .option').forEach(o=>o.classList.remove('selected'));
    opt.classList.add('selected');
    state.selectedOption = parseInt(opt.getAttribute('data-idx'),10);
  }));
}

function submitQuiz(){
  const l = state.lessons[state.currentIndex];
  const quiz = l.quiz;
  const feedbackEl = qs('#quiz-feedback');
  if (state.selectedOption == null){
    feedbackEl.textContent = 'Please select an option.';
    feedbackEl.className = 'quiz-feedback error';
    return;
  }
  if (state.selectedOption === quiz.answerIndex){
    feedbackEl.textContent = 'Correct! Lesson completed.';
    feedbackEl.className = 'quiz-feedback success';
    const prog = getProgress(state.language);
    prog.add(l.id);
    setProgress(state.language, prog);
    updateDetailFooter();
  } else {
    feedbackEl.textContent = 'Not quite. Try again!';
    feedbackEl.className = 'quiz-feedback error';
  }
}

function updateDetailFooter(){
  const prog = getProgress(state.language);
  const doneCount = Array.from(prog).length;
  const total = state.lessons.length;
  qs('#progress-chip').textContent = `${doneCount} of ${total} lessons complete`;
}

function nextLesson(){
  const next = state.currentIndex + 1;
  const prog = getProgress(state.language);
  if (next < state.lessons.length){
    // Only allow going next if current is completed
    const currentId = state.lessons[state.currentIndex].id;
    if (!prog.has(currentId)){
      const feedbackEl = qs('#quiz-feedback');
      feedbackEl.textContent = 'Complete the lesson quiz to unlock the next lesson.';
      feedbackEl.className = 'quiz-feedback error';
      return;
    }
    openDetail(next);
  } else {
    loadLessons();
    show('lessons');
  }
}

// Event bindings
qs('#back-to-languages').addEventListener('click', ()=> show('lessons'));
qs('#back-to-lessons').addEventListener('click', ()=> show('lessons'));
qsa('.tabs .tab').forEach(t=> t.addEventListener('click', ()=>{
  qsa('.tabs .tab').forEach(tt=>tt.classList.toggle('active', tt===t));
  // Tabs are visual only in this mock since difficulty not used
}));
qs('#submit-quiz').addEventListener('click', submitQuiz);
qs('#next-lesson').addEventListener('click', nextLesson);

// Init
auth.getCurrentUser?.().then(({ user })=>{ state.userId = user?.id || null; }).finally(()=>{
  const urlParams = new URLSearchParams(location.search);
  const lang = urlParams.get('lang');
  if (lang && courses[lang]) {
    openLessons(lang);
  } else {
    renderLangGrid();
    // Language grid is always visible, no need to show it
  }
});


