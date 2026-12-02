"use strict";

const units = [
  [1,"Bom dia. Como te chamas?","问候、姓名与籍贯",1,2,3,7,11,14],
  [2,"Olá! Estás bom?","问候、近况与冠词",15,16,18,23,25,29],
  [3,"Quem é ele?","辨认人物与所属",30,31,34,38,42,47],
  [4,"Como é ela?","人物描写与性数配合",48,49,52,55,58,62],
  [5,"Quem é aquela rapariga de vermelho?","颜色与空间指示",63,64,68,70,74,80],
  [6,"Qual é o teu número de telefone?","电话号码与现在时",85,86,0,89,93,98],
  [7,"O que é que faz?","职业、称呼与关系从句",99,100,0,104,109,114],
  [8,"Quantos são na tua família?","家庭、比较与原因",115,116,0,120,125,133],
  [9,"A minha casa","住房、位置与存在",134,135,0,139,144,151],
  [10,"O dia-a-dia na universidade","作息、钟点与反身代词",152,153,0,157,165,174],
  [11,"Porque é que estudas português?","动机、意愿与更大的数字",180,181,0,185,190,197],
  [12,"O que é que fizeste ontem?","已完成事件与直接宾语",198,199,0,204,211,219],
  [13,"Hoje a temperatura desceu muito!","天气、日期、方向与比较",220,221,0,226,231,239],
  [14,'Vamos cantar os “Parabéns a Você”?',"生日、间接宾语与副动词",240,241,0,247,250,257],
].map(([n,pt,zh,start,text,phon,grammar,exercise,end])=>({n,pt,zh,start,text,phon,grammar,exercise,end}));

const topics = [];
const questions = [];
function card(unit,id,title,group,rule,pt,zh,trap,lines="",source) {
  const record = {id,unit,title,group,rule,pt,zh,trap,source:source || group};
  topics.push(record);
  lines.trim().split("\n").filter(Boolean).forEach((line,i)=>{
    const [prompt,answer,why,choices] = line.trim().split("¦").map(v=>v.trim());
    addQuestion(record,String(i+1),prompt,answer,why,choices?.split(" / "));
  });
  return record;
}
function addQuestion(topic,key,prompt,answer,why,choices,kind,clip) {
  const answers = answer.split(" / ");
  questions.push({
    id: topic.id+"-"+key, topic:topic.id, unit:topic.unit, prompt, answers,
    why:why || topic.rule, choices, kind:kind || (choices?"选择":"填空"), clip
  });
}
const people = ["eu","tu","ele / ela / você","nós","vós","eles / elas / vocês"];
function verbs(topic, tense, table, prefix="") {
  Object.entries(table).forEach(([inf,forms])=>{
    forms.split(" ").forEach((form,i)=>{
      addQuestion(topic,prefix+inf+"-"+i,"Conjuga no "+tense+" · "+people[i]+" · "+inf,form,
        inf+" → "+forms.split(" ").map((word,k)=>people[k].split(" / ")[0]+" "+word).join(" · "),null,"变位");
    });
  });
}

card(1,"u01-pron","字母、重音符号与辅音组合","语音","五个元音字母是 a、e、i、o、u。元音字母的实际读音因重音和位置而变。´ 是尖音符，^ 是扬抑符，~ 标记鼻化，à 的抑音符提示缩合。m/n、d/t 分开练，ch、nh 各作为一个辅音组合识读。","chá · ninho · unidade · Tânia","茶、巢、单元、人名塔妮娅","把字母名直接当读音，或把 ch、nh 拆成两个音。先圈字母组合，再定位重读音节。",`
Indica o acento em «chá».（选葡语术语）¦agudo¦á 带尖音符。¦agudo / circunflexo / grave
Qual é o dígrafo em «ninho»?¦nh¦nh 作为一个整体。
Qual é o dígrafo em «chá»?¦ch¦在本组练习中 ch 对应 /ʃ/。
Indica o acento em «Tânia».¦circunflexo¦â 带扬抑符。¦grave / agudo / circunflexo
Qual é a vogal com til em «irmã»?¦ã¦~ 标记鼻化。
`);
const ser = card(1,"u01-ser","ser、主格与省略","语法","先判句子主语是谁，再选 ser 的现在时。已能由词尾或上下文判断人称时，主语常省略。正式称呼 o senhor / a senhora 仍用第三人称单数。e 可连接两个成分；句首 E tu? 把话轮交给对方。","Sou de Xangai. E tu, donde és?","我来自上海。你呢？","把问句动词原样复制进答案。别人问你用 és 或 é，你用 sou 回答。",`
O senhor ___ de Nanquim? (ser)¦é¦o senhor 按第三人称单数变位。
Chamo-me Ana ___ sou de Macau.¦e¦并列姓名和来自哪里。¦é / e / em
___ somos de Pequim.（补主语）¦Nós¦somos 对应 nós。
Ela é de Tianjin. E tu, donde ___?¦és¦tu 对应 és。
`);
verbs(ser,"presente do indicativo",{ser:"sou és é somos sois são"});
card(1,"u01-hello","姓名、籍贯与问答语调","语法","同辈用 Como te chamas?，对正式称呼用 Como se chama?。问来源用 Donde és/é?。肯定回答可先说 Sim，否定常见 Não, não…：第一个是答复，第二个修饰动词。朗读时把短答和后续句分开。","A senhora é de Cantão? — Não, não sou. Sou de Macau.","您是广州人吗？——不，我不是。我来自澳门。","把 té/te 写错，或把 Como te chamas? 的 te 换成 se 但保留第二人称 chamas。",`
Como ___ chamas? (tu)¦te¦疑问词 como 后，这个问句中代词在动词前。
Como se ___? (a senhora)¦chama¦正式称呼用第三人称。
— És de Macau? — Não, não ___.¦sou¦回答者从 tu 切换到 eu。
— ___ é ela? — É de Pequim.（用本课问籍贯的写法）¦Donde¦Donde = de onde；按题目指定用本课拼法。
下午好！¦Boa tarde¦固定问候。¦Bom dia / Boa noite / Boa tarde
`,"课文");

card(2,"u02-sound","鼻元音、重读与分音节","语音","词末或辅音前的 m/n 可让前一元音鼻化。鼻化和强读是两个判断。先看显式重音，再看词尾；本课的重读和分节规则在 U3–U5 逐步扩充。用 p/b、f/v 对照清浊。","bem · bom · tampa · café · casa","好、好的、盖子、咖啡、房子","把词尾 m 读成独立的汉语式辅音，或看到鼻音就判断该音节重读。",`
Em «tampa», a primeira vogal é oral ou nasal?¦nasal¦m 在辅音 p 前，前一元音鼻化。¦oral / nasal
Qual é a sílaba tónica de «café»?¦fé¦é 标出了重读节。¦ca / fé
Divide em sílabas: «casa».（用连字符）¦ca-sa¦中间单个 s 归后节。
Em «bem», a vogal é oral ou nasal?¦nasal¦词末 m 提示前一元音鼻化。¦nasal / oral
«p» 与 «b» 中哪个通常是浊辅音？¦b¦用喉部的声带振动来区分。¦p / b
`);
const estar=card(2,"u02-estar","estar 与近况问候","语法","estar 的形式由人称决定。在本课问近况用 Como estás? / Como está?。回答 Estou bem，用 bien 会混法语或西语。对方是 tu 时，才有 Estás bom/boa?。","Como estás? — Estou bem, obrigado.","你近况好吗？——我很好，谢谢。","把 estou 写成 está，或在 Estou bem 中把副词 bem 换成形容词 bom。",`
Ana, como ___? (tu, estar)¦estás¦tu → estás。
— Como está a senhora? — ___ bem.¦Estou¦用 eu 回答。
— Estás boa, Ana? — Estou ___, obrigada.¦bem¦bem 修饰状态表达。¦bom / bem / boa
女说话人说「谢谢」¦Obrigada¦词尾与说话者对应。¦Obrigado / Obrigada
`);
verbs(estar,"presente do indicativo",{estar:"estou estás está estamos estais estão"});
card(2,"u02-article","定冠词、名词性别与形容词","语法","定冠词 o/a/os/as 体现名词性数。名词连冠词记。很多 -o/-a 可提示性别，但须认词义和词条。形容词有 bom/boa 这样的变化，也有词形不随性别改变的词。人名前冠词常见于欧洲葡语，称呼和不同构式要看课本语境。","o aluno · a aluna · a aluna portuguesa","男学生、女学生、葡萄牙女学生","把英语式 the 当成葡语固定拼法，或凭说话者判断名词的性。",`
___ dia (定冠词)¦o¦dia 是阳性。
___ noite (定冠词)¦a¦noite 是阴性。
A Ana é ___. (português)¦portuguesa¦阴性是 portuguesa，重音符号也随词形变化。
O João está ___; a Ana está boa. (bom)¦bom¦João 对应阳性单数。
___ senhor (定冠词)¦o¦阳性单数。
`);

