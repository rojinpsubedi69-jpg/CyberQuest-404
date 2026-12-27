import { LESSONS, STAGES, CAREERS, LABS } from './curriculum.js';
import { makeQuiz, scoreQuiz, competencyFor, recommendedDifficulty, getUnlockedLessonIds, skillDelta } from './logic.js';

const STORAGE_KEY = 'cyberquest.v1';
const ACTIVE_ACCOUNT_KEY = 'cyberquest.active-account.v1';
const STUDENT_REGISTRY_KEY = 'cyberquest.school-students.v1';
const TEACHER_REGISTRY_KEY = 'cyberquest.school-teachers.v1';
const STUDENT_PROGRESS_PREFIX = 'cyberquest.student-progress.v1.';
const LEGACY_PROGRESS_MIGRATED_KEY = 'cyberquest.legacy-progress-migrated.v1';
const SCHOOLS = [
  {id:'northstar-stem',name:'Northstar STEM Academy'},
  {id:'riverside-collegiate',name:'Riverside Collegiate'},
  {id:'cedar-valley',name:'Cedar Valley High School'},
  {id:'lakeside-technical',name:'Lakeside Technical College'},
  {id:'eastbridge-senior',name:'Eastbridge Senior School'}
];
const DEMO_ROSTER = {
  [SCHOOLS[0].id]: {
    students:['STU-101','STU-102','STU-103','STU-104','STU-105'],
    teachers:['TCH-201'],
    invigilators:['INV-901'],
    assignments:{'TCH-201':['STU-101','STU-102','STU-103','STU-104','STU-105']}
  }
};
const SKILL_CATEGORIES = [
  { name:'Cybersecurity Foundations', ids:[1,2,3,4,5] },
  { name:'Password Security', ids:[6,7,8,9,10] },
  { name:'Privacy & Identity', ids:[11,12,13,14,15] },
  { name:'Phishing Awareness', ids:[16,17,18,19,20] },
  { name:'Networking', ids:[21,22,23,24,25] },
  { name:'Ethical Security', ids:[36,37,38,39,40] },
  { name:'Web Security', ids:[26,27,28,29,30] },
  { name:'Device Security', ids:[31,32,33,34,35] },
  { name:'Defensive Security', ids:[41,42,43,44,45,48] },
  { name:'Cloud Security', ids:[46] },
  { name:'AI & Emerging Security', ids:[47] },
  { name:'Integrated Skills', ids:[49,50] }
];
const LEVELS = ['Beginner','Intermediate','Advanced'];
const MAX_HEARTS = 5;
const DEMO_CODES = { hearts:'CQ404-HEARTS-5X9Q-7V2M-K8RD-P3LA-Z6WF-N4TC', certificate:'CQ404-ADMIN-PREVIEW-9KX4-V2RM-7QPW-3D8L-H6NC-Z5TA' };
const pageNames = { learn:'LEARNING PATH', practice:'PRACTICE LAB', skills:'SKILL DEVELOPMENT', careers:'CAREER EXPLORER', mentor:'AI CYBER MENTOR', profile:'MY PROFILE', teacher:'TEACHER SNAPSHOT', invigilator:'INVIGILATOR OVERSIGHT' };
const emailSamples = [
  { sender:'it-support@school.example.test', subject:'Your account needs attention', body:'A sign-in was detected. Open the official school portal from your saved bookmark to review account activity.', suspicious:false, why:'The sender domain and message context are consistent in this fictional example. Still verify through the official portal rather than relying on the email link.' },
  { sender:'security@sch0ol-account.example.test', subject:'URGENT: mailbox will close in 20 minutes', body:'Your mailbox will be deleted. Confirm your password and one-time code at the link below immediately.', suspicious:true, why:'The sender uses a lookalike spelling, creates artificial urgency, and asks for credentials and a one-time code.' },
  { sender:'billing@parcel-example.test', subject:'Unexpected delivery fee', body:'A delivery you did not order is waiting. Pay a small fee using this unfamiliar payment page.', suspicious:true, why:'The message is unexpected and asks for payment through an unfamiliar destination. Verify any delivery through the carrier’s official app.' },
  { sender:'newsletter@library.example.test', subject:'New digital library resources', body:'Your subscribed library newsletter is ready. You can open the library site using your normal saved address.', suspicious:false, why:'The message is expected and does not ask for credentials or unusual payment. Continue to use the known official site.' },
  { sender:'principal.office@school-help.example.test', subject:'Send student list to this new address', body:'Please send the full student list today. Do not call to confirm because this is confidential.', suspicious:true, why:'The request involves sensitive data, an unfamiliar address, urgency, and pressure not to verify independently.' }
];
const sampleUrls = [
  'https://accounts.example.test/sign-in',
  'https://school.example.test.verify-login.example.test/session',
  'http://192.0.2.44/account',
  'https://portal.example.test@bad.example.test/login',
  'https://library.example.test/resources'
];
const logSamples = [
  { time:'08:14:02', user:'mira.k', source:'10.0.4.18', event:'Successful sign-in', status:'Normal', suspicious:false, why:'A routine successful sign-in from a known fictional internal address.' },
  { time:'08:17:41', user:'admin', source:'198.51.100.77', event:'12 failed sign-ins in 2 minutes', status:'Investigate', suspicious:true, why:'A burst of failed attempts against a privileged account may indicate password guessing or a misconfigured service. Verify context and follow the response plan.' },
  { time:'08:22:10', user:'lee.p', source:'10.0.7.31', event:'Password reset completed', status:'Normal', suspicious:false, why:"A normal password reset can be expected, but compare it with the user's confirmed request when context is available." },
  { time:'08:26:59', user:'finance.shared', source:'203.0.113.92', event:'Successful sign-in after repeated failures', status:'Investigate', suspicious:true, why:'A success after repeated failed attempts from an unfamiliar source deserves investigation and identity verification.' },
  { time:'08:30:12', user:'backup-job', source:'10.0.1.9', event:'Scheduled backup completed', status:'Normal', suspicious:false, why:'This event matches a routine scheduled backup in the fictional environment.' }
];
const cloudSettings = [
  { id:'public', title:'Storage bucket access', detail:'Public read access for all objects', enabled:true, safe:false, why:'Public access can expose files to anyone. Restrict access to approved identities and services.' },
  { id:'guest', title:'Guest role', detail:'Guest users can view staff records', enabled:true, safe:false, why:'Guest access should not expose staff records. Apply role-based least privilege.' },
  { id:'mfa', title:'Administrator MFA', detail:'MFA required for administrators', enabled:false, safe:true, why:'Require MFA for privileged accounts to add protection beyond a password.' },
  { id:'logs', title:'Audit logging', detail:'Administrative activity is recorded', enabled:false, safe:true, why:'Audit logs help investigate changes and unusual access. Protect and review them.' }
];
const responseSteps = [
  'Record what was reported and preserve relevant evidence.',
  'Notify the approved security or support contact.',
  'Contain the affected account using the established response process.',
  'Reset credentials and revoke active sessions through trusted channels.',
  'Review activity, restore safely, and document lessons learned.'
];
const GAME_MISSIONS = [
  {id:'fake-link',title:'Spot the Fake Link',skill:'Phishing URLs',icon:'⌁',kind:'flags',short:'Pick out the sender, link, and urgency clues.'},
  {id:'otp-trap',title:'The OTP Trap',skill:'OTP scams',icon:'▣',kind:'choice',safe:1,short:'Handle a request for a one-time sign-in code.',prompt:'A message says your account will be locked unless you reply with the six-digit code that just arrived.',choices:['Send the code so support can unlock the account.','Do not share the code; open the official app or contact support using a saved route.','Forward the code to a friend and ask if it looks real.'],explain:'A one-time code is a sign-in secret. Verify unexpected account warnings through the official app or known support channel.'},
  {id:'app-permissions',title:'Shady App Permissions',skill:'App permissions',icon:'▦',kind:'permissions',short:'Give a flashlight app only what it needs.'},
  {id:'public-wifi',title:'Public Wi-Fi Risk',skill:'Public Wi-Fi',icon:'⌁',kind:'choice',safe:1,short:'Choose safely on an unfamiliar hotspot.',prompt:'At a cafe, a network named "Cafe_Free_WiFi" asks you to sign in to your school account before browsing.',choices:['Sign in right away because the name matches the cafe.','Avoid entering school credentials; verify the network with staff or use a trusted connection.','Turn off your screen and leave the account signed in for later.'],explain:'Network names can be copied. Verify public Wi-Fi independently and avoid entering sensitive credentials on an untrusted connection.'},
  {id:'social-dm',title:'Social Engineering DM',skill:'Social engineering',icon:'◌',kind:'choice',safe:2,short:'Spot pressure hidden in a friendly message.',prompt:'A friendly-looking club organizer messages: "I lost access. Send me the sign-in code you just got so I can post the event."',choices:['Send the code because you know the organizer.','Ask them to send a screenshot of their account first.','Never share the code; confirm the request through the club’s known channel.'],explain:'Familiar names can be impersonated. A separate trusted channel verifies the person without giving away a sign-in code.'},
  {id:'sketchy-download',title:'The Sketchy Download',skill:'Safe downloads',icon:'↓',kind:'choice',safe:1,short:'Decide what to do with an unexpected file.',prompt:'A classmate sends an unexpected file called "final_grades_viewer.exe" and says to open it quickly.',choices:['Open it because the filename sounds school-related.','Do not run it; confirm through the class portal or a trusted adult first.','Rename it so it looks like a document, then open it.'],explain:'A filename does not prove where a file came from. Verify unexpected files through a separate trusted route and use approved sources.'},
  {id:'password-reset',title:'The Password Reset Bait',skill:'Account Security',icon:'↻',kind:'choice',safe:1,short:'Check an unexpected account recovery request.',prompt:'An email claims your school password expires today and links to "school-reset-help.example.net".',choices:['Use the link because the email includes your school logo.','Open the school portal from a saved bookmark and check account notices there.','Reply with your old password so support can confirm your identity.'],explain:'Logos can be copied and sender links can be misleading. Check account notices from a saved official address.'},
  {id:'fake-update',title:'The Fake Update Pop-Up',skill:'Device Security',icon:'⬆',kind:'choice',safe:1,short:'Handle an urgent update prompt safely.',prompt:'A pop-up on a video site says your browser is infected and offers a download to "fix it now".',choices:['Download the file immediately to stop the warning.','Close the pop-up and check updates through the browser or device’s official settings.','Call the phone number shown in the pop-up.'],explain:'Unexpected warnings can be scare tactics. Use the device’s built-in update settings or official support route.'}
];

let activeAccount = loadActiveAccount();
let activeProgressKey = progressKeyForAccount(activeAccount);
if (activeAccount?.role === 'student') {
  migrateLegacyStudentProgress(activeAccount, activeProgressKey);
  registerStudentAccount(activeAccount);
} else if (activeAccount?.role === 'teacher') registerTeacherAccount(activeAccount);
let state = loadState(activeProgressKey);
let currentPage = activeAccount?.role === 'teacher' ? 'teacher' : activeAccount?.role === 'invigilator' ? 'invigilator' : 'learn';
let selectedLessonId = null;
let activeLessonDifficulty = null;
let lessonQuiz = null;
let lessonAnswers = {};
let lessonResult = null;
let quizStarted = false;
let quizExpired = false;
let quizTimeLeft = 90;
let quizTimer = null;
let quizHint = '';
let quizHintLoading = false;
let quizBriefing = '';
let quizBriefingLoading = false;
let quizBriefingRequest = 0;
const quizBriefingCache = new Map();
let selectedLabId = null;
let labState = {};
let baselineRun = null;
let selectedCareer = null;
let mentorMessages = [{ role:'assistant', text:'Hello! I’m your AI Cyber Mentor. I can explain cybersecurity concepts, help you understand a mistake, or guide you through a safe practice scenario. Ask me anything you are learning.' }];
let mentorBusy = false;
let mentorContext = {};
let activeGameMissionId = null;
let gameFeedback = null;
let selectedGameChoice = null;
let selectedGameFlags = [];
let soundContext = null;
let certificateOpen = false;
let certificatePreview = false;
let gamePenaltyApplied = false;

