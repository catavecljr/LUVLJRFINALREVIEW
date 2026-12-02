"use strict";

const studyStages = [
  { key:"foundation", label:"第一阶段", title:"语音、身份与词形", test:"Teste 1", from:1, to:5, focus:"重音与分节 · 冠词、性数、物主词与指示词" },
  { key:"sentences", label:"第二阶段", title:"现在时、日常句型与作息", test:"Teste 2", from:6, to:10, focus:"变位 · 从句、比较 · 反身代词与钟点" },
  { key:"synthesis", label:"第三阶段", title:"过去叙述与综合表达", test:"Teste 3", from:11, to:14, focus:"过去完成时 · 宾语代词 · 天气、比较与生日" }
];

const families = [
  { id:"sound", title:"语音与拼写", clue:"分音节、标重音，最后核对鼻化与连字符。", ids:[] },
  { id:"agreement", title:"冠词与性数配合", clue:"先找名词，再检查冠词、指示词和形容词。", ids:["article","gender","poss","agree","dem","colour","plural"] },
  { id:"verbs", title:"变位与时态", clue:"按时间和人称选时态，把不规则词形单独提取。", ids:["ser","estar","progress","verbs","querer","now","past","trazer"] },
  { id:"pronouns", title:"介词与代词", clue:"辨认宾语，再判断连写、代词位置和词尾变化。", ids:["reflex","direct","indirect"] },
  { id:"sentences", title:"问句、从句与比较", clue:"找问的成分，再定疑问词、先行词或比较框架。", ids:["ques","rel","cre","comp","connect","clause"] },
  { id:"expression", title:"数字与情景表达", clue:"把数字、时刻和日期放回自我介绍、作息与天气对话。", ids:[] }
];
function familyOf(topic) {
  if (topic.group==="语音") return families[0];
  const suffix=topic.id.slice(4);
  return families.find(f=>f.ids.includes(suffix))||families.at(-1);
}