card(3,"u03-sound","二重元音、元音分立与 gu/qu","语音","二重元音同属一个音节，元音分立分属两个音节。ai、au、ei 可形成口腔二重元音，mãe、pão、põe 可形成鼻二重元音；ou 在欧洲葡语中常读单元音。c 在 e/i 前对应 /s/，g 在 e/i 前通常对应 /ʒ/；guerra、que 的 u 不发音。","pai · mãe · pão · põe · saúde · guerra","父亲、母亲、面包、放、健康、战争","凡看到相邻两个元音就一起读。用 pai 与 sa-ú-de 做对照。",`
Divide «saúde» em sílabas.¦sa-ú-de¦a 和重读 ú 分属两个音节。
Qual tem um ditongo nasal?¦pão¦ão 在一个音节中鼻化。¦pai / pão / saúde
Em «guerra», o «u» ouve-se?¦não¦gu 在这里保留 /g/，u 不读。¦sim / não
Em «que», o «u» ouve-se?¦não¦qu 在这里表示 /k/。¦não / sim
Qual tem hiato?¦saúde¦a 和 ú 分成两节。¦pai / mãe / saúde
Em «cidade», o primeiro «c» corresponde a que som?¦/s/¦c 在 i 前读 /s/。
`);
card(3,"u03-gender","名词变性和复数入门","语法","把词形与指称对象一起记。-o 变 -a（aluno/aluna），有的靠冠词区分（o/a estudante）；元音结尾的常规名词加 -s。写词组时冠词也要变。","o aluno → a aluna → as alunas","男学生 → 女学生 → 女学生们","只给名词加 -s，漏掉 o/a → os/as。",`
Passa ao plural: «a aluna».¦as alunas¦a→as，aluna→alunas。
Passa ao feminino: «o aluno».¦a aluna¦词尾和冠词一起换。
Passa ao plural: «o colega».¦os colegas¦这里 o 给定为阳性，复数需保留。
Passa ao feminino: «o estudante».¦a estudante¦estudante 的词形不变。
`);
card(3,"u03-poss","物主代词与定冠词","语法","先从所有者选 meu/teu/seu/nosso/vosso 等系列，再按被拥有物的性数选择词形。教材欧洲葡语名词词组常见 o meu / a minha / os meus / as minhas。dele/dela 可把第三人称所有者说清。","os meus livros · a nossa casa · o livro dela","我的书、我们的家、她的书","所有者是女性就写 minha。决定 minha 的是被拥有物的阴性单数。",`
___ livros são novos.（我的，含冠词）¦Os meus¦livros 阳性复数。
___ casa é grande.（我们的，含冠词）¦A nossa¦casa 阴性单数。
___ nome é Ana.（你的，tu，含冠词）¦O teu¦nome 阳性单数。
___ amigas são portuguesas.（我的，含冠词）¦As minhas¦amigas 阴性复数。
___ professor é de Macau.（你们的，用 vós，含冠词）¦O vosso¦professor 阳性单数。
`);
card(3,"u03-progress","estar a、é que、de 与 em","语法","正在做某事用 estar a + 原形，变的是 estar。é que 在疑问词后是固定框架，经常强化问句。de 表来源/关系，em 表位置；与定冠词缩合 de+o=do，em+a=na 等。","Onde é que ela está a estudar? — Na universidade.","她正在什么地方学习？——在大学。","写成 está a estuda，或 em a universidade。",`
A Ana está a ___. (estudar)¦estudar¦a 后保留不定式。
Onde ___ ela mora?（补疑问框架）¦é que¦疑问词后可用固定 é que。
O livro é ___ professor. (de + o)¦do¦de + o = do。
Ele está ___ universidade. (em + a)¦na¦em + a = na。
Eles ___ a estudar. (estar)¦estão¦复数主语 eles 对应 estão。
`);

card(4,"u04-sound","lh、h、r、x 与分音节","语音","lh/nh/ch 一般不拆；rr、ss 分节时分开，辅音连缀如 pr 整体置于后节。词首 h 通常不发音。x 的读音由词决定；先用教材词组分类再练朗读。","fi-lho · car-ro · ca-sa · li-vro","儿子、汽车、房子、书","把 lh 分成 l-h，或把字母 x 每次都读成同一个音。",`
Divide «filho» em sílabas.¦fi-lho¦lh 不拆。
Divide «carro» em sílabas.¦car-ro¦rr 分节时拆开。
Divide «livro» em sílabas.¦li-vro¦vr 在此词归后节。
Em «homem», a letra inicial «h» tem som próprio?¦não¦词首 h 通常不发音。¦sim / não
`);
const ar=card(4,"u04-verbs","现在时、-ar 规则和 ter","语法","-ar 现在时：去 -ar，按 eu, tu, ele, nós, vós, eles 添加 -o, -as, -a, -amos, -ais, -am。ter 单独记 tenho、tens、tem、temos、tendes、têm。写第三人称时尤其看单复数和重音。","Eu estudo; nós estudamos. Ela tem um livro; elas têm dois.","我学习，我们学习。她有一本书，她们有两本。","把 têm 的重音漏掉写成 tem，或按现在进行时多加 a。",`
Elas ___ dois livros. (ter)¦têm¦标复数的 têm 带扬抑符。
Ela ___ um livro. (ter)¦tem¦单数 tem 无重音符号。
Nós ___ português. (estudar)¦estudamos¦-ar 第一人称复数 -amos。
Vocês ___ em Lisboa. (morar)¦moram¦vocês 用第三人称复数。
`);
verbs(ar,"presente do indicativo",{ter:"tenho tens tem temos tendes têm",falar:"falo falas fala falamos falais falam",trabalhar:"trabalho trabalhas trabalha trabalhamos trabalhais trabalham"});
card(4,"u04-agree","不定冠词、形容词配合与 ambos","语法","um/uma/uns/umas 表非特指。改性数时由名词控制冠词和形容词。-e 一类多为阴阳同形，单复数仍变化。ambos/ambas 指两者都。朗读词组时注意词末和下一元音相接。","um rapaz alto → umas raparigas altas · ambas as raparigas","一个高个男孩 → 几个高个女孩 · 两个女孩都","把 ambos 固定不变，或只改名词，保留 velho/novo 的单数词尾。",`
Passa ao plural: «uma aluna alta».¦umas alunas altas¦三个成分都要变。
Passa ao plural: «o professor paciente».¦os professores pacientes¦professor 加 -es，paciente 加 -s。
___ as raparigas são altas. (ambos)¦Ambas¦raparigas 为阴性复数。
É ___ pessoa interessante.（不定冠词）¦uma¦pessoa 是阴性，不取决于称谁。
Passa ao feminino: «um aluno português».¦uma aluna portuguesa¦冠词、名词和国籍形容词都随性变化。
`);

card(5,"u05-sound","三重元音、g/z 与带 u 的组合","语音","三重元音指同一音节内的半元音＋元音＋半元音。qu/gu 中的 u 在有的词发音，例如 quando、água，在 que、guerra 中则不发音。z 的具体读法看位置；分音节时遇复辅音先辨是否可作后节字头。","quais · quando · água · azul","哪些、什么时候、水、蓝色","拿 que 的读音去套 quando。先听 u 是否有独立滑音，再判断组合。",`
Em «quando», o «u» ouve-se?¦sim¦在 quando 中 u 有 /w/。¦não / sim
Em «água», o «u» ouve-se?¦sim¦água 中的 gu 带 /w/。¦sim / não
Em «que», o «u» ouve-se?¦não¦对照 quando；这里 u 不读。¦sim / não
Divide «prazo» em sílabas.¦pra-zo¦pr 作为音节开头。
`);
card(5,"u05-dem","指示词与 aqui / aí / ali","语法","说话者附近 este/esta/isto + aqui，听者附近 esse/essa/isso + aí，离双方远 aquele/aquela/aquilo + ali。能接名词的词按其性数变；isto、isso、aquilo 独立指物或事情。","Esta pasta aqui; essa pasta aí; aquela pasta ali.","我这里的文件夹、你那里的文件夹、远处的文件夹。","把 isto 直接放在名词前，或把 aqui 和 aquele 的手势位置混起来。",`
___ livro aqui é meu.¦Este¦说话人附近；livro 阳性单数。¦Este / Esse / Aquele
___ pasta aí é tua.¦Essa¦听话人附近；pasta 阴性。¦Esta / Aquela / Essa
___ raparigas ali são portuguesas.¦Aquelas¦远处且阴性复数。
O que é ___ aqui?（不接名词）¦isto¦代指靠说话者的未知事物。
O que é ___ aí?（不接名词）¦isso¦代指靠听话者的事物。
`);
card(5,"u05-colour","颜色与名词、形容词复数","语法","蓝色 azul 阴阳同形，复数 azuis。vermelho、preto 等普通颜色形容词配合性数；本课 cor-de-rosa 作颜色修饰时保持原形。名词的 -l 复数须看具体词尾。","um vestido azul → vestidos azuis · camisolas cor-de-rosa","蓝裙子（单变复）· 粉红色毛衣","把 azul 写成 azuls，或把 de vermelho 当成一个必须跟人名配合的形容词。",`
Passa ao plural: «a pasta preta».¦as pastas pretas¦三个词同步变复数。
Passa ao plural: «o casaco azul».¦os casacos azuis¦azul → azuis。
Complete: «as camisolas ___». (cor-de-rosa)¦cor-de-rosa¦这种颜色修饰语在这组练习中保留词形。
«穿红色衣服的姑娘»（用 de + 颜色）¦a rapariga de vermelho¦de vermelho 是固定表达方式。
Passa ao plural: «o jornal».¦os jornais¦-al → -ais。 
`);

