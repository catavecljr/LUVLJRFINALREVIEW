"use strict";

const catalogFilters={query:"",scoped:false};
const trapFilters={query:"",family:"",saved:false,scoped:false};
const mistakeFilters={unit:"",cause:"",page:0};

function navTab(href,label,active) {
  return `<a href="${href}" class="view-tab" ${active?'aria-current="page"':""}>${esc(label)}</a>`;
}

function problemTopics(entries=attemptEntries()) {
  const missed=new Map();
  for(const [id,r] of entries) {
    if(r.status==="ok") continue;
    const topic=questionById.get(id).topic;
    missed.set(topic,(missed.get(topic)||0)+1);
  }
  return [...missed].sort((a,b)=>b[1]-a[1]);
}

function unitStudy(unit) {
  const cards=topics.filter(t=>t.unit===unit.n && !t.id.endsWith("-scene") && !t.id.endsWith("-dict"));
  return {read:cards.filter(t=>state.seen[t.id]).length,total:cards.length};
}

function overview() {
  const active=state.drill&&!state.drill.done, exam=state.exam&&!state.exam.done;
  const records=attemptEntries(), due=dueQueue(), weak=problemTopics(records);
  const first=records.filter(([,r])=>r.first!=="hint");
  const read=topics.filter(t=>state.scope.includes(t.unit)&&state.seen[t.id]&&!t.id.endsWith("-scene")&&!t.id.endsWith("-dict")).length;
  const nextTopic=weak.length?topicById.get(weak[0][0]):null;
  const next=exam?{title:"继续"+state.exam.title,desc:`已到第 ${state.exam.index+1} 题，共 ${state.exam.ids.length} 题。`,action:link("#mock","继续答卷",true)}
    :active?{title:state.drill.title,desc:`从第 ${state.drill.index+1} / ${state.drill.ids.length} 题继续。`,action:btnResume("drill")}
    :due.length?{title:`${due.length} 道题可以复盘`,desc:nextTopic?`先处理「${nextTopic.title}」，再重练到期题。`:"做一轮到期题，巩固已经学过的规则。",action:link("#review","打开复盘清单",true)}
    :records.length>=12?{title:"做一次限时模拟",desc:"已经做过一轮训练。选阶段卷或全册卷，交卷后再按失分考点补练。",action:link("#exams","选一套模拟卷",true)}
    :{title:"做一轮摸底诊断",desc:"用 12 道题找出容易丢分的考点。答完可以直接回查讲解。",action:button("diagnostic","开始 12 题诊断","","primary")};
  const steps=[
    ["01","摸底与定位","做一组诊断，找出最常错的考点。","#practice","去训练"],
    ["02","精讲与辨析","核对原书和例句，把容易混的形式一起记。","#units","看讲义"],
    ["03","限时与复盘","完成模拟，按失分考点复测。","#exams","选模拟"]
  ];
  return `<section class="review-hero">
    <div class="hero-intro"><p class="eyebrow" lang="pt-PT">REVISÃO FINAL · PORTUGUÊS I</p>
    <h1>大学葡萄牙语 1<br><span>期末复习</span></h1>
    <p>从教材原题找到失分点，弄懂规则，再用变式验证。</p>
    <div class="actions">${next.action}</div><div class="hero-scope"><span>${esc(scopeName(state.scope))}</span><a href="#settings">调整范围 <span aria-hidden="true">↗</span></a></div></div>
    <div class="coverage-sheet"><div class="sheet-heading"><div><p class="eyebrow">LEITURAS E EXERCÍCIOS</p><h2>教材复习地图</h2></div><span class="sheet-count">${state.scope.length}<small>课</small></span></div>
    ${studyStages.map(s=>`<div class="coverage-row"><div><strong>${esc(s.title)}</strong><small lang="pt-PT">${s.test}</small></div>
      <div class="unit-dots">${units.filter(u=>u.n>=s.from&&u.n<=s.to).map(u=>{
        const counts=unitStudy(u);
        return `<a class="unit-dot ${state.scope.includes(u.n)?"":"excluded"} ${counts.read===counts.total?"complete":counts.read?"started":""}" href="#u/${u.n}" title="${esc(u.zh)}" aria-label="U${u.n} ${esc(u.zh)}，已读 ${counts.read} / ${counts.total} 个考点">${String(u.n).padStart(2,"0")}</a>`;
      }).join("")}</div></div>`).join("")}
    <div class="sheet-footer"><span><i></i> 已开始精讲</span><span><i></i> 已读完精讲</span></div></div>
  </section>
  <div class="dashboard-row section">
    <section class="panel next-study"><div><p class="eyebrow">接着复习</p><h2>${esc(next.title)}</h2><p class="muted">${esc(next.desc)}</p></div><div class="actions">${link("#traps","速查易错")}</div></section>
    <section class="dash-stats" aria-label="当前范围进度">
      <div><strong>${read}</strong><small>已读考点</small></div>
      <div><strong>${records.length}<span> / ${inScope().length}</span></strong><small>已练题目</small></div>
      <div><strong>${first.length?Math.round(first.filter(([,r])=>r.first==="ok").length/first.length*100)+"%":"—"}</strong><small>首次独立正确率</small></div>
    </section>
  </div>
  <section class="section study-route"><div class="section-head"><h2>复习顺序</h2><a class="source-link" href="#topics">按考点查讲义 ↗</a></div>
  <div class="route-grid">${steps.map(([number,title,desc,href,label])=>`<a href="${href}" class="route-step"><span class="step-no">${number}</span><div><h3>${title}</h3><p>${desc}</p><span class="route-cta">${label} <span aria-hidden="true">↗</span></span></div></a>`).join("")}</div></section>`;
}