const contrasts = [
  { id:"accent", family:"sound", title:"também / amanhã", topics:["u02-sound","u01-pron"], prompt:"tambem · amanha", forms:["também","amanhã"], distinction:"também 的重读字母 é 带尖音符；amanhã 的 ã 标记鼻化。写完单词最后查符号。", trap:"把所有重读提示都写成尖音符，或漏写鼻化符号。", page:27 },
  { id:"syllable", family:"sound", title:"二重元音与元音分立", topics:["u03-sound"], prompt:"给 boi、rio 分音节。", forms:["boi","ri-o"], distinction:"boi 的 oi 留在同一节；rio 的 i 和 o 分到两节。先读出两个元音，再判断是否听成一个音节。", trap:"见到相邻的元音就一律合读。", page:44 },
  { id:"agreement", family:"agreement", title:"冠词与形容词一起变", topics:["u04-agree","u05-colour"], prompt:"把 uma aluna alta 和 o casaco azul 变为复数。", forms:["umas alunas altas","os casacos azuis"], distinction:"先变名词，再让冠词和形容词一起配合。azul 的复数是 azuis。", trap:"只改名词，或者把 azul 写成 azuls。", page:76 },
  { id:"possessives", family:"agreement", title:"所有者与所属物", topics:["u03-poss"], prompt:"按顺序说：我的几本书、我的家。", forms:["os meus livros","a minha casa"], distinction:"先由「我」选 meu 系列，再由 livros 和 casa 的性数选 meus、minha。", trap:"由说话人的性别决定用 meu 还是 minha。", page:38 },
  { id:"demonstratives", family:"agreement", title:"este / esse / aquele", topics:["u05-dem"], prompt:"同一份文件夹在我这里、你那里、远处，各怎么说？", forms:["esta pasta aqui","essa pasta aí","aquela pasta ali"], distinction:"先判物体和说话双方的距离，再按 pasta 的阴性单数选形式。", trap:"把 aqui 和 aquele 搭在一起，或者把 isto 直接放在 pasta 前。", page:70 },
  { id:"identity-location", family:"verbs", title:"ser / estar / haver", topics:["u09-verbs","u01-ser","u02-estar"], prompt:"A Joana ___ portuguesa, agora ___ no Brasil. Aqui ___ três quartos.", forms:["é","está","há"], distinction:"国籍用 ser，人的此刻位置用 estar，表示「有／存在」用无人称的 há。", trap:"见到 três quartos 就把 há 变成复数。", page:145 },
  { id:"ter-number", family:"verbs", title:"tem / têm", topics:["u04-verbs"], prompt:"Ela ___ um livro. Elas ___ dois livros.", forms:["tem","têm"], distinction:"主语决定单复数。têm 的扬抑符区分复数；不要数宾语有几本书。", trap:"漏写复数形式的 ê。", page:55 },
  { id:"past-present", family:"verbs", title:"现在习惯与过去已完成事件", topics:["u12-now","u12-past"], prompt:"Todos os dias eu ___ o jornal. Ontem eu ___ o jornal. (ler)", forms:["leio","li"], distinction:"先圈时间信号。todos os dias 交代习惯，ontem 这里交代已完成的动作。", trap:"只看 eu 来变位，忽略题干的时间。", page:211 },
  { id:"contractions", family:"pronouns", title:"do / na / às", topics:["u03-progress","u10-time","u06-ques"], prompt:"livro ___ professor (de + o) · estou ___ universidade (em + a) · começa ___ oito (a + as)", forms:["do","na","às"], distinction:"先判介词功能，再看定冠词。所属用 de，位置用 em，报上课时间用 a。", trap:"写成 de o、em a 或 as oito。", page:97 },
  { id:"placement", family:"pronouns", title:"levanto-me / não me levanto", topics:["u10-reflex"], prompt:"分开说「我早起」和「我不晚起」，用 levantar-se。", forms:["Levanto-me cedo.","Não me levanto tarde."], distinction:"肯定陈述常后置并加连字符。não 触发代词前置，同时保留 eu 对应的 me。", trap:"把 levanto-me 整块搬到否定句中。", page:167 },
  { id:"object", family:"pronouns", title:"直接宾语 o / 间接宾语 lhe", topics:["u12-direct","u14-indirect"], prompt:"Comprei o livro. ／ Já telefonaste ao Mário?　把宾语换成代词。", forms:["Comprei-o.","Já lhe telefonaste?"], distinction:"o livro 是买的东西，直接宾语；ao Mário 是电话对象，间接宾语。já 还使 lhe 前置。", trap:"只按人或物选代词，没有区分宾语成分和句中的位置。", page:251 },
  { id:"relatives", family:"sentences", title:"que / onde / quem", topics:["u07-rel","u11-clause"], prompt:"o livro ___ leio · a escola ___ estudo · a colega com ___ estudo", forms:["que","onde","quem"], distinction:"leio 缺直接宾语，用 que；estudo 缺地点，用 onde；com 后回指人物，填 quem。", trap:"看到地点名词就选 onde，即使它在从句中作直接宾语。", page:194 },
  { id:"reason", family:"sentences", title:"Porque é que…? / Porquê?", topics:["u08-cre"], prompt:"用教材句式问「为什么学葡语？」再单独追问「为什么？」", forms:["Porque é que estudas português?","Porquê?"], distinction:"放在 é que 问句框架前用 Porque；单独成问按本课写 Porquê?。", trap:"把单独追问的写法移到完整问句里。", page:120 },
  { id:"comparison", family:"sentences", title:"tão…como / mais…do que", topics:["u08-comp","u13-comp"], prompt:"Ana 与 Marta 一样高；Ana 比 Marta 高。分别怎么说？", forms:["A Ana é tão alta como a Marta.","A Ana é mais alta do que a Marta."], distinction:"先判断是相等还是程度更高，再成对选择比较结构。", trap:"写成 tão alta do que，混用两套连接词。", page:126 },
  { id:"clock", family:"expression", title:"é uma hora / às oito", topics:["u10-time"], prompt:"现在一点整。八点开始上课。", forms:["É uma hora.","A aula começa às oito."], distinction:"回答「几点了」用 ser；说明事件在几点发生，用 à 或 às。", trap:"写成 São uma hora，或者在表示发生活动时漏掉 à/às。", page:168 },
  { id:"numbers", family:"expression", title:"cem / cento e… / mil", topics:["u07-number","u11-number"], prompt:"把 100、105、1 000 写成葡语。", forms:["cem","cento e cinco","mil"], distinction:"整百 100 用 cem，100 后有十位或个位改用 cento；1 000 直接用 mil。", trap:"写成 cem e cinco 或 um mil。", page:192 }
];
const contrastById = new Map(contrasts.map(contrast=>[contrast.id,contrast]));