const v6=card(6,"u06-verbs","-er / -ir 与不规则现在时","语法","-er：-o/-es/-e/-emos/-eis/-em；-ir：-o/-es/-e/-imos/-is/-em。pôr 及其同源形式需要单记。dizer、fazer、ir、poder、saber 单独按人称提取。一起对比 sei / sabes、posso / podes 和 vou / vais。","Eu sei e tu sabes. Eu vou, nós vamos. Eu ponho, eles põem.","我知道，你知道。我去，我们去。我放，他们放。","见到 -er 就加 -o 写成 *fazo 或 *sabo。",`
Eu ___ falar com ela? (poder)¦posso¦poder 第一人称单数 posso。
O que é que tu ___? (fazer)¦fazes¦tu fazes，对比 eu faço。
Eles ___ o número. (saber)¦sabem¦第三人称复数 sabem。
Nós ___ o livro na mesa. (pôr)¦pomos¦pôr 的 nós 形式为 pomos。
`);
verbs(v6,"presente do indicativo",{comer:"como comes come comemos comeis comem",abrir:"abro abres abre abrimos abris abrem","pôr":"ponho pões põe pomos pondes põem",dizer:"digo dizes diz dizemos dizeis dizem",fazer:"faço fazes faz fazemos fazeis fazem",ir:"vou vais vai vamos ides vão",poder:"posso podes pode podemos podeis podem",saber:"sei sabes sabe sabemos sabeis sabem"});
card(6,"u06-ques","ir + 不定式、动词补语与问句","语法","ir + 不定式表达安排。区分直接宾语和带 a 的间接对象；问间接对象保留 a（A quem…?）。qual 用于询问所指身份/选择，que 常引出类别或问事物；…, não é? 用于求确认。que 和 qual 后是否带名词，看课本构式。","Qual é o teu número? · A quem é que vais telefonar?","你的号码是什么？· 你要给谁打电话？","写成 vou a telefonar，或把 A quem 简化为 Quem 而丢掉介词。",`
Amanhã vou ___ à Ana. (telefonar)¦telefonar¦ir + 原形直接相接。
___ é o teu número de telefone?¦Qual¦Qual é... 用于识别号码。
___ é que vais telefonar? — À Ana.¦A quem¦问的是电话打给谁。
É o teu professor, ___?¦não é¦句末用否定确认。
___ livro vais comprar?（Que / Quem）¦Que¦问哪一本书，疑问词修饰 livro。¦Quem / Que
O João está ___ Lisboa. (em + Lisboa，按通常地名用法)¦em¦Lisboa 通常不带定冠词。
`);
card(6,"u06-phone","0–10 与号码分组","表达","电话号码可逐个读 0–9。零 zero；um、dois 在带名词时可按阴阳变 uma、duas。记录时先切组，再从左到右回读。","zero, um, dois, três, quatro, cinco, seis, sete, oito, nove, dez","0 到 10","把 seis 和 sete 听混，或者忽略 três 的重音。",`
Escreve «3» por extenso.¦três¦保留 ê。
Escreve «8» por extenso.¦oito¦oi 为一组。
Escreve «0» por extenso.¦zero
Escreve «7» por extenso.¦sete
Escreve «10» por extenso.¦dez
`);

const v7=card(7,"u07-querer","querer、称呼与职业句","语法","按交谈关系选 tu（熟人）或 o senhor / a senhora（正式）。正式称呼触发第三人称。querer 现在时最容易漏第三人称的 r。询问职业可用 O que é que faz?，日常表达职业常用 ser + 职业。","O que é que a senhora faz? — Sou professora.","您做什么工作？——我是教师。","把 a senhora 与 queres 连用。",`
O senhor ___ falar com o professor? (querer)¦quer
Tu ___ trabalhar aqui? (querer)¦queres
Ela dá aulas. É ___.（女教师）¦professora
___ que faz o senhor?（在 que 前填固定的疑问开头）¦O que é¦O que é que faz...? 为问工作内容的句式。
`);
verbs(v7,"presente do indicativo",{querer:"quero queres quer queremos quereis querem"});
card(7,"u07-rel","简单句、复合句与 que / onde","语法","先找谓语层次，再找两句重复的成分。que 回指人物或事物，onde 回指地点。关系代词已经替代该成分，后面不要重复。辅音结尾的复数按词尾分类；换行从音节边界切开并加连字符。","O restaurante onde jantamos é bom. · O telemóvel que uso é meu.","我们吃晚饭的那家餐馆不错。· 我用的手机是我的。","见地点名词就用 onde。若空位在从句是直接宾语，仍用 que。",`
O jornal ___ leio é português.¦que¦leio 的宾语是 jornal。
A escola ___ estudas fica em Lisboa.¦onde¦地点：estudas nessa escola。
O restaurante ___ vimos é bom.（我们看见的那家）¦que¦vimos 的宾语是 restaurante。
Passa ao plural: «o telemóvel».¦os telemóveis¦-el 在 telemóvel 中变 -eis，同时保留重音。
Passa ao plural: «a voz».¦as vozes¦-z + es。
`);
card(7,"u07-number","11–199 和数字与名词配合","表达","13 treze、14 catorze/quatorze、16 dezasseis、17 dezassete、19 dezanove。几十与个位用 e。正好 100 是 cem，101–199 用 cento e…。有阴阳变化的一、二随名词。","dezasseis · vinte e dois · cento e cinco · vinte e duas pessoas","16、22、105、22 人","把 105 写成 cem e cinco，或省掉 vinte e dois 中间的 e。",`
Escreve 16 por extenso (PT-PT).¦dezasseis
Escreve 17 por extenso (PT-PT).¦dezassete
Escreve 22 por extenso, com o nome «pessoas».¦vinte e duas pessoas
Escreve 100 por extenso.¦cem
Escreve 105 por extenso.¦cento e cinco
Escreve 199 por extenso.¦cento e noventa e nove
`);


const v8=card(8,"u08-cre","crer、宾语从句与原因","语法","Creio que / Penso que 后用从句交代所相信的内容；perguntar se 用于嵌入是非问句。教材的问因框架是 Porque é que…?，回答 Porque…；介词式问因可用 Porquê? 单独提问。quanto 按所修饰名词配合。","Porque é que estudas? — Porque gosto de português. · Creio que tens razão.","你为什么学习？——因为我喜欢葡语。· 我觉得你说得对。","把 porque é que 写成 porquê é que，或两处都机械填 que。",`
___ é que estudas português?（按教材的问因框架）¦Porque
Não sei ___ ele tem irmãos.（是否）¦se¦嵌入一个是非问句。
Creio ___ a Ana tem razão.¦que¦引入相信的内容。
___ irmãs tens?¦Quantas¦irmãs 阴性复数。
Ele estuda português. — ___?（单独问为什么）¦Porquê¦单独成问的书写形式。
`);
verbs(v8,"presente do indicativo",{crer:"creio crês crê cremos credes creem"});
card(8,"u08-comp","形容词比较、同位语与不定式","语法","形容词比较：mais/menos + 形容词 + do que，tão + 形容词 + como。bom→melhor，mau→pior。形容词作副词时看位置和功能，如 falar alto。整个不定式可作主语，同位语可用逗号隔开补充人物身份。","Ler é bom. · A Ana, a minha irmã, fala alto. · A Ana é tão alta como a Marta.","阅读有益。· 安娜是我姐姐，她说话声音大。· 安娜和玛尔塔一样高。","把 tão…como 写成 tão…do que；或在 fala alto 中让 alto 跟说话者的性别变化。",`
A Ana é ___ alta como a Marta.¦tão¦同级用 tão…como。
A Ana é mais alta ___ a Marta.（用教材的三词框架中的连接部分）¦do que¦mais alta do que。
Este livro é ___ do que aquele. (bom)¦melhor¦这里用不规则比较级。
A Ana e a Marta falam ___.（用 alto 表示大声）¦alto¦作副词时不随主语变。
___ português é interessante. (estudar，作主语)¦Estudar¦整个不定式短语作主语。
`);