function catalogHeader(exact) {
  return pageHead("LIVRO E GRAMÁTICA","课本精讲","按教材顺序精读，或跨单元查同类考点。讲解、原题和变式互相直达。",link("#sources","教材页码总表"))+
    `<div class="browse-bar"><div class="view-tabs" aria-label="讲义视图">${navTab("#units","按教材单元",!exact)}${navTab("#topics","按考点分类",exact)}</div>
    <label class="search-inline"><span class="visually-hidden">搜索单元、关键词或葡语形式</span><input type="search" id="unit-query" value="${esc(catalogFilters.query)}" placeholder="搜索 U12、代词、ser…"></label>
    <label class="check-inline"><input type="checkbox" id="catalog-scoped" ${catalogFilters.scoped?"checked":""}> 仅考查范围</label></div>`;
}
function matchesStudy(value) {
  const term=catalogFilters.query.trim();
  return !term||stripAccents(value).includes(stripAccents(term));
}
function unitLink(u) {
  const {read,total}=unitStudy(u);
  return `<a class="unit-card unit-index-row" href="#u/${u.n}"><span class="unit-number">U${u.n}</span>
    <span class="unit-index-title"><strong>${esc(u.zh)}</strong><small lang="pt-PT">${esc(u.pt)}</small></span>
    <span class="unit-index-meta"><small>p.${u.start}–${u.end}</small><small>${read}/${total} 已读</small></span><span aria-hidden="true" class="row-arrow">↗</span></a>`;
}
function catalogList(exact) {
  const allowed=t=>!catalogFilters.scoped||state.scope.includes(t.unit);
  const hasText=t=>matchesStudy(`U${t.unit} ${t.title} ${t.rule} ${t.pt} ${t.trap}`);
  if(exact){
    const found=topics.filter(t=>allowed(t)&&hasText(t));
    return families.map(f=>{
      const list=found.filter(t=>familyOf(t)===f);
      if(!list.length) return "";
      return `<section class="catalog-group" id="family-${f.id}" tabindex="-1"><div class="catalog-group-head"><h2>${f.title}</h2><p class="muted">${f.clue}</p></div>
        <div class="catalog-rows">${list.map(t=>`<a class="topic-index-row" href="#u/${t.unit}/${t.id}"><span class="unit-number">U${t.unit}</span><strong>${esc(t.title)}</strong>
        ${state.seen[t.id]?tag("已读","tinted"):""}<span aria-hidden="true" class="row-arrow">↗</span></a>`).join("")}</div></section>`;
    }).join("")||'<div class="panel blank">没有匹配的考点。</div>';
  }
  const unitNumber=catalogFilters.query.trim().match(/^u?(\d{1,2})$/i);
  const filterUnit=u=>(!catalogFilters.scoped||state.scope.includes(u.n))&&(unitNumber?Number(unitNumber[1])===u.n:matchesStudy(`U${u.n} ${u.zh} ${u.pt}`)||topics.some(t=>t.unit===u.n&&hasText(t)));
  return studyStages.map(s=>{
    const found=units.filter(u=>u.n>=s.from&&u.n<=s.to&&filterUnit(u));
    if(!found.length) return "";
    return `<section class="catalog-group"><div class="catalog-group-head"><div class="eyebrow">${s.label} · ${s.test}</div><h2>${s.title}</h2><p class="muted">${s.focus}</p></div>
      <div class="catalog-rows">${found.map(unitLink).join("")}</div></section>`;
  }).join("")||'<div class="panel blank">没有找到匹配的单元。</div>';
}
function allUnits(exact=false) {
  return catalogHeader(exact)+`<div class="catalog-list" id="unit-list" aria-live="polite">${catalogList(exact)}</div>`;
}