function defaultState() {
  return {
    profile:{ name:'Learner', difficulty:'Beginner', startLessonId:1, adaptive:true, xp:0, points:0, hearts:5, muted:false, streak:0, lastActive:null, onboarded:false, reminders:false },
    completedLessons:[],
    lessonHeartPenalties:[],
    labHeartPenalties:[],
    lessonAttempts:[],
    skillRecords:{},
    labResults:[],
    achievements:[],
    gameMissions:[],
    gameScores:{},
    certificateId:null,
    certificateUnlockedAt:null,
    demoCertificatePreview:false,
    baselineCompleted:false,
    baselineDate:null
  };
}
function readLocalJson(key, fallback) {
  try { const value=JSON.parse(localStorage.getItem(key)||'null'); return value ?? fallback; }
  catch { return fallback; }
}
function loadActiveAccount() {
  const account=readLocalJson(ACTIVE_ACCOUNT_KEY,null);
  if(!account||!['student','teacher','invigilator'].includes(account.role)||!SCHOOLS.some(s=>s.id===account.schoolId)||!account.userId)return null;
  const school=SCHOOLS.find(s=>s.id===account.schoolId);
  const userId=String(account.userId).toUpperCase();
  if(!roleIdIsValid(account.role,account.schoolId,userId))return null;
  return {...account,schoolName:school.name,userId};
}
function progressKeyForAccount(account) {
  return account?.role==='student' ? `${STUDENT_PROGRESS_PREFIX}${account.schoolId}.${String(account.userId).toUpperCase()}` : STORAGE_KEY;
}
function migrateLegacyStudentProgress(account,key) {
  if(account?.role!=='student'||localStorage.getItem(LEGACY_PROGRESS_MIGRATED_KEY)==='true')return;
  if(!localStorage.getItem(key)) {
    const legacy=localStorage.getItem(STORAGE_KEY);
    if(legacy)localStorage.setItem(key,legacy);
  }
  localStorage.setItem(LEGACY_PROGRESS_MIGRATED_KEY,'true');
}
function normalizeProgress(saved) {
  const base=defaultState();
  return { ...base, ...saved, profile:{...base.profile,...saved.profile}, skillRecords:saved.skillRecords||{}, completedLessons:Array.isArray(saved.completedLessons)?saved.completedLessons:[], lessonAttempts:Array.isArray(saved.lessonAttempts)?saved.lessonAttempts:[], labResults:Array.isArray(saved.labResults)?saved.labResults:[], lessonHeartPenalties:Array.isArray(saved.lessonHeartPenalties)?saved.lessonHeartPenalties:[], labHeartPenalties:Array.isArray(saved.labHeartPenalties)?saved.labHeartPenalties:[], gameMissions:Array.isArray(saved.gameMissions)?saved.gameMissions:[], gameScores:saved.gameScores||{} };
}
function loadState(storageKey=STORAGE_KEY) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
    if (!saved) return defaultState();
    return normalizeProgress(saved);
  } catch { return defaultState(); }
}
function readStudentRegistry() { const rows=readLocalJson(STUDENT_REGISTRY_KEY,[]); return Array.isArray(rows)?rows:[]; }
function writeStudentRegistry(rows) { localStorage.setItem(STUDENT_REGISTRY_KEY,JSON.stringify(rows)); }
function assignedTeacherFor(account) {
  const roster=DEMO_ROSTER[account?.schoolId];
  return Object.entries(roster?.assignments||{}).find(([,ids])=>ids.includes(String(account.userId).toUpperCase()))?.[0]||'';
}
function registerStudentAccount(account) {
  if(account?.role!=='student')return;
  const rows=readStudentRegistry(), now=new Date().toISOString();
  const next={schoolId:account.schoolId,schoolName:account.schoolName,userId:account.userId,teacherId:assignedTeacherFor(account),lastActive:now};
  const index=rows.findIndex(row=>row.schoolId===next.schoolId&&row.userId===next.userId);
  if(index<0)rows.push(next);else rows[index]={...rows[index],...next};
  writeStudentRegistry(rows);
}
function registerTeacherAccount(account) {
  if(account?.role!=='teacher')return;
  const rows=readLocalJson(TEACHER_REGISTRY_KEY,[]), now=new Date().toISOString();
  const next={schoolId:account.schoolId,schoolName:account.schoolName,userId:account.userId,lastActive:now};
  const index=rows.findIndex(row=>row.schoolId===next.schoolId&&row.userId===next.userId);
  if(index<0)rows.push(next);else rows[index]={...rows[index],...next};
  localStorage.setItem(TEACHER_REGISTRY_KEY,JSON.stringify(rows));
}
function savedStudentRows(schoolId,teacherId='') {
  return readStudentRegistry().filter(row=>row.schoolId===schoolId&&(!teacherId||row.teacherId===teacherId)).map(row=>{
    const account={role:'student',schoolId:row.schoolId,userId:row.userId};
    const progress=loadState(progressKeyForAccount(account));
    const attempts=progress.lessonAttempts||[];
    const average=attempts.length?Math.round(attempts.reduce((sum,item)=>sum+(Number(item.score)||0),0)/attempts.length):0;
    const labScores=(progress.labResults||[]).map(item=>Number(item.score)||0);
    return {...row,progress,lessons:progress.completedLessons.length,lessonPercent:Math.round(progress.completedLessons.length/LESSONS.length*100),averageScore:average,gameCount:progress.gameMissions.length,labCount:labScores.filter(score=>score>=60).length,labAverage:labScores.length?Math.round(labScores.reduce((sum,score)=>sum+score,0)/labScores.length):0,xp:Number(progress.profile.xp)||0,courseComplete:progress.completedLessons.length>=LESSONS.length};
  }).sort((a,b)=>a.userId.localeCompare(b.userId));
}
function activeTeacherRows(schoolId) {
  const rows=readLocalJson(TEACHER_REGISTRY_KEY,[]), cutoff=Date.now()-30*24*60*60*1000;
  return (Array.isArray(rows)?rows:[]).filter(row=>row.schoolId===schoolId&&Date.parse(row.lastActive)>=cutoff).map(row=>({ ...row,assignedCount:(DEMO_ROSTER[schoolId]?.assignments?.[row.userId]||[]).length }));
}
function roleIdIsValid(role,schoolId,userId) {
  const roster=DEMO_ROSTER[schoolId],field=role==='student'?'students':role==='teacher'?'teachers':role==='invigilator'?'invigilators':'';
  return Boolean(field&&roster?.[field]?.includes(String(userId||'').trim().toUpperCase()));
}
function loginToRolePortal() {
  const role=document.getElementById('role-choice')?.value||'';
  const schoolId=document.getElementById('role-school')?.value||'';
  const userId=(document.getElementById('role-user-id')?.value||'').trim().toUpperCase();
  const school=SCHOOLS.find(item=>item.id===schoolId);
  if(!school||!roleIdIsValid(role,schoolId,userId)){toast('That ID is not enabled for the selected role and school. Check the demo IDs in this profile menu.','error');return;}
  if(activeAccount?.role==='student')saveState();
  activeAccount={role,schoolId,schoolName:school.name,userId};
  localStorage.setItem(ACTIVE_ACCOUNT_KEY,JSON.stringify(activeAccount));
  activeProgressKey=progressKeyForAccount(activeAccount);
  selectedLessonId=null;selectedLabId=null;activeGameMissionId=null;certificateOpen=false;certificatePreview=false;stopQuizTimer();
  if(role==='student') {
    migrateLegacyStudentProgress(activeAccount,activeProgressKey);
    state=loadState(activeProgressKey);
    currentPage='learn';
    registerStudentAccount(activeAccount);
    saveState();
  } else {
    state=defaultState();
    currentPage=role==='teacher'?'teacher':'invigilator';
    if(role==='teacher')registerTeacherAccount(activeAccount);
  }
  render();
  toast(`Opened ${role} portal for ${school.name}.`,'success');
}
function saveState() {
  activeProgressKey=progressKeyForAccount(activeAccount);
  localStorage.setItem(activeProgressKey, JSON.stringify(state));
  if(activeAccount?.role==='student')registerStudentAccount(activeAccount);
  updateTopbar();
}
function esc(value='') { return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function todayKey() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
function markLearningActivity() {
  const today = todayKey();
  const last = state.profile.lastActive;
  if (last !== today) {
    if (last) {
      const yesterday = new Date(); yesterday.setDate(yesterday.getDate()-1);
      const key = `${yesterday.getFullYear()}-${String(yesterday.getMonth()+1).padStart(2,'0')}-${String(yesterday.getDate()).padStart(2,'0')}`;
      state.profile.streak = last === key ? state.profile.streak + 1 : 1;
    } else state.profile.streak = 1;
    state.profile.lastActive = today;
  }
}
function toast(message, type='') {
  const region = document.getElementById('toast-region');
  const el = document.createElement('div'); el.className = `toast ${type}`; el.textContent = message; region.append(el);
  setTimeout(()=>el.remove(), 3500);
}
function categoryForLesson(lessonId) { return SKILL_CATEGORIES.find(x=>x.ids.includes(lessonId))?.name || LESSONS[Number(lessonId)-1]?.skill || 'Integrated Skills'; }
function getSkillRecord(name) { return state.skillRecords[name] || { baseline:null, latest:null, attempts:0, evidence:[], history:[], demonstrated:false, status:'Not assessed' }; }
function recordSkill(name, score, evidence, kind='lesson') {
  const rec = getSkillRecord(name);
  if (rec.baseline == null && !state.baselineCompleted) rec.baseline = score;
  rec.latest = score;
  rec.attempts += 1;
  rec.history = [...(rec.history||[]), { score, date:new Date().toISOString(), kind }].slice(-20);
  if (evidence) rec.evidence = [...(rec.evidence||[]), { ...evidence, score, date:new Date().toISOString(), kind }].slice(-12);
  const missionEvidence=(rec.evidence||[]).filter(x=>x.kind==='mission');
  rec.demonstrated = missionEvidence.some(x=>x.score>=80);
  if ((rec.history||[]).filter(x=>x.kind!=='baseline').length >= 3) rec.recommendedDifficulty = recommendedDifficulty(rec.history.filter(x=>x.kind!=='baseline').map(x=>x.score));
  rec.status = missionEvidence.filter(x=>x.score>=90).length>=2 ? 'Proficient' : rec.demonstrated ? 'Demonstrated' : score >= 70 ? 'Developing' : 'Learning';
  state.skillRecords[name] = rec;
}
function awardXP(amount, reason) {
  const oldLevel = getLevelProgress(state.profile.xp).level;
  state.profile.xp = Math.max(0, Number(state.profile.xp) || 0) + amount;
  const newLevel = getLevelProgress(state.profile.xp).level;
  toast(`+${amount} XP · ${reason}`, 'success');
  if (newLevel > oldLevel) toast(`Level up! You reached Level ${newLevel}.`, 'success');
}
function xpForNextLevel(level) {
  return level === 1 ? 60 : level === 2 ? 80 : level * 40;
}
function getLevelProgress(totalXP = 0) {
  let remaining = Math.max(0, Number(totalXP) || 0);
  let level = 1;
  let needed = xpForNextLevel(level);
  while (remaining >= needed) {
    remaining -= needed;
    level += 1;
    needed = xpForNextLevel(level);
  }
  return { level, current:remaining, needed };
}
function awardPoints(amount, reason) {
  state.profile.points = (Number(state.profile.points) || 0) + amount;
  toast(`+${amount} points · ${reason}`, 'success');
}
function cleanMentorResponse(text='') {
  return String(text)
    .replace(/```[\w-]*\n?/g, '')
    .replace(/```/g, '')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/\*\*|__/g, '')
    .replace(/^\s*[*-]\s+/gm, '• ')
    .replace(/[★☆✦✧]/g, '')
    .replace(/\*/g, '')
    .replace(/^\s*[-=]{3,}\s*$/gm, '')
    .replace(/[ \t]+\n/g, '\n')
    .trim();
}
function fallbackQuizBriefing(lesson) {
  return `This challenge explores the ideas behind ${lesson.title} and how they show up in everyday security decisions. Think about which details count as useful evidence, how to reason through a safe response, and what risks may follow from different choices. The questions also touch on habits and protections that help over time. Use the lesson examples to connect these themes; the quiz asks you to apply the ideas to situations.`;
}
function limitBriefingSentences(text) {
  const clean = cleanMentorResponse(text).replace(/\s+/g, ' ');
  if (!clean) return '';
  const sentences = clean.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [clean];
  return sentences.slice(0, 10).map(sentence=>sentence.trim()).filter(Boolean).join(' ');
}
function loadQuizBriefing(lesson) {
  const cacheKey = `${lesson.id}:${activeLessonDifficulty}`;
  const cached = quizBriefingCache.get(cacheKey);
  const requestId = ++quizBriefingRequest;
  quizBriefing = cached || fallbackQuizBriefing(lesson);
  quizBriefingLoading = !cached;
  render();
  if (cached) return;
  (async()=>{
    try {
      const response = await fetch('/api/mentor', {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({
          message:'Write a short pre-quiz orientation as one paragraph, no more than 8 sentences. It should give broad, indirect cues about the kinds of thinking this quiz rewards: understand a concept, inspect context and evidence, compare possible responses, consider risks, and think about protection over time. Do not define the lesson topic, restate a learning objective, give facts, name specific controls or actions, or include examples that could reveal an answer. Do not include any answer, option, exact question wording, or solution steps. Keep it useful but non-specific. Use plain language, no heading, bullets, markdown, stars, or asterisks.',
          context:{difficulty:activeLessonDifficulty,lesson:lesson.title,objective:'',question:'Quiz coverage themes only: core understanding, evidence, safe application, risk, and protective habits. No questions, choices, answers, or answer key are provided.',skills:[lesson.skill]}
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Briefing unavailable');
      const briefing = limitBriefingSentences(data.answer);
      if (!briefing) throw new Error('Briefing was empty');
      quizBriefingCache.set(cacheKey, briefing);
      if (requestId !== quizBriefingRequest || selectedLessonId !== lesson.id) return;
      quizBriefing = briefing;
    } catch {
      // Keep the locally generated topic briefing if Gemini is unavailable.
    } finally {
      if (requestId === quizBriefingRequest && selectedLessonId === lesson.id) {
        quizBriefingLoading = false;
        render();
      }
    }
  })();
}
function stopQuizTimer() {
  if (quizTimer) clearInterval(quizTimer);
  quizTimer = null;
}
function resetQuizChallenge() {
  stopQuizTimer();
  quizStarted = false;
  quizExpired = false;
  quizTimeLeft = 90;
  quizHint = '';
  quizHintLoading = false;
}
function startQuizChallenge() {
  if (quizStarted || lessonResult) return;
  quizStarted = true;
  quizTimeLeft = 90;
  quizTimer = setInterval(() => {
    quizTimeLeft = Math.max(0, quizTimeLeft - 1);
    const clock = document.getElementById('quiz-clock');
    if (clock) clock.textContent = `${quizTimeLeft}s`;
    if (quizTimeLeft === 0) {
      stopQuizTimer();
      quizExpired = true;
      submitLesson(true);
    }
  }, 1000);
  render();
}
async function buyQuizHint() {
  if (quizHintLoading || lessonResult) return;
  if (!quizStarted) { toast('Start the timed challenge to buy a hint.'); return; }
  if ((Number(state.profile.points) || 0) < 100) { toast('You need 100 points for an AI hint.'); return; }
  const lesson = LESSONS.find(x=>x.id===selectedLessonId);
  const index = Math.max(0, lessonQuiz.findIndex((_,i)=>lessonAnswers[i]===undefined));
  const question = lessonQuiz[index];
  quizHintLoading = true;
  render();
  try {
    const response = await fetch('/api/mentor', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({
        message:'Give one short clue to help me reason through this question. Do not reveal the answer.',
        context:{difficulty:activeLessonDifficulty,lesson:lesson?.title||'',objective:lesson?.objective||'',question:question?.prompt||'',skills:[]},
        history:[]
      })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'The AI hint is unavailable right now.');
    state.profile.points -= 100;
    quizHint = cleanMentorResponse(data.answer);
    saveState();
    toast('AI hint unlocked · 100 points used.', 'success');
  } catch (error) {
    quizHint = `Hint unavailable: ${error.message}`;
  }
  quizHintLoading = false;
  render();
}
function updateTopbar() {
  const role=activeAccount?.role||'student';
  document.body.dataset.portalRole=role;
  document.body.classList.toggle('institutional-student',activeAccount?.role==='student');
  document.querySelectorAll('[data-nav-student]').forEach(el=>el.hidden=Boolean(activeAccount&&role!=='student'));
  document.querySelectorAll('[data-nav-teacher]').forEach(el=>el.hidden=role!=='teacher');
  document.querySelectorAll('[data-nav-invigilator]').forEach(el=>el.hidden=role!=='invigilator');
  document.querySelectorAll('[data-student-chrome]').forEach(el=>el.hidden=Boolean(activeAccount&&role!=='student'));
  document.querySelectorAll('.nav-item').forEach(el=>el.classList.toggle('active',el.dataset.page===currentPage));
  const context=document.getElementById('page-context');
  if(context)context.textContent=pageNames[currentPage]||pageNames.learn;
  document.getElementById('top-streak').textContent = state.profile.streak || 0;
  document.getElementById('top-xp').textContent = state.profile.xp || 0;
  document.getElementById('top-level').textContent = getLevelProgress(state.profile.xp).level;
  document.getElementById('top-points').textContent = state.profile.points || 0;
  document.getElementById('top-hearts').textContent = `${Math.max(0,Math.min(5,Number(state.profile.hearts??5)))}/5`;
  const soundToggle=document.getElementById('sound-toggle');
  if(soundToggle){soundToggle.textContent=state.profile.muted?'🔇':'🔊';soundToggle.setAttribute('aria-label',state.profile.muted?'Turn sounds on':'Mute sounds');soundToggle.title=state.profile.muted?'Sound off':'Sound on';}
  document.getElementById('sidebar-name').textContent = activeAccount?.userId||state.profile.name||'Learner';
  document.getElementById('sidebar-level').textContent = activeAccount?`${activeAccount.schoolName} · ${role}`:`${state.profile.difficulty} learner`;
}
function setPage(page) {
  if (!pageNames[page]) return;
  const role=activeAccount?.role||'student';
  const allowed=role==='teacher'?['teacher','profile']:role==='invigilator'?['invigilator','profile']:['learn','practice','skills','careers','mentor','profile'];
  if(!allowed.includes(page)){toast('That page is not part of the active role portal.');return;}
  stopQuizTimer();
  activeGameMissionId=null;gameFeedback=null;certificateOpen=false;certificatePreview=false;
  currentPage = page;
  selectedCareer = null;
  document.querySelectorAll('.nav-item').forEach(el=>el.classList.toggle('active', el.dataset.page===page));
  document.getElementById('page-context').textContent = pageNames[page];
  document.getElementById('sidebar').classList.remove('open');
  render();
}
function render() {
  const app = document.getElementById('app');
  updateTopbar();
  if(activeAccount?.role==='teacher') { app.innerHTML=currentPage==='profile'?renderProfile():renderTeacherDashboard(); return; }
  if(activeAccount?.role==='invigilator') { app.innerHTML=currentPage==='profile'?renderProfile():renderInvigilatorDashboard(); return; }
  if (!state.profile.onboarded) { app.innerHTML = renderOnboarding(); return; }
  const verifyId=new URLSearchParams(location.search).get('verify');
  if(verifyId){app.innerHTML=renderVerification(verifyId);return;}
  if(certificateOpen){app.innerHTML=renderCertificate(certificatePreview);return;}
  if(activeGameMissionId){app.innerHTML=renderGameMission();return;}
  if (currentPage === 'learn' && selectedLessonId) { app.innerHTML = renderLesson(); return; }
  const views = { learn:renderLearn, practice:renderPractice, skills:renderSkills, careers:renderCareers, mentor:renderMentor, profile:renderProfile };
  app.innerHTML = views[currentPage]();
  if(currentPage==='learn')app.insertAdjacentHTML('afterbegin',renderGameHub());
}
function renderOnboarding() {
  return `<section class="onboarding">
    <div class="onboarding-brand"><span>✦</span> YOUR CYBERSECURITY JOURNEY STARTS HERE</div>
    <h1>Learn to think like a<br>cyber defender.</h1>
    <p>CyberQuest helps you build cybersecurity knowledge through short lessons, safe simulations, an AI teacher, and practical skill assessments. Start at a level that feels right. You can change it any time.</p>
    <div class="section-title" style="margin-top:22px">Choose your starting level</div>
    <div class="level-options">
      ${LEVELS.map((level,i)=>`<button class="level-option ${state.profile.difficulty===level?'selected':''}" data-action="choose-level" data-level="${level}"><strong>${level}</strong><span>${['Start at Lesson 1. Learn the foundations step by step.','Start at Lesson 6. Earlier foundation lessons stay open for review.','Start at Lesson 21. Earlier lessons stay open for review.'][i]}</span></button>`).join('')}
    </div>
    <div class="field"><label for="learner-name">What should we call you? (optional)</label><input id="learner-name" maxlength="32" placeholder="Your name or nickname" value="${esc(state.profile.name==='Learner'?'':state.profile.name)}"></div>
    <div class="onboarding-note">Your learning progress is stored locally in this browser. You do not need to provide your real name. The AI Cyber Mentor is optional and requires your own API key to be configured by the app owner.</div>
    <div style="display:flex;justify-content:flex-end;margin-top:17px"><button class="button button-primary" data-action="finish-onboarding">Start learning <span>→</span></button></div>
  </section>`;
}
function playSfx(kind='correct') {
  if(state.profile.muted||!window.AudioContext)return;
  try {
    soundContext=soundContext||new AudioContext();
    if(soundContext.state==='suspended')soundContext.resume();
    const notes=kind==='wrong'?[{f:190,t:0,d:.16,g:.035}]:kind==='complete'?[{f:523,t:0,d:.13,g:.045},{f:659,t:.11,d:.13,g:.045},{f:784,t:.22,d:.22,g:.05}]:[{f:660,t:0,d:.1,g:.04},{f:880,t:.09,d:.17,g:.04}];
    const now=soundContext.currentTime;
    notes.forEach(note=>{const osc=soundContext.createOscillator(),gain=soundContext.createGain();osc.type=kind==='wrong'?'triangle':'sine';osc.frequency.setValueAtTime(note.f,now+note.t);gain.gain.setValueAtTime(.0001,now+note.t);gain.gain.exponentialRampToValueAtTime(note.g,now+note.t+.012);gain.gain.exponentialRampToValueAtTime(.0001,now+note.t+note.d);osc.connect(gain);gain.connect(soundContext.destination);osc.start(now+note.t);osc.stop(now+note.t+note.d+.02);});
  } catch { /* Audio is optional; gameplay continues if unavailable. */ }
}
function burstConfetti() {
  if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
  const layer=document.createElement('div');layer.className='confetti-layer';layer.setAttribute('aria-hidden','true');
  const colors=['#58CC02','#1CB0F6','#FFC800','#FF4B4B','#FFFFFF'];
  for(let i=0;i<42;i++){const piece=document.createElement('i');piece.style.left=`${Math.random()*100}%`;piece.style.background=colors[i%colors.length];piece.style.setProperty('--fall',`${800+Math.random()*900}ms`);piece.style.setProperty('--drift',`${Math.round(Math.random()*170-85)}px`);piece.style.setProperty('--spin',`${Math.round(Math.random()*720-360)}deg`);layer.append(piece);}
  document.body.append(layer);setTimeout(()=>layer.remove(),2100);
}
function ensureCertificate() {
  if(state.certificateId)return;
  const value=crypto.getRandomValues(new Uint16Array(1))[0].toString().padStart(4,'0');
  state.certificateId=`CYB-${new Date().getFullYear()}-${value}`;
  state.certificateUnlockedAt=new Date().toISOString();
}
function certificateRefreshDate() {
  const d=new Date(state.certificateUnlockedAt||Date.now());d.setFullYear(d.getFullYear()+1);return d.toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'});
}
function loseHeart() { state.profile.hearts=Math.max(0,Math.min(MAX_HEARTS,Number(state.profile.hearts??MAX_HEARTS))-1); }
function restoreHearts() { state.profile.hearts=MAX_HEARTS; }
function isStreakBroken() { if(!state.profile.lastActive||!state.profile.streak)return false;const d=new Date();d.setDate(d.getDate()-1);const yesterday=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;return state.profile.lastActive!==todayKey()&&state.profile.lastActive!==yesterday; }
function renderGameHub() {
  const completed=state.gameMissions||[];
  const completedCount=GAME_MISSIONS.filter(m=>completed.includes(m.id)).length;
  const percent=Math.round(completedCount/GAME_MISSIONS.length*100);
  const firstOpen=GAME_MISSIONS.findIndex((m,i)=>!completed.includes(m.id)&&(i===0||completed.includes(GAME_MISSIONS[i-1].id)));
  return `<section class="game-hub">
    <div class="game-hub-heading"><div><div class="eyebrow">THE CYBER QUEST</div><h2>Choose your next mission</h2><p>Eight quick scenarios. Build safe instincts one choice at a time.</p></div><div class="game-mascot" aria-hidden="true"><span>Q</span><i></i></div></div>
    <div class="game-hub-grid"><section class="mission-map card"><div class="map-topline"><div><strong>Your mission path</strong><small>${completedCount} of ${GAME_MISSIONS.length} cleared · ${percent}% mastery</small></div><span class="map-level">LEVEL ${getLevelProgress(state.profile.xp).level}</span></div>
      <div class="map-progress"><div class="map-progress-fill" style="width:${percent}%"></div></div>
      <div class="mission-nodes">${GAME_MISSIONS.map((mission,i)=>{const done=completed.includes(mission.id);const unlocked=i===0||completed.includes(GAME_MISSIONS[i-1].id);const current=!done&&i===firstOpen;return `<button class="mission-node ${done?'done':''} ${current?'current':''} ${unlocked?'unlocked':'locked'}" data-action="open-game-mission" data-id="${mission.id}" ${unlocked?'':'disabled'}><span class="node-icon">${done?'✓':unlocked?mission.icon:'🔒'}</span><span class="node-copy"><strong>${i+1}. ${esc(mission.title)}</strong><small>${esc(mission.short)}</small></span><span class="node-status">${done?'CLEARED':current?'PLAY':'LOCKED'}</span></button>`;}).join('')}</div>
    </section><aside class="mastery-card card"><div class="mastery-head"><span class="mastery-badge">✓</span><div><strong>Mastery checklist</strong><small>Every mission builds one skill.</small></div></div><div class="mastery-list">${GAME_MISSIONS.map(m=>{const done=completed.includes(m.id);return `<div class="mastery-row ${done?'checked':''}"><span class="mastery-check">${done?'✓':''}</span><span>${esc(m.skill)}</span><small>${done?`${state.gameScores[m.id]||100}%`:'TO DO'}</small></div>`;}).join('')}</div><div class="mastery-footer"><div class="mastery-progress-label"><span>Quest mastery</span><strong>${percent}%</strong></div><div class="progress-track"><div class="progress-fill" style="width:${percent}%"></div></div><p class="mastery-hint">Game path status: ${percent===100?'complete':'in progress'}. The separate Skills view lists every certificate requirement.</p></div></aside></div>
  </section>`;
}
function renderGameMission() {
  const mission=GAME_MISSIONS.find(x=>x.id===activeGameMissionId);if(!mission)return'';
  const index=GAME_MISSIONS.indexOf(mission);const done=(state.gameMissions||[]).includes(mission.id);
  let challenge='';
  if(mission.kind==='flags')challenge=`<div class="fake-message"><div class="message-app"><span class="message-app-icon">✉</span><span>Messages</span><small>now</small></div><div class="message-sender"><strong>Prize Desk 404</strong><small>prize-desk@sch0larship-portal.net</small></div><p>🎉 Your scholarship award is ready. Confirm your account to receive it!</p><button class="message-flag ${selectedGameFlags.includes('sender')?'picked':''}" aria-pressed="${selectedGameFlags.includes('sender')}" data-action="game-flag" data-flag="sender"><b>Sender</b> Prize Desk 404</button><button class="message-flag ${selectedGameFlags.includes('url')?'picked':''}" aria-pressed="${selectedGameFlags.includes('url')}" data-action="game-flag" data-flag="url"><b>Link</b> sch0larship-portal.net/claim</button><button class="message-flag ${selectedGameFlags.includes('urgent')?'picked':''}" aria-pressed="${selectedGameFlags.includes('urgent')}" data-action="game-flag" data-flag="urgent"><b>Deadline</b> Expires in 10 minutes</button></div><p class="game-prompt">Tap all three clues, then choose what you’d do.</p><div class="game-actions"><button class="button button-danger" data-action="game-risky">Tap to Claim (Risky)</button><button class="button button-primary" data-action="submit-game-mission">Report as Scam (Safe)</button></div>`;
  else if(mission.kind==='permissions')challenge=`<div class="permission-demo"><div class="permission-app-icon">▧</div><strong>Flashlight Plus</strong><small>Review requested permissions</small>${[['contacts','Contacts'],['microphone','Microphone'],['location','Precise location']].map(([id,label])=>`<label class="permission-row"><span><b>${label}</b><small>Allow access?</small></span><input type="checkbox" data-game-permission="${id}" aria-label="Allow ${label}"></label>`).join('')}</div><p class="game-prompt">A flashlight does not need these to turn on. Leave unrelated access off.</p><div class="game-actions"><button class="button button-primary" data-action="submit-game-mission">Check permissions</button></div>`;
  else challenge=`<div class="game-scenario"><div class="scenario-eyebrow">INCOMING MESSAGE</div><div class="scenario-bubble">${esc(mission.prompt)}</div><div class="game-choice-list">${mission.choices.map((choice,i)=>`<button class="game-choice ${selectedGameChoice===i?'selected':''}" data-action="choose-game" data-choice="${i}"><span class="choice-dot">${selectedGameChoice===i?'✓':''}</span><span>${esc(choice)}</span></button>`).join('')}</div></div><div class="game-actions"><button class="button button-primary" data-action="submit-game-mission" ${selectedGameChoice===null?'disabled':''}>Lock in choice</button></div>`;
  const feedback=gameFeedback?`<div class="game-feedback ${gameFeedback.correct?'good':'bad'}"><strong>${gameFeedback.correct?'Mission cleared!':'Not quite yet'}</strong><p>${esc(gameFeedback.message)}</p><div class="game-actions">${gameFeedback.correct?(GAME_MISSIONS.every(m=>(state.gameMissions||[]).includes(m.id))?'<button class="button button-primary" data-action="certificate-requirements">See certificate requirements →</button>':'<button class="button button-primary" data-action="game-home">Back to mission path →</button>'):'<button class="button button-primary" data-action="retry-game-mission">Try again</button><button class="button button-outline" data-action="game-home">Mission path</button>'}</div></div>`:'';
  return `<div class="game-play"><div class="game-play-nav"><button class="button button-outline" data-action="game-home">← Mission path</button><span>MISSION ${String(index+1).padStart(2,'0')} / ${GAME_MISSIONS.length}</span><span class="game-xp-chip">+25 XP</span></div><div class="game-play-progress"><div style="width:${Math.round((index+(done?1:0))/GAME_MISSIONS.length*100)}%"></div></div><section class="card game-scene ${gameFeedback&&!gameFeedback.correct?'shake':''}"><div class="scenario-title"><span class="mission-large-icon">${mission.icon}</span><div><div class="eyebrow">${esc(mission.skill.toUpperCase())}</div><h1>${esc(mission.title)}</h1><p>${esc(mission.short)}</p></div></div>${challenge}${feedback}</section><div class="game-bottom-note"><span class="pixel-mini">Q</span><span>Think it through. Real security choices start with a pause.</span><span class="heart-mini">♥ ${state.profile.hearts??5}/5</span></div></div>`;
}
function completeGameMission(mission,correct) {
  const first=!state.gameMissions.includes(mission.id);
  if(correct){
    if(first){state.gameMissions.push(mission.id);state.gameScores[mission.id]=100;markLearningActivity();awardXP(25,'game mission cleared');awardPoints(10,'mission cleared');}
    gameFeedback={correct:true,message:mission.kind==='flags'?'You spotted the lookalike sender, spoofed link, and pressure deadline before reporting it.':mission.kind==='permissions'?'You kept the flashlight app from accessing unrelated contacts, audio, and location data.':mission.explain};
    playSfx(first&&state.gameMissions.length===GAME_MISSIONS.length?'complete':'correct');if(first)burstConfetti();
  } else {
    if(!gamePenaltyApplied){loseHeart();gamePenaltyApplied=true;}gameFeedback={correct:false,message:mission.kind==='flags'?'The urgent claim is risky. Check the sender and destination carefully, then report it.':mission.explain};playSfx('wrong');
  }
  saveState();render();
}
function newMissionId() { if(!state.certificateId)ensureCertificate();return state.certificateId; }
function renderCertificate(preview=false) {
  const date=preview?'Preview only':new Date(state.certificateUnlockedAt||Date.now()).toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'});
  const credentialId=preview?'ADMIN-DEMO-PREVIEW':state.certificateId||newMissionId();
  const missionRows=GAME_MISSIONS.map(m=>{const score=state.gameScores[m.id];const shown=score==null?(preview?'—':'100%'):`${score}%`;return `<div><span>${esc(m.skill)}</span><strong>${shown}</strong></div>`;}).join('');
  const missionSummary=preview?`${(state.gameMissions||[]).length} of ${GAME_MISSIONS.length} game missions complete in this browser. This preview does not certify completion.`:'completed all eight interactive CyberQuest safety missions and demonstrated the skills listed below.';
  return `<div class="certificate-page ${preview?'certificate-demo-page':''}"><div class="page-heading"><div><div class="eyebrow">${preview?'ADMIN DEMO PREVIEW · NOT VALID':'QUEST COMPLETE · 100% MASTERY'}</div><h1>${preview?'Certificate preview':'Your Cyber-Ready Certificate'}</h1><p>${preview?'Watermarked presentation mock only. It is not an issued credential.':'Personal CyberQuest learning record.'}</p></div><button class="button button-outline" data-action="${preview?'profile':'game-home'}">${preview?'← Profile':'← Mission path'}</button></div><section class="certificate-card ${preview?'certificate-demo':''}"> <div class="certificate-top"><span class="certificate-brand">CYBERQUEST <b>404</b></span><span class="certificate-stamp">✓</span></div><div class="certificate-kicker">${preview?'PRESENTATION MOCKUP':'CERTIFICATE OF COMPLETION'}</div><h2>${preview?'Cyber-Ready Preview':'Verified Cyber-Ready'}</h2><p class="certificate-copy">${preview?'Preview layout for':'This record recognises that'}</p><div class="certificate-name">${esc(state.profile.name||'Learner')}</div><p class="certificate-copy">${missionSummary}</p><div class="certificate-skills">${missionRows}</div><div class="certificate-details"><div><small>${preview?'PREVIEW ID':'VERIFY ID'}</small><strong>${esc(credentialId)}</strong></div><div><small>${preview?'DATE':'COMPLETED'}</small><strong>${date}</strong></div><div><small>REVIEW BY</small><strong>${preview?'—':certificateRefreshDate()}</strong></div></div><div class="certificate-seal"><span>✓</span><small>QUEST<br>COMPLETE</small></div><p class="certificate-note">${preview?'ADMIN DEMO ONLY · NOT VALID · no exam was taken and no credential has been issued.':'CyberQuest learning record. This is a personal educational milestone, not an accredited professional certification.'}</p></section><div class="certificate-actions"><button class="button button-primary" data-action="print-certificate">Print preview</button>${preview?'':'<button class="button button-outline" data-action="copy-verify">Copy local link</button>'}</div></div>`;
}
function renderVerification(id) {
  if(id!==state.certificateId||!GAME_MISSIONS.every(m=>(state.gameMissions||[]).includes(m.id)))return `<section class="card verify-card"><div class="eyebrow">CYBERQUEST 404 · CERTIFICATE LOOKUP</div><h1>Certificate not found</h1><p>This local browser does not have a matching completed CyberQuest record.</p><button class="button button-primary" data-action="verify-home">Return to CyberQuest</button></section>`;
  return `<section class="card verify-card"><div class="certificate-stamp">✓</div><div class="eyebrow">CYBERQUEST 404 · LOCAL DEMO RECORD</div><h1>Local progress record found</h1><p><strong>${esc(state.profile.name||'Learner')}</strong> completed the eight-mission CyberQuest game path.</p><p>Local record ID: <strong>${esc(state.certificateId)}</strong></p><p class="certificate-note">This browser-only record is not an official certificate. Official recognition requires the external issuer’s live exam, identity, payment, and application steps.</p><button class="button button-primary" data-action="verify-home">Return to CyberQuest</button></section>`;
}
function renderLearn() {
  const done = state.completedLessons.length;
  const startAt=state.profile.startLessonId||1;
  const pathLessons=LESSONS.filter(l=>l.id>=startAt);
  const pathCompleted=pathLessons.filter(l=>state.completedLessons.includes(l.id)).length;
  const pathFinished=pathCompleted===pathLessons.length;
  const current = pathLessons.find(l=>!state.completedLessons.includes(l.id)) || LESSONS[LESSONS.length-1];
  const skillValues = Object.values(state.skillRecords).filter(x=>x.latest!=null).map(x=>x.latest);
  const avg = skillValues.length ? Math.round(skillValues.reduce((a,b)=>a+b,0)/skillValues.length) : 0;
  const completedStageCount = STAGES.filter((_,i)=>state.completedLessons.filter(id=>Math.floor((id-1)/5)===i).length===5).length;
  const unlocked = new Set(getUnlockedLessonIds(state.completedLessons,LESSONS.length,state.profile.startLessonId||1));
  return `<div class="page-heading"><div><div class="eyebrow">YOUR LEARNING SPACE</div><h1>Welcome back, ${esc(state.profile.name || 'Learner')}.</h1><p>Build real cybersecurity understanding, one practical lesson at a time.</p></div><div class="heading-actions"><span class="pill">${esc(state.profile.difficulty)} path</span><button class="button button-outline" data-action="change-level">Change level</button></div></div>
    <section class="hero"><div class="hero-content"><div class="hero-kicker">✦ YOUR NEXT STEP</div><h2>${pathFinished?'You completed your learning path. Ready to prove your skills?':esc(current.title)}</h2><p>${pathFinished?'Explore advanced practice missions, strengthen your Skill Passport, and choose a career path to explore.':esc(current.objective)}</p><div class="hero-bottom"><button class="button" data-action="open-lesson" data-id="${current.id}">${pathFinished?'Review final challenge':'Continue learning'} <span>→</span></button><div class="hero-progress"><span>${pathCompleted}/${pathLessons.length} path lessons</span><div class="progress-track"><div class="progress-fill" style="width:${pathCompleted/pathLessons.length*100}%"></div></div></div></div></div><div class="hero-art"><div class="shield-graphic"><svg viewBox="0 0 120 130" fill="none"><path d="M60 5 106 23v34c0 31-18.5 52-46 66C32.5 109 14 88 14 57V23L60 5Z" fill="rgba(117,226,191,.15)" stroke="#75e2bf" stroke-width="2"/><path d="M60 18 94 31v26c0 23-12.5 39.5-34 51-21.5-11.5-34-28-34-51V31l34-13Z" stroke="#b1f5df" stroke-width="2"/><path d="m43 62 11 11 24-27" stroke="#75e2bf" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="shield-caption">PRACTISE WITH PURPOSE</span></div></div></section>
    <div class="overview-grid">
      <div class="card overview-card"><div class="overview-top"><span class="overview-label">LESSONS COMPLETED</span><span class="overview-icon">▤</span></div><div class="overview-value">${done}<span style="font-size:11px;color:#9aa7b1"> / ${LESSONS.length}</span></div><div class="overview-foot">${Math.round(done/LESSONS.length*100)}% of the core path</div></div>
      <div class="card overview-card"><div class="overview-top"><span class="overview-label">PRACTICAL SKILLS</span><span class="overview-icon">◫</span></div><div class="overview-value">${Object.values(state.skillRecords).filter(x=>x.demonstrated).length}</div><div class="overview-foot">Skills demonstrated in a lab</div></div>
      <div class="card overview-card"><div class="overview-top"><span class="overview-label">LEARNING STREAK</span><span class="overview-icon">↗</span></div><div class="overview-value">${state.profile.streak}<span style="font-size:11px;color:#9aa7b1"> days</span></div><div class="overview-foot">At your own pace</div></div>
      <div class="card overview-card"><div class="overview-top"><span class="overview-label">SKILL SCORE AVERAGE</span><span class="overview-icon">✦</span></div><div class="overview-value">${avg}<span style="font-size:11px;color:#9aa7b1">%</span></div><div class="overview-foot">Across assessed skill areas</div></div>
    </div>
    <div class="learning-layout"><section class="card path-card"><div class="section-head"><div><div class="section-title">Your learning path</div><div class="section-subtitle">20 chapters · 5 lessons each · ${startAt>1?`your level starts at lesson ${startAt}; earlier lessons are open for review`:'complete each lesson to unlock the next'}</div></div><span class="tag">${completedStageCount}/${STAGES.length} chapters</span></div><div class="stage-list">${STAGES.map((stage,i)=>{
      const lessons=LESSONS.filter(l=>l.stage===i);const complete=lessons.filter(l=>state.completedLessons.includes(l.id)).length;
      return `<div class="stage-block"><div class="stage-head"><span class="stage-number">${String(i+1).padStart(2,'0')}</span><span class="stage-title">${esc(stage)}</span><span class="stage-meta">${complete}/5</span></div>${lessons.map(l=>{
        const isDone=state.completedLessons.includes(l.id);const canOpen=unlocked.has(l.id);const isReview=l.id<startAt&&!isDone;const isCurrent=!isDone&&canOpen&&!isReview;
        return `<div class="lesson-row"><span class="lesson-status ${isDone?'done':isCurrent?'current':''}">${isDone?'✓':isCurrent?'•':'·'}</span><div><div class="lesson-name">${String(l.id).padStart(2,'0')}. ${esc(l.title)}</div><div class="lesson-sub">${l.estimatedMinutes} min · ${esc(l.skill)}</div></div><button class="lesson-open" data-action="open-lesson" data-id="${l.id}" ${canOpen?'':'disabled'}>${isDone||isReview?'Review':isCurrent?'Start':'Locked'}</button></div>`;
      }).join('')}</div>`;
    }).join('')}</div></section>
    <aside class="side-stack"><div class="card side-card mentor-teaser"><div class="teaser-icon">✳</div><h3>Meet your AI Cyber Mentor</h3><p>Get a clearer explanation when something is confusing. Ask why an answer is wrong and learn how to improve.</p><button class="button button-soft" style="margin-top:12px" data-action="page" data-page="mentor">Ask your Mentor →</button></div>
      <div class="card side-card"><h3>Build proof, not just points</h3><p>Your Skills dashboard tracks practical evidence and improvement over time.</p><div class="recommend-box"><span>◫</span><p>${Object.values(state.skillRecords).some(x=>x.latest!=null)?'Review your latest skill results and choose a mission to strengthen one area.':'Take a short baseline assessment to create your first skill snapshot.'}</p></div><button class="text-button" data-action="page" data-page="skills">Explore your skills →</button></div>
      <div class="card side-card"><h3>Explore a cybersecurity career</h3><p>Learn what different security roles do and which skills they use.</p><div class="career-mini"><span class="career-icon">⌘</span><div><strong>Cloud Security Engineer</strong><small>Identity · cloud · networking</small></div></div><button class="text-button" data-action="page" data-page="careers">Explore career paths →</button></div>
    </aside></div>`;
}
function openLesson(id) {
  const lesson = LESSONS.find(x=>x.id===Number(id)); if(!lesson)return;
  const unlocked = new Set(getUnlockedLessonIds(state.completedLessons,LESSONS.length,state.profile.startLessonId||1));
  if(!unlocked.has(lesson.id)) { toast('Complete the previous lesson to unlock this one.'); return; }
  state.lessonHeartPenalties=state.lessonHeartPenalties.filter(id=>id!==lesson.id);
  selectedLessonId=lesson.id;const skillRecord=getSkillRecord(categoryForLesson(lesson.id));activeLessonDifficulty=state.profile.adaptive?(skillRecord.recommendedDifficulty||state.profile.difficulty):state.profile.difficulty;lessonQuiz=makeQuiz(lesson,activeLessonDifficulty);lessonAnswers={};lessonResult=null;resetQuizChallenge();
  loadQuizBriefing(lesson);
}
function renderLesson() {
  const l=LESSONS.find(x=>x.id===selectedLessonId);if(!l)return renderLearn();
  const done=state.completedLessons.includes(l.id);
  const exp=l.explanations[activeLessonDifficulty];
  const levelTask={Beginner:'Follow the example and identify one clear clue. Use the Mentor for a hint if a term is unfamiliar.',Intermediate:'Compare multiple clues, explain why they matter, and choose a proportionate response.',Advanced:'Justify your decision using evidence, threat context, impact, control effectiveness, and any remaining uncertainty.'}[activeLessonDifficulty];
  const result=lessonResult;
  return `<div class="page-heading"><div><div class="eyebrow">STAGE ${l.stage+1} · LESSON ${String(l.id).padStart(2,'0')}</div><h1>${esc(l.title)}</h1><p>${esc(l.objective)}</p></div><div class="heading-actions"><button class="button button-outline" data-action="close-lesson">← Learning path</button></div></div>
    <div class="lesson-layout"><section class="card lesson-main"><div class="lesson-title-line"><div><span class="tag">${esc(l.skill)}</span><h2>Understand the concept</h2><div class="muted tiny">About ${l.estimatedMinutes} minutes · ${done?'Completed':'In progress'}</div></div><span class="tag tag-blue">${esc(activeLessonDifficulty)} level</span></div>
      <div class="lesson-tabs">${LEVELS.map(x=>`<button class="level-tab ${x===activeLessonDifficulty?'active':''}" data-action="lesson-level" data-level="${x}">${x}</button>`).join('')}</div>
      <div class="lesson-section lesson-reading"><h3>Lesson notes · 2 short reads</h3><p>${esc(l.objective)} ${esc(exp)}</p><p>${esc(l.example)} ${esc(l.activity)} <strong>${esc(activeLessonDifficulty)} challenge:</strong> ${esc(levelTask)}</p></div>
      <div class="divider"></div><div class="section-head"><div><div class="section-title">Quick challenge</div><div class="section-subtitle">Five questions · 90 seconds · 60% to pass.</div></div><span class="tag tag-blue">+ XP + points</span></div>
      <div class="quiz-briefing"><div class="quiz-briefing-label"><span class="pixel-mini">i</span><div><strong>Before you begin</strong><small>${quizBriefingLoading?'Pixel Guide is preparing a topic preview…':'A short guide to the ideas this quiz explores'}</small></div></div><p>${esc(quizBriefing||fallbackQuizBriefing(l))}</p></div>
      <div class="quiz-coach"><div class="pixel-mentor" aria-hidden="true"><i></i><b></b></div><div class="quiz-coach-copy"><strong>Pixel Guide has a challenge for you!</strong><span>Think fast, learn as you go.</span></div><div class="quiz-clock ${quizTimeLeft<=15?'urgent':''}" id="quiz-clock" aria-live="polite">${quizStarted?`${quizTimeLeft}s`:'90s'}</div></div>
      <div class="quiz-tools">${!quizStarted&&!result?'<button class="button button-primary" data-action="start-quiz">Start timed challenge</button>':''}<span class="point-pill"><span class="point-gem">◆</span>${state.profile.points||0} points</span><button class="button button-hint" data-action="buy-hint" ${!quizStarted||result||quizHintLoading||(state.profile.points||0)<100?'disabled':''}>Get an AI hint · 100</button></div>
      ${quizHintLoading?'<div class="ai-hint loading-hint"><span class="pixel-mini">?</span> Pixel Guide is thinking…</div>':''}${quizHint?`<div class="ai-hint"><span class="pixel-mini">?</span><div><strong>Your hint</strong><p>${esc(quizHint)}</p></div></div>`:''}
      ${lessonQuiz.map((q,i)=>`<div class="quiz-question"><h4><span class="question-number">${i+1}</span> ${esc(q.prompt)}</h4>${q.choices.map((choice,j)=>`<label class="quiz-choice"><input type="radio" name="q-${i}" value="${j}" data-answer="${i}" ${lessonAnswers[i]===j?'checked':''} ${result||!quizStarted||quizExpired?'disabled':''}><span>${esc(choice)}</span></label>`).join('')}${result?`<div class="quiz-result ${lessonAnswers[i]===q.answer?'good':'bad'}"><strong>${lessonAnswers[i]===q.answer?'Correct':'Not quite'}.</strong> ${esc(q.explanation)}${lessonAnswers[i]!==q.answer?' Open AI Cyber Mentor to explore the misunderstanding.':''}</div>`:''}</div>`).join('')}
      ${result?`<div class="quiz-result ${result.percent>=60?'good':'bad'}"><strong>Result: ${result.correct}/${result.total} · ${result.percent}%</strong><br>${quizExpired?'Time is up. Unanswered questions counted as incorrect.':result.percent>=60?'Challenge complete. Your next lesson is now available.':'You need 60% to complete this lesson. Review the explanations and try again.'} ${result.percent>=90?'Excellent understanding.':''}</div><div class="sim-actions" style="margin-top:13px"><button class="button button-primary" data-action="lesson-retry">Try again</button><button class="button button-outline" data-action="ask-mistake">Ask AI Mentor about mistakes</button>${result.percent>=60?'<button class="button button-mint" data-action="close-lesson">Continue →</button>':''}</div>`:`<div class="sim-actions"><button class="button button-primary" data-action="submit-lesson" ${!quizStarted?'disabled':''}>Submit answers</button><button class="button button-outline" data-action="ask-lesson">Ask AI Mentor</button></div>`}
    </section><aside class="lesson-side"><div class="card side-card"><h3>Lesson checklist</h3><p>Build understanding before moving on.</p><div class="objective-list"><div class="objective-item"><span>✓</span><span>Read the lesson explanation</span></div><div class="objective-item"><span>✓</span><span>Consider the real-world example</span></div><div class="objective-item"><span>✓</span><span>Complete the five-question check</span></div><div class="objective-item"><span>✓</span><span>Review feedback and mistakes</span></div></div></div><div class="card side-card"><h3>Skill being developed</h3><div class="metric" style="font-size:17px;margin-top:8px">${esc(categoryForLesson(l.id))}</div><p style="margin-top:5px">Lesson results contribute to this skill area. Practical lab evidence is needed to mark a skill as demonstrated.</p></div><div class="card side-card mentor-inline"><h3>Need a clearer explanation?</h3><p>Ask your AI Cyber Mentor to simplify this topic, give a hint, or explain a missed answer.</p><button class="button button-soft" data-action="ask-lesson">Ask the Mentor ✳</button></div></aside></div>`;
}
function submitLesson(timedOut=false) {
  const l=LESSONS.find(x=>x.id===selectedLessonId);if(!l)return;
  if(!timedOut&&!quizStarted){toast('Start the timed challenge first.');return;}
  if(!timedOut&&Object.keys(lessonAnswers).length!==lessonQuiz.length){toast('Answer all five questions before checking.');return;}
  stopQuizTimer();
  const result=scoreQuiz(lessonQuiz,lessonAnswers);lessonResult=result;
  const wrongCount=result.total-result.correct;
  if(wrongCount>0&&!state.lessonHeartPenalties.includes(l.id)){state.lessonHeartPenalties.push(l.id);loseHeart();}
  playSfx(wrongCount?'wrong':'correct');
  const skill=categoryForLesson(l.id);recordSkill(skill,result.percent,{title:l.title,criteria:lessonQuiz.map((q,i)=>({criterion:q.concept,passed:lessonAnswers[i]===q.answer})),source:'Lesson knowledge check'},'lesson');
  state.lessonAttempts.push({lessonId:l.id,score:result.percent,date:new Date().toISOString(),difficulty:activeLessonDifficulty});
  if(result.percent>=60&&!state.completedLessons.includes(l.id)){
    state.completedLessons.push(l.id);markLearningActivity();const xp=20+result.correct*4;awardXP(xp,'lesson completed');awardPoints(20,'lesson passed');
    if(state.completedLessons.length===1&&!state.achievements.includes('First Lesson'))state.achievements.push('First Lesson');
    if(state.completedLessons.length===LESSONS.length&&!state.achievements.includes('Core Path Completed'))state.achievements.push('Core Path Completed');
  } else if(result.percent<60){toast('Review the explanations and try again.');}
  saveState();render();
}
function renderPractice() {
  if(selectedLabId)return renderLab();
  return `<div class="page-heading"><div><div class="eyebrow">SAFE, HANDS-ON LEARNING</div><h1>Practice Lab</h1><p>Work through realistic, fictional scenarios. Your results create evidence of what you can do.</p></div><span class="pill">${state.labResults.length} missions attempted</span></div>
    <div class="assessment-banner"><div><h3>Practice with purpose</h3><p>Each mission checks a skill, explains the result, and recommends what to improve next.</p></div><span class="tag">Controlled simulations only</span></div>
    <div class="lab-grid">${LABS.map((lab,i)=>`<article class="card lab-card"><div class="lab-symbol">${['✉','⌁','⌕','⌗','▥','☁','↻','⌘','◇'][i]}</div><span class="tag">${esc(lab.tag)}</span><h3 style="margin-top:9px">${esc(lab.title)}</h3><p>${esc(lab.description)}</p><div class="lab-card-bottom"><small>${esc(lab.skill)} · ${lab.time}</small><button class="button button-outline" data-action="open-lab" data-id="${lab.id}">Start mission →</button></div></article>`).join('')}</div>`;
}
function renderLab() {
  const lab=LABS.find(x=>x.id===selectedLabId);if(!lab)return renderPractice();
  const s=labState;
  const back=`<button class="button button-outline" data-action="close-lab">← All missions</button>`;
  const head=`<div class="page-heading"><div><div class="eyebrow">PRACTICE LAB · ${esc(lab.tag.toUpperCase())}</div><h1>${esc(lab.title)}</h1><p>${esc(lab.description)}</p></div>${back}</div>`;
  if(lab.id==='phishing')return `${head}<section class="card lab-workspace"><span class="tag">MISSION 01 · EMAIL TRIAGE</span><h2>Inspect the inbox</h2><p>Mark each fictional message as suspicious or likely expected. Nothing is sent or opened.</p><div class="lab-grid-inner"><div class="simulation-panel"><div class="sim-header"><span>▣ INBOX / 5 MESSAGES</span><span>SIMULATION</span></div><div class="sim-body">${emailSamples.map((e,i)=>`<div class="sim-item"><div style="display:flex;justify-content:space-between;gap:8px"><strong style="font-size:9px;color:#40566a">${esc(e.sender)}</strong><span class="tiny muted">${i+1}/5</span></div><h4 style="margin-top:5px">${esc(e.subject)}</h4><p>${esc(e.body)}</p><div class="sim-actions"><button class="choice-button ${s.answers?.[i]===true?'selected':''}" data-action="phish-answer" data-index="${i}" data-value="true">⚑ Suspicious</button><button class="choice-button ${s.answers?.[i]===false?'selected':''}" data-action="phish-answer" data-index="${i}" data-value="false">✓ Likely expected</button></div>${s.submitted?`<div class="quiz-result ${s.answers?.[i]===e.suspicious?'good':'bad'}">${e.suspicious?'Suspicious example':'Likely expected example'} — ${esc(e.why)}</div>`:''}</div>`).join('')}</div></div><aside class="feedback-panel"><h4>Mission objective</h4><p>Identify suspicious sender details, urgency, unusual requests, and payment or credential pressure. Select a response using evidence rather than appearance alone.</p><div class="divider"></div><h4>Evidence criteria</h4><p>Five message classifications are assessed. A correct result means you identified the scenario accurately; reviewing the explanations helps build reliable judgement.</p>${s.submitted?`<div class="metric" style="font-size:24px;margin-top:13px">${s.score}%</div><p>Mission score</p><button class="button button-soft" style="margin-top:12px" data-action="mentor-lab">Discuss this result with AI Mentor</button>`:`<button class="button button-primary" style="margin-top:14px;width:100%" data-action="submit-phishing" ${Object.keys(s.answers||{}).length===5?'':'disabled'}>Submit investigation</button>`}</aside></div></section>`;
  if(lab.id==='password')return `${head}<section class="card lab-workspace"><span class="tag">MISSION 02 · CREDENTIAL HYGIENE</span><h2>Build a strong example passphrase</h2><p>This checker runs entirely in your browser. Never enter a real password or share one with the Mentor.</p><div class="lab-grid-inner"><div class="simulation-panel"><div class="sim-header"><span>⌁ LOCAL PASSWORD CHECKER</span><span>NO NETWORK REQUEST</span></div><div class="sim-body"><div class="field"><label for="pw-input">Example passphrase (do not use a real password)</label><input id="pw-input" type="text" autocomplete="off" spellcheck="false" placeholder="Try a fictional example"></div><div class="progress-track" style="height:9px"><div class="progress-fill" id="pw-meter" style="width:0%"></div></div><div class="skill-meta" style="margin-top:8px"><span>Illustrative strength</span><strong id="pw-label">Not assessed</strong></div><div id="pw-checks" class="objective-list" style="margin:14px 0"></div><div class="sim-actions"><button class="button button-soft" data-action="generate-password">Generate example</button><button class="button button-primary" data-action="submit-password">Record skill result</button></div><div class="onboarding-note" style="margin-top:13px">The text is not saved, transmitted, or sent to AI. Strength checks are educational indicators, not a guarantee of resistance to guessing.</div></div></div><aside class="feedback-panel"><h4>What matters most?</h4><p>Length, uniqueness, and unpredictability. A password manager can create a different random password for each account.</p><div class="divider"></div><h4>Never do this</h4><p>Do not reuse passwords, include personal details, or send credentials to another person. Do not test a real password here.</p></aside></div></section>`;
  if(lab.id==='url')return `${head}<section class="card lab-workspace"><span class="tag">MISSION 03 · DOMAIN INSPECTION</span><h2>Inspect a URL without opening it</h2><p>These checks inspect the URL text locally. CyberQuest does not visit the address or guarantee that a destination is safe.</p><div class="field"><label for="url-input">Paste a sample URL</label><input id="url-input" placeholder="https://example.test/path" value="${esc(s.url||sampleUrls[1])}"></div><div class="sim-actions">${sampleUrls.map((u,i)=>`<button class="choice-button" data-action="use-url" data-index="${i}">Sample ${i+1}</button>`).join('')}<button class="button button-primary" data-action="inspect-url">Inspect locally</button></div><div id="url-result" style="margin-top:15px">${s.analysis?renderUrlAnalysis(s.analysis):'<div class="empty-state">Choose a sample and inspect its structure.</div>'}</div></section>`;
  if(lab.id==='network')return `${head}<section class="card lab-workspace"><span class="tag">MISSION 04 · LEAST-PRIVILEGE FIREWALL</span><h2>Review the network rules</h2><p>Set each rule to the recommended state. These are fictional rules and do not configure a real firewall.</p><div class="simulation-panel"><div class="sim-header"><span>⌗ SAMPLE FIREWALL POLICY</span><span>TRAINING NETWORK</span></div><div class="sim-body">${(s.rules||[{from:'Internet',to:'Admin console',port:'22 / SSH',allowed:true,recommended:false},{from:'Staff',to:'Learning app',port:'443 / HTTPS',allowed:true,recommended:true},{from:'Guest Wi-Fi',to:'Staff records',port:'Any',allowed:true,recommended:false},{from:'Admin',to:'Device management',port:'443 / HTTPS',allowed:false,recommended:true},{from:'Internet',to:'Public website',port:'443 / HTTPS',allowed:true,recommended:true}]).map((r,i)=>`<div class="sim-item" style="display:flex;align-items:center;justify-content:space-between;gap:10px"><div><h4>${esc(r.from)} → ${esc(r.to)}</h4><p>${esc(r.port)} · ${r.allowed?'Currently allowed':'Currently blocked'}</p></div><button class="choice-button ${r.allowed?'selected':''}" data-action="toggle-rule" data-index="${i}">${r.allowed?'Allow':'Block'}</button></div>`).join('')}</div></div><div class="sim-actions"><button class="button button-primary" data-action="submit-network">Check firewall policy</button><button class="button button-outline" data-action="reset-network">Reset rules</button></div>${s.result?`<div class="quiz-result ${s.result.score>=80?'good':'bad'}"><strong>${s.result.score}% · ${s.result.score>=80?'Strong least-privilege configuration':'Review the rule explanations'}</strong><br>${esc(s.result.explanation)}</div>`:''}</section>`;
  if(lab.id==='soc')return `${head}<section class="card lab-workspace"><span class="tag">MISSION 05 · ALERT TRIAGE</span><h2>Investigate the event timeline</h2><p>Identify events that deserve investigation. An alert is a lead, not proof of an incident.</p><div class="simulation-panel"><div class="sim-header"><span>▥ SAMPLE AUTHENTICATION LOG</span><span>LOCAL SCENARIO</span></div><div class="sim-body">${logSamples.map((e,i)=>`<div class="sim-item"><div style="display:flex;justify-content:space-between;gap:8px"><strong style="font-size:9px;color:#40566a">${e.time} · ${esc(e.user)}</strong><span class="tiny muted">${esc(e.source)}</span></div><h4 style="margin-top:4px">${esc(e.event)}</h4><div class="sim-actions"><button class="choice-button ${s.answers?.[i]===true?'selected':''}" data-action="soc-answer" data-index="${i}" data-value="true">⚑ Investigate</button><button class="choice-button ${s.answers?.[i]===false?'selected':''}" data-action="soc-answer" data-index="${i}" data-value="false">✓ Routine</button></div>${s.submitted?`<div class="quiz-result ${s.answers?.[i]===e.suspicious?'good':'bad'}">${esc(e.why)}</div>`:''}</div>`).join('')}</div></div>${s.submitted?`<div class="quiz-result ${s.score>=80?'good':'bad'}">Mission score: ${s.score}%. ${s.score>=80?'You identified the key events.':'Review the event context and try another investigation.'}</div><button class="button button-soft" data-action="mentor-lab">Discuss with AI Mentor</button>`:`<button class="button button-primary" style="margin-top:12px" data-action="submit-soc" ${Object.keys(s.answers||{}).length===5?'':'disabled'}>Submit triage</button>`}</section>`;
  if(lab.id==='cloud')return `${head}<section class="card lab-workspace"><span class="tag">MISSION 06 · ACCESS CONTROL</span><h2>Secure the sample cloud project</h2><p>Change the settings to the recommended secure state. This is a local simulation, not a real cloud account.</p><div class="simulation-panel"><div class="sim-header"><span>☁ CLOUD CONTROL PANEL</span><span>FICTIONAL TENANT</span></div><div class="sim-body">${(s.settings||cloudSettings).map((x,i)=>`<div class="sim-item" style="display:flex;justify-content:space-between;align-items:center;gap:10px"><div><h4>${esc(x.title)}</h4><p>${esc(x.detail)}</p></div><button class="choice-button ${x.enabled?'selected':''}" data-action="toggle-cloud" data-index="${i}">${x.enabled?'Enabled':'Disabled'}</button></div>`).join('')}</div></div><div class="sim-actions"><button class="button button-primary" data-action="submit-cloud">Check configuration</button><button class="button button-outline" data-action="reset-cloud">Reset</button></div>${s.result?`<div class="quiz-result ${s.result.score>=80?'good':'bad'}">${s.result.score}% · ${esc(s.result.explanation)}</div>`:''}</section>`;
  if(lab.id==='incident')return `${head}<section class="card lab-workspace"><span class="tag">MISSION 07 · RESPONSE DECISIONS</span><h2>Respond to a suspected account compromise</h2><p>Arrange the response steps in a sensible order. The sequence is simplified; real incidents follow an organisation’s approved plan.</p><div class="simulation-panel"><div class="sim-header"><span>↻ INCIDENT RESPONSE PLAN</span><span>FICTIONAL ACCOUNT</span></div><div class="sim-body">${(s.steps||[...responseSteps].sort((a,b)=>a.length-b.length)).map((step,i)=>`<div class="sim-item" style="display:flex;align-items:center;gap:10px"><span class="stage-number">${i+1}</span><p style="flex:1;font-size:9px;color:#4e6274;margin:0">${esc(step)}</p><div style="display:flex;gap:3px"><button class="choice-button" data-action="move-step" data-index="${i}" data-dir="-1" ${i===0?'disabled':''}>↑</button><button class="choice-button" data-action="move-step" data-index="${i}" data-dir="1" ${i===4?'disabled':''}>↓</button></div></div>`).join('')}</div></div><div class="sim-actions"><button class="button button-primary" data-action="submit-incident">Check response order</button><button class="button button-outline" data-action="reset-incident">Reset order</button></div>${s.result?`<div class="quiz-result ${s.result.score>=80?'good':'bad'}">${s.result.score}% · ${esc(s.result.explanation)}</div>`:''}</section>`;
  if(lab.id==='web')return `${head}<section class="card lab-workspace"><span class="tag">MISSION 08 · SAFE WEB CONCEPTS</span><h2>See the difference between data and code</h2><p>Use harmless sample text. The preview always treats input as text; no script is executed and no real database is connected.</p><div class="lab-grid-inner"><div class="simulation-panel"><div class="sim-header"><span>⌘ LOCAL COMMENT PREVIEW</span><span>SAFE OUTPUT</span></div><div class="sim-body"><div class="field"><label for="web-input">Enter harmless sample text</label><input id="web-input" value="${esc(s.text||'<hello> sample text')}"></div><button class="button button-primary" data-action="preview-web">Render safely</button><div class="sim-item" style="margin-top:13px"><h4>Safe text preview</h4><pre id="safe-preview" style="font-size:10px;color:#46677e;white-space:pre-wrap">${esc(s.preview||'Your text will appear here as text, not executable markup.')}</pre></div></div></div><aside class="feedback-panel"><h4>Defensive principle</h4><p>Do not insert untrusted text as raw HTML. Use safe framework rendering and context-aware output encoding. For SQL, use parameterised queries so input remains data rather than changing the command.</p><div class="divider"></div><label class="check-row"><input type="checkbox" id="web-understood" ${s.understood?'checked':''}> I understand why untrusted input must stay data.</label><button class="button button-soft" style="margin-top:14px" data-action="submit-web">Record understanding</button></aside></div></section>`;
  if(lab.id==='crypto')return `${head}<section class="card lab-workspace"><span class="tag">MISSION 09 · CRYPTOGRAPHY</span><h2>Encryption can be reversed with a key; hashing is one-way</h2><p>These examples run locally in the browser. The temporary encryption key stays in memory and is not saved.</p><div class="lab-grid-inner"><div class="simulation-panel"><div class="sim-header"><span>◇ LOCAL CRYPTO DEMO</span><span>WEB CRYPTO</span></div><div class="sim-body"><div class="field"><label for="crypto-input">Sample message (not a password)</label><input id="crypto-input" value="CyberQuest practice message"></div><div class="sim-actions"><button class="button button-primary" data-action="encrypt-text">Encrypt sample</button><button class="button button-soft" data-action="hash-text">Create SHA-256 hash</button></div><div class="sim-item" style="margin-top:12px"><h4>Result</h4><pre id="crypto-output" style="font-size:9px;white-space:pre-wrap;word-break:break-all;color:#4c687c">${esc(s.output||'Choose an operation to see a local demonstration.')}</pre></div><button class="button button-outline" data-action="decrypt-text" style="margin-top:7px" ${s.encrypted?'':'disabled'}>Decrypt with temporary key</button></div></div><aside class="feedback-panel"><h4>Remember</h4><p>Encryption is designed to be reversible with the correct key. A hash is a fixed-size digest and is not decrypted. Passwords should use dedicated salted password-hashing functions.</p><button class="button button-soft" style="margin-top:14px" data-action="submit-crypto">Record concept check</button></aside></div></section>`;
  return `${head}<section class="card lab-workspace"><p>Lab not found.</p></section>`;
}
function openLab(id) { selectedLabId=id; labState={}; if(id==='network')labState.rules=[{from:'Internet',to:'Admin console',port:'22 / SSH',allowed:true,recommended:false},{from:'Staff',to:'Learning app',port:'443 / HTTPS',allowed:true,recommended:true},{from:'Guest Wi-Fi',to:'Staff records',port:'Any',allowed:true,recommended:false},{from:'Admin',to:'Device management',port:'443 / HTTPS',allowed:false,recommended:true},{from:'Internet',to:'Public website',port:'443 / HTTPS',allowed:true,recommended:true}]; if(id==='cloud')labState.settings=cloudSettings.map(x=>({...x}));if(id==='incident')labState.steps=[...responseSteps].sort((a,b)=>a.length-b.length);render(); }
function finishMission(skill,score,title,criteria,extra='') {
  const evidence={title,criteria,notes:extra,source:'CyberQuest controlled simulation'};
  const firstSuccessfulAttempt=!state.labResults.some(x=>x.lab===selectedLabId&&x.score>=60);
  recordSkill(skill,score,evidence,'mission');state.labResults.push({lab:selectedLabId,title,skill,score,date:new Date().toISOString()});markLearningActivity();
  if(score<100&&!state.labHeartPenalties.includes(selectedLabId)){state.labHeartPenalties.push(selectedLabId);loseHeart();playSfx('wrong');}else if(score>=100){state.labHeartPenalties=state.labHeartPenalties.filter(id=>id!==selectedLabId);playSfx('correct');}
  awardXP(firstSuccessfulAttempt?(score>=80?35:score>=60?20:10):3,firstSuccessfulAttempt?`practice mission · ${title}`:'practice review');
  if(firstSuccessfulAttempt&&score>=60)awardPoints(20,'mission passed');
  saveState();
}
function renderUrlAnalysis(result) {
  return `<div class="simulation-panel"><div class="sim-header"><span>LOCAL URL STRUCTURE</span><span class="tag ${result.status==='Suspicious indicators found'?'tag-red':'tag-orange'}">${esc(result.status)}</span></div><div class="sim-body"><div class="profile-row"><span>Hostname</span><strong>${esc(result.hostname||'Could not parse')}</strong></div><div class="profile-row"><span>Scheme</span><strong>${esc(result.protocol||'Unknown')}</strong></div><div class="profile-row"><span>Domain check</span><strong>${esc(result.domainCheck)}</strong></div><div class="divider"></div>${result.flags.map(f=>`<div class="objective-item"><span>${f.bad?'⚠':'✓'}</span><span>${esc(f.text)}</span></div>`).join('')}<p class="tiny muted" style="margin-top:12px">This is a structural check only. It does not contact the destination or check malware reputation.</p></div></div>`;
}
function analyseUrl(raw) {
  const flags=[];let parsed;
  try { parsed=new URL(raw); } catch { return {status:'Unable to determine',hostname:'',protocol:'',domainCheck:'Invalid URL',flags:[{bad:true,text:'The text could not be parsed as a complete URL.'}]}; }
  const host=parsed.hostname.toLowerCase();
  if(parsed.protocol!=='https:')flags.push({bad:true,text:'The URL does not use HTTPS. Do not enter sensitive information on an untrusted connection.'});
  else flags.push({bad:false,text:'HTTPS is present, but it does not prove the site is legitimate.'});
  if(parsed.username||parsed.password)flags.push({bad:true,text:'The URL contains user-info before the @ symbol, which can disguise the actual hostname.'});
  if(/^\d{1,3}(\.\d{1,3}){3}$/.test(host))flags.push({bad:true,text:'The hostname is an IP address rather than a recognisable service domain.'});
  if(host.includes('xn--'))flags.push({bad:true,text:'The hostname contains punycode. Inspect internationalised domain names carefully.'});
  if(host.split('.').length>4)flags.push({bad:true,text:'The hostname has many labels. Carefully identify the registrable domain.'});
  if(/(login|verify|secure|account|update).*(login|verify|secure|account|update)/.test(host))flags.push({bad:true,text:'The hostname combines multiple account-related terms; treat it cautiously.'});
  if(parsed.port)flags.push({bad:true,text:`The URL specifies a non-default port (${parsed.port}). Confirm whether this is expected.`});
  if(!flags.some(f=>f.bad))flags.push({bad:false,text:'No obvious structural warning was found in these simple checks. This is not a safety guarantee.'});
  const bad=flags.some(f=>f.bad);
  return {status:bad?'Suspicious indicators found':'No obvious structural warning found',hostname:host,protocol:parsed.protocol,domainCheck:host.split('.').slice(-2).join('.'),flags};
}
function certificateProgressData() { const missions=GAME_MISSIONS.filter(m=>(state.gameMissions||[]).includes(m.id)).length;const lessons=LESSONS.filter(l=>(state.completedLessons||[]).includes(l.id)).length;const labs=LABS.filter(l=>(state.labResults||[]).some(r=>r.lab===l.id&&r.score>=60)).length;const done=missions+lessons+labs;const total=GAME_MISSIONS.length+LESSONS.length+LABS.length+2;return {missions,lessons,labs,done,total,percent:Math.round(done/total*100),selfPacedComplete:done===total-2};}
function certificateProgressForState() { return certificateProgressData().percent; }
function renderSkills() {
  const assessed=SKILL_CATEGORIES.filter(cat=>getSkillRecord(cat.name).latest!=null).length;
  const demonstrated=SKILL_CATEGORIES.filter(cat=>getSkillRecord(cat.name).demonstrated).length;
  const avgList=SKILL_CATEGORIES.map(x=>getSkillRecord(x.name).latest).filter(x=>x!=null);
  const avg=avgList.length?Math.round(avgList.reduce((a,b)=>a+b,0)/avgList.length):0;
  const certificateRequirements=certificateProgressData();
  const certificateMissionsDone=certificateRequirements.missions;
  const certificateProgress=certificateRequirements.percent;
  if(baselineRun)return renderBaseline();
  return `<div class="page-heading"><div><div class="eyebrow">PROGRESS YOU CAN PROVE</div><h1>Skills & assessment</h1><p>Track what you can demonstrate, where you have improved, and what to practise next. XP is not a skill score.</p></div><span class="tag">Skill Passport</span></div>
    <div class="assessment-banner"><div><h3>${state.baselineCompleted?'Your baseline is recorded':'Start with a baseline skill snapshot'}</h3><p>${state.baselineCompleted?`Baseline completed ${new Date(state.baselineDate).toLocaleDateString()}. Latest results are compared with your starting point.`:'Take a quick 12-question snapshot: one question in each core skill area. It is an initial indicator, not a professional certification.'}</p></div><button class="button button-primary" data-action="start-baseline">${state.baselineCompleted?'Retake snapshot':'Take baseline assessment'} →</button></div>
    <div class="overview-grid"><div class="card overview-card"><div class="overview-top"><span class="overview-label">SKILL AREAS ASSESSED</span><span class="overview-icon">◫</span></div><div class="overview-value">${assessed}<span style="font-size:11px;color:#9aa7b1"> / 12</span></div><div class="overview-foot">With at least one assessment</div></div><div class="card overview-card"><div class="overview-top"><span class="overview-label">DEMONSTRATED SKILLS</span><span class="overview-icon">✓</span></div><div class="overview-value">${demonstrated}</div><div class="overview-foot">Supported by a practical mission</div></div><div class="card overview-card"><div class="overview-top"><span class="overview-label">LATEST AVERAGE</span><span class="overview-icon">↗</span></div><div class="overview-value">${avg}<span style="font-size:11px;color:#9aa7b1">%</span></div><div class="overview-foot">Across assessed categories</div></div><div class="card overview-card"><div class="overview-top"><span class="overview-label">PRACTICE MISSIONS</span><span class="overview-icon">⌁</span></div><div class="overview-value">${state.labResults.length}</div><div class="overview-foot">Attempts recorded</div></div></div>
    <section class="card certificate-progress-card"><div class="certificate-progress-heading"><div><div class="eyebrow">CYBER-READY CERTIFICATE</div><h2>Quest completion</h2><p>${certificateMissionsDone}/${GAME_MISSIONS.length} game missions · ${certificateRequirements.lessons}/${LESSONS.length} lessons · ${certificateRequirements.labs}/${LABS.length} side missions</p></div><span class="certificate-progress-percent">${certificateProgress}%</span></div><div class="certificate-progress-track" role="progressbar" aria-label="Certificate preparation progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${certificateProgress}"><div style="width:${certificateProgress}%"></div></div><div class="certificate-requirements"><span class="${certificateRequirements.missions===GAME_MISSIONS.length?'complete':''}">Game missions <b>${certificateRequirements.missions}/${GAME_MISSIONS.length}</b></span><span class="${certificateRequirements.lessons===LESSONS.length?'complete':''}">Course lessons <b>${certificateRequirements.lessons}/${LESSONS.length}</b></span><span class="${certificateRequirements.labs===LABS.length?'complete':''}">Side missions <b>${certificateRequirements.labs}/${LABS.length}</b></span><span>Live exam with a real authorized examiner <b>External</b></span><span>Exam payment to the credential issuer <b>External</b></span></div><div class="certificate-progress-bottom"><span>${certificateRequirements.selfPacedComplete?'Learning complete. Live exam and issuer payment are external.':'This tracks missions, lessons, and side missions; live exam and issuer payment remain required.'}</span><button class="button button-outline" data-action="certificate-progress">${certificateRequirements.selfPacedComplete?'Review completed quest':'Continue quest →'}</button></div><button class="text-button certificate-exam-info" data-action="certificate-exam-info">See mock live-exam and fee information</button></section>
    <div class="section-head"><div><div class="section-title">Your skill profile</div><div class="section-subtitle">Each score comes from an assessment or practical mission.</div></div><button class="text-button" data-action="export-skills">Export Skill Passport ↓</button></div>
    <div class="skills-grid">${SKILL_CATEGORIES.map(cat=>{const r=getSkillRecord(cat.name);const delta=skillDelta(r.baseline,r.latest);const percent=r.latest??0;return `<article class="card skill-card"><div class="skill-card-head"><h3>${esc(cat.name)}</h3><span class="tag ${r.demonstrated?'':'tag-blue'}">${esc(r.status)}</span></div><div style="display:flex;align-items:baseline;gap:8px;margin-top:10px"><span class="skill-score">${r.latest==null?'—':r.latest+'%'}</span><span class="tiny muted">${delta==null?'Baseline not set':`${delta>=0?'+':''}${delta} pts vs baseline`}</span></div><div class="progress-track"><div class="progress-fill" style="width:${percent}%"></div></div><div class="skill-meta"><span>${r.attempts} assessment${r.attempts===1?'':'s'}</span><span>${r.demonstrated?'Practical evidence recorded':r.latest==null?'Not assessed':'Knowledge result'}</span></div>${r.recommendedDifficulty?`<div class="skill-evidence">Adaptive next level: ${esc(r.recommendedDifficulty)}</div>`:''}${r.evidence?.length?`<div class="skill-evidence">Latest evidence: ${esc(r.evidence.at(-1).title||'Assessment')} · ${r.evidence.at(-1).score}%</div>`:`<div class="skill-evidence">Suggested: complete a lesson or matching Practice Lab mission.</div>`}</article>`;}).join('')}</div>
    <div class="card path-card" style="margin-top:15px"><div class="section-head"><div><div class="section-title">Recent practical evidence</div><div class="section-subtitle">What you completed and how it was assessed.</div></div></div>${state.labResults.length?state.labResults.slice(-5).reverse().map(r=>`<div class="profile-row"><span><strong>${esc(r.title)}</strong><br><small class="muted">${esc(r.skill)} · ${new Date(r.date).toLocaleDateString()}</small></span><strong>${r.score}%</strong></div>`).join(''):'<div class="empty-state">No practical evidence yet. Complete a Practice Lab mission to record a demonstrated skill.</div>'}</div>`;
}
function startBaseline() {
  const picks=SKILL_CATEGORIES.map(cat=>LESSONS.find(l=>l.id===cat.ids[0])).filter(Boolean);
  baselineRun={questions:picks.map(l=>({lesson:l,question:makeQuiz(l,state.profile.difficulty)[0]})),answers:{}};
  render();
}
function renderBaseline() {
  return `<div class="page-heading"><div><div class="eyebrow">SKILLS · BASELINE SNAPSHOT</div><h1>Let's map your starting point.</h1><p>One question from each skill area. This quick snapshot helps you see where to begin; later practical demonstrations provide stronger evidence.</p></div><button class="button button-outline" data-action="cancel-baseline">Cancel</button></div><section class="card lesson-main">${baselineRun.questions.map((item,i)=>`<div class="quiz-question"><span class="tag">${i+1} · ${esc(categoryForLesson(item.lesson.id))}</span><h4 style="margin-top:9px">${esc(item.question.prompt)}</h4>${item.question.choices.map((c,j)=>`<label class="quiz-choice"><input type="radio" name="base-${i}" value="${j}" data-baseline-answer="${i}" ${baselineRun.answers[i]===j?'checked':''}><span>${esc(c)}</span></label>`).join('')}</div>`).join('')}<div class="sim-actions"><button class="button button-primary" data-action="submit-baseline" ${Object.keys(baselineRun.answers).length===baselineRun.questions.length?'':'disabled'}>Save baseline snapshot</button></div></section>`;
}
function submitBaseline() {
  if(Object.keys(baselineRun.answers).length!==baselineRun.questions.length){toast('Answer all questions first.');return;}
  baselineRun.questions.forEach((item,i)=>{
    const skill=categoryForLesson(item.lesson.id);const rec=getSkillRecord(skill);const score=baselineRun.answers[i]===item.question.answer?100:0;
    rec.baseline=score;rec.latest=rec.latest??score;rec.attempts=rec.attempts+1;rec.history=[...(rec.history||[]),{score,date:new Date().toISOString(),kind:'baseline'}];rec.status=rec.demonstrated?'Demonstrated':score>=70?'Developing':'Learning';state.skillRecords[skill]=rec;
  });
  state.baselineCompleted=true;state.baselineDate=new Date().toISOString();baselineRun=null;saveState();toast('Baseline snapshot saved. Keep practising to measure improvement.','success');render();
}
function renderCareers() {
  if(selectedCareer){const c=CAREERS.find(x=>x.title===selectedCareer);if(!c)return'';return `<div class="page-heading"><div><div class="eyebrow">CAREER PATH EXPLORER</div><h1>${esc(c.title)}</h1><p>${esc(c.area)}</p></div><button class="button button-outline" data-action="back-careers">← All careers</button></div><section class="card career-detail"><span class="tag">${esc(c.area)}</span><h2>${esc(c.title)}</h2><p>${esc(c.description)}</p><div class="detail-columns"><div class="detail-list"><h3>What the role may involve</h3><ul>${c.tasks.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div class="detail-list"><h3>Useful skills</h3><ul>${c.skills.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div class="detail-list"><h3>Relevant CyberQuest lessons</h3><ul>${c.lessons.map(id=>{const l=LESSONS.find(x=>x.id===id);return `<li>${String(id).padStart(2,'0')} · ${esc(l.title)}</li>`;}).join('')}</ul></div><div class="detail-list"><h3>Suggested practical experience</h3><ul>${c.labs.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div></div><div class="recommend-box" style="margin-top:15px"><span>✦</span><p><strong>Suggested next step:</strong> ${esc(c.next)}</p></div><div class="sim-actions"><button class="button button-primary" data-action="career-mentor" data-career="${esc(c.title)}">Ask AI Mentor about this career</button><button class="button button-outline" data-action="page" data-page="practice">Explore Practice Lab</button></div></section>`;}
  return `<div class="page-heading"><div><div class="eyebrow">EXPLORE YOUR OPTIONS</div><h1>Cybersecurity career paths</h1><p>Discover what different roles do, which skills they use, and how CyberQuest can help you explore them. These are learning directions, not job guarantees.</p></div><span class="tag tag-purple">15 career areas</span></div>
    <div class="assessment-banner"><div><h3>Not sure which field fits you?</h3><p>Explore different types of work, then use your demonstrated skills and interests to decide what to try next.</p></div><button class="button button-primary" data-action="career-recommend">Ask Mentor for guidance ✳</button></div>
    <div class="career-grid">${CAREERS.map((c,i)=>`<article class="card career-card"><div class="career-symbol">${['◫','▥','↻','⌘','⌗','☁','⌁','⚙','⌕','◈','◎','◇','▧','⌬','✧'][i]}</div><div class="career-area">${esc(c.area.toUpperCase())}</div><h3>${esc(c.title)}</h3><p>${esc(c.description)}</p><button class="button button-outline" data-action="open-career" data-career="${esc(c.title)}">Explore role →</button></article>`).join('')}</div>`;
}
function renderMentor() {
  const contextLesson=LESSONS.find(x=>x.id===selectedLessonId);
  return `<div class="page-heading"><div><div class="eyebrow">YOUR PERSONAL CYBERSECURITY TEACHER</div><h1>AI Cyber Mentor</h1><p>Ask why an answer is wrong, request a simpler explanation, or explore a cybersecurity topic at your level.</p></div><span class="tag tag-purple">AI-powered · API connection required</span></div>
    <div class="mentor-layout"><section class="card mentor-panel"><div class="mentor-header"><div class="mentor-id"><div class="mentor-orb">✳</div><div><strong>AI Cyber Mentor</strong><small>Context-aware cybersecurity teacher</small></div></div><span class="mentor-online">Ready</span></div><div class="chat-messages" id="chat-messages">${mentorMessages.map(m=>`<div class="chat-message ${m.role}"><span class="message-label">${m.role==='assistant'?'CYBER MENTOR':'YOU'}</span>${esc(m.text)}</div>`).join('')}${mentorBusy?'<div class="chat-message assistant"><span class="message-label">CYBER MENTOR</span><div class="thinking"><i></i><i></i><i></i></div></div>':''}</div><div class="chat-suggestions"><button class="suggestion" data-action="mentor-suggest" data-text="Explain this topic in simple words with an everyday example.">Explain simply</button><button class="suggestion" data-action="mentor-suggest" data-text="Give me a hint without revealing the full answer.">Give me a hint</button><button class="suggestion" data-action="mentor-suggest" data-text="Create a short practice question to check my understanding.">Practice question</button><button class="suggestion" data-action="mentor-suggest" data-text="What cybersecurity career paths use these skills?">Career guidance</button></div><form class="chat-compose" id="mentor-form"><textarea id="mentor-input" placeholder="Ask a cybersecurity question…" rows="2" maxlength="5000" ${mentorBusy?'disabled':''}></textarea><button class="button button-primary" type="submit" ${mentorBusy?'disabled':''}>Send ↑</button></form></section>
     <aside class="mentor-side"><div class="card side-card mentor-context"><h3>Learning context</h3><p>Your Mentor adjusts explanations to the level you have selected.</p><div class="context-chip">${esc(state.profile.difficulty)}</div>${contextLesson?`<div class="context-chip">${esc(contextLesson.title)}</div>`:'<div class="context-chip">General learning</div>'}<div class="divider"></div><h3>Teaching approach</h3><ul><li>Explain the misunderstanding.</li><li>Show the correct concept.</li><li>Give a practical example.</li><li>Help you try again.</li></ul></div><div class="card side-card"><h3>What can I ask?</h3><ul><li>Why is my answer incorrect?</li><li>Explain networking or cloud security.</li><li>Help me understand a lab result.</li><li>Compare cybersecurity careers.</li><li>Give me a harder scenario.</li></ul></div><div class="card side-card"><h3>API connection</h3><p>The live AI Cyber Mentor is configured for Google Gemini 3.5 Flash-Lite, a current lightweight model. Your Gemini API key is kept in the project-root <code>.env</code> file.</p></div></aside></div>`;
}
async function sendMentor(message) {
  const text=String(message||'').trim();if(!text||mentorBusy)return;
  mentorMessages.push({role:'user',text});mentorBusy=true;render();
  const lesson=LESSONS.find(x=>x.id===selectedLessonId);
  const skills=Object.entries(state.skillRecords).filter(([,r])=>r.latest!=null).slice(0,8).map(([name,r])=>`${name}: latest ${r.latest}%, ${r.status}`);
  const context={difficulty:state.profile.difficulty,lesson:lesson?.title||'',objective:lesson?.objective||'',question:mentorContext.question||'',learnerAnswer:mentorContext.learnerAnswer||'',correctAnswer:mentorContext.correctAnswer||'',skills};
  try {
    const history=mentorMessages.slice(-9,-1).map(m=>({role:m.role,text:m.text}));
    const response=await fetch('/api/mentor',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:text,context,history})});
    const data=await response.json();
    if(!response.ok)throw new Error(data.error||'The Mentor could not respond.');
    mentorMessages.push({role:'assistant',text:cleanMentorResponse(data.answer)});
  } catch(error) { mentorMessages.push({role:'assistant',text:`I could not get a Mentor response: ${error.message}\n\nYour lessons and Practice Lab still work.`}); }
  mentorBusy=false;render();
}
function askMentorForLesson() {
  const l=LESSONS.find(x=>x.id===selectedLessonId);if(!l)return;
  mentorContext={question:'Please explain this lesson and give me a practical example.'};
  mentorMessages.push({role:'user',text:`Please help me understand: ${l.title}. Explain at my ${state.profile.difficulty.toLowerCase()} level.`});
  currentPage='mentor';document.querySelectorAll('.nav-item').forEach(el=>el.classList.toggle('active',el.dataset.page==='mentor'));document.getElementById('page-context').textContent=pageNames.mentor;render();
  // The contextual opening message is sent as a genuine API request.
  const seed=`Teach me this lesson: ${l.title}. Objective: ${l.objective}. Explanation: ${l.explanations[state.profile.difficulty]}. Please explain it with an example and a quick check for understanding.`;
  mentorMessages.pop();sendMentor(seed);
}
function renderRoleSwitcher() {
  const current=activeAccount?`<div class="role-account-current"><span class="role-pill">${esc(activeAccount.role)}</span><div><strong>${esc(activeAccount.schoolName)}</strong><small>${activeAccount.role==='student'?'Student ID':'Account ID'}: ${esc(activeAccount.userId)}</small></div></div>`:'<p class="small muted">No school account is active. Your current learner profile remains available until you choose a valid school ID.</p>';
  const demoRoster=DEMO_ROSTER[SCHOOLS[0].id];
  return `<section class="card profile-card role-switcher-card"><div class="role-card-heading"><div><div class="eyebrow">SCHOOL PORTALS</div><h2>Role access</h2><p>Choose a role, school, and demo ID to open its local portal.</p></div>${current}</div><div class="role-login-grid"><div class="field"><label for="role-choice">Role</label><select id="role-choice"><option value="student" ${activeAccount?.role==='student'?'selected':''}>Student</option><option value="teacher" ${activeAccount?.role==='teacher'?'selected':''}>Teacher</option><option value="invigilator" ${activeAccount?.role==='invigilator'?'selected':''}>Invigilator</option></select></div><div class="field"><label for="role-school">School or college</label><select id="role-school">${SCHOOLS.map(s=>`<option value="${esc(s.id)}" ${activeAccount?.schoolId===s.id?'selected':''}>${esc(s.name)}</option>`).join('')}</select></div><div class="field role-user-id-field"><label for="role-user-id">User ID</label><input id="role-user-id" maxlength="24" autocomplete="off" spellcheck="false" placeholder="Enter your school ID" value="${esc(activeAccount?.userId||'')}"></div></div><div class="role-login-actions"><button class="button button-primary" data-action="role-login">Open selected portal →</button><small>Mock demo authentication only. Role IDs are stored in this browser and are not secure credentials.</small></div><details class="role-demo-ids"><summary>Demo IDs for ${esc(SCHOOLS[0].name)}</summary><p><b>Students:</b> ${demoRoster.students.join(', ')}</p><p><b>Teacher:</b> ${demoRoster.teachers.join(', ')} · <b>Invigilator:</b> ${demoRoster.invigilators.join(', ')}</p><small>The other four school options are placeholders and have no demo IDs configured.</small></details></section>`;
}
function renderTeacherDashboard() {
  const students=savedStudentRows(activeAccount.schoolId,activeAccount.userId);
  const studentRows=students.length?students.map(row=>`<tr><td><strong>${esc(row.userId)}</strong></td><td>${esc(row.progress.profile.name||'Learner')}</td><td>${row.lessons}/${LESSONS.length}</td><td>${row.averageScore?`${row.averageScore}%`:'—'}</td><td>${row.labCount}/${LABS.length}</td><td><div class="teacher-progress"><span>${row.lessonPercent}%</span><div class="progress-track"><div class="progress-fill" style="width:${row.lessonPercent}%"></div></div></div></td></tr>`).join(''):'<tr><td colspan="6" class="teacher-empty">No student progress has been saved in this browser yet. Sign in with a student demo ID and complete activities to populate this table.</td></tr>';
  const chapters=STAGES.map((stage,index)=>{const lessons=LESSONS.filter(lesson=>lesson.stage===index);if(!lessons.length)return '';return `<details class="teacher-stage"><summary><span>Chapter ${String(index+1).padStart(2,'0')} · ${esc(stage)}</span><small>${lessons.length} teaching notes</small></summary><div class="teacher-lesson-list">${lessons.map(lesson=>`<article class="teacher-lesson"><h4>${String(lesson.id).padStart(2,'0')}. ${esc(lesson.title)}</h4><p><b>Learning objective.</b> ${esc(lesson.objective)}</p><p><b>Core explanation.</b> ${esc(lesson.explanations.Beginner)}</p><p><b>Extended context.</b> ${esc(lesson.explanations.Intermediate)} ${esc(lesson.explanations.Advanced)}</p><p><b>Example and discussion.</b> ${esc(lesson.example)} ${esc(lesson.activity)}</p><p><b>Key idea and safe habit.</b> ${esc(lesson.keyIdea)} ${esc(lesson.habit)} ${esc(lesson.risk)}</p><small>${esc(lesson.skill)} · Teacher reading notes; no quiz controls</small></article>`).join('')}</div></details>`;}).join('');
  return `<div class="page-heading"><div><div class="eyebrow">TEACHER PORTAL · ${esc(activeAccount.schoolName)}</div><h1>Teacher snapshot</h1><p>Review classroom learning evidence and open the full lesson library as teaching notes.</p></div><span class="tag">${esc(activeAccount.userId)}</span></div><section class="card teacher-roster-card"><div class="teacher-section-heading"><div><h2>Student scores and progress</h2><p>Local browser records refresh when the dashboard is opened. No mission or certificate data is shown.</p></div><span class="tag">${students.length} students</span></div><div class="teacher-table-wrap"><table class="teacher-table"><thead><tr><th>Student ID</th><th>Display name</th><th>Lessons</th><th>Avg quiz score</th><th>Practice labs passed</th><th>Course progress</th></tr></thead><tbody>${studentRows}</tbody></table></div></section><section class="teacher-library-section"><div class="page-heading"><div><div class="eyebrow">20 CHAPTERS · ${LESSONS.length} LESSONS</div><h2>Lesson library</h2><p>Structured teaching notes with objectives, explanations, examples, and discussion prompts. This view contains no interactive quizzes.</p></div></div><div class="teacher-library">${chapters}</div></section>`;
}
function renderInvigilatorDashboard() {
  const students=savedStudentRows(activeAccount.schoolId);
  const teachers=activeTeacherRows(activeAccount.schoolId);
  const complete=students.filter(row=>row.courseComplete).length;
  const completionRate=students.length?Math.round(complete/students.length*100):0;
  const averageProgress=students.length?Math.round(students.reduce((sum,row)=>sum+row.lessonPercent,0)/students.length):0;
  const teacherRows=teachers.length?teachers.map(row=>`<tr><td><strong>${esc(row.userId)}</strong></td><td>${esc(row.schoolName)}</td><td>${row.assignedCount}</td><td>${new Date(row.lastActive).toLocaleString()}</td></tr>`).join(''):'<tr><td colspan="4" class="teacher-empty">No teacher demo account has been active in this browser during the past 30 days.</td></tr>';
  return `<div class="page-heading"><div><div class="eyebrow">INVIGILATOR PORTAL · ${esc(activeAccount.schoolName)}</div><h1>Class oversight</h1><p>Local-only roster and course completion analytics for this school.</p></div><span class="tag">${esc(activeAccount.userId)}</span></div><div class="oversight-metrics"><section class="card oversight-metric"><small>Students with local records</small><strong>${students.length}</strong></section><section class="card oversight-metric"><small>Completed all ${LESSONS.length} lessons</small><strong>${complete}</strong></section><section class="card oversight-metric"><small>Full-course completion rate</small><strong>${completionRate}%</strong></section><section class="card oversight-metric"><small>Average class lesson progress</small><strong>${averageProgress}%</strong></section></div><section class="card teacher-roster-card"><div class="teacher-section-heading"><div><h2>Active teachers</h2><p>Teacher IDs seen in this browser within the past 30 days, with assigned roster sizes.</p></div><span class="tag">${teachers.length} active</span></div><div class="teacher-table-wrap"><table class="teacher-table"><thead><tr><th>Teacher ID</th><th>School</th><th>Students assigned</th><th>Last active</th></tr></thead><tbody>${teacherRows}</tbody></table></div></section><p class="local-data-note">These figures use localStorage from this browser only. They are not shared between devices and are not an authoritative school record.</p>`;
}
function renderProfile() {
  if(activeAccount&&activeAccount.role!=='student')return `<div class="page-heading"><div><div class="eyebrow">PORTAL ACCOUNT</div><h1>My profile</h1><p>Review this local demo account or switch to another valid school role.</p></div><span class="tag">${esc(activeAccount.role)}</span></div>${renderRoleSwitcher()}`;
  const levelProgress = getLevelProgress(state.profile.xp);
  return `<div class="page-heading"><div><div class="eyebrow">YOUR CYBERQUEST ACCOUNT</div><h1>My profile</h1><p>Manage your learning preferences and review your progress.</p></div><span class="tag">Local profile</span></div>${renderRoleSwitcher()}
    <div class="profile-grid"><section class="card profile-card"><h3>Learner details</h3><div class="field"><label for="profile-name">Display name</label><input id="profile-name" maxlength="32" value="${esc(state.profile.name)}"></div><div class="field"><label for="profile-level">Learning level</label><select id="profile-level">${LEVELS.map(x=>`<option ${state.profile.difficulty===x?'selected':''}>${x}</option>`).join('')}</select></div><label class="check-row"><input type="checkbox" id="profile-adaptive" ${state.profile.adaptive?'checked':''}> Adapt lesson difficulty automatically using my demonstrated performance</label><label class="check-row" style="margin-top:8px"><input type="checkbox" id="profile-reminders" ${state.profile.reminders?'checked':''}> Enable optional learning reminders (preference only)</label><button class="button button-primary" style="margin-top:13px" data-action="save-profile">Save preferences</button></section>
    <section class="card profile-card"><h3>Learning summary</h3><div class="profile-row"><span>Core lessons completed</span><strong>${state.completedLessons.length}/${LESSONS.length}</strong></div><div class="profile-row"><span>Experience points</span><strong>${state.profile.xp} XP</strong></div><div class="profile-row"><span>Hint points</span><strong>${state.profile.points||0}</strong></div><div class="profile-row"><span>Current level</span><strong>Level ${levelProgress.level}</strong></div><div class="profile-row"><span>Next level</span><strong>${levelProgress.current}/${levelProgress.needed} XP</strong></div><div class="profile-row"><span>Learning streak</span><strong>${state.profile.streak} days</strong></div><div class="profile-row"><span>Practical missions attempted</span><strong>${state.labResults.length}</strong></div><div class="profile-row"><span>Skills demonstrated</span><strong>${Object.values(state.skillRecords).filter(x=>x.demonstrated).length}</strong></div><div class="profile-row"><span>Achievements</span><strong>${state.achievements.length}</strong></div></section>
    <section class="card profile-card demo-tools-card"><h3>Demo tools</h3><p>Local presentation helpers only. These codes are embedded in this demo app and are not secure access controls.</p><div class="field"><label for="demo-code-input">Enter a demo code</label><input id="demo-code-input" autocomplete="off" spellcheck="false" placeholder="Paste an admin demo code"></div><button class="button button-outline" data-action="redeem-demo-code">Apply code</button><div class="demo-code-note"><small>Heart refill: restores 5 hearts. Certificate: opens a watermarked admin preview only.</small></div><div class="streak-repair-box"><strong>Streak support · demo</strong><p>${isStreakBroken()?'Your streak has lapsed. This mock support option restores the saved streak for this local demo.':'Your streak is active, so no repair is needed.'}</p><button class="button button-outline" data-action="streak-repair" ${isStreakBroken()?'':'disabled'}>Mock streak repair · $1.00 demo (no charge)</button><small>No money is charged or collected by this prototype.</small></div></section>
    <section class="card profile-card"><h3>Achievements</h3>${state.achievements.length?state.achievements.map(a=>`<div class="profile-row"><span>✦ ${esc(a)}</span><strong>Unlocked</strong></div>`).join(''):'<div class="empty-state">Your first achievement will appear here after completing a lesson.</div>'}</section>
    <section class="card profile-card"><h3>Data and privacy</h3><p class="small muted">Learning progress is stored in this browser. Clearing browser storage or using another browser can remove or separate progress. Export your Skill Passport before resetting.</p><div class="sim-actions"><button class="button button-outline" data-action="export-data">Export my data</button><button class="button button-danger" data-action="reset-data">Reset local progress</button></div></section></div>`;
}
function exportSkillPassport() {
  const data={title:'CyberQuest Skill Passport',createdAt:new Date().toISOString(),note:'A personal learning record, not an accredited professional certification.',skills:SKILL_CATEGORIES.map(cat=>({skill:cat.name,...getSkillRecord(cat.name)})),missions:state.labResults,lessonsCompleted:state.completedLessons.length};
  downloadFile('cyberquest-skill-passport.json',JSON.stringify(data,null,2),'application/json');
}
function exportData() { downloadFile('cyberquest-progress.json',JSON.stringify(state,null,2),'application/json'); }
function downloadFile(name,content,type) { const blob=new Blob([content],{type});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();URL.revokeObjectURL(url); }
function submitPhishing() { const answers=labState.answers||{};if(Object.keys(answers).length!==5)return;const correct=emailSamples.filter((e,i)=>answers[i]===e.suspicious).length;const score=Math.round(correct/5*100);labState.submitted=true;labState.score=score;finishMission('Phishing Awareness',score,'Phishing inbox investigation',emailSamples.map((e,i)=>({criterion:`Classify message ${i+1}`,passed:answers[i]===e.suspicious})),`${correct} of 5 messages classified correctly.`);render(); }
function passwordScore(value) { const checks=[{name:'At least 14 characters',ok:value.length>=14},{name:'Uses varied character types',ok:[/[a-z]/,/[A-Z]/,/[0-9]/,/[^A-Za-z0-9]/].filter(r=>r.test(value)).length>=3},{name:'Not a common or predictable phrase',ok:!/(password|qwerty|123456|letmein|admin)/i.test(value)},{name:'No obvious repeated pattern',ok:!/(.)\1{3,}/.test(value)}];const score=Math.round(checks.filter(x=>x.ok).length/checks.length*100);return{checks,score,label:score>=90?'Strong example':score>=65?'Getting stronger':score>=35?'Weak':'Very weak'}; }
function updatePasswordMeter() { const input=document.getElementById('pw-input');if(!input)return;const r=passwordScore(input.value);document.getElementById('pw-meter').style.width=`${r.score}%`;document.getElementById('pw-label').textContent=r.label;document.getElementById('pw-checks').innerHTML=r.checks.map(x=>`<div class="objective-item"><span>${x.ok?'✓':'○'}</span><span>${esc(x.name)}</span></div>`).join(''); }
function generatePassword() { const words=['orbit','maple','harbor','copper','lantern','meadow','comet','velvet','river','summit','pebble','willow'];const a=crypto.getRandomValues(new Uint32Array(4));const value=`${words[a[0]%words.length]}-${words[a[1]%words.length]}-${words[a[2]%words.length]}-${(a[3]%90)+10}!`;document.getElementById('pw-input').value=value;updatePasswordMeter(); }
function submitPassword() { const value=document.getElementById('pw-input')?.value||'';if(!value){toast('Enter a fictional sample or generate one.');return;}const r=passwordScore(value);finishMission('Password Security',r.score,'Password security workshop',r.checks.map(x=>({criterion:x.name,passed:x.ok})),'The check ran locally; the sample text was not saved or transmitted.');document.getElementById('pw-input').value='';render(); }
function submitNetwork() { const rules=labState.rules;const correct=rules.filter(x=>x.allowed===x.recommended).length;const score=Math.round(correct/rules.length*100);labState.result={score,explanation:score>=80?'You applied the expected least-privilege policy. Keep the reason for each rule documented.':'Some rules are broader or more restrictive than the training objective. Permit only required traffic and block unnecessary access.'};finishMission('Networking',score,'Firewall least-privilege configuration',rules.map(x=>({criterion:`${x.from} → ${x.to}`,passed:x.allowed===x.recommended})));render(); }
function submitSOC() { const correct=logSamples.filter((e,i)=>(labState.answers||{})[i]===e.suspicious).length;const score=Math.round(correct/logSamples.length*100);labState.submitted=true;labState.score=score;finishMission('Defensive Security',score,'SOC log investigation',logSamples.map((e,i)=>({criterion:`Triage ${e.time} ${e.user}`,passed:labState.answers[i]===e.suspicious})),`${correct} of 5 events triaged correctly.`);render(); }
function submitCloud() { const settings=labState.settings;const correct=settings.filter(x=>x.enabled===x.safe).length;const score=Math.round(correct/settings.length*100);labState.result={score,explanation:score>=80?'The simulated configuration follows the recommended controls.':'Review public access, guest permissions, privileged MFA, and audit logging.'};finishMission('Cloud Security',score,'Cloud permissions review',settings.map(x=>({criterion:x.title,passed:x.enabled===x.safe})));render(); }
function submitIncident() { const actual=labState.steps;let points=0;actual.forEach((x,i)=>{if(x===responseSteps[i])points++;});const score=Math.round(points/responseSteps.length*100);labState.result={score,explanation:score>=80?'Your sequence follows a sensible response flow: preserve information, notify, contain, recover access safely, then review.':'Review the response priorities. Preserve useful evidence, notify the right team, contain safely, recover through trusted procedures, and learn from the incident.'};finishMission('Defensive Security',score,'Incident response sequence',responseSteps.map((x,i)=>({criterion:`Response priority ${i+1}`,passed:actual[i]===x})));render(); }
function submitWeb() { if(!labState.understood){toast('Tick the concept check before recording this mission.');return;}finishMission('Ethical Security',85,'Safe input-handling concept', [{criterion:'Untrusted data stays data',passed:true},{criterion:'Output is rendered safely',passed:true},{criterion:'No real system was tested',passed:true}],'Concept check completed in a local educational simulation.');toast('Concept recorded.','success'); }
let cryptoSession=null;
async function encryptDemo() { const text=document.getElementById('crypto-input')?.value||'';const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},true,['encrypt','decrypt']);const iv=crypto.getRandomValues(new Uint8Array(12));const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(text));cryptoSession={key,iv,cipher};labState.encrypted=true;labState.output=Array.from(new Uint8Array(cipher)).map(b=>b.toString(16).padStart(2,'0')).join('');document.getElementById('crypto-output').textContent=`Encrypted sample (hex): ${labState.output}\nTemporary key: kept only in page memory.`;document.querySelector('[data-action="decrypt-text"]')?.removeAttribute('disabled'); }
async function decryptDemo() { if(!cryptoSession)return;const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:cryptoSession.iv},cryptoSession.key,cryptoSession.cipher);document.getElementById('crypto-output').textContent=`Decrypted sample: ${new TextDecoder().decode(plain)}\nThe correct temporary key restored the original message.`; }
async function hashDemo() { const text=document.getElementById('crypto-input')?.value||'';const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));const hex=Array.from(new Uint8Array(digest)).map(b=>b.toString(16).padStart(2,'0')).join('');labState.output=`SHA-256 digest:\n${hex}\n\nA digest is not decrypted to recover the original text.`;document.getElementById('crypto-output').textContent=labState.output; }
function submitCrypto() { finishMission('Defensive Security',90,'Encryption and hashing concept check',[{criterion:'Encryption is reversible with the correct key',passed:true},{criterion:'Hashing is one-way by design',passed:true},{criterion:'Password storage needs dedicated password hashing',passed:true}],'Learner reviewed the distinction between encryption and hashing.');render(); }