const v9=card(9,"u09-verbs","dormir / ver、ser / estar / haver","语法","ser 标识身份或性质；estar 定位人或物或描述状态；haver 的存在义用无人称第三人称单数 há。说事件举行地点时可用 ser。dormir、ver 的我形 durmo、vejo 要单记。","A casa é grande. A Ana está em casa. Há três quartos. A festa é em casa da Ana.","房子大，安娜在家，有三间卧室。聚会在安娜家办。","看到多个房间就把 há 写成复数；一般人的位置和活动地点也需区分。",`
___ três quartos nesta casa. (haver)¦Há¦存在义的 haver 保持第三人称单数。
A Ana ___ em casa hoje. (ser / estar)¦está¦定位一个人。
A casa ___ grande. (ser / estar)¦é¦描述房子的属性。
Eu ___ cedo. (dormir)¦durmo
Vocês ___ o jardim dali? (ver)¦veem / vêem¦第三人称复数现行拼写 veem；旧拼写 vêem，专题变位题接受两者。
`);
verbs(v9,"presente do indicativo",{dormir:"durmo dormes dorme dormimos dormis dormem",ver:"vejo vês vê vemos vedes veem"});
card(9,"u09-house","序数、量词、com/para 与感叹","语法","序数 1.º–20.º 按名词性数配合；11.º décimo primeiro，20.º vigésimo。algum/nenhum 随名词，cada 通常接单数，todo o dia（整天）与 todos os dias（每天）需分辨。com 表伴随，para 可表指向或用途。Que + 名词/形容词可以构成感叹。","no décimo primeiro andar · com a família · todos os dias · Que casa!","在十一楼（序数）· 和家人一起 · 每天 · 好一座房子！","把楼层写成基数；把 cada 和复数名词直接连用。",`
No ___ andar.（第 3，用词写出）¦terceiro
A ___ vez.（第 1，用词写出）¦primeira
No ___ andar.（第 11，用词写出）¦décimo primeiro
No ___ andar.（第 20，用词写出）¦vigésimo
___ os dias estudo português. (todo)¦Todos
Há um livro para ___ aluno.（每个）¦cada
Não há ___ cadeira nesta sala. (nenhum)¦nenhuma
Hoje almoço ___ a minha família.（和）¦com
___ casa grande!（补感叹词）¦Que
`);
card(9,"u09-plural","名词复数与描述住所","语法","把名词按词尾成组记。-m 往往变 -ns；-ão 有 -ões、-ães、-ãos 三类，需要逐词记。写房间位置时先交代参照物，注意 de 系列的连写。","o jardim → os jardins · a sala fica ao lado da cozinha","花园（单变复）· 客厅在厨房旁边。","把所有 -ão 都写成 -ões；只写 ao lado 而漏掉参照物前的 de。",`
Passa ao plural: «o jardim».¦os jardins
Passa ao plural: «o irmão».¦os irmãos
Passa ao plural: «o pão».¦os pães
Passa ao plural: «a televisão».¦as televisões
A sala fica ao lado ___ cozinha. (de + a)¦da
`);

const v10=card(10,"u10-verbs","作息中的不规则现在时","语法","按容易混淆的我形做主动回忆：adormeço / conheço，consigo，divirto，passeio，saio，visto，venho。再对比第二、第三人称和重音。","Eu saio cedo, venho para casa e adormeço depressa.","我早早出去，回到家，很快睡着。","把 eu venho 写成 *vino，或把 nós saímos 的重音误带到第三人称单数 sai。",`
Eu ___ cedo de casa. (sair)¦saio
Tu ___ às oito? (vir)¦vens
Ela ___ fazer o exercício. (conseguir)¦consegue
Eles ___ no parque. (passear)¦passeiam
`);
verbs(v10,"presente do indicativo",{adormecer:"adormeço adormeces adormece adormecemos adormeceis adormecem",conhecer:"conheço conheces conhece conhecemos conheceis conhecem",conseguir:"consigo consegues consegue conseguimos conseguis conseguem",divertir:"divirto divertes diverte divertimos divertis divertem",passear:"passeio passeias passeia passeamos passeais passeiam",sair:"saio sais sai saímos saís saem",vestir:"visto vestes veste vestimos vestis vestem",vir:"venho vens vem vimos vindes vêm"});
card(10,"u10-reflex","反身变位与代词位置","语法","反身代词 me/te/se/nos/vos/se 随主语。常见欧洲葡语肯定陈述用动词后置连字符；否定、疑问词等环境通常前置。在比较练习中先判人称，再找触发词，最后写连字符。","Levanto-me cedo. · Não me levanto tarde. · A que horas te levantas?","我起得早。· 我不起得晚。· 你几点起床？","照搬肯定句位置写成 *Não levanto-me，或所有人称都用 se。",`
Eu ___ cedo. (levantar-se)¦levanto-me
Eu não ___ tarde. (levantar-se)¦me levanto
A que horas ___? (tu, levantar-se)¦te levantas
Elas ___ cedo. (levantar-se)¦levantam-se
Nós ___ depressa. (vestir-se)¦vestimo-nos¦第一人称复数后接 nos 时去掉词尾 s。
`);
card(10,"u10-time","星期、报时、钟点与时段介词","表达","问几点了用 Que horas são?；报时 É uma hora / São duas horas，定时用 à uma / às duas。a、para、até、por 随结构和语境；时间段可用 das… às…；星期几作习惯时间可用 à segunda-feira 或 às segundas-feiras。","A aula começa às oito e acaba às dez. · Hoje é segunda-feira.","八点上课，十点结束。· 今天是星期一。","把 Às oito 的复数和抑音符漏掉，或写 São uma hora。",`
___ uma hora.（报时）¦É
___ duas horas.（报时）¦São
A aula começa ___ oito.¦às¦a + as = às。
A aula começa ___ uma hora.（一点整）¦à¦用单数 à。
Escreve 8:15 por extenso. (São ___.)¦oito e quinze / oito e um quarto
Estudo ___ oito às dez.（从八点到十点）¦das
Escreve «星期一» por extenso.¦segunda-feira
`);
card(10,"u10-connect","ficar a、-mente、como 与 quando","语法","ficar a + 原形表留下来、继续做；副词 -mente 常以阴性单数形容词为基础，rápida→rapidamente。quando 引导时间，como 可引导原因或表示方式，句首 Como + 陈述句可交代理由。","Como tenho tempo, fico a estudar. · Quando chego a casa, estudo tranquilamente.","因为我有时间，我就留下来学习。· 我到家时就安静地学习。","把 ficar a 后写成变位，或写成 *rápidamente（加 -mente 后原重音符号移除）。",`
Ficamos ___ estudar.¦a
Escreve o advérbio de «rápida».¦rapidamente
___ chego a casa, janto.（当……时）¦Quando
___ hoje tenho tempo, vou estudar.（因为，用本课句首连接词）¦Como
`);

const v11=card(11,"u11-verbs","dar / preferir 与委婉表达","语法","dar：dou、dás、dá 音形接近，需分清。preferir 的第一人称是 prefiro。表达选择可用 Prefiro…；表达愿望可用 Gostava de… / Queria…，本课先作为礼貌句块掌握。","Prefiro estudar de manhã. · Gostava de falar português.","我更愿意上午学习。· 我希望说葡语。","把 prefiro 写成 *prefero，或在 Gostava 后漏写 de。",`
Eu ___ aulas. (dar)¦dou
Ela ___ estudar de manhã. (preferir)¦prefere
Gostava ___ falar com a professora.¦de
Eu ___ português. (preferir)¦prefiro
`);
verbs(v11,"presente do indicativo",{dar:"dou dás dá damos dais dão",preferir:"prefiro preferes prefere preferimos preferis preferem"});
card(11,"u11-clause","重读宾格、tudo、enquanto、o que 和 quem","语法","介词后常见 mim/ti/ele/ela/nós 等重读形；com + mim/ti → comigo/contigo。tudo 指所有事物，无性数变化。enquanto 连接同时动作；o que 指所说或所做的内容；quem 可回指人，在带介词的关系结构如 com quem。","Vem comigo. · Faço tudo o que posso. · Esta é a colega com quem estudo.","跟我来。· 我尽我所能。· 这是和我一起学习的同学。","写 *para eu（这里作介词的宾语）或 *com mim。para eu estudar 里 eu 则可以作不定式的主语。",`
Este livro é para ___.（给我，介词后重读形）¦mim
Vens ___?（和我，用一个词）¦comigo
Eu faço ___ o que posso.（一切，用不变形式）¦tudo
___ estudas, eu leio.（当……期间）¦Enquanto
A Ana é a colega com ___ estudo.¦quem
Sei ___ ele disse.（知道他说的话）¦o que
`);
card(11,"u11-number","200–999 999 与复数复习","表达","200–900 的百位与被计数名词配合，如 duzentas pessoas。1 000 是 mil。遇多组数字先分千位和后三位，组内十位与个位用 e。复数同时观察冠词和名词，重点对比 -m、-l、-ão 及本课不变形。","duzentas pessoas · três mil · novecentos e nove","200 人 · 三千 · 909","把 duzentas pessoas 写成 duzentos pessoas；把 mil 写成 um mil。",`
Escreve 200 por extenso com «pessoas».¦duzentas pessoas
Escreve 300 por extenso.¦trezentos
Escreve 909 por extenso.¦novecentos e nove
Escreve 2 000 por extenso.¦dois mil
Escreve 1 001 por extenso.¦mil e um
Escreve 999 999 por extenso.¦novecentos e noventa e nove mil novecentos e noventa e nove
`);

