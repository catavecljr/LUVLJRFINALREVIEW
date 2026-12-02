"use strict";

const main = document.querySelector("#main");
const questionById = new Map(questions.map(q=>[q.id,q]));
const topicById = new Map(topics.map(t=>[t.id,t]));
const STORE = "cat-portuguese-textbook-1-final-v1";
const intervals = [1,3,7,14];
const dayMs = 86400000;
const alphabet = "á à â ã é ê í ó ô õ ú ç".split(" ");
const dates = new Intl.DateTimeFormat("zh-CN",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"});
const ranges = [[1,5],[6,10],[11,14]];
const layouts = [
  {id:"test1",title:"阶段模拟 1",lo:1,hi:5,size:24,min:30,note:"音节与重音、性数、物主词、对话、翻译、听写"},
  {id:"test2",title:"阶段模拟 2",lo:6,hi:10,size:24,min:35,note:"前置词、从句、数字与钟点、翻译、听写"},
  {id:"test3",title:"阶段模拟 3",lo:11,hi:14,size:24,min:40,note:"过去时、宾语代词、天气、翻译、听写"},
  ...["A","B","C"].map(letter=>({id:"full"+letter,title:"全册模拟 "+letter,lo:1,hi:14,size:40,min:55,note:"跨课综合 · 含变位、阅读、翻译与听写"}))
];
const examById = new Map(layouts.map(p=>[p.id,p]));
examById.set("custom",{id:"custom",title:"自选范围模拟",min:30});
const empty = () => ({version:1,scope:units.map(u=>u.n),records:{},notes:{},seen:{},savedTraps:{},drill:null,exam:null,exams:[]});
let storageOk=true;
let state=empty();
let page={name:"home",param:"",anchor:""};
let practice={unit:"0",kind:"",count:12};
let reviewFilter="due";
let examOnlyWrong=true;
let toastTimer=0;
let player=null;

function isObject(value) { return value && typeof value==="object" && !Array.isArray(value); }
function normal(value) {
  return String(value??"").normalize("NFC").toLocaleLowerCase("pt-PT")
    .replace(/[’‘]/g,"'").replace(/[–—‐‑]/g,"-").replace(/\s*-\s*/g,"-")
    .replace(/[.,!?;:«»“”()¿¡]/g," ").replace(/\s+/g," ").trim();
}
function stripAccents(value) { return normal(value).normalize("NFD").replace(/\p{M}/gu,""); }
function esc(value) {
  return String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function parseSave(raw) {
  if(!isObject(raw) || raw.version!==1 || !Array.isArray(raw.scope) || !isObject(raw.records) || !isObject(raw.notes) || !Array.isArray(raw.exams)) {
    throw new Error("无法识别这份葡语进度文件");
  }
  const clean=empty();
  clean.scope = [...new Set(raw.scope.filter(n=>Number.isInteger(n) && n>=1 && n<=14))].sort((a,b)=>a-b);
  if(!clean.scope.length) clean.scope=empty().scope;
  for(const [id,r] of Object.entries(raw.records)) {
    if(!questionById.has(id) || !isObject(r) || ![r.attempts,r.correct,r.wrong,r.level,r.due,r.last].every(n=>Number.isFinite(n)&&n>=0)) continue;
    clean.records[id]={
      attempts:r.attempts,correct:r.correct,wrong:r.wrong,level:Math.min(Math.floor(r.level),4),due:r.due,last:r.last,
      first:["ok","wrong","hint"].includes(r.first)?r.first:"hint",
      status:["ok","wrong","hint"].includes(r.status)?r.status:"hint",lastAnswerStatus:["ok","wrong","hint","blank"].includes(r.lastAnswerStatus)?r.lastAnswerStatus:r.status,answer:String(r.answer??"").slice(0,1200),
      cause:["重音与拼写","变位","性数配合","介词","代词位置","没看清题","未分类"].includes(r.cause)?r.cause:"未分类"
    };
  }
  for(const u of units) {
    if(typeof raw.notes[u.n]==="string") clean.notes[u.n]=raw.notes[u.n].slice(0,3000);
  }
  if(isObject(raw.seen)) for(const t of topics) if(raw.seen[t.id]===true) clean.seen[t.id]=true;
  if(isObject(raw.savedTraps)) for(const c of contrasts) if(raw.savedTraps[c.id]===true) clean.savedTraps[c.id]=true;
  function session(s,mode) {
    if(!isObject(s) || !Array.isArray(s.ids) || !s.ids.length || s.ids.length>60 || s.ids.some(id=>!questionById.has(id)) || new Set(s.ids).size!==s.ids.length) return null;
    if(mode==="exam" && (!examById.has(s.layout) || !Number.isFinite(s.until))) return null;
    const result={mode,ids:s.ids,index:Math.min(Math.max(0,Math.floor(Number(s.index)||0)),s.ids.length-1),title:String(s.title||"").slice(0,100),answers:{},checked:{},hints:{},links:{},done:!!s.done,layout:s.layout,until:s.until,submitted:Number(s.submitted)||0};
    for(const id of s.ids){
      if(typeof s.answers?.[id]==="string") result.answers[id]=s.answers[id].slice(0,1200);
      if(["ok","wrong","hint","blank"].includes(s.checked?.[id])) result.checked[id]=s.checked[id];
      if(s.hints?.[id]===true) result.hints[id]=true;
      if(questionById.has(s.links?.[id])) result.links[id]=s.links[id];
    }
    return result;
  }
  clean.drill=session(raw.drill,"drill");
  clean.exam=session(raw.exam,"exam");
  clean.exams=raw.exams.map(s=>session(s,"exam")).filter(s=>s?.done).slice(0,12);
  return clean;
}
try {
  const raw=localStorage.getItem(STORE);
  if(raw) state=parseSave(JSON.parse(raw));
} catch { storageOk=false; }
function save() {
  try { localStorage.setItem(STORE,JSON.stringify(state)); storageOk=true; }
  catch { storageOk=false; }
  updateHeader();
}
function notify(message) {
  const toast=document.querySelector("#toast");
  toast.textContent=message; toast.hidden=false;
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>toast.hidden=true,3300);
}
function updateHeader() {
  const count=dueQueue().length;
  document.querySelector("#review-badge").textContent=count || "";
  document.querySelector("#storage-indicator").innerHTML=storageOk?"<i></i> 本机进度":"暂用内存 · 可导出";
}
function pdf(pageNum,text="打开教材") {
  return `<a class="source-link" href="${sourcePdf}#page=${pageNum+14}" target="_blank" rel="noopener">${esc(text)}</a>`;
}
function where(t,q) {
  const u=units[t.unit-1], pageNum=q?.bookPage|| (t.source==="语音"?u.phon:t.source==="课文"?u.text:t.source==="练习"?u.exercise:u.grammar);
  return `U${u.n} · ${esc(t.title)} · ${pdf(pageNum,`原书 p.${pageNum} · PDF ${pageNum+14}`)}${q && !q.bookPage && t.source!=="练习"?" · "+pdf(u.exercise,`课后练习 p.${u.exercise}`):""}`;
}
const link = (href,label,primary=false) => `<a class="btn${primary?" primary":""}" href="${href}">${esc(label)}</a>`;
const button = (action,label,id="",cls="",attrs="") => `<button type="button" class="btn ${cls}" data-action="${action}" data-id="${esc(id)}" ${attrs}>${esc(label)}</button>`;
const tag = (text,cls="")=>`<span class="tag ${cls}">${esc(text)}</span>`;
function pageHead(small,title,desc,extra="") {
  return `<header class="page-head"><div><div class="eyebrow">${esc(small)}</div><h1>${esc(title)}</h1>${desc?`<p class="muted">${esc(desc)}</p>`:""}</div>${extra}</header>`;
}
const btnResume=(mode)=>mode==="exam"?link("#mock","继续答卷",true):link("#drill","继续训练",true);
const isScoped=q=>state.scope.includes(q.unit);
const inScope=()=>questions.filter(isScoped);
const attemptEntries=()=>Object.entries(state.records).filter(([id])=>isScoped(questionById.get(id)));
const dueQueue=()=>attemptEntries().filter(([,r])=>r.due<=Date.now()).sort((a,b)=>(b[1].status==="wrong")-(a[1].status==="wrong")||b[1].wrong-a[1].wrong||a[1].due-b[1].due);
function countUnit(n) {
  const all=questions.filter(q=>q.unit===n);
  return [all.filter(q=>state.records[q.id]?.attempts>0).length,all.length];
}
function scopeName(scope) {
  if(scope.length===14) return "U1–U14 · 全册";
  if(scope.length>1 && scope.every((n,i)=>n===scope[0]+i)) return "U"+scope[0]+"–U"+scope.at(-1);
  return scope.map(n=>"U"+n).join("、");
}
function examHome() {
  const ongoing=state.exam&&!state.exam.done;
  const history=state.exams.length?`<section class="section"><div class="section-head"><h2>交卷记录</h2></div><div class="stack">${state.exams.map((s,i)=>{
    const score=stats(s);
    return `<div class="panel"><strong>${esc(s.title)}</strong>　${score.ok}/${s.ids.length} · ${dates.format(s.submitted||Date.now())}<div class="actions">${link("#result/"+i,"查看答卷")}</div></div>`;
  }).join("")}</div></section>`:"";
  return pageHead("SIMULAÇÕES","模拟与讲评","先按教材 Teste 1–3 做阶段卷，再做全册卷。交卷后按失分考点回查和补练。题量和时长为本站训练设定。",link("#sources","查看原书测验"))+
    (ongoing?`<div class="notice">正在进行 ${esc(state.exam.title)}。${btnResume("exam")}</div>`:"")+
    `<section class="section"><div class="section-head"><h2>阶段卷</h2></div><div class="tiles">${layouts.slice(0,3).map(examCard).join("")}</div></section>
     <section class="section"><div class="section-head"><h2>全册卷</h2><p class="muted">A、B、C 三卷题目互异。交卷后才显示参考答案。</p></div><div class="tiles">${layouts.slice(3).map(examCard).join("")}</div></section>
     <section class="section"><div class="section-head"><h2>自选范围模拟</h2></div><div class="panel"><p>当前范围 ${esc(scopeName(state.scope))}。按已选章节抽题，20 题 / 30 分钟。</p><div class="actions">${button("start-exam","开始范围模拟","custom","primary")}${link("#settings","修改范围")}</div></div></section>${history}`;
}
function examCard(p) {
  return `<article class="tile paper-card"><div class="tags">${tag("U"+p.lo+"–U"+p.hi,"tinted")}${tag(p.size+" 题 · "+p.min+" 分钟")}</div><h3>${esc(p.title)}</h3><p class="muted">${esc(p.note)}</p><div class="actions">${button("start-exam","开始答卷",p.id,"primary")}</div></article>`;
}


function diversify(pool,size,seed=0,preferNew=true) {
  const branches=new Map();
  const stable=(q)=>((q.id.split("").reduce((n,c)=>Math.imul(n,31)+c.charCodeAt(0),seed+1)>>>0)%100003);
  const ordered=pool.slice().sort((a,b)=>{
    const priority=(q)=>preferNew?(state.records[q.id]?.status==="wrong"?1:state.records[q.id]?2:0):0;
    return priority(a)-priority(b)||stable(a)-stable(b);
  });
  for(const q of ordered) {
    const key=q.topic+(q.kind==="阅读"||q.kind==="翻译"?"-"+q.kind:"");
    if(!branches.has(key)) branches.set(key,[]);
    branches.get(key).push(q);
  }
  const selected=[];
  while(branches.size && selected.length<size) {
    for(const [key,group] of branches){
      selected.push(group.shift());
      if(!group.length) branches.delete(key);
      if(selected.length===size) break;
    }
  }
  return selected;
}
function paperQuestions(p,used) {
  const pool=questions.filter(q=>q.unit>=p.lo && q.unit<=p.hi && !q.bookPage && !used.has(q.id));
  const picked=new Set();
  const seed=layouts.indexOf(p)+17;
  const choose=(subset,n)=>diversify(subset.filter(q=>!picked.has(q.id)),n,seed,false)
    .forEach(q=>picked.add(q.id));
  for(let n=p.lo;n<=p.hi;n++) {
    const inUnit=pool.filter(q=>q.unit===n);
    choose(inUnit.filter(q=>!["听写","阅读","翻译","变位"].includes(q.kind)),1);
    choose(inUnit.filter(q=>q.kind==="变位"),1);
  }
  choose(pool.filter(q=>q.kind==="听写"),3);
  choose(pool.filter(q=>q.kind==="翻译"),4);
  choose(pool.filter(q=>q.kind==="阅读"),3);
  choose(pool.filter(q=>q.kind==="变位"),Math.min(2,p.size-picked.size));
  choose(pool,p.size-picked.size);
  const rank={"选择":0,"语音":0,"填空":1,"变位":2,"代词替换":3,"连句":3,"对话":3,"阅读":4,"翻译":5,"听写":6};
  return [...picked].sort((a,b)=>{
    const qa=questionById.get(a),qb=questionById.get(b);
    return (rank[qa.kind]??2)-(rank[qb.kind]??2)||qa.unit-qb.unit;
  });
}
const papers=new Map();
const fullUsed=new Set();
for(const p of layouts){
  const ids=paperQuestions(p,p.id.startsWith("full")?fullUsed:new Set());
  papers.set(p.id,ids);
  if(p.id.startsWith("full")) ids.forEach(id=>fullUsed.add(id));
}


function go(hash){
  if(location.hash===hash) route();
  else location.hash=hash;
}
function session(mode,title,ids) {
  return {mode,title,ids,index:0,answers:{},checked:{},hints:{},links:{},done:false};
}
function startDrill(items,title,links={}) {
  if(!items.length){notify("这个条件下暂时没有可练的题目。"); return;}
  if(state.drill&&!state.drill.done && !confirm("替换正在进行的训练？已判分的题目会保留。")) return;
  state.drill={...session("drill",title,items.map(q=>q.id)),links};
  save();
  go("#drill");
}
function startExam(id) {
  const p=examById.get(id);
  if(!p) return;
  if(state.exam&&!state.exam.done) {
    notify("请先继续并交完当前答卷。"); go("#mock"); return;
  }
  const ids=id==="custom"?diversify(inScope(),20,Math.floor(Date.now()/1000),false).map(q=>q.id):papers.get(id);
  if(!ids.length) return;
  if(!confirm(`${p.title} · ${ids.length} 题 · ${p.min} 分钟。开始后即计时。`)) return;
  state.exam={...session("exam",p.title,ids),layout:id,until:Date.now()+p.min*60000};
  save();
  go("#mock");
}
function grade(q,answer,hinted) {
  const written=normal(answer);
  if(!written) return "blank";
  if(!q.answers.some(a=>normal(a)===written)) return "wrong";
  return hinted?"hint":"ok";
}
function record(id,answer,status,related) {
  const now=Date.now(), previous=state.records[id];
  const level=status==="ok"?Math.min(4,(previous?.level||0)+1):0;
  state.records[id]={
    attempts:(previous?.attempts||0)+1,correct:(previous?.correct||0)+(status==="ok"),
    wrong:(previous?.wrong||0)+(status==="wrong"||status==="blank"),level,
    first:previous?.first||(status==="blank"?"wrong":status),
    status:status==="blank"?"wrong":status,lastAnswerStatus:status,answer:answer||"",
    due:level?now+intervals[level-1]*dayMs:now,last:now,cause:previous?.cause||"未分类"
  };
  if(related && related!==id && state.records[related] && status==="ok") {
    const r=state.records[related], next=Math.min(4,r.level+1);
    Object.assign(r,{status:"ok",level:next,due:now+intervals[next-1]*dayMs,last:now});
  }
}
function stats(s) {
  const v=Object.values(s.checked);
  return {ok:v.filter(n=>n==="ok").length,wrong:v.filter(n=>n==="wrong").length,blank:v.filter(n=>n==="blank").length,hint:v.filter(n=>n==="hint").length};
}
function stopAudio() {
  if(player) {player.pause(); player=null;}
  if("speechSynthesis" in window) speechSynthesis.cancel();
}
function listen(q,slow) {
  if(!q?.clip?.audio) return;
  stopAudio();
  player=new Audio("audio/"+q.clip.audio+".mp3");
  player.playbackRate=slow?.78:1;
  player.play().catch(()=>{
    if(!("speechSynthesis" in window)) return notify("音频暂时无法播放。");
    const voice=speechSynthesis.getVoices().find(v=>v.lang.toLowerCase()==="pt-pt");
    if(!voice) return notify("音频暂时无法播放。本机也未安装欧洲葡语语音。");
    const s=new SpeechSynthesisUtterance(q.clip.speech); s.voice=voice; s.lang="pt-PT"; s.rate=slow?.68:.9;
    speechSynthesis.speak(s);
  });
}
function answerUI(q,s) {
  const value=s.answers[q.id]||"", locked=!!s.checked[q.id];
  if(q.choices) return `<fieldset><legend class="muted">选择一个答案</legend><div class="choices">${q.choices.map((c,i)=>
    `<label class="choice"><input type="radio" name="answer-choice" value="${esc(c)}" ${value===c?"checked":""} ${locked?"disabled":""}><span class="muted">${String.fromCharCode(65+i)}.</span><span lang="pt-PT">${esc(c)}</span></label>`).join("")}</div></fieldset>`;
  return `<label class="field">你的答案<textarea class="answer-input" autocomplete="off" spellcheck="false" lang="pt-PT" id="answer-box" rows="${["翻译","听写","连句","代词替换"].includes(q.kind)?3:2}" maxlength="1200" ${locked?"readonly":""} placeholder="Digite a resposta…">${esc(value)}</textarea></label>${locked?"":`<div class="actions alphabet" aria-label="葡语字符">${alphabet.map(c=>button("char",c,c,"small")).join("")}</div>`}`;
}
function feedback(q,status,answer,showOwn=false) {
  const accent=status==="wrong"&&answer&&q.answers.some(a=>stripAccents(a)===stripAccents(answer));
  const title={ok:"正确",wrong:accent?"重音或鼻化符号有误":"需要再练",hint:"提示后答对",blank:"未作答"}[status];
  return `<div class="feedback ${status==="wrong"||status==="blank"?"wrong":""}" ${showOwn?"":"role=\"status\""}><p><strong>${title}</strong>　参考 <span lang="pt-PT">${esc(q.answers.join(" / "))}</span></p>
    ${showOwn?`<p>你的答案 <span lang="pt-PT">${esc(answer||"（空白）")}</span></p>`:""}
    <p>${esc(q.why)}</p>${q.kind==="翻译"&&status==="wrong"?`<p><small>如果使用了等义译法，可按讲义中的结构核对。</small></p>`:""}</div>`;
}
function currentSession() {
  return page.name==="mock"?state.exam:page.name==="drill"?state.drill:null;
}
function take(s) {
  if(!s) return pageHead("EXERCÍCIOS","开始一组训练","","")+link(page.name==="mock"?"#exams":"#practice","返回选择练习",true);
  const onExam=s.mode==="exam";
  if(s.done) return result(s,onExam);
  const id=s.ids[s.index], q=questionById.get(id), t=topicById.get(q.topic), status=s.checked[id];
  const count=s.ids.filter(qid=>normal(s.answers[qid])).length;
  const sub=onExam?`<span class="clock" id="clock" aria-label="剩余时间">${clock(s.until)}</span>`:`<span class="muted">${esc(t.title)}</span>`;
  return `<div class="session">${pageHead(onExam?"SIMULAÇÃO":"EXERCÍCIO",s.title,onExam?"答案自动暂存，到时交卷。":"先独立作答，答完再核对解析。",onExam?link("#exams","暂离答卷"):link("#practice","暂离训练"))}
    <div class="session-top"><div class="tags">${tag(`第 ${s.index+1} / ${s.ids.length} 题`,"tinted")}${tag(q.kind)}${onExam?"":tag("U"+q.unit)}</div>${sub}</div>
    <div class="track" aria-hidden="true"><i style="width:${(s.index+1)/s.ids.length*100}%"></i></div>
    <div class="section ${onExam?"two-column":""}"><article class="panel question"><h2 class="prompt" lang="pt-PT" id="question-title" tabindex="-1">${esc(q.prompt)}</h2>
    ${q.clip?.passage?`<p class="passage" lang="pt-PT">${esc(q.clip.passage)}</p>`:""}
    ${q.clip?.audio?`<div class="audio-row">${button("play","▶ 播放",id)}${button("slow","慢速",id)}${button("stop","停止",id)}<small>欧洲葡语合成音频</small></div>`:""}
    <form id="answer-form" aria-labelledby="question-title">${answerUI(q,s)}
    <div class="actions">
      ${onExam?
        button("jump","上一题",s.index-1,"",s.index===0?"disabled":"")+button("jump","下一题",s.index+1,"primary",s.index===s.ids.length-1?"disabled":"")+button("submit-exam","交卷","","small"):
        status?button("next-drill",s.index===s.ids.length-1?"查看本组结果":"下一题","","primary")+link("#u/"+q.unit+"/"+q.topic,"回看讲义"):
          `<button class="btn primary">检查答案</button>${button("hint","看提示",id)}${button("skip-drill","跳过",id)}`}
    </div></form>
    ${s.hints[id]&&!status?`<p id="hint-panel" class="notice section"><strong>提示</strong>　${esc(t.trap)}</p>`:""}
    ${status?feedback(q,status,s.answers[id])+ `<p class="section"><small>${where(t,true)}</small></p>`:""}
    </article>${onExam?`<aside class="panel"><h3>答题卡</h3><p class="muted" id="answer-count">已答 ${count} / ${s.ids.length}</p><div class="quiz-nav section">
      ${s.ids.map((qid,i)=>`<button type="button" data-action="jump" data-id="${i}" data-qnav="${qid}" class="${normal(s.answers[qid])?"answered ":""}${i===s.index?"current":""}" aria-label="第 ${i+1} 题" ${i===s.index?"aria-current=\"step\"":""}>${i+1}</button>`).join("")}</div></aside>`:""}</div></div>`;
}
function result(s,onExam) {
  if(!s?.done) return examHome();
  const r=stats(s);
  const shown=s.ids.filter(id=>!examOnlyWrong||s.checked[id]!=="ok");
  return pageHead(onExam?"SIMULAÇÃO CONCLUÍDA":"EXERCÍCIO CONCLUÍDO",s.title+" · 结果",onExam?"每题一分。分数按参考答案自动计算。":"提示后完成记录为待巩固。",link(onExam?"#exams":"#practice",onExam?"返回模拟卷":"返回题库"))+
    `<div class="stats"><div class="stat"><strong>${r.ok} / ${s.ids.length}</strong><small>独立答对</small></div><div class="stat"><strong>${r.wrong+r.blank}</strong><small>错题与空题</small></div><div class="stat"><strong>${r.hint}</strong><small>提示后完成</small></div></div>
    ${onExam?paperBreakdown(s):""}<section class="section"><div class="section-head"><h2>逐题回查</h2><div class="actions">${button("result-filter",examOnlyWrong?"显示全部":"只看待复盘")}${link("#review","去错题复盘",true)}</div></div>
    <div class="stack">${shown.length?shown.map(id=>{
      const q=questionById.get(id),t=topicById.get(q.topic);
      return `<article class="panel review-row"><div class="tags">${tag("U"+q.unit)}${tag(q.kind)}</div><h3 lang="pt-PT">${esc(q.prompt)}</h3>
      ${feedback(q,s.checked[id],s.answers[id],true)}<small>${where(t,true)}</small>
      <div class="actions">${link("#u/"+q.unit+"/"+q.topic,"回看考点")}${button("variant","做同考点新题",q.id)}</div></article>`;
    }).join(""):`<div class="panel blank"><p>这组题已全部独立答对。</p></div>`}</div></section>`;
}
const causes=["未分类","重音与拼写","变位","性数配合","介词","代词位置","没看清题"];
function clock(until) {
  const sec=Math.max(0,Math.ceil((until-Date.now())/1000));
  return String(Math.floor(sec/60)).padStart(2,"0")+":"+String(sec%60).padStart(2,"0");
}


function settings() {
  return pageHead("PROGRESSO","进度与范围","默认用全册复习。老师公布范围后，勾选实际考查的单元。已记录的作答会保留。")+
    `<section class="panel"><h2>本轮复习范围</h2><div class="actions">${button("scope","全册","full")}${ranges.map(([lo,hi],i)=>button("scope","Teste "+(i+1),lo+"-"+hi)).join("")}</div>
    <form id="scope-form"><fieldset><legend class="section">选择单元</legend><div class="scope-grid">${units.map(u=>`<label class="scope-pick"><input type="checkbox" value="${u.n}" name="unit" ${state.scope.includes(u.n)?"checked":""}> U${u.n}</label>`).join("")}</div></fieldset>
    <div class="actions"><button class="btn primary">保存复习范围</button></div></form></section>
    <section class="section panel"><h2>备份进度</h2><p class="muted">导出作答、错因、草稿和答卷。切换设备或浏览器时，可用这份 JSON 继续复习。</p>
    <div class="actions">${button("export","导出进度")}${button("import","导入进度")}${button("reset","清空本机记录","","danger")}<input type="file" id="import-file" accept=".json,application/json" hidden></div>
    ${storageOk?"":`<p class="notice section">浏览器暂时无法保存，请在关闭页面前导出进度。</p>`}</section>`;
}
function sourcePage() {
  return pageHead("FONTES","教材与页码","叶志良，《大学葡萄牙语 1》，外语教学与研究出版社，ISBN 978-7-5600-8795-5。",link("#units","回单元讲义"))+
    `<section class="panel"><h2>本机 PDF</h2><p>PDF 的第 15 页对应书的印刷第 1 页。题目为依据原书语言点和题型编写的变式，页面保留原书章节入口。</p>
    <div class="actions">${pdf(1,"打开本机教材")}${pdf(-6,"打开原书目录")}</div></section>
    <section class="section panel"><h2>三次教材测验</h2><div class="stack">${testRefs.map(t=>`<div><strong>${t.title} · ${t.range}</strong>　${pdf(t.page,`印刷 p.${t.page}–${t.end}`)}<p class="muted">${t.notes}</p></div>`).join("")}</div></section>
    <section class="section panel"><h2>章节回查</h2><div class="table"><table><thead><tr><th>单元</th><th>首页</th><th>课文</th><th>语音</th><th>语法</th><th>练习</th></tr></thead>
    <tbody>${units.map(u=>`<tr><td><a class="source-link" href="#u/${u.n}">U${u.n}</a></td>${[u.start,u.text,u.phon,u.grammar,u.exercise].map(n=>`<td>${n?pdf(n,"p."+n):"—"}</td>`).join("")}</tr>`).join("")}</tbody></table></div></section>`;
}
function resourcePage() {
  return pageHead("RECURSOS","配套资源","跟读优先用外研社同版音频。其余资源用于查词、听力补练和巩固用法。",link("#sources","回查教材"))+
    `<div class="tiles two">${resources.map(r=>`<article class="tile"><div class="tags">${tag(r.kind,"tinted")}${tag(r.scope)}</div>
       <h3>${esc(r.title)}</h3><p>${esc(r.use)}</p><small>${esc(r.access)}</small><div class="actions"><a class="btn" href="${esc(r.url)}" target="_blank" rel="noopener">打开资源 ↗</a></div></article>`).join("")}</div>`;
}
function route() {
  const [name="",param="",anchor=""]=(location.hash.slice(1)||"home").split("/");
  if(name==="main"){ main.focus(); return;}
  page={name,param,anchor};
  if(name==="traps"&&contrastById.has(param)){
    Object.assign(trapFilters,{query:"",family:"",saved:false,scoped:false});
  }
  if(name==="topics"&&families.some(f=>f.id===param)){
    Object.assign(catalogFilters,{query:"",scoped:false});
  }
  stopAudio();
  render(true);
}
function render(move=false) {
  const {name,param,anchor}=page;
  const views={home:overview,units:()=>allUnits(),topics:()=>allUnits(true),traps:trapsPage,u:()=>unitPage(Number(param)),practice:practiceHome,exams:examHome,drill:()=>take(state.drill),mock:()=>take(state.exam),
    result:()=>result(state.exams[Number(param)],true),review:reviewPage,resources:resourcePage,sources:sourcePage,settings};
  main.innerHTML=(views[name]||overview)();
  const navPage={u:"units",topics:"units",drill:"practice",mock:"exams",result:"exams"}[name]||name;
  for(const nav of document.querySelectorAll(".nav a")) {
    if(nav.getAttribute("href")==="#"+navPage) nav.setAttribute("aria-current","page");
    else nav.removeAttribute("aria-current");
  }
  updateHeader();
  if(move){
    window.scrollTo(0,0);
    const jumpId=name==="u"?anchor:name==="traps"?param:name==="topics"&&param?"family-"+param:"";
    const target=jumpId?document.getElementById(jumpId):null;
    if(target&&main.contains(target)) {
      target.scrollIntoView();
      (target.querySelector(":scope > summary")||target).focus({preventScroll:true});
    } else if(document.activeElement!==main) main.focus({preventScroll:true});
  }
}
function questionMove(s,i) {
  if(i<0||i>=s.ids.length||!Number.isInteger(i)) return;
  stopAudio(); s.index=i; save(); render();
  document.querySelector("#question-title")?.focus({preventScroll:false});
}
function setDrill(s,id,skip=false) {
  if(!s||s.done||s.checked[id]) return;
  const q=questionById.get(id), answer=s.answers[id]||"";
  const status=skip?"blank":grade(q,answer,s.hints[id]);
  if(status==="blank"&&!skip){notify("请填入答案，或点「跳过」。");return;}
  s.checked[id]=status;
  record(id,skip?"":answer,status,s.links[id]);
  save(); render();
  document.querySelector("[data-action=next-drill]")?.focus({preventScroll:true});
}
function finishExam(s,automatic=false) {
  if(!s||s.done) return;
  const blanks=s.ids.filter(id=>!normal(s.answers[id])).length;
  if(!automatic&&!confirm(blanks?`还有 ${blanks} 道空题。确定交卷？`:"确定交卷并查看解析？")) return;
  if(s.done) return;
  for(const id of s.ids){
    const answer=s.answers[id]||"", status=grade(questionById.get(id),answer,false);
    s.checked[id]=status;
    record(id,answer,status);
  }
  s.done=true;
  s.submitted=Date.now();
  state.exams.unshift(s); state.exams=state.exams.slice(0,12);
  examOnlyWrong=true; save();
  if(page.name==="mock") {stopAudio(); render(true);}
  if(automatic) notify("模拟时间到，已按当前作答自动交卷。");
}
function attemptVariant(previous,excluded=new Set()) {
  const q=questionById.get(previous);
  if(!q) return null;
  const matches=questions.filter(item=>item.topic===q.topic&&item.id!==q.id&&!excluded.has(item.id));
  return matches.sort((a,b)=>
    (state.records[a.id]?.attempts||0)-(state.records[b.id]?.attempts||0)||
    (b.kind===q.kind)-(a.kind===q.kind)||
    (a.answers[0]===q.answers[0])-(b.answers[0]===q.answers[0])
  )[0]||null;
}
function startReview(entries,title) {
  const linked={}, used=new Set();
  for(const [id,alreadyCorrect] of entries){
    const q=questionById.get(id);
    const item=(alreadyCorrect?null:attemptVariant(id,used))||q;
    if(!item || used.has(item.id)) continue;
    used.add(item.id);
    if(item.id!==id) linked[item.id]=id;
    if(used.size===12) break;
  }
  startDrill([...used].map(id=>questionById.get(id)),title,linked);
}
function setScope(chosen) {
  if(!chosen.length){notify("请至少保留一个单元。");return;}
  state.scope=chosen;
  if(!chosen.includes(Number(mistakeFilters.unit))) mistakeFilters.unit="";
  mistakeFilters.page=0;
  save(); render(); notify("已保存 "+scopeName(chosen));
}
const run = {
  diagnostic:()=>startDrill(diversify(inScope(),12,3),"12 题摸底诊断"),
  "unit-drill":id=>startDrill(diversify(questions.filter(q=>q.unit===Number(id)),12,4),"U"+id+" · 单元练习"),
  "family-drill":id=>{
    const f=families.find(f=>f.id===id);
    if(f) startDrill(diversify(inScope().filter(q=>familyOf(topicById.get(q.topic))===f),12,8),f.title+" · 专题");
  },
  "contrast-drill":id=>{
    const c=contrastById.get(id);
    if(!c) return;
    const pool=questions.filter(q=>c.topics.includes(q.topic)&&!q.bookPage);
    const scoped=pool.filter(isScoped);
    startDrill(diversify(scoped.length?scoped:pool,8,5),c.title+" · 易错辨析");
  },
  "trap-view":id=>{
    trapFilters.saved=id==="saved";
    render();
    document.querySelector(`[data-action=trap-view][data-id="${id}"]`)?.focus({preventScroll:true});
  },
  "save-trap":id=>{
    if(!contrastById.has(id)) return;
    if(state.savedTraps[id]) delete state.savedTraps[id]; else state.savedTraps[id]=true;
    save();
    document.querySelector("#trap-saved-count").textContent=Object.keys(state.savedTraps).length;
    if(trapFilters.saved){
      document.querySelector("#trap-list").innerHTML=trapList();
      document.querySelector('[data-action=trap-view][data-id=saved]')?.focus({preventScroll:true});
    } else {
      const saved=!!state.savedTraps[id], control=document.getElementById(id)?.querySelector("[data-action=save-trap]");
      if(control){control.textContent=saved?"已收藏":"收藏";control.setAttribute("aria-pressed",String(saved));}
    }
  },
  "topic-drill":id=>{const t=topicById.get(id);if(t)startDrill(diversify(questions.filter(q=>q.topic===id),12,2),t.title);},
  "related-topic":id=>{const t=topicById.get(id);if(t)startDrill(diversify(questions.filter(q=>q.topic===id&&!q.bookPage),12,2),t.title);},
  seen:id=>{
    state.seen[id]=!state.seen[id]; save();
    const detail=document.getElementById(id), badge=detail?.querySelector("summary .tag"), clicked=detail?.querySelector('[data-action="seen"]');
    if(badge&&clicked) {
      badge.textContent=state.seen[id]?"已读":topicById.get(id).group;
      badge.classList.toggle("tinted",!!state.seen[id]);
      clicked.textContent=state.seen[id]?"取消已读":"标记已读";
      const tally=document.querySelector("#topic-tally");
      if(tally){const progress=unitStudy(units[topicById.get(id).unit-1]); tally.textContent=progress.read+" / "+progress.total+" 已读";
        document.querySelector(".rail-meta strong").textContent=progress.read+" / "+progress.total;}
    }
  },
  hint:(id,s)=>{
    if(!s || s.mode!=="drill") return;
    s.hints[id]=true; save(); render();
    document.querySelector("[data-action=hint]")?.focus({preventScroll:true});
  },
  "skip-drill":(id,s)=>setDrill(s,id,true),
  "next-drill":(_,s)=>{
    if(!s || s.mode!=="drill") return;
    if(s.index===s.ids.length-1){s.done=true;examOnlyWrong=true;save();stopAudio();render(true);}
    else questionMove(s,s.index+1);
  },
  "start-exam":startExam,
  "submit-exam":(_,s)=>finishExam(s),
  jump:(id,s)=>{if(s?.mode==="exam")questionMove(s,Number(id));},
  play:id=>listen(questionById.get(id),false),
  slow:id=>listen(questionById.get(id),true),
  stop:stopAudio,
  char:id=>{
    const box=document.querySelector("#answer-box");
    if(!box || box.readOnly || !alphabet.includes(id)) return;
    box.setRangeText(id,box.selectionStart,box.selectionEnd,"end");
    box.focus(); box.dispatchEvent(new Event("input",{bubbles:true}));
  },
  "result-filter":()=>{examOnlyWrong=!examOnlyWrong;render();document.querySelector("[data-action=result-filter]")?.focus({preventScroll:true});},
  "review-filter":id=>{reviewFilter=id;mistakeFilters.page=0;render();document.querySelector(`[data-action=review-filter][data-id="${id}"]`)?.focus({preventScroll:true});},
  "review-batch":()=>startReview(dueQueue().map(([id,r])=>[id,r.status==="ok"]),"到期复盘"),
  "retry-paper":()=>{
    const s=page.name==="result"?state.exams[Number(page.param)]:state.exam;
    if(s?.done) startReview(s.ids.filter(id=>s.checked[id]!=="ok").map(id=>[id,false]),s.title+" · 失分重练");
  },
  "mistake-page":id=>{
    mistakeFilters.page=Math.max(0,Number(id));render();
    const list=document.querySelector(".record-stack");
    list?.scrollIntoView({block:"start"});
  },
  retry:id=>{const q=questionById.get(id);if(q)startDrill([q],"重做原题");},
  variant:id=>{
    const q=attemptVariant(id);
    if(q)startDrill([q],"同考点新题",{[q.id]:id});
    else notify("当前只有原题可复测。");
  },
  scope:id=>{
    const [lo,hi]=id==="full"?[1,14]:id.split("-").map(Number);
    setScope(units.filter(u=>u.n>=lo&&u.n<=hi).map(u=>u.n));
  },
  export:()=>{
    const url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:"application/json"}));
    const a=document.createElement("a"); a.href=url; a.download="葡萄牙语1-期末复习进度.json"; a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    notify("已导出复习进度。");
  },
  import:()=>document.querySelector("#import-file")?.click(),
  reset:()=>{
    if(!confirm("清空此浏览器中的葡语复习记录、答卷和草稿？")) return;
    state=empty(); Object.assign(mistakeFilters,{unit:"",cause:"",page:0}); save();render();notify("已清空本机复习记录。");
  }
};