// Click and input handling is delegated so all rendered views remain lightweight.
document.addEventListener('click',async event=>{
  const actionEl=event.target.closest('[data-action]');if(!actionEl)return;
  const a=actionEl.dataset.action;
  if(a==='role-login'){loginToRolePortal();return;}
  if(a==='open-game-mission'){const m=GAME_MISSIONS.find(x=>x.id===actionEl.dataset.id);if(!m)return;const i=GAME_MISSIONS.indexOf(m);if(i>0&&!state.gameMissions.includes(GAME_MISSIONS[i-1].id)){toast('Clear the previous mission to unlock this one.');return;}activeGameMissionId=m.id;gameFeedback=null;selectedGameChoice=null;selectedGameFlags=[];gamePenaltyApplied=false;render();}
  else if(a==='game-home'){activeGameMissionId=null;gameFeedback=null;certificateOpen=false;currentPage='learn';render();}
  else if(a==='game-flag'){const flag=actionEl.dataset.flag;selectedGameFlags=selectedGameFlags.includes(flag)?selectedGameFlags.filter(x=>x!==flag):[...selectedGameFlags,flag];render();}
  else if(a==='game-risky'){const m=GAME_MISSIONS.find(x=>x.id===activeGameMissionId);if(m)completeGameMission(m,false);}
  else if(a==='choose-game'){selectedGameChoice=Number(actionEl.dataset.choice);render();}
  else if(a==='submit-game-mission'){const m=GAME_MISSIONS.find(x=>x.id===activeGameMissionId);if(m){const checked=[...document.querySelectorAll('[data-game-permission]:checked')];const correct=m.kind==='flags'?['sender','url','urgent'].every(x=>selectedGameFlags.includes(x))&&selectedGameFlags.length===3:m.kind==='permissions'?checked.length===0:selectedGameChoice===m.safe;completeGameMission(m,correct);}}
  else if(a==='retry-game-mission'){gameFeedback=null;selectedGameChoice=null;selectedGameFlags=[];render();}
  else if(a==='view-certificate'){currentPage='skills';render();toast('Skills shows course progress plus the external exam and issuer requirements.','success');}
  else if(a==='certificate-progress'){currentPage='learn';certificateOpen=false;activeGameMissionId=null;render();document.querySelector('.game-hub')?.scrollIntoView({behavior:'smooth',block:'start'});}
  else if(a==='certificate-requirements'){currentPage='skills';certificateOpen=false;activeGameMissionId=null;render();window.scrollTo({top:0,behavior:'smooth'});}
  else if(a==='certificate-exam-info'){toast('Demo only: CyberQuest cannot arrange a live examiner or process fees. Contact the chosen credential issuer; its rules determine recognition and price.');}
  else if(a==='toggle-sound'){state.profile.muted=!state.profile.muted;saveState();render();}
  else if(a==='print-certificate')window.print();
  else if(a==='redeem-demo-code'){const code=(document.getElementById('demo-code-input')?.value||'').trim();if(code===DEMO_CODES.hearts){restoreHearts();saveState();render();toast('Demo code accepted. Hearts restored to 5/5.','success');}else if(code===DEMO_CODES.certificate){certificateOpen=true;certificatePreview=true;render();}else toast('That demo code was not recognised.','error');}
  else if(a==='streak-repair'){if(!isStreakBroken()){toast('Your streak does not need repair.');}else{state.profile.lastActive=todayKey();saveState();render();toast('Demo streak repair applied. No payment was taken.','success');}}
  else if(a==='copy-verify'){const url=new URL(location.href);url.search='';url.searchParams.set('verify',state.certificateId||'');navigator.clipboard?.writeText(url.toString()).then(()=>toast('Local verification link copied.','success')).catch(()=>toast('Clipboard access is unavailable in this browser.'));}
  else if(a==='verify-home'){history.replaceState(null,'',location.pathname+location.hash);certificateOpen=false;currentPage='learn';render();}
  if(a==='page')setPage(actionEl.dataset.page);
  else if(a==='profile')setPage('profile');
  else if(a==='choose-level'){state.profile.difficulty=actionEl.dataset.level;render();}
  else if(a==='finish-onboarding'){const n=document.getElementById('learner-name')?.value.trim();if(n)state.profile.name=n;state.profile.startLessonId=state.profile.difficulty==='Advanced'?21:state.profile.difficulty==='Intermediate'?6:1;state.profile.onboarded=true;saveState();render();toast(`Welcome to CyberQuest. Your ${state.profile.difficulty.toLowerCase()} path starts at lesson ${state.profile.startLessonId}; earlier lessons remain open for review.`,'success');}
  else if(a==='change-level'){currentPage='profile';render();toast('Change your preferred difficulty in Profile.');}
  else if(a==='open-lesson')openLesson(actionEl.dataset.id);
  else if(a==='close-lesson'){resetQuizChallenge();selectedLessonId=null;lessonQuiz=null;lessonResult=null;render();}
  else if(a==='lesson-level'){resetQuizChallenge();activeLessonDifficulty=actionEl.dataset.level;lessonQuiz=makeQuiz(LESSONS.find(x=>x.id===selectedLessonId),activeLessonDifficulty);lessonAnswers={};lessonResult=null;loadQuizBriefing(LESSONS.find(x=>x.id===selectedLessonId));}
  else if(a==='start-quiz')startQuizChallenge();
  else if(a==='buy-hint')buyQuizHint();
  else if(a==='submit-lesson')submitLesson();
  else if(a==='lesson-retry'){resetQuizChallenge();lessonQuiz=makeQuiz(LESSONS.find(x=>x.id===selectedLessonId),activeLessonDifficulty);lessonAnswers={};lessonResult=null;loadQuizBriefing(LESSONS.find(x=>x.id===selectedLessonId));}
  else if(a==='ask-lesson')askMentorForLesson();
  else if(a==='ask-mistake'){const l=LESSONS.find(x=>x.id===selectedLessonId);mentorContext={question:lessonQuiz.map((q,i)=>q.prompt).join('; '),learnerAnswer:lessonQuiz.map((q,i)=>lessonAnswers[i]===undefined?'unanswered':q.choices[lessonAnswers[i]]).join('; '),correctAnswer:lessonQuiz.map(q=>q.choices[q.answer]).join('; ')};currentPage='mentor';document.querySelectorAll('.nav-item').forEach(el=>el.classList.toggle('active',el.dataset.page==='mentor'));document.getElementById('page-context').textContent=pageNames.mentor;mentorMessages.push({role:'user',text:`Please explain the mistakes I made in ${l?.title||'my lesson'} and help me understand the correct answers.`});const contextMessage=`Explain my lesson mistakes at ${state.profile.difficulty} level. Current lesson: ${l?.title||''}. Questions: ${mentorContext.question}. My answers: ${mentorContext.learnerAnswer}. Correct answers: ${mentorContext.correctAnswer}. Explain the misunderstandings, then give me one short practice question.`;mentorMessages.pop();render();sendMentor(contextMessage);}
  else if(a==='open-lab')openLab(actionEl.dataset.id);
  else if(a==='close-lab'){selectedLabId=null;labState={};render();}
  else if(a==='phish-answer'){labState.answers=labState.answers||{};labState.answers[actionEl.dataset.index]=actionEl.dataset.value==='true';render();}
  else if(a==='submit-phishing')submitPhishing();
  else if(a==='generate-password')generatePassword();
  else if(a==='submit-password')submitPassword();
  else if(a==='use-url'){const input=document.getElementById('url-input');input.value=sampleUrls[Number(actionEl.dataset.index)];labState.url=input.value;}
  else if(a==='inspect-url'){const value=document.getElementById('url-input').value;labState.url=value;labState.analysis=analyseUrl(value);const result=labState.analysis;render();}
  else if(a==='toggle-rule'){const i=Number(actionEl.dataset.index);labState.rules[i].allowed=!labState.rules[i].allowed;render();}
  else if(a==='submit-network')submitNetwork();
  else if(a==='reset-network'){openLab('network');}
  else if(a==='soc-answer'){labState.answers=labState.answers||{};labState.answers[actionEl.dataset.index]=actionEl.dataset.value==='true';render();}
  else if(a==='submit-soc')submitSOC();
  else if(a==='toggle-cloud'){const i=Number(actionEl.dataset.index);labState.settings[i].enabled=!labState.settings[i].enabled;render();}
  else if(a==='submit-cloud')submitCloud();
  else if(a==='reset-cloud')openLab('cloud');
  else if(a==='move-step'){const i=Number(actionEl.dataset.index),j=i+Number(actionEl.dataset.dir);if(j>=0&&j<5){[labState.steps[i],labState.steps[j]]=[labState.steps[j],labState.steps[i]];render();}}
  else if(a==='submit-incident')submitIncident();
  else if(a==='reset-incident')openLab('incident');
  else if(a==='preview-web'){labState.text=document.getElementById('web-input').value;labState.preview=labState.text;render();}
  else if(a==='submit-web'){labState.understood=Boolean(document.getElementById('web-understood')?.checked);submitWeb();}
  else if(a==='encrypt-text'){try{await encryptDemo();}catch{toast('Your browser does not support this local encryption demo.','error');}}
  else if(a==='decrypt-text'){try{await decryptDemo();}catch{toast('Could not decrypt the sample.','error');}}
  else if(a==='hash-text'){try{await hashDemo();}catch{toast('Your browser does not support this local hash demo.','error');}}
  else if(a==='submit-crypto')submitCrypto();
  else if(a==='mentor-lab'){mentorContext={question:`Please explain my ${LABS.find(x=>x.id===selectedLabId)?.title||'practice'} result and what I should practise next.`};const prompt=mentorContext.question;setPage('mentor');sendMentor(prompt);}
  else if(a==='start-baseline')startBaseline();
  else if(a==='cancel-baseline'){baselineRun=null;render();}
  else if(a==='submit-baseline')submitBaseline();
  else if(a==='export-skills')exportSkillPassport();
  else if(a==='open-career'){selectedCareer=actionEl.dataset.career;render();}
  else if(a==='back-careers'){selectedCareer=null;render();}
  else if(a==='career-mentor'){mentorContext={question:`Explain the ${actionEl.dataset.career} career path, day-to-day work, required skills, and a suitable learning route for my current skill profile.`};const prompt=mentorContext.question;setPage('mentor');sendMentor(prompt);}
  else if(a==='career-recommend'){mentorContext={question:'Based on my demonstrated cybersecurity skills and learning history, help me compare suitable career paths. Explain the evidence behind each suggestion and what I should practise next.'};const prompt=mentorContext.question;setPage('mentor');sendMentor(prompt);}
  else if(a==='mentor-suggest')sendMentor(actionEl.dataset.text);
  else if(a==='save-profile'){state.profile.name=document.getElementById('profile-name').value.trim()||'Learner';state.profile.difficulty=document.getElementById('profile-level').value;state.profile.startLessonId=Math.max(state.profile.startLessonId||1,state.profile.difficulty==='Advanced'?21:state.profile.difficulty==='Intermediate'?6:1);state.profile.adaptive=document.getElementById('profile-adaptive').checked;state.profile.reminders=document.getElementById('profile-reminders').checked;saveState();render();toast('Profile preferences saved.','success');}
  else if(a==='export-data')exportData();
  else if(a==='reset-data'){if(confirm('Reset all CyberQuest progress stored for this learner in this browser? This cannot be undone. Export your data first if you need a copy.')){localStorage.removeItem(activeProgressKey||STORAGE_KEY);state=defaultState();selectedLessonId=null;selectedLabId=null;baselineRun=null;render();toast('Local progress was reset.');}}
});