const v12=card(12,"u12-now","ler / ouvir / pedir 的现在时","语法","先判断时态，再辨词干。eu leio / ouço / peço；第三人称复数 leem / ouvem / pedem。请不要把现在时的词干变体带到过去。","Agora leio, ouço e peço ajuda.","现在我阅读、听，并请求帮助。","把 ouço 或 peço 的 ç 漏掉，把 eu li 和 eu leio 混用。",`
Agora eu ___ o jornal. (ler)¦leio
Eu ___ música todos os dias. (ouvir)¦ouço / oiço
Eu ___ ajuda. (pedir)¦peço
Eles ___ o jornal todas as manhãs. (ler)¦leem / lêem
`);
verbs(v12,"presente do indicativo",{ler:"leio lês lê lemos ledes leem",ouvir:"ouço ouves ouve ouvimos ouvis ouvem",pedir:"peço pedes pede pedimos pedis pedem"});
const past=card(12,"u12-past","简单过去完成时","语法","pretérito perfeito simples 常叙述已经完成的事件。-ar：-ei/-aste/-ou/-ámos/-astes/-aram；-er：-i/-este/-eu/-emos/-estes/-eram；-ir：-i/-iste/-iu/-imos/-istes/-iram。留意 fazer fiz/fez/fizeram，以及 ser 与 ir 过去式同形，靠上下文判别。","Ontem falei com a Ana e fui para casa.","昨天我和安娜聊了，然后回了家。","看到 nós 就总填 -amos；本训练采用欧洲葡语传统区分，-ámos 提示过去。",`
Ontem eu ___ o trabalho. (fazer)¦fiz
Ontem ela ___ a carta. (ler)¦leu
Ontem nós ___ com a professora. (falar)¦falámos / falamos¦训练用 -ámos 区分现在 falamos。
Os alunos ___ cedo ontem. (sair)¦saíram
Ontem tu ___ a Lisboa? (ir)¦foste
Ontem nós ___ muito contentes. (ser)¦fomos
`);
verbs(past,"pretérito perfeito simples",{falar:"falei falaste falou falámos falastes falaram",comer:"comi comeste comeu comemos comestes comeram",partir:"parti partiste partiu partimos partistes partiram",ser:"fui foste foi fomos fostes foram",ir:"fui foste foi fomos fostes foram",fazer:"fiz fizeste fez fizemos fizestes fizeram",ter:"tive tiveste teve tivemos tivestes tiveram",estar:"estive estiveste esteve estivemos estivestes estiveram",dar:"dei deste deu demos destes deram",ver:"vi viste viu vimos vistes viram",saber:"soube soubeste soube soubemos soubestes souberam",dizer:"disse disseste disse dissemos dissestes disseram",pôr:"pus puseste pôs pusemos pusestes puseram"});
card(12,"u12-direct","直接宾语代词、相互 se、nada 与 há","语法","直接宾语用 o/a/os/as。后置时动词尾 -r/-s/-z 脱落，改接 -lo/la/los/las（fazê-lo）；鼻音词尾接 -no/na/nos/nas（viram-no）。否定等可使代词前置。复数主语的 se 可能是互相。nada 常与前置否定 não 同现；um 可独立指一个。há + 时段表示从现在向前的时距，也可表示持续多久，要从时态与语境判断。","Comprei-o. · Vou comprá-lo. · Não o comprei. · Vi-o há dois dias.","我买了它。· 我打算买它。· 我没买它。· 两天前我见过他。","把直接宾语当成间接宾语写 lhe，或否定句后置。",`
Substitui «o livro»: Comprei o livro.¦Comprei-o
Substitui «o livro»: Vou comprar o livro.¦Vou comprá-lo / Vou-o comprar
Substitui «o livro»: Não comprei o livro.¦Não o comprei
Substitui «o João»: Viram o João.¦Viram-no
Não vejo ___.（什么也没看见）¦nada
Vi a Ana ___ dois dias.（两天前）¦há
Eles abraçaram-se um ao outro. Nesta frase, «se» é recíproco ou reflexivo?¦recíproco¦um ao outro 明确是相互拥抱。¦reflexivo / recíproco
`);

const v13=card(13,"u13-trazer","trazer 与无人称 parecer","语法","trazer 一组记 eu trago、ele traz、eles trazem；过去完成时 eu trouxe。Parecer 可带 que 从句（Parece que…），此处用第三人称单数。algo 表某物/某事；非特指时可接 de + 形容词。","Trago um casaco. · Parece que vai chover. · Tenho algo para dizer.","我带一件外套。· 看起来要下雨。· 我有话要说。","把 eu trago 写成 *trazo；把 agora trago 和 ontem trouxe 混用。",`
Eu ___ um casaco hoje. (trazer, presente)¦trago
Ontem eu ___ um casaco. (trazer, pretérito perfeito simples)¦trouxe
___ que vai chover. (parecer)¦Parece
Tenho ___ para dizer.（有话要说，用本课不定代词）¦algo
`);
verbs(v13,"presente do indicativo",{trazer:"trago trazes traz trazemos trazeis trazem"});
verbs(v13,"pretérito perfeito simples",{trazer:"trouxe trouxeste trouxe trouxemos trouxestes trouxeram"},"past-");
card(13,"u13-weather","天气、方位与日期","表达","天气对比 está frio、faz frio、há vento、chove，选题目指定句式。方位用 a + o → ao，再接 de 表参照。日期常用基数 + de + 月份（小写）。","Está frio. · O Porto fica a norte de Lisboa. · Hoje é dia dois de dezembro.","天气冷。· 波尔图在里斯本北面。· 今天是 12 月 2 日。","把天气直译为 *é frio，或漏掉日期中连接月份的 de。",`
Hoje ___ frio. (estar)¦está
Hoje ___ vento. (haver)¦há
Lisboa fica a sul ___ Porto. (de + o)¦do
Escreve «12月2日».（把数字写成词）¦dois de dezembro / dia dois de dezembro
A temperatura ___ muito ontem. (descer, pretérito perfeito)¦desceu
`);
card(13,"u13-comp","副词比较、相对最高级、o qual 与 tão","语法","比较动作方式可用 mais depressa / melhor / pior，比较程度可用 tão…como。相对最高级常在一组中用 o/a + mais/menos + 形容词。o qual/a qual/os quais/as quais 按先行词配合，介词后注意合写。tão + 形容词或副词可在句中加强感叹。教材区分 A água está tão fria! 和 Hoje está tanto frio!，后一例的 frio 作名词。","Ela fala mais depressa do que eu. · É a cidade mais bonita. · A casa na qual moro é grande.","她比我说得快。· 这是最美的城市。· 我住的那座房子很大。","把 melhor 当作 *mais bem；a qual 的性数看它指回的词。",`
Eu falo bem, ela fala ___ do que eu.¦melhor
A Ana fala mais depressa ___ a Marta.（按 do que 框架）¦do que
É a cidade ___ bonita de todas.¦mais
A casa na ___ moro é grande. (o qual)¦qual¦na = em + a，a qual 回指 casa。
A água está ___ fria!（补表示「这么」的词）¦tão
`);