function topicLesson(t) {
  const open=page.anchor===t.id;
  const contrast=contrasts.find(c=>c.topics.includes(t.id));
  return `<details class="topic" id="${t.id}" ${open?"open":""}><summary><span>${esc(t.title)}</span>${tag(state.seen[t.id]?"已读":t.group,state.seen[t.id]?"tinted":"")}</summary>
    <div class="topic-body"><p><strong>规则　</strong>${esc(t.rule)}</p>
    <div class="example"><p lang="pt-PT">${esc(t.pt)}</p><details class="translation"><summary>核对中文</summary><p>${esc(t.zh)}</p></details></div>
    <div class="mistake-note"><strong>易错</strong><p>${esc(t.trap)}</p>${contrast?`<a class="source-link" href="#traps/${contrast.id}">查看对照 ↗</a>`:""}</div>
    <small>${where(t,true)}</small><div class="actions">${button("topic-drill","练这个考点",t.id,"primary")}${button("seen",state.seen[t.id]?"取消已读":"标记已读",t.id)}</div></div></details>`;
}
function unitPage(n) {
  const u=units[n-1];
  if(!u) return allUnits();
  const scene=scenarios[n-1], sample=worked[n-1];
  const own=topics.filter(t=>t.unit===n);
  const lessons=own.filter(t=>!t.id.endsWith("-scene")&&!t.id.endsWith("-dict"));
  const read=lessons.filter(t=>state.seen[t.id]).length;
  const [used,total]=countUnit(n);
  const activeSection=page.anchor.startsWith("u")?(page.anchor.endsWith("-scene")||page.anchor.endsWith("-dict")?"output":"lessons"):page.anchor||"lessons";
  const sections=[["lessons","规则与例句"],["original","原题拆解"],["output","听读与输出"]];
  const prev=n>1?link("#u/"+(n-1),"← 上一课"):"";
  const next=n<14?link("#u/"+(n+1),"下一课 →"):"";
  const sceneCard=own.find(t=>t.id.endsWith("-scene"));
  const dictCard=own.find(t=>t.id.endsWith("-dict"));
  return `<div class="breadcrumb"><a href="#units">课本精讲</a><span>/</span><span>U${n}</span></div>
  <header class="unit-heading"><div class="unit-chapter" aria-hidden="true">${String(n).padStart(2,"0")}</div><div class="unit-heading-copy">
    <p class="eyebrow" lang="pt-PT">UNIDADE ${n} · P. ${u.start}–${u.end}</p><h1>${esc(u.zh)}</h1><p lang="pt-PT">${esc(u.pt)}</p></div>
    <div class="actions">${button("unit-drill","练本课 12 题",n,"primary")}</div></header>
  <div class="lesson-layout">
    <aside class="lesson-rail" aria-label="本课目录"><h2>本课目录</h2><nav class="lesson-nav">${sections.map(([id,label])=>navTab(`#u/${n}/${id}`,label,id===activeSection)).join("")}</nav>
      <div class="rail-meta"><p><strong>${read} / ${lessons.length}</strong> 个考点已读</p><p><strong>${used} / ${total}</strong> 道题已练</p>
      ${state.scope.includes(n)?"":tag("当前范围外","warn")}</div>
      <div class="rail-links"><p>教材定位</p>${pdf(u.text,"课文")}${u.phon?pdf(u.phon,"语音"):""}${pdf(u.grammar,"语法")}${pdf(u.exercise,"课后习题")}</div></aside>
    <div class="lesson-flow">
      <section id="lessons" class="lesson-section" tabindex="-1"><div class="section-head"><div><h2>规则与例句</h2><p class="muted" id="topic-tally">${read} / ${lessons.length} 已读</p></div></div>
        <div class="stack">${lessons.map(topicLesson).join("")}</div></section>
      <section class="lesson-section" id="original" tabindex="-1"><div class="section-head"><div><h2>原书习题拆解</h2><p>${pdf(sample.bookPage,`p.${sample.bookPage} · ${sample.exercise}`)}</p></div></div>
        <div class="panel original-panel"><p class="example" lang="pt-PT">${esc(sample.prompt)}</p>
        <p class="muted">${esc(sample.instruction)}</p><details class="flash"><summary>看答案和解题步骤</summary><p lang="pt-PT">${esc(sample.answer)}</p><p>${esc(sample.steps)}</p></details>
        <div class="actions">${button("related-topic","练同考点其他题",sample.topic,"primary")}${link(`#u/${n}/${sample.topic}`,"回到规则")}</div></div></section>
      <section id="output" class="lesson-section" tabindex="-1"><div class="section-head"><div><h2>听读与输出</h2><p class="muted">用本课句型完成理解、听写和复述。</p></div></div>
      <div class="stack"><article class="panel" id="${sceneCard.id}" tabindex="-1"><h3>情景快读</h3><p class="example" lang="pt-PT">${esc(scene.pt)}</p>
         <details class="flash"><summary>核对中文</summary><p>${esc(scene.zh)}</p></details>
         <div class="actions">${button("topic-drill","练情景理解",sceneCard.id)}</div></article>
       <article class="panel" id="${dictCard.id}" tabindex="-1"><h3>摘掉提示做听写</h3><p class="muted">${esc(dictCard.rule)}</p><div class="actions">${button("topic-drill","听写两句",dictCard.id)}</div></article>
       <article class="panel"><h3>口笔输出</h3><p>${esc(scene.task)}</p><label class="field section">我的草稿
        <textarea class="work-input" data-note="${n}" rows="4" maxlength="3000" placeholder="先写下句子，再展开核对。">${esc(state.notes[n]||"")}</textarea></label>
        <details class="flash"><summary>看范例和自评</summary><p lang="pt-PT">${esc(scene.model)}</p><p>${esc(scene.check)}</p></details></article>
      </div></section>
      <div class="actions lesson-paging">${prev}${next}</div></div></div>`;
}


function trapList() {
  const query=stripAccents(trapFilters.query);
  const found=contrasts.filter(c=>(!trapFilters.saved||state.savedTraps[c.id])&&(!trapFilters.family||c.family===trapFilters.family)&&
    (!trapFilters.scoped||c.topics.some(id=>state.scope.includes(topicById.get(id).unit)))&&
    (!query||stripAccents([c.title,c.prompt,c.distinction,...c.forms].join(" ")).includes(query)));
  return `<p class="results-label">${found.length} 条辨析${trapFilters.saved?" · 我的收藏":""}</p>
    <div class="contrast-grid">${found.map(c=>{
      const attached=c.topics.map(id=>topicById.get(id));
      const trouble=attemptEntries().filter(([id,r])=>r.status!=="ok"&&c.topics.includes(questionById.get(id).topic)).length;
      const starred=!!state.savedTraps[c.id];
      return `<article class="contrast-card panel" id="${c.id}" tabindex="-1"><div class="contrast-top"><div class="tags">${tag(families.find(f=>f.id===c.family).title,"tinted")}${trouble?tag(trouble+" 道待巩固","warn"):""}</div>
        ${button("save-trap",starred?"已收藏":"收藏",c.id,"small star",`aria-pressed="${starred}"`)}</div><h2>${esc(c.title)}</h2>
        <p class="contrast-prompt" lang="pt-PT">${esc(c.prompt)}</p><details class="contrast-reveal" ${page.param===c.id?"open":""}>
        <summary>核对正确形式</summary>
        <div class="forms" lang="pt-PT">${c.forms.map(f=>`<span>${esc(f)}</span>`).join("")}</div>
        <p>${esc(c.distinction)}</p><p class="contrast-trap"><strong>常错　</strong>${esc(c.trap)}</p></details>
        <div class="actions">${button("contrast-drill","练一组辨析",c.id,"primary")}${attached.map(t=>`<a class="source-link" href="#u/${t.unit}/${t.id}">U${t.unit} 讲解</a>`).join("")}${pdf(c.page,"教材 p."+c.page)}</div>
      </article>`;
    }).join("")||'<div class="panel blank"><p>没有匹配的辨析卡。更换筛选，或在全部辨析中收藏。</p></div>'}</div>`;
}
function trapsPage() {
  return pageHead("CONTRASTES","易错辨析","把容易混淆的形式放在一起。先回答，再展开核对；常错的卡可以收藏考前回看。",link("#review","查看我的错题"))+
    `<div class="browse-bar">
      <div class="view-tabs"><button type="button" class="view-tab" data-action="trap-view" data-id="all" aria-pressed="${!trapFilters.saved}">全部辨析</button>
        <button type="button" class="view-tab" data-action="trap-view" data-id="saved" aria-pressed="${trapFilters.saved}">已收藏 <span id="trap-saved-count">${Object.keys(state.savedTraps).length}</span></button></div>
      <label class="search-inline"><span class="visually-hidden">搜索易错点</span><input id="trap-query" type="search" value="${esc(trapFilters.query)}" placeholder="搜索 lhe、重音、钟点…"></label>
      <label class="check-inline"><input type="checkbox" id="trap-scoped" ${trapFilters.scoped?"checked":""}> 仅考查范围</label>
      <label class="field compact-label"><span class="visually-hidden">筛选易错考点</span><select id="trap-family"><option value="">所有考点</option>${families.map(f=>`<option value="${f.id}" ${f.id===trapFilters.family?"selected":""}>${f.title}</option>`).join("")}</select></label>
    </div><div id="trap-list" aria-live="polite">${trapList()}</div>`;
}
function practiceHome() {
  const kinds=[...new Set(questions.map(q=>q.kind))];
  return pageHead("TREINO","专题训练","先按失分考点练，再按考查范围混合抽题。答完可立刻回到讲解。")+
    (state.drill&&!state.drill.done?`<section class="panel resume-band"><div><h2>继续上次训练</h2><p>${esc(state.drill.title)} · 第 ${state.drill.index+1}/${state.drill.ids.length} 题</p></div>${btnResume("drill")}</section>`:"")+
    `<section class="section focus-train"><div class="section-head"><div><h2>按考点练</h2><p class="muted">${esc(scopeName(state.scope))} · 每组最多 12 题，优先抽还没练过的题。</p></div>${link("#settings","调整范围")}</div>
    <div class="focus-grid">${families.map(f=>{
      const available=inScope().filter(q=>familyOf(topicById.get(q.topic))===f).length;
      return `<article class="tile focus-card"><p class="eyebrow">${available} 道可练</p><h3>${f.title}</h3><p class="muted">${f.clue}</p><div class="actions">${button("family-drill","练此专题",f.id,"primary",available?"":"disabled")}</div></article>`;
    }).join("")}</div></section>
    <section class="panel section draw-panel"><h2>组一套自选练习</h2><form id="practice-form"><div class="filter-grid">
      <label class="field">单元<select name="unit"><option value="0">当前范围</option>${units.map(u=>`<option value="${u.n}" ${String(u.n)===practice.unit?"selected":""}>U${u.n} · ${esc(u.zh)}</option>`).join("")}</select></label>
      <label class="field">题型<select name="kind"><option value="">全部</option>${kinds.map(k=>`<option ${k===practice.kind?"selected":""}>${esc(k)}</option>`).join("")}</select></label>
      <label class="field">题量<select name="count">${[6,12,20,30,45].map(n=>`<option ${n===practice.count?"selected":""}>${n}</option>`).join("")}</select></label>
      </div><div class="actions"><button class="btn primary">开始训练</button>${button("diagnostic","做 12 题诊断")}</div></form></section>`;
}
function reviewPage() {
  const all=attemptEntries(), scheduled=dueQueue(), due=new Set(scheduled.map(([id])=>id));
  const weak=problemTopics(all);
  const open=all.filter(([,r])=>r.status!=="ok");
  const selected=reviewFilter==="due"?scheduled:(reviewFilter==="open"?open:all).sort((a,b)=>b[1].last-a[1].last);
  const filtered=selected.filter(([id,r])=>(!mistakeFilters.unit||questionById.get(id).unit===Number(mistakeFilters.unit))&&(!mistakeFilters.cause||r.cause===mistakeFilters.cause));
  const perPage=10,totalPages=Math.max(1,Math.ceil(filtered.length/perPage));
  const current=Math.min(mistakeFilters.page,totalPages-1);
  const shown=filtered.slice(current*perPage,(current+1)*perPage);
  const panes=[["due",`到期 ${scheduled.length}`],["open",`待巩固 ${open.length}`],["all",`全部 ${all.length}`]];
  return pageHead("CADERNO DE ERROS","我的错题","按单元和错因找出重复失分。独立答对后，按 1、3、7、14 天安排回忆。",
    due.size?button("review-batch","重练到期题","","primary"):link("#practice","去专题训练",true))+
    `<div class="diagnostic-band"><div><h2>优先补的考点</h2><p>${esc(scopeName(state.scope))}${weak.length?" · 按待巩固题数排列":""}</p></div>
    <div class="weak-topics">${weak.slice(0,3).map(([id,count])=>{const t=topicById.get(id);return `<a href="#u/${t.unit}/${id}"><span>U${t.unit} · ${esc(t.title)}</span><strong>${count}</strong></a>`;}).join("")||'<p>完成一组题后，这里会显示仍需补强的考点。</p>'}</div></div>
    <section class="section"><div class="browse-bar"><div class="view-tabs">${panes.map(([id,txt])=>`<button type="button" class="view-tab" data-action="review-filter" data-id="${id}" aria-pressed="${id===reviewFilter}">${txt}</button>`).join("")}</div>
      <label class="check-inline">单元 <select id="mistake-unit"><option value="">全部</option>${state.scope.map(n=>`<option value="${n}" ${String(n)===mistakeFilters.unit?"selected":""}>U${n}</option>`).join("")}</select></label>
      <label class="check-inline">错因 <select id="mistake-cause"><option value="">全部</option>${causes.map(c=>`<option ${c===mistakeFilters.cause?"selected":""}>${c}</option>`).join("")}</select></label></div>
    <div class="stack record-stack">${shown.length?shown.map(([id,r])=>{
      const q=questionById.get(id),t=topicById.get(q.topic);
      return `<article class="panel review-row"><div class="tags">${tag("U"+q.unit)}${tag(t.title)}${tag(due.has(id)?"现在可练":dates.format(r.due),due.has(id)?"warn":"")}</div>
      <h3 lang="pt-PT">${esc(q.prompt)}</h3><p class="record-meta">已做 ${r.attempts} 次 · 错／漏答 ${r.wrong} 次 · 回忆阶段 ${r.level}/4</p>
      <details class="record-feedback"><summary>查看旧答案和解析</summary>${feedback(q,r.lastAnswerStatus||r.status,r.answer,true)}</details>
      <div class="record-actions"><div class="actions">${button("variant","练同考点新题",id,"primary")}${button("retry","重做原题",id)}${link("#u/"+q.unit+"/"+q.topic,"看讲义")}</div>
      <label class="check-inline">我的错因 <select data-cause="${id}">${causes.map(c=>`<option ${c===r.cause?"selected":""}>${c}</option>`).join("")}</select></label></div></article>`;
    }).join(""):`<div class="panel blank"><h3>${all.length?"这组暂时没有记录":"还没有作答记录"}</h3><p class="muted">${all.length?"可切换到其他清单或筛选条件。":"先做诊断或模拟，错题就会出现在这里。"} </p></div>`}</div>
    ${filtered.length>perPage?`<div class="actions record-pagination">${button("mistake-page","上一页",current-1,"",current===0?"disabled":"")}<span>${current+1} / ${totalPages} 页</span>${button("mistake-page","下一页",current+1,"",current===totalPages-1?"disabled":"")}</div>`:""}</section>`;
}
function paperBreakdown(s) {
  const breakdown=new Map();
  for(const id of s.ids) {
    const q=questionById.get(id),f=familyOf(topicById.get(q.topic));
    const tally=breakdown.get(f)||{seen:0,ok:0};
    tally.seen++;
    if(s.checked[id]==="ok") tally.ok++;
    breakdown.set(f,tally);
  }
  const rows=[...breakdown].sort(([,a],[,b])=>(b.seen-b.ok)-(a.seen-a.ok));
  return `<section class="panel section paper-breakdown"><div class="section-head"><div><h2>本卷失分分布</h2><p class="muted">按失分题数排序。点击考点回看相关讲义。</p></div>
    ${rows.some(([,t])=>t.seen>t.ok)?button("retry-paper","重练本卷失分考点","","primary"):""}</div>
    <div class="breakdown-rows">${rows.map(([f,t])=>`<a href="#topics/${f.id}" class="breakdown-row"><span>${f.title}</span>
      <span class="meter" aria-hidden="true"><i style="width:${t.ok/t.seen*100}%"></i></span><small>${t.ok} / ${t.seen} 答对</small></a>`).join("")}</div></section>`;
}