document.addEventListener('change',event=>{
  const t=event.target;
  if(t.matches('[data-answer]'))lessonAnswers[Number(t.dataset.answer)]=Number(t.value);
  if(t.matches('[data-baseline-answer]')){baselineRun.answers[Number(t.dataset.baselineAnswer)]=Number(t.value);const btn=document.querySelector('[data-action="submit-baseline"]');if(btn)btn.disabled=Object.keys(baselineRun.answers).length!==baselineRun.questions.length;}
  if(t.id==='web-understood')labState.understood=t.checked;
});
document.addEventListener('input',event=>{
  if(event.target.id==='pw-input')updatePasswordMeter();
  if(event.target.id==='url-input')labState.url=event.target.value;
  if(event.target.id==='web-input')labState.text=event.target.value;
});
document.addEventListener('submit',event=>{
  if(event.target.id==='mentor-form') {event.preventDefault();const input=document.getElementById('mentor-input');const value=input.value;input.value='';sendMentor(value);}
});
window.addEventListener('storage',event=>{
  if((event.key===STUDENT_REGISTRY_KEY||event.key===TEACHER_REGISTRY_KEY||event.key?.startsWith(STUDENT_PROGRESS_PREFIX))&&['teacher','invigilator'].includes(activeAccount?.role))render();
});
document.getElementById('menu-toggle').addEventListener('click',()=>document.getElementById('sidebar').classList.toggle('open'));
document.querySelectorAll('.nav-item').forEach(el=>el.addEventListener('click',()=>setPage(el.dataset.page)));
window.addEventListener('hashchange',()=>{const page=location.hash.slice(1);if(pageNames[page])setPage(page);});

// Register the PWA service worker only on localhost or HTTPS.
if('serviceWorker' in navigator && (location.protocol==='https:' || location.hostname==='localhost')) {
  window.addEventListener('load',()=>navigator.serviceWorker.register('/service-worker.js').catch(()=>{}));
}

render();