const v14=card(14,"u14-verbs","despedir / despedir-se 与 gerúndio","语法","despedir-se de 表告别。现在时 eu despeço、ele despede。副动词的常规结尾为 -ando、-endo、-indo；先掌握教材这个单元的用法和词形，同时区分 U3 的 estar a + 不定式。","Despeço-me da Ana. · Falando com a Ana, aprendo muito.","我向安娜告别。· 和安娜交谈时，我学到很多。","把 despeço 写成 *despedo；把告别对象前的 de 漏掉。",`
Eu ___ da Ana. (despedir-se)¦despeço-me
Ela ___ do João. (despedir-se)¦despede-se
Escreve o gerúndio de «cantar».¦cantando
Escreve o gerúndio de «comer».¦comendo
Escreve o gerúndio de «partir».¦partindo
`);
verbs(v14,"presente do indicativo",{despedir:"despeço despedes despede despedimos despedis despedem"});
card(14,"u14-indirect","间接宾语代词与 alguém / ninguém","语法","辨认「给予什么」与「给谁」。第三人称间接代词 lhe/lhes 不分性别，按对象单复数；常见肯定句后置，não、já 等环境下训练前置。alguém 指某人，ninguém 指无人；放在动词后常有 não。","Dou-lhe o livro. · Não lhe dou o livro. · Não vi ninguém.","我把书给他/她。· 我不给他/她这本书。· 我谁也没看到。","把 a Ana 替换成 a，或写 *Dei-lhes à Ana。先找对象是谁，再选 lhe/lhes。",`
Substitui «à Ana»: Dou um livro à Ana.¦Dou-lhe um livro
Substitui «aos alunos»: Dou livros aos alunos.¦Dou-lhes livros
Substitui «à Ana»: Não dou o livro à Ana.¦Não lhe dou o livro
Substitui «ao João»: Já dei o presente ao João.¦Já lhe dei o presente
Não vi ___.（没看到任何人）¦ninguém
___ telefonou?（有人打过电话吗？）¦Alguém
`);


const scenarios = [
 ["Bom dia. Chamo-me Rui e sou de Macau. A Ana é de Xangai.","早上好。我叫鲁伊，来自澳门。安娜来自上海。","De onde é o Rui?","de Macau","De onde é a Ana?","de Xangai","用三句介绍姓名、籍贯，并向同学发问。","Chamo-me Ana. Sou de Pequim. E tu, como te chamas?","姓名形式 chamo-me｜籍贯 ser de｜对同学用 te"],
 ["Olá, Ana! Como estás? — Estou bem, obrigada. E tu? — Também estou bem.","你好，安娜！你怎么样？——我很好，谢谢。你呢？——我也很好。","Como está a Ana?","bem","A Ana diz «obrigado» ou «obrigada»?","obrigada","模拟见到一位女老师。用正式称呼问候，用一句话回答近况。","Bom dia, senhora professora. Como está? — Estou bem, obrigada.","正式第三人称｜estar 的人称｜obrigado/obrigada 随说话者"],
 ["Este é o meu irmão. Chama-se Paulo. Está a estudar português em Pequim.","这是我哥哥。他叫保罗。他正在北京学习葡语。","O Paulo é irmão ou professor?","irmão","Onde está a estudar português?","em Pequim","介绍一名家人，交代与你的关系和此刻在做什么。","É a minha irmã. Chama-se Ana. Está a estudar português.","冠词＋物主词｜estar a＋不定式｜人物称呼"],
 ["A Ana e a Marta são alunas. Ambas têm cabelo preto. A Marta é alta.","安娜和玛尔塔是学生。两个人都黑头发。玛尔塔个子高。","Qual das duas é alta?","Marta / a Marta","De que cor é o cabelo delas?","preto","用 ter 描写头发，再用 ser 描写两个人共同的特征。","A Ana e a Marta têm cabelo preto. Ambas são altas.","两个动词各一次｜têm 重音｜形容词配合"],
 ["Esta pasta aqui é preta. Aquela ali é azul. A rapariga de vermelho chama-se Ana.","我这里的文件夹是黑色的。远处那个是蓝色的。穿红衣服的女孩叫安娜。","Qual é a cor da pasta que está aqui?","preta","De que cor está vestida a Ana?","de vermelho / vermelho","想象三样物品分别在你手里、对方旁边和远处，用指示词与颜色区分。","Este livro aqui é azul. Essa pasta aí é preta. Aquele casaco ali é vermelho.","三处距离｜指示词性数｜颜色配合"],
 ["O meu número começa por três, dois, sete. Amanhã vou telefonar à Ana.","我的号码以 3、2、7 开头。明天我要给安娜打电话。","Escreve os primeiros três algarismos (sem espaços).","327","A quem vai telefonar?","à Ana","向同学问电话，读出一串数字，说明你明天会给谁打电话。","Qual é o teu número de telefone? É dois, três, sete. Amanhã vou telefonar à Ana.","询问用 qual｜数字读序｜ir＋原形与 a + a"],
 ["O Rui é professor. A escola onde trabalha fica em Lisboa. A Ana trabalha num jornal.","鲁伊是老师。他工作的学校在里斯本。安娜在一家报社工作。","Qual é a profissão do Rui?","professor","Onde fica a escola?","em Lisboa / Lisboa","问对方从事什么职业，再用 onde 说清工作地点。","O que é que faz? — Sou professora. A escola onde trabalho fica em Lisboa.","职业名词｜关系词 onde｜地点介词"],
 ["Na minha família somos quatro. Tenho duas irmãs. A Marta é mais alta do que a Ana.","我家有四口人。我有两个姐妹。玛尔塔比安娜高。","Quantas irmãs tem a pessoa que fala?（用葡语写数字）","duas","Qual das irmãs é mais alta?","Marta / a Marta","介绍家庭人数，用 mais…do que 或 tão…como 比较两人。","Na minha família somos quatro. A minha irmã é tão alta como eu.","家庭人数表达｜比较框架｜形容词配合"],
 ["Moro no terceiro andar. Na minha casa há três quartos. A sala fica ao lado da cozinha.","我住三楼。我家有三间卧室。客厅在厨房旁边。","Em que andar mora?","no terceiro andar / terceiro","Quantos quartos há?（用葡语写数字）","três","描述住所楼层、房间数量与两个房间的相对位置。","Moro no segundo andar. Há dois quartos. A sala fica ao lado da cozinha.","序数｜há 固定单数｜ao lado de＋参照物"],
 ["À segunda-feira levanto-me às sete. As aulas começam às oito. Quando chego a casa, fico a estudar.","星期一我七点起床。八点开始上课。到家后我接着学习。","A que horas se levanta?","às sete / às sete horas","O que faz quando chega a casa?（写三个词）","fica a estudar","用四句话交代某天作息。至少写一句反身肯定式和一句否定式。","À segunda-feira levanto-me às sete. Não me levanto tarde. A aula começa às oito. Quando chego a casa, fico a estudar.","星期与时间｜正反代词位置｜quando + 陈述句"],
 ["Estudo português porque gosto da língua. Prefiro estudar de manhã. A Ana estuda comigo.","我学葡语，因为我喜欢这门语言。我更愿上午学习。安娜和我一起学。","Quando prefere estudar?","de manhã","Quem estuda com a pessoa que fala?","Ana / a Ana","解释学葡语的原因、偏好的时间和一个礼貌愿望。","Estudo português porque gosto da língua. Prefiro estudar de manhã. Gostava de falar com a professora.","porque 原因｜prefiro｜Gostava de"],
 ["Ontem comprei um livro. Li-o à noite. Vi a Ana há dois dias.","昨天我买了一本书。晚上我读了它。两天前我见过安娜。","O que comprou ontem?","um livro","Quando viu a Ana?","há dois dias","写昨天做的三件事，至少用一个过去完成时不规则动词和一个直接代词。","Ontem fui à universidade. Comprei um livro e li-o à noite.","明确过去时间｜动词人称｜宾格代词连字符"],
 ["Hoje há vento e está frio. A temperatura desceu ontem. O Porto fica a norte de Lisboa.","今天有风而且冷。昨天气温降了。波尔图位于里斯本以北。","Quando desceu a temperatura?","ontem","Em que direção fica o Porto, em relação a Lisboa?","a norte / a norte de Lisboa","用现在时描述今天的天气，用过去时描述昨天的变化，再说两个城市的相对方向。","Hoje há vento. Ontem a temperatura desceu. Lisboa fica a sul do Porto.","天气动词｜过去完成｜方位与 de"],
 ["Hoje é o aniversário da Ana. Dei-lhe um livro. Ela agradeceu e despediu-se de mim.","今天是安娜的生日。我给了她一本书。她道谢并和我告别。","De quem é o aniversário?","da Ana / Ana / a Ana","Que presente recebeu?","um livro","写或说四句生日场景，包含送给某人礼物、一道祝福和一次告别。","Hoje é o aniversário da Ana. Dei-lhe um livro. Parabéns, Ana! Despeço-me dela.","生日表达｜lhe 的对象｜despedir-se de"],
].map(([pt,zh,q1,a1,q2,a2,task,model,check])=>({pt,zh,q1,a1,q2,a2,task,model,check}));