document.querySelector(".skip").addEventListener("click",e=>{e.preventDefault();main.focus();main.scrollIntoView();});
document.addEventListener("click",e=>{
  const element=e.target.closest("[data-action]");
  if(!element) return;
  run[element.dataset.action]?.(element.dataset.id,currentSession());
});
document.addEventListener("change",async e=>{
  const target=e.target;
  if(target.matches("[data-cause]")){
    state.records[target.dataset.cause].cause=target.value;save();
    if(mistakeFilters.cause&&mistakeFilters.cause!==target.value){
      render();document.querySelector("#mistake-cause")?.focus({preventScroll:true});
    }
  } else if(target.id==="catalog-scoped"){
    catalogFilters.scoped=target.checked;
    document.querySelector("#unit-list").innerHTML=catalogList(page.name==="topics");
  } else if(target.id==="trap-family"||target.id==="trap-scoped"){
    if(target.id==="trap-family") trapFilters.family=target.value; else trapFilters.scoped=target.checked;
    document.querySelector("#trap-list").innerHTML=trapList();
  } else if(target.id==="mistake-unit"||target.id==="mistake-cause"){
    if(target.id==="mistake-unit") mistakeFilters.unit=target.value; else mistakeFilters.cause=target.value;
    mistakeFilters.page=0;render();document.getElementById(target.id)?.focus({preventScroll:true});
  } else if(target.id==="import-file"&&target.files?.[0]){
    const file=target.files[0];
    try {
      if(file.size>3_000_000) throw new Error("进度文件过大");
      const parsed=parseSave(JSON.parse(await file.text()));
      if(!confirm("导入会替换当前浏览器中的进度。继续导入？"))return;
      state=parsed;Object.assign(mistakeFilters,{unit:"",cause:"",page:0});save();render();notify("已导入复习进度。");
    } catch(error) {notify("导入未完成。"+error.message);}
    finally {target.value="";}
  }
});
document.addEventListener("input",e=>{
  const target=e.target, s=currentSession();
  if(target.id==="unit-query"){
    catalogFilters.query=target.value;
    document.querySelector("#unit-list").innerHTML=catalogList(page.name==="topics");
  } else if(target.id==="trap-query"){
    trapFilters.query=target.value;
    document.querySelector("#trap-list").innerHTML=trapList();
  } else if(target.dataset.note) {
    state.notes[target.dataset.note]=target.value;
    save();
  } else if(s&&!s.done&&(target.id==="answer-box"||target.name==="answer-choice")){
    const id=s.ids[s.index];
    if(s.checked[id]) return;
    s.answers[id]=target.value;
    if(s.mode==="exam"){
      const count=s.ids.filter(qid=>normal(s.answers[qid])).length;
      document.querySelector("#answer-count").textContent=`已答 ${count} / ${s.ids.length}`;
      document.querySelector(`[data-qnav="${id}"]`)?.classList.toggle("answered",!!normal(target.value));
    }
    save();
  }
});
document.addEventListener("submit",e=>{
  const form=e.target;
  if(form.id==="practice-form"){
    e.preventDefault(); const f=new FormData(form);
    practice={unit:String(f.get("unit")),kind:String(f.get("kind")),count:Number(f.get("count"))};
    const pool=questions.filter(q=>(practice.unit==="0"?isScoped(q):q.unit===Number(practice.unit))&&(!practice.kind||practice.kind===q.kind));
    const unitTitle=practice.unit==="0"?scopeName(state.scope):"U"+practice.unit;
    startDrill(diversify(pool,practice.count,6),unitTitle+" · "+(practice.kind||"混合训练"));
  }
  if(form.id==="scope-form"){e.preventDefault();setScope(new FormData(form).getAll("unit").map(Number));}
  if(form.id==="answer-form"){
    e.preventDefault();const s=currentSession();
    if(s?.mode==="drill")setDrill(s,s.ids[s.index]);
    else if(s?.mode==="exam"&&s.index<s.ids.length-1)questionMove(s,s.index+1);
  }
});
window.addEventListener("hashchange",route);
function tick() {
  if(!state.exam || state.exam.done) return;
  const now=Date.now(), elem=document.querySelector("#clock");
  if(now>=state.exam.until){finishExam(state.exam,true);return;}
  if(elem){elem.textContent=clock(state.exam.until);elem.classList.toggle("low",state.exam.until-now<60000);}
}
window.setInterval(tick,1000);
route();
tick();