const translations = [
 ["我叫鲁伊。（用 chamar-se）","Chamo-me Rui / Eu chamo-me Rui","早上好，我来自澳门。","Bom dia, sou de Macau / Bom dia. Sou de Macau / Bom dia, eu sou de Macau"],
 ["我很好，谢谢。（说话者为女性）","Estou bem, obrigada / Eu estou bem, obrigada","你近况如何？（用 tu）","Como estás / Como estás tu"],
 ["我的姐姐正在学习。（用 estar a）","A minha irmã está a estudar / Minha irmã está a estudar","这本书是老师的。（男教师）","O livro é do professor / Este livro é do professor"],
 ["两位女学生都是高个子。（用 ambas）","Ambas as alunas são altas / As duas alunas são ambas altas","她有黑头发。","Ela tem cabelo preto / Tem cabelo preto"],
 ["你那边的那个文件夹是蓝色的。（用 esse 系列和 aí）","Essa pasta aí é azul","远处的那些女学生穿红色衣服。（用 aquelas 和 de vermelho）","Aquelas alunas estão de vermelho / Aquelas alunas ali estão de vermelho"],
 ["明天我会给安娜打电话。（用 ir + 不定式）","Amanhã vou telefonar à Ana / Vou telefonar à Ana amanhã / Amanhã eu vou telefonar à Ana","你要给谁打电话？（保留 a，用 tu）","A quem vais telefonar / A quem é que vais telefonar"],
 ["我工作的学校在里斯本。（用 onde 和 ficar）","A escola onde trabalho fica em Lisboa","您从事什么工作？（用 o senhor 和 fazer）","O que é que o senhor faz / O que faz o senhor / O que é que faz o senhor / O que o senhor faz"],
 ["安娜和玛尔塔一样高。（用 tão…como）","A Ana é tão alta como a Marta / Ana é tão alta como Marta","我相信她懂。（用 crer）","Creio que ela sabe / Eu creio que ela sabe"],
 ["厨房旁边有一间卧室。（用 ao lado de）","Há um quarto ao lado da cozinha / Ao lado da cozinha há um quarto","我住在第三层。（用 morar 和 andar）","Moro no terceiro andar / Eu moro no terceiro andar"],
 ["我七点起床。（用 levantar-se）","Levanto-me às sete / Levanto-me às sete horas / Eu levanto-me às sete / Eu levanto-me às sete horas","我不晚起。（用 levantar-se 和 tarde）","Não me levanto tarde / Eu não me levanto tarde"],
 ["我希望与老师谈谈。（用 Gostava，老师为女性）","Gostava de falar com a professora / Eu gostava de falar com a professora","和我一起学习的那位同学是安娜。（用 colega 和 com quem）","A colega com quem estudo é a Ana / A colega com quem estudo é Ana"],
 ["昨天我见到了他。（用过去完成时及宾格代词）","Ontem vi-o / Vi-o ontem / Ontem eu vi-o / Ontem o vi / Ontem eu o vi","我没买它。（o livro，用宾格代词）","Não o comprei / Eu não o comprei"],
 ["今天有风。（用 haver）","Hoje há vento / Há vento hoje","昨天气温下降了。（用 descer 的过去完成时）","Ontem a temperatura desceu / A temperatura desceu ontem"],
 ["我给了她一本书。（用 dar 与间接代词，一般肯定句）","Dei-lhe um livro / Eu dei-lhe um livro","我没有见到任何人。（用 ninguém）","Não vi ninguém / Eu não vi ninguém"],
];
const dictations = [
 ["Bom dia. Chamo-me Ana.","Chamo-me 保留连字符。","Boa noite. Sou de Macau."],
 ["Estou bem, obrigada.","留意 bem 的鼻化与词尾。","Como estás?"],
 ["O meu irmão é português.","留意 irmão 的 ã、português 的 ê。","A minha irmã está a estudar."],
 ["As alunas têm livros.","têm 是复数动词；alunas、livros 末尾有 s。","A Ana é alta."],
 ["Aquela pasta é azul.","听出远指 aquela。","O casaco é preto."],
 ["Três, cinco, sete, nove.","听写数字的葡语单词，用逗号分开。","Zero, dois, seis, oito."],
 ["A escola onde trabalho fica em Lisboa.","在地点先行词后写 onde。","Tenho cento e cinco livros."],
 ["Quantas irmãs tens?","quantas 与 irmãs 都是阴性复数。","A Ana fala alto."],
 ["Há três quartos nesta casa.","há 是存在句，保留重音。","Moro no terceiro andar."],
 ["Levanto-me às sete horas.","保留动词后置的连字符与 às 的抑音符。","Não me levanto tarde."],
 ["Prefiro estudar de manhã.","manhã 有鼻化符号。","Vens comigo?"],
 ["Ontem comprei um livro.","comprei 是第一人称单数的过去。","Não o comprei ontem."],
 ["Hoje há vento e está frio.","区别 há / a 和 está / esta。","Ontem a temperatura desceu."],
 ["Dei-lhe um livro.","分出过去式 dei 和间接宾语 lhe。","Ninguém telefonou."],
];
units.forEach((u,i)=>{
  const s=scenarios[i], [sq1,sa1,sq2,sa2]=translations[i], [spoken,note,second]=dictations[i];
  const read=card(u.n,"u"+String(u.n).padStart(2,"0")+"-scene","单元情景与整句输出","表达",
    "先用短文中的姓名、动词、地点或数字定位信息，再闭卷复述。翻译按题目指定的词或结构写；页面给出常见参考表达，可自核识别到的其他译法。",s.pt,s.zh,"用中文理解后直接逐字替换，漏掉冠词、变位或介词。", "","课文");
  addQuestion(read,"read-1",s.q1,s.a1,"定位短文："+s.pt,null,"阅读",{passage:s.pt});
  addQuestion(read,"read-2",s.q2,s.a2,"定位短文："+s.pt,null,"阅读",{passage:s.pt});
  addQuestion(read,"translate-1","Traduz · "+sq1,sa1,"核对语序、人称和固定结构。",null,"翻译");
  addQuestion(read,"translate-2","Traduz · "+sq2,sa2,"用本单元句式完整作答。",null,"翻译");
  const detail=card(u.n,"u"+String(u.n).padStart(2,"0")+"-dict","听写与拼写复盘","语音",
    "第一遍听整句只记意思，第二遍分词落笔，再检查重音、鼻化、单复数和代词连接。若给了数字串，写出听到的葡语单词，符号和大小写不计分。",spoken,"本单元自编听写句",note,"","练习");
  addQuestion(detail,"1",u.n===6?"Ditado · 听写四个数字的葡语全拼":"Ditado · 写下听到的整句",spoken,note,null,"听写",{audio:"u"+u.n+"-1",speech:spoken});
  addQuestion(detail,"2",u.n===6?"Ditado · 听写四个数字的葡语全拼":"Ditado · 写下听到的整句",second,"回听词尾、弱读音节和词间连接，核对参考文本。",null,"听写",{audio:"u"+u.n+"-2",speech:second});
});

const extraGroups=[
 [1,"u01-pron","chá|尖音符|agudo; Tânia|扬抑符|circunflexo; irmão|鼻化符号所在的字母|ã"],
 [2,"u02-sound","olá|重读音节|lá; sofá|重读音节|fá; café|重读音节|fé; bom|口元音或鼻元音（填 oral / nasal）|nasal"],
 [3,"u03-sound","pai|分音节|pai; mãe|分音节|mãe; saúde|重读音节|ú; guerra|分音节|guer-ra"],
 [4,"u04-sound","casa|分音节|ca-sa; passado|分音节|pas-sa-do; trabalho|分音节|tra-ba-lho; filho|重读音节|fi"],
 [5,"u05-sound","quando|分音节|quan-do; água|分音节|á-gua; azul|重读音节|zul; rapaz|重读音节|paz"]
];
extraGroups.forEach(([,id,list])=>{
  const topic=topics.find(t=>t.id===id);
  list.split("; ").forEach((row,i)=>{
    const [word,skill,answer]=row.split("|");
    if(questions.some(q=>q.topic===id && q.answers.includes(answer) && q.prompt.includes(word))) return;
    addQuestion(topic,"spell-"+(i+1),"«"+word+"» · "+skill,answer,topic.rule,null,"语音");
  });
});
[
 ["u09-verbs-ver-5",["veem","vêem"]],
 ["u12-now-ler-5",["leem","lêem"]],
 ["u12-now-ouvir-0",["ouço","oiço"]],
 ["u12-past-falar-3",["falámos","falamos"]],
].forEach(([id,answers])=>{const q=questions.find(q=>q.id===id); if(q) q.answers=answers;});

const sourcePdf = "file:///C:/Users/23089/Documents/xwechat_files/wxid_681zgqm2zm6612_e435/msg/file/2026-12/%E5%A4%A7%E5%AD%A6%E8%91%A1%E8%90%84%E7%89%99%E8%AF%AD1%20(%E5%8F%B6%E5%BF%97%E8%89%AF)%20(Z-Library).pdf";
const testRefs=[
 {page:81,end:84,title:"Teste 1",range:"U1–U5",notes:"划分音节与重读、性数和定冠词、物主词、变位、对话补全、汉译葡、听写。"},
 {page:175,end:179,title:"Teste 2",range:"U6–U10",notes:"复数、数字和钟点、变位、从句连句、前置词、对划线部分提问、比较、汉译葡、听写。"},
 {page:258,end:261,title:"Teste 3",range:"U11–U14",notes:"现在与过去变位、数字、不定代词、直接和间接宾语替换、天气与方位、比较、前置词、汉译葡、听写。"}
];
const resources=[
 {title:"外研社 · 《大学葡萄牙语 1》配套音频",kind:"教材配套",scope:"U1–U14",url:"https://mlp.fltrp.com/wys/bookstore/file?id=579",use:"先按教材的课文、语音或练习页找音频。同一段先听、再对 PDF 核词、最后跟读。",access:"官方图书页与音频下载入口"},
 {title:"外研社 · 同版音频下载包",kind:"教材配套",scope:"U1–U14",url:"https://mlp-resources.fltrp.com/data/User/mlp_ftyyu/home/56008795/20200902164225.rar",use:"从出版社下载后解压，用于原书朗读和听写。",access:"RAR · 约 63 MB"},
 {title:"Priberam · ser 变位表",kind:"词典与变位",scope:"U1、U2、U4、U6–U14",url:"https://dicionario.priberam.org/conjugar/ser",use:"做完变位题再查 Presente / Pretérito perfeito；以同一人称横向比较书内动词。",access:"公开词典，选择 PT-PT"},
 {title:"Infopédia · 葡语词典",kind:"词典与变位",scope:"U1–U14",url:"https://www.infopedia.pt/dicionarios/lingua-portuguesa",use:"看到房间、职业、颜色词时查冠词性别和复数；记词组，再读例句。",access:"公开词典入口"},
 {title:"Portuguese Lab · A1 新家",kind:"欧洲葡语听力",scope:"U9",url:"https://www.portugueselab.com/podcast/listening-practice-a1-2",use:"先圈听到的住家词，再用 há + 名词复述房间或物品。",access:"公开音频，转写可需邮件登记"},
 {title:"Practice Portuguese · A Minha Semana",kind:"欧洲葡语听力",scope:"U10",url:"https://www.practiceportuguese.com/shorties/a-minha-semana/",use:"第一遍只记星期与时间，第二遍写下动作。最后用教材的反身动词框架说一遍自己的作息。",access:"音频与部分功能按站方访问规则"},
 {title:"Portuguese Lab · A1 早晨作息",kind:"欧洲葡语听力",scope:"U10",url:"https://www.portugueselab.com/podcast/listening-practice-a1-8",use:"对照教材报时方式，记下三个动作，然后听反身代词出现的位置。",access:"公开音频，转写可需邮件登记"},
 {title:"Portuguese Lab · A1 生日午餐",kind:"欧洲葡语听力",scope:"U14",url:"https://www.portugueselab.com/podcast/listening-practice-a1-11",use:"先听谁过生日、去哪里，再用本书生日表达复述。",access:"公开音频，转写可需邮件登记"},
 {title:"Ciberdúvidas · ir 的用法",kind:"用法参考",scope:"U6、U9–U12",url:"https://ciberduvidas.iscte-iul.pt/artigos/rubricas/idioma/ir/4670",use:"在本书 ir + 原形的基础上，查 ir 表移动时与不同前置词的搭配。",access:"公开用法文章"},
 {title:"Camões · Português Mais Perto",kind:"学习平台",scope:"U1–U14",url:"https://www.instituto-camoes.pt/en/index.php?Itemid=2982",use:"需要补听读和日常表达时，从 A1 内容找与当前单元同主题的材料。",access:"官方介绍，平台访问按站方规则"},
];


const worked = [
 [13,"VI · ser 变位","u01-ser","ser · eles / elas","são","先判主语复数；再排除 são 以外的五个人称。交卷前盯一下 ã：sao 少了鼻化符号。","写出第三人称复数原题格"],
 [27,"IV · 补重音符号","u02-sound","tambem","também","口头先读出重音在 -bém；原书这里需要尖音符。把 também 和不加符号的 obrigado 分成两栏整理。","给原题词补正确符号"],
 [44,"III · 找出元音分立","u03-sound","rio","ri-o","原题要辨认哪些词有元音分立。把 rio 分成 ri-o，对照同一练习的 boi，后者保持一个音节。","写出原题词的分音节（用连字符）"],
 [60,"IV · 写出阴性","u04-agree","inteligente","inteligente","先判断是否是 -o 或不规则结尾。inteligente 在此处阴阳同形，阴性写法保持不变；后面做复数时仍要加 -s。","写出原题形容词的阴性单数"],
 [77,"VII · 指示词看图填空","u05-dem","sapatos","estes sapatos","原题要用图判断距离。这里先只练「说话者身边」这一条件：选 este 系列，sapatos 阳性复数，所以用 estes。","用 este 系列补全此原题名词（写整个词组）"],
 [96,"VIII · 就划线部分提问","u06-ques","Vou dizer isto ao João.","A quem vais dizer isto?","如果追问 ao João，先保留通信对象的介词 a，再把 João 换成 quem。对说出原句的同学发问，用 tu 对应的 vais。","对 ao João 发问，使用 tu（允许带或不带 é que）"],
 [113,"IX · 将两句连成复合句","u07-rel","O hotel é de cinco estrelas. Ela trabalha no hotel.","O hotel onde ela trabalha é de cinco estrelas.","在第二句找地点槽 no hotel，再用 onde 领出从句，删除重复的 no hotel。主句仍是 O hotel é de cinco estrelas。","以 O hotel 开头，使用 onde"],
 [127,"VII · 按例句比较","u08-comp","Eu tenho 10 livros portugueses. Ele tem 20 livros portugueses.","Ele tem mais livros portugueses do que eu.","同一计量对象是葡语书，20 大于 10。选多的一方作主语，使用 mais + 名词 + do que。","以 Ele 开头，使用 mais…do que"],
 [145,"III · estar 还是 ser","u09-verbs","A Joana ___ portuguesa, mas agora ___ no Brasil.","é · está","portuguesa 交代国籍，用 ser；agora no Brasil 是人现在所处的位置，用 estar。两个空都按第三人称单数。","按顺序填两个变位，用空格隔开"],
 [167,"IV · 汉译葡，注意代词位置","u10-reflex","他起得早，我们也起得早。","Ele levanta-se cedo e nós também nos levantamos cedo.","第一分句是肯定陈述，用 levanta-se。第二分句放了 também，反身代词通常前置，用 também nos levantamos。","以 Ele 开头，使用 levantar-se、e 和 também"],
 [194,"XII · 选择关系形式","u11-clause","O Dr. Pereira, com ___ tu vais trabalhar, é muito boa pessoa.","quem","先行词是人，前面给了介词 com，因而用 quem。不能把动词的 com 一并省掉。","填上原题空缺的葡语单词"],
 [214,"VI · 替换直接宾语","u12-direct","Eu vi o filme com a Ana.","Eu vi-o com a Ana.","o filme 是阳性单数、直接宾语。vi 末尾是元音，肯定陈述直接把 -o 接在 vi 后，com a Ana 保留。","保留 Eu，用代词换掉 o filme"],
 [236,"XI · 作程度比较","u13-comp","Ontem a temperatura desceu muito. Hoje a temperatura desceu pouco.","Ontem a temperatura desceu mais do que hoje.","两个句子比较下降程度，昨天降得更多。用 mais do que hoje，比较结构中第二次 desceu 可省。","以 Ontem 开头，用 mais do que"],
 [251,"IV · 替换间接宾语","u14-indirect","Já telefonaste ao Mário?","Já lhe telefonaste?","ao Mário 是电话对象，选第三人称单数 lhe。句首 já 是这里的前置线索，所以用 Já lhe telefonaste?。","用代词换掉 ao Mário"],
].map(([bookPage,exercise,topic,prompt,answer,steps,instruction],i)=>({bookPage,exercise,topic,prompt,answer,steps,instruction,unit:i+1}));

const originalAnswers={
  6:"A quem vais dizer isto / A quem é que vais dizer isto",
  9:"é está / é, está / é e está",
  10:"Ele levanta-se cedo e nós também nos levantamos cedo / Ele levanta-se cedo e nós também nos levantamos",
};
for(const item of worked){
  const t=topics.find(t=>t.id===item.topic);
  addQuestion(t,"book","原书练习 · "+item.prompt+"（"+item.instruction+"）",originalAnswers[item.unit]||item.answer,item.steps,
    null,[6,7,8,13].includes(item.unit)?"改写":[12,14].includes(item.unit)?"代词替换":item.unit===10?"翻译":item.unit<=3&&item.unit>1?"语音":item.unit===1?"变位":"填空");
  questions.at(-1).bookPage=item.bookPage;
}
for(const q of questions) {
  if(!q.bookPage && /^Substitui /i.test(q.prompt)) q.kind="代词替换";
  if(q.kind==="填空" && /^—|^Como ___ chamas|^Como se ___/.test(q.prompt)) q.kind="对话";
  if(q.kind==="填空" && topics.find(t=>t.id===q.topic)?.source==="语音") q.kind="语音";
}

