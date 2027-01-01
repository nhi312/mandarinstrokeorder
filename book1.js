// The Book 1 app. It holds no book content: that comes from the learner's own file (see book1.html).
const {U,PARA,W,T,PY,DICT,STROKES,ART,RULES,SND}=DATA;
const $=s=>document.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const HAN=/[\u3400-\u9fff]/,cjk=h=>[...h].filter(c=>HAN.test(c));
const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

/* ---------- pinyin for any text ---------- */
const MAXW=Math.max(...Object.keys(PY.w).map(w=>w.length));
const tone=s=>{const d=s.normalize('NFD');return /\u0304/.test(d)?1:/\u0301/.test(d)?2:/\u030c/.test(d)?3:/\u0300/.test(d)?4:5};
const plain=s=>s.normalize('NFD').replace(/[\u0304\u0301\u030c\u0300]/g,'').normalize('NFC').toLowerCase();
function readings(t){ // one reading per Chinese character, null for anything else
  const a=[...t],out=Array(a.length).fill(null),word=[];
  for(let i=0;i<a.length;){
    if(!HAN.test(a[i])){i++;continue}
    let n=Math.min(MAXW,a.length-i),w='';
    for(;n>1;n--){w=a.slice(i,i+n).join('');if(PY.w[w])break}
    if(n>1){const s=PY.w[w].split(' ');for(let k=0;k<n;k++){out[i+k]=s[k];word[i+k]=i}word[i]=i;i+=n}
    else{out[i]=a[i]==='得'&&/[我你妳他她們都還就也又才只定以]/.test(a[i-1]||'')&&!/[到了]/.test(a[i+1]||'')?'děi':PY.c[a[i]]||'';word[i]=i;i++}
  }
  // tone changes of 一 and 不, written the way the book writes them
  const num=/[零一二三四五六七八九十百千萬第初0-9]/;
  for(let i=0;i<a.length;i++)if((a[i]==='一'||a[i]==='不')&&!(word[i]!==i||word[i+1]===i)){
    const nx=out[i+1]?(a[i+1]==='個'?4:tone(out[i+1])):0;
    if(a[i]==='不')out[i]=nx===4?'bú':'bù';
    else if(num.test(a[i-1]||'')||(num.test(a[i+1]||'')&&!/[百千萬]/.test(a[i+1]))||/[月號日樓]/.test(a[i+1]||'')||!nx)out[i]='yī';
    else out[i]=nx===4?'yí':'yì';
  }
  return out;
}
const INI=[['zh','ㄓ'],['ch','ㄔ'],['sh','ㄕ'],['b','ㄅ'],['p','ㄆ'],['m','ㄇ'],['f','ㄈ'],['d','ㄉ'],['t','ㄊ'],['n','ㄋ'],['l','ㄌ'],['g','ㄍ'],['k','ㄎ'],['h','ㄏ'],['j','ㄐ'],['q','ㄑ'],['x','ㄒ'],['r','ㄖ'],['z','ㄗ'],['c','ㄘ'],['s','ㄙ']];
const FIN={a:'ㄚ',o:'ㄛ',e:'ㄜ',ai:'ㄞ',ei:'ㄟ',ao:'ㄠ',ou:'ㄡ',an:'ㄢ',en:'ㄣ',ang:'ㄤ',eng:'ㄥ',er:'ㄦ',i:'ㄧ',ia:'ㄧㄚ',ie:'ㄧㄝ',iao:'ㄧㄠ',iu:'ㄧㄡ',iou:'ㄧㄡ',ian:'ㄧㄢ',in:'ㄧㄣ',iang:'ㄧㄤ',ing:'ㄧㄥ',u:'ㄨ',ua:'ㄨㄚ',uo:'ㄨㄛ',uai:'ㄨㄞ',ui:'ㄨㄟ',uei:'ㄨㄟ',uan:'ㄨㄢ',un:'ㄨㄣ',uen:'ㄨㄣ',uang:'ㄨㄤ',ong:'ㄨㄥ',ueng:'ㄨㄥ','ü':'ㄩ','üe':'ㄩㄝ','üan':'ㄩㄢ','ün':'ㄩㄣ','üng':'ㄩㄥ',iong:'ㄩㄥ',r:'ㄦ'};
function zhuyin(p){
  const t=['','ˊ','ˇ','ˋ','˙'][tone(p)-1];let s=plain(p),i='';
  if(s[0]==='y')s=/^yu/.test(s)?'ü'+s.slice(2).replace(/^o/,''):/^yi/.test(s)?s.slice(1):s==='yong'?'iong':'i'+s.slice(1);
  else if(s[0]==='w')s=/^wu/.test(s)?s.slice(1):'u'+s.slice(1);
  else{const x=INI.find(x=>s.startsWith(x[0])&&s!=='er'&&s!=='r');if(x){i=x[1];s=s.slice(x[0].length);if(/[ㄐㄑㄒ]/.test(i)&&s[0]==='u')s='ü'+s.slice(1);if(/[ㄓㄔㄕㄖㄗㄘㄙ]/.test(i)&&s==='i')return i+t}}
  return FIN[s]?i+FIN[s]+t:'';
}
const OPEN='「『（(《“',CLOSE=/^[，。！？、；：」』）)》”…,.!?;:]$/;
const ch=(c,r)=>`<span class="c"><i class="zy">${zhuyin(r||'')}</i><i class="py">${esc(r)}</i>${esc(c)}</span>`;
function rb(t,tail=''){ // text with pinyin above every Chinese character
  const a=[...String(t||'')],r=readings(t||'');let h='',i=0;
  while(i<a.length){
    if(r[i]!==null||(OPEN.includes(a[i])&&r[i+1]!=null)){
      let u='',p=0;
      while(OPEN.includes(a[i])){u+=esc(a[i++]);p=1}
      u+=ch(a[i],r[i]);i++;
      while(i<a.length&&CLOSE.test(a[i])){u+=esc(a[i++]);p=1}
      h+=p?`<span class="nb">${u}</span>`:u;
    }else h+=esc(a[i++]);
  }
  return h+tail;
}

/* ---------- speech ---------- */
const synth=window.speechSynthesis;
function speak(t,b){
  if(!synth)return;synth.cancel();
  const vs=synth.getVoices(),n=v=>v.lang.toLowerCase().replace('_','-'),v=vs.find(v=>n(v)==='zh-tw')||vs.find(v=>/^zh/.test(n(v)));
  const us=(t.match(/[^。！？]+[。！？」]*/g)||[t]).map(x=>{const u=new SpeechSynthesisUtterance(x);u.lang='zh-TW';if(v)u.voice=v;u.rate=S.slow?.5:.85;return u});
  $$('.playing').forEach(x=>x.classList.remove('playing'));
  if(b&&us.length){b.classList.add('playing');us.at(-1).onend=()=>b.classList.remove('playing')}
  us.forEach(u=>synth.speak(u));
}
const SPK='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.4 8.6a4.6 4.6 0 010 6.8M19 6a8 8 0 010 12" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round"/></svg>';
const hear=t=>`<button class="hear" data-say="${esc(t.replace(/\{\d*\}/g,'，').replace(/\([^)]*\)/g,''))}" aria-label="Hear it">${SPK}</button>`;

/* ---------- state ---------- */
if(localStorage.getItem('book1:learned')==null){const o=ls.get('workbook3:tw1:learned',null);if(Array.isArray(o))ls.set('book1:learned',o.map(k=>{const m=/^w(\d+)-(\d+)-(\d+)$/.exec(k),p=m&&U[m[1]]&&U[m[1]].parts[m[2]],w=p&&p.w[m[3]];return w&&w.h}).filter(Boolean))}
const S=Object.assign({n:1,v:'g',x:{},q:{},py:1,zy:0,en:1,vi:1,slow:0},ls.get('book1:state',{}));
const SRC={g:'tw1g'};
const save=()=>ls.set('book1:state',S);
const key=()=>S.v+S.n;
const akey=(src,n)=>'workbook3:'+src+':work'+n;
const A=()=>ls.get(akey(SRC[S.v],S.n),{});
function put(id,v){const k=akey(SRC[S.v],S.n),a=ls.get(k,{});if(v)a[id]=v;else delete a[id];ls.set(k,a)}
const marks=()=>ls.get('book1:marks',{});
function mark(id,v){const m=marks(),k=SRC[S.v]+S.n+'.'+id;if(v==null)delete m[k];else m[k]=v;ls.set('book1:marks',m)}
const marked=(id,src=SRC[S.v],n=S.n)=>marks()[src+n+'.'+id];

/* ---------- checking ---------- */
const tidy=t=>t.replace(/臺/g,'台').replace(/妳/g,'你').replace(/[\s，。！？、；：,.!?;:「」『』"“”…\/]/g,'');
const optional=a=>[a.replace(/\[.*?\]/g,''),a.replace(/[[\]]/g,'')];
const shown=a=>a.replace(/\[/g,'（').replace(/\]/g,'）');
const boxes=(s,si)=>s.q.flatMap((g,gi)=>(g.i||[]).map((it,k)=>({id:si+'.'+gi+'.'+k,g,it})));
function judge({g,it},v){
  if(g.k!=='S')return it[1].split('/').flatMap(optional).some(a=>{
    if(a.includes('…')&&g.x){const p=a.split('…'),q=v.split('…');return p.length===q.length&&p.every((y,i)=>tidy(y)===tidy(q[i]))}
    if(a.includes('…')&&g.k==='W'){const p=a.split('…').filter(Boolean);return new RegExp('^'+p.join('.*')).test(tidy(v))}
    return tidy(a)===tidy(v)});
  if(!it[1])return null;
  return it[1].split(/(?<!\.)\+/).every(p=>new RegExp(p.replace(/\//g,'|')).test(v.replace(/臺/g,'台')));
}

/* ---------- drawing ---------- */
const art=(k,c)=>ART[k]?`<img class="${c}" src="art/${k}.webp" alt="">`:'';
const pick=(a,i)=>a[i%a.length];
const SEC=[['words','生詞','Words'],['g','語法','Grammar'],['para','短文','Paragraphs']];
const HELP=[['zy','注音'],['py','Pinyin'],['en','English'],['vi','Tiếng Việt'],['slow','Slow audio']];
function chrome(){
  const u=U[S.n-1];
  $('#pills').innerHTML=SEC.map(([k,z,e])=>`<button class="pill" data-v="${k}" aria-current="${S.v===k}" aria-label="${e}"><span class="zh">${rb(z)}</span>${e}</button>`).join('');
  $('#tabs').innerHTML=U.map(x=>`<button data-n="${x.n}" aria-current="${x.n===S.n}" aria-label="Lesson ${x.n}">${x.n}</button>`).join('');
  $('#title').innerHTML=`<h1>Lesson ${S.n}</h1><h2>${rb(u.t)}</h2>${art((ART['L'+S.n]||{}).t||'','')}`;
  $('#te').textContent=u.te;
  $('#help').innerHTML=HELP.map(([k,l])=>`<button data-h="${k}" aria-pressed="${!!S[k]}"><span class="sw"></span><span>${rb(l)}</span></button>`).join('')+'<a class="btn change" href="./">Book 1 · Change book</a>';
  const t=$('#tabs [aria-current=true]');t.parentElement.scrollLeft=t.offsetLeft-t.parentElement.offsetLeft-t.parentElement.clientWidth/2;
  flags();
}
function flags(){for(const k of ['py','zy','en','vi'])document.body.classList.toggle('no-'+k,!S[k])}
function draw(){
  save();chrome();
  if(S.v==='words')return words();
  if(S.v==='para')return para();
  exercise();
}
// what one exercise looks like: its data, its text, and which box each question fills
function cur(si){
  const src=SRC[S.v],s=W[src].u[S.n].s[si],t=(T[S.n]||{})[S.v+si],bx=boxes(s,si);
  return {src,si,s,t,bx,whole:t&&t.whole};
}
const secs=()=>W[SRC[S.v]].u[S.n].s;
const gradable=s=>s.q.some(g=>g.i);
function tally(si,src=SRC[S.v],n=S.n){const b=boxes(W[src].u[n].s[si],si);return [b.filter(x=>marked(x.id,src,n)===1).length,b.length]}
const ROM=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];

function exercise(){
  const L=secs(),si=Math.min(S.x[key()]||0,L.length-1),c=cur(si),{s,t,bx}=c;
  const one=t&&!t.whole&&t.it.length>0&&bx.length>0,q=one?Math.min(S.q[key()+'.'+si]||0,t.it.length-1):0;
  const list=`<div class="panel list"><div class="lab"><span>Exercise</span><span>Done</span></div>${L.map((x,i)=>{const [a,b]=tally(i);return `<button class="ex" data-x="${i}" aria-current="${i===si}"><span>${x.n}</span><span class="t">${rb(x.t)}</span><span>${b?a+'/'+b:''}</span></button>`}).join('')}</div>`;
  const A0=ART['L'+S.n]||{},side=pick((A0.s||['books']).filter(k=>k!==A0.t),si),deco=pick((A0.d||['friends']).filter(k=>k!==A0.t&&k!==side),si);
  const pats=t&&t.p?`<div class="panel"><div class="lab"><span>Pattern</span></div>${t.p.map(p=>`<div class="pat">${rb(p[0])}<span class="m">${rb(p[1])}</span></div>`).join('')}<button class="link" data-pages>Open full explanation</button></div>`:'';
  $('#main').innerHTML=`<div class="nav"><div class="rom">${L.map((x,i)=>`<button data-x="${i}" aria-current="${i===si}" aria-label="Exercise ${x.n}">${x.n}</button>`).join('')}</div>${one?`<div class="qs"><span>Questions</span><div>${t.it.map((_,i)=>{const m=marked(bx[i].id);return `<button data-q="${i}" class="${m===1?'ok':m===0?'no':''}" aria-current="${i===q}">${i+1}</button>`}).join('')}</div></div>`:''}</div>
  <div class="spread${S.v==='w'||!pats?' wb':''}">${S.v==='g'&&pats?`<div class="left">${pats}${art(side,'stick')}</div>${list}`:`<div class="left">${list}${art(side,'stick')}</div>`}
  <div><section class="card" id="card">${art(deco,'deco')}<div id="body"></div></section><div class="pages" id="pages"></div></div></div><div id="desk"></div>`;
  card(c,q);desk(c,one);roomy();
}
// a sticker never sits on top of something you can press
function roomy(){
  const d=$('.deco');if(!d)return;d.style.display='';const a=d.getBoundingClientRect();
  if($$('.nav button,.help button,.help a').some(b=>{const r=b.getBoundingClientRect();return r.width&&a.left<r.right&&r.left<a.right&&a.top<r.bottom&&r.top<a.bottom}))d.style.display='none';
}
addEventListener('resize',roomy);
const blank=(b,part,wide,cls)=>{
  const g=b.g,long=g.k==='S'||wide,a=(A()[b.id]||''),v=part==null?a:(a.split('…')[part]||'');
  const at=`data-id="${b.id}" ${part==null?'':`data-part="${part}"`} autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Your answer"`;
  return `<span class="bl ${wide?'wide ':''}${cls}"><i class="zy"></i><i class="py"></i>${long?`<textarea rows="1" ${at}>${esc(v)}</textarea>`:`<input ${at} value="${esc(v)}">`}</span>`;
};
function line(l,bs,res,off,tot){ // one sentence with its blanks in place
  const cls=b=>res&&res[b.id]!==undefined?(res[b.id]===1?'ok':res[b.id]===0?'no':''):'idle';
  const parts=l.z.split(/(\{\d*\})/),n=parts.filter(x=>x==='{}').length;let k=off||0;
  const html=parts.map((x,i)=>{
    const m=x.match(/^\{(\d*)\}$/);if(!m){let s=x;if(i)s=s.replace(/^[，。！？、；：」）]+/,'');return rb(s)}
    const b=m[1]?bs[m[1]-1]:bs[0],tail=((parts[i+1]||'').match(/^[，。！？、；：」）]+/)||[''])[0];
    const h=blank(b,!m[1]&&(tot||n)>1?k++:null,l.a&&!m[1]&&n===1,cls(b));
    return l.a&&n===1?h:`<span class="${b.g.k==='S'?'':'nb'}">${h}${tail}</span>`;
  }).join('');
  return `<div class="z">${html}${l.h?`<span class="hint">${rb(l.h)}</span>`:''}${l.a?'':hear(l.z)}</div>${l.e?`<div class="e">${rb(l.e)}</div>`:''}${l.v?`<div class="v">${rb(l.v)}</div>`:''}`;
}
const row=(l,bs,res,off,tot)=>`<div class="ln${l.s?'':' solo'}">${l.s?`<span class="who ${l.s==='A'||l.s==='B'||l.s==='C'?l.s:'B'}">${rb(l.s)}</span>`:''}<div>${line(l,bs,res,off,tot)}</div></div>`;
const tiles=(w,w2,bs)=>w||w2?`<div class="tiles"><span class="tl">Tap the tiles or type</span>${(w||[]).map(x=>`<button class="tile" data-tile="${esc(x)}">${rb(x)}</button>`).join('')}${(w2||[]).map(x=>`<button class="tile t2" data-tile="${esc(x)}">${rb(x)}</button>`).join('')}</div>`:'';
const passage=(t,bs,res)=>t.t||t.pp||t.pm?`<div class="text">${t.t?`<h3>${rb(t.t)}</h3>`:''}${(t.pm||[]).map(pic).join('')}${(t.pp||[]).map(l=>`<div class="pp">${line(l,bs,res)}</div>`).join('')}</div>`:'';
const pic=m=>`<img class="pic" src="${IMG(`pics/${m}.webp`)}" alt="Picture from the book">`;
const eg=t=>(t.x||[]).map((l,i)=>`<div class="exm">${i===0&&t.xm?pic(t.xm):''}<div><span class="small">Example</span><div class="z">${rb(l.z)}</div>${l.e?`<div class="e">${rb(l.e)}</div><div class="v">${rb(l.v)}</div>`:''}</div></div>`).join('');
function card(c,q,res){
  const {s,t,bx,si}=c,el=$('#body');const g0=s.q[0];
  const pagesBtn=`<button class="link" data-pages>Show the book page</button>`;
  const ins=t&&t.i?`<p class="ins">${rb(t.i)}</p>`:'';
  if(!t||(!t.it.length&&!t.whole&&!t.d&&g0.k!=='E'&&g0.k!=='N'&&g0.k!=='C')){ // not typed in yet: the book page with answer boxes
    el.innerHTML=`<p class="ins">Read the book page below, then type your answers.</p>${bx.map(b=>`<div class="row"><b>${esc(b.it[0])}</b><div>${blank(b,null,true,'idle')}</div></div>`).join('')}${g0.k==='L'||g0.k==='N'?free(si+'.0','Your notes'):''}${g0.k==='E'?free(si+'.0','Your composition',g0.min):''}${bx.length?'<div class="btns"><button class="btn main" data-check>Check</button></div>':''}<div id="out"></div>`;
    pages(true);fit();return;
  }
  if(g0.k==='E'||g0.k==='N'){
    el.innerHTML=ins+eg(t)+passage(t,bx)+(t.u?`<div class="hints">${t.u.map(x=>`<span class="hint">${rb(x)}</span>`).join('')}</div>`:'')+free(si+'.0',g0.k==='E'?'Your composition':'Your notes',g0.min)+(g0.k==='N'?'':`<div class="btns">${pagesBtn}</div>`);
    if(g0.k==='N')pages(true);return;
  }
  if(g0.k==='R'){
    el.innerHTML=ins+t.it.map((it,k)=>`<div class="row"><b>${k+1}</b><div>${it.lines.map(l=>row(l,[])).join('')}</div></div>`).join('')+`<div class="btns" style="margin-top:14px"><button class="btn main" data-next>Next exercise</button>${pagesBtn}</div>`;return;
  }
  if(g0.k==='C'){
    const a=A();
    el.innerHTML=ins+`<p class="small">Play track ${esc(g0.tr)} from the book's audio. The book doesn't print the answers, so your choices are saved but not graded.</p>`+t.cm.map((m,r)=>`<div class="row"><b>${r+1}</b><div class="grid4">${pic(m)}<div>${t.c.map((nm,j)=>{const id=si+'.0.'+r+'.'+j;return `<div class="chk"><span class="zh">${rb(nm)}</span><span class="ch">${['做了','沒做'].map(x=>`<button data-ch="${id}" data-val="${x}" class="${a[id]===x?'sel':''}">${rb(x)}</button>`).join('')}</span></div>`}).join('')}</div></div></div>`).join('')+`<div class="btns" style="margin-top:14px"><button class="btn main" data-next>Next exercise</button>${pagesBtn}</div>`;return;
  }
  if(g0.k==='L'){
    const a=A(),old=a[si+'.0'];let n=0;
    el.innerHTML=ins+`<p class="small">Play track ${esc(g0.tr)} from the workbook's audio. The book doesn't print the answers, so these are saved but not graded.</p>`+
    (t.d?Array.from({length:t.d},(_,k)=>`<div class="row"><b>${k+1}</b><div>${blank({id:si+'.0.'+k,g:{k:'S'}},null,true,'idle')}</div></div>`).join(''):'')+
    t.it.map((it,k)=>{const id=si+'.0.'+k,v=a[id];return (it.head?`<div class="head">${esc(it.head)}</div>`:'')+(it.head||!k?(n=0,''):'')+`<div class="row"><b>${++n}</b><div>${it.lines.map(l=>row(l,[{id,g:{k:'S'}}])).join('')}${it.m?pic(it.m):''}<div class="ch">${it.lines.some(l=>l.z.includes('{}'))?'':it.c?it.c.map((x,j)=>`<button data-ch="${id}" data-val="${'abcd'[j]}" class="${v==='abcd'[j]?'sel':''}">${'abcd'[j]}. ${rb(x)}</button>`).join(''):[['O','○'],['X','✕']].map(([x,m])=>`<button data-ch="${id}" data-val="${x}" class="${v===x?'sel':''}">${m}</button>`).join('')}</div></div></div>`}).join('')+
    (old?`<p class="small">Your earlier notes: ${esc(old)}</p>`:'')+`<div class="btns" style="margin-top:14px">${pagesBtn}</div>`;fit();return;
  }
  if(t.whole){
    const bank=t.w?tiles(t.w,t.w2):t.O?`<div class="opts">${t.O.map(o=>`<button class="opt" data-tile="${o.k}"><b>${o.k}</b><div><div class="z">${rb(o.z)}</div><div class="e">${rb(o.e)}</div><div class="v">${rb(o.v)}</div></div></button>`).join('')}</div>`:'';const top=t.O||t.w&&t.w.length>6;
    el.innerHTML=ins+(top?bank:'')+eg(t)+passage(t,bx,res)+(t.r||[]).map(l=>row(l,bx,res)).join('')+(top?'':bank)+
    `<div id="out">${res?report(bx,res):''}</div><div class="btns">${res?'<button class="btn main" data-next>Next exercise</button><button class="btn" data-again>Keep editing</button>':'<button class="btn main" data-check>Check</button>'}<button class="btn" data-clear>Start over</button>${pagesBtn}</div>`;
    fit();return;
  }
  const it=t.it[q],b=bx[q],v=A()[b.id]||'',r=res&&res[b.id];
  let ctl='';
  if(t.O)ctl=`<div class="opts">${t.O.map(o=>{const used=bx.some((x,i)=>i!==q&&A()[x.id]===o.k);return `<button class="opt${v===o.k?' sel':''}${used?' used':''}${r===0&&b.it[1].split('/').includes(o.k)?' right':''}" data-opt="${o.k}"><b>${o.k}</b><div><div class="z">${rb(o.z)}</div>${o.e?`<div class="e">${rb(o.e)}</div><div class="v">${rb(o.v)}</div>`:''}</div></button>`}).join('')}</div>`;
  else if(b.g.k==='T')ctl=`<div class="ox">${[['O','○','True'],['X','✕','False']].map(([x,m,l])=>`<button data-opt="${x}" class="${v===x?'sel':''}" aria-label="${l}">${m}</button>`).join('')}</div>`;
  const wb=it.w||t.w,sh=wb||t.w2?tiles(wb,t.w2):'';
  el.innerHTML=ins+eg(t)+passage(t,bx,res)+(t.u?`<div class="hints">${t.u.map(x=>`<span class="hint">${rb(x)}</span>`).join('')}</div>`:'')+(it.m?pic(it.m):'')+(it.o?tiles(it.o):'')+(()=>{let o=0;return it.lines.map(l=>{const h=row(l,[b],res,o,it.n);o+=(l.z.match(/\{\}/g)||[]).length;return h}).join('')})()+ctl+(res?'':sh)+
  `<div id="out">${res?answer(b,r,t.O):''}</div><div class="btns">${res?`<button class="btn main" data-next>${q<t.it.length-1?'Next question':'Next exercise'}</button>${r===1?'':'<button class="btn" data-again>Try again</button>'}`:`<button class="btn main" data-check>Check</button><button class="btn" data-next>Skip</button>`}${pagesBtn}</div>`;
  fit();
}
const free=(id,l,min)=>`<textarea class="free" data-id="${id}" aria-label="${l}" placeholder="${l}…" spellcheck="false">${esc(A()[id]||'')}</textarea><p class="small">${min?`<span id="len">${cjk(A()[id]||'').length}</span> of at least ${min} characters. `:''}Saved in this browser, not graded.</p>`;
function why(b){
  const w=b.it,d=DICT[w[1].split('/')[0]];if(w[5])return `<div class="e">${rb(w[5])}</div><div class="v">${rb(w[6])}</div>`;
  return w[2]&&b.g.k!=='S'?`<div class="e">${rb(w[2])}</div><div class="v">${rb(w[3]||'')}</div>`:b.g.k==='W'&&d?`<div class="e">${rb(w[1].split('/')[0])}: ${esc(d[1])}</div><div class="v">${esc(d[2])}</div>`:'';
}
const sample=b=>b.it[4]||(b.g.k==='S'?b.it[2]:'');
function answer(b,r,O){
  const as=b.it[1].split('/').map(a=>a==='O'&&b.g.k==='T'?'○':a==='X'&&b.g.k==='T'?'✕':shown(a));
  if(r===undefined)return `<div class="ans">Type an answer first, or skip this one.</div>`;
  const sm=sample(b)?`<div>One possible answer: <span class="big">${rb(sample(b)+'。')}</span></div>`:'';
  const so=O&&O.find(o=>o.k===b.it[1]);if(b.g.k==='S')return `<div class="ans ${r===1?'good':''}"><b>${r===2?'Saved. This one is your own answer, so it isn\'t graded.':r?'You used the pattern.':'The pattern the book asks for is missing.'}</b>${r===1?' Only the pattern is checked, not the whole sentence.':''}${r===0?why(b):''}${sm}</div>`;
  return `<div class="ans ${r?'good':''}">${r?'<b>Correct!</b>':`<b>Answer:</b> <span class="big">${rb(so?so.k+'. '+so.z:as[0])}</span>`}${!O&&as.length>1?`<div>Also fine: <span class="zh">${rb(as.filter(a=>r?!optional(a).some(o=>tidy(o)===tidy(A()[b.id]||'')):a!==as[0]).join('、'))}</span></div>`:''}${why(b)}${sm}</div>`;
}
function report(bx,res){
  const g=bx.filter(b=>res[b.id]!==2),ok=g.filter(b=>res[b.id]===1).length;
  return `<div class="ans ${ok===g.length?'good':''}"><b>${ok} of ${g.length} right</b>${bx.map((b,i)=>res[b.id]===1?'':`<div>${i+1}. ${b.g.k==='S'?'One possible answer: ':''}<span class="big">${rb(b.g.k==='S'?sample(b):shown(b.it[1].split('/')[0]))}</span>${why(b)}</div>`).join('')}</div>`;
}
const fillIn=(z,b)=>{const a=A()[b.id]||'',p=a.split('…');let k=0;const n=(z.match(/\{\}/g)||[]).length;return z.replace(/\{\}/g,()=>n>1?(p[k++]||''):a).replace(/。。$/,'。').replace(/([！？])。$/,'$1')};
function desk(c,one){
  const {t,bx,si}=c,d=$('#desk');if(!t||!bx.length)return d.innerHTML='';
  const rows=one&&!t.O&&bx[0].g.k!=='T'?bx.map((b,i)=>[b,i]).filter(([b])=>marked(b.id)>=1).map(([b,i])=>`<li><b>${i+1}</b><span>${rb(fillIn(t.it[i].lines.filter(l=>/\{\}/.test(l.z)).map(l=>l.z).join(' '),b))}</span></li>`).join(''):'';
  const miss=bx.filter(b=>marked(b.id)===0&&why(b)).at(-1);
  if(!rows&&!miss)return d.innerHTML='';
  const a=ART['L'+S.n]||{};
  d.innerHTML=`<div class="desk"><div>${rows?`<span class="tag">Answers so far</span><ol>${rows}</ol>`:''}</div>${miss?`${art('cheer','')}<div class="note"><div class="lab">Remember</div>${why(miss)}</div>`:''}${art(pick(a.b||['books'],si),'')}</div>`;
}
function pages(on){
  const el=$('#pages');if(!on||el.innerHTML&&on!==true){el.innerHTML='';return}
  const si=S.x[key()]||0,src=SRC[S.v],WW=W[src],L=WW.u[S.n],[p,y]=L.s[si].at,[q,z]=L.s[si].to||(L.s[si+1]?L.s[si+1].at:L.end),out=[];
  for(let k=p;k<=q;k++){const a=k===p?y:WW.top||.075,b=k===q?z:.965;if(b-a>.03&&!(k===q&&k!==p&&z<.16))out.push([k,a,b])}
  el.innerHTML=out.map(([p,a,b])=>`<div class="pg" style="aspect-ratio:1400/${Math.round(1920*(b-a))}"><img src="${IMG(`pages/${src}-${p}.webp`)}" alt="Book page ${p}" style="transform:translateY(${-a*100}%)"></div>`).join('');
}

/* typed answers: pinyin above the box, and boxes that grow */
function over(el){
  const b=el.closest('.bl');if(!b)return;const r=readings(el.value).filter(x=>x!==null);
  b.querySelector('.py').textContent=r.join(' ');b.querySelector('.zy').textContent=r.map(x=>zhuyin(x||'')).join(' ');
  if(el.tagName==='TEXTAREA'){el.style.height='46px';if(el.value)el.style.height=Math.max(46,el.scrollHeight+4)+'px'}
  else el.style.width=Math.max(124,[...el.value].length*27+30)+'px';
}
function fit(){$$('.bl :is(input,textarea)').forEach(over);used()}
function used(){const v=$$('.bl :is(input,textarea)').map(x=>x.value);$$('[data-tile]').forEach(t=>t.classList.toggle('used',v.some(x=>x.includes(t.dataset.tile))))}
function typed(el){
  const id=el.dataset.id;let v=el.value.replace(/\n/g,'');
  if(el.dataset.part!=null){const p=$$(`[data-id="${id}"]`).map(x=>x.value.trim());v=p.some(Boolean)?p.join('…'):''}
  put(id,v);if(!el.matches('.free'))mark(id,null);
}
let last=null;
document.addEventListener('focusin',e=>{if(e.target.matches('.bl :is(input,textarea)'))last=e.target});
document.addEventListener('input',e=>{
  const el=e.target;
  if(el.matches('[data-id]')){typed(el);over(el);used();const n=$('#len');if(n&&el.matches('.free'))n.textContent=cjk(el.value).length;const b=el.closest('.bl');if(b)b.classList.replace('no','idle')||b.classList.replace('ok','idle')}
  if(el.id==='find')words(el.value);
  if(el.dataset.draft)try{localStorage.setItem('workbook3:tw1:para'+S.n,el.value)}catch(x){}
});
document.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&!e.isComposing&&e.target.matches('.bl :is(input,textarea)')){e.preventDefault();const all=$$('.bl :is(input,textarea)'),n=all[all.indexOf(e.target)+1];if(n&&!n.value)n.focus();else{const b=$('[data-check]')||$('[data-next]');b&&b.click()}}
  if(e.key==='Escape')$('#sheet').hidden=true;
});
function check(){
  const si=S.x[key()]||0,c=cur(si),q=S.q[key()+'.'+si]||0,set=c.t&&!c.whole&&c.t.it.length?[c.bx[Math.min(q,c.bx.length-1)]]:c.bx,res={},a=A();
  for(const b of set){const v=(a[b.id]||'').trim();if(!v){if(c.whole||!c.t)res[b.id]=b.g.k==='S'&&!b.it[1]?2:0;continue}const ln=set.length===1&&c.t&&c.t.it[q]&&c.t.it[q].lines.find(l=>(l.z.match(/\{\}/g)||[]).length>1);const j=judge(b,v)||(ln&&b.g.k==='S'&&v.split('…').every(x=>x.trim())?judge(b,fillIn(ln.z,b)):judge(b,v));res[b.id]=j==null?2:j?1:0;mark(b.id,j==null?1:res[b.id])}
  if(!c.t){$('#out').innerHTML=report(c.bx,res);return}
  const top=window.scrollY;exercise();card(cur(si),q,res);window.scrollTo(0,top);
  const out=$('#out');if(out.getBoundingClientRect().bottom>innerHeight)out.scrollIntoView({block:'center'});
  const n=$('[data-next]');n&&n.focus({preventScroll:true});
}
function next(){
  const si=S.x[key()]||0,t=(T[S.n]||{})[S.v+si],q=S.q[key()+'.'+si]||0;
  if(t&&!t.whole&&q<t.it.length-1)S.q[key()+'.'+si]=q+1;
  else if(si<secs().length-1)S.x[key()]=si+1;
  draw();const i=$('.bl :is(input,textarea)');if(i&&!i.value&&matchMedia('(pointer:fine)').matches)i.focus({preventScroll:true});
}
document.addEventListener('click',e=>{
  const t=e.target,b=t.closest('button'),d=b?b.dataset:{};
  if(t.id==='sheet')return $('#sheet').hidden=true;
  if(!b){
    const sn=t.closest('.hid .sen');if(sn)return sn.classList.toggle('shown');
    const c=t.closest('main .c');if(c)openWord(c);return;
  }
  if(d.say!=null)return speak(d.say,b);
  if(d.v&&b.matches('.pill')){S.v=d.v;draw();return scrollTo(0,0)}
  if(d.n){S.n=+d.n;draw();return scrollTo(0,0)}
  if(d.h){S[d.h]=S[d.h]?0:1;save();b.setAttribute('aria-pressed',!!S[d.h]);flags();return $$('.bl :is(input,textarea)').forEach(over)}
  if(d.x!=null){S.x[key()]=+d.x;return draw()}
  if(d.q!=null){S.q[key()+'.'+(S.x[key()]||0)]=+d.q;return draw()}
  if(d.check!=null)return check();
  if(d.next!=null)return next();
  if(d.pages!=null){const on=!$('#pages').innerHTML;pages(on);if(on)$('#pages').scrollIntoView({behavior:'smooth',block:'nearest'});return}
  if(d.again!=null){const si=S.x[key()]||0;exercise();const i=$('.bl :is(input,textarea)');if(i&&!cur(si).whole){i.focus();i.select()}return}
  if(d.clear!=null){const c=cur(S.x[key()]||0);c.bx.forEach(x=>{put(x.id,'');mark(x.id,null)});return draw()}
  if(d.opt){const si=S.x[key()]||0,c=cur(si),q=S.q[key()+'.'+si]||0,id=c.bx[q].id;put(id,A()[id]===d.opt?'':d.opt);mark(id,null);return card(c,q)}
  if(d.ch){put(d.ch,A()[d.ch]===d.val?'':d.val);return $$(`[data-ch="${d.ch}"]`).forEach(x=>x.classList.toggle('sel',A()[d.ch]===x.dataset.val))}
  if(d.tile){
    const all=$$('.bl :is(input,textarea)'),whole=cur(S.x[key()]||0).whole;let el=last&&all.includes(last)?last:null;
    if(!el||whole&&el.value)el=all.find(x=>!x.value)||el||all[0];if(!el)return;
    if(whole&&el.value)el.value='';
    el.value+=d.tile;last=el;typed(el);over(el);used();return;
  }
  if(d.seal){const a=new Set(ls.get('book1:learned',[]));a.has(d.seal)?a.delete(d.seal):a.add(d.seal);ls.set('book1:learned',[...a]);return b.closest('.w').classList.toggle('on',a.has(d.seal))}
  if(d.hide!=null){const on=$('#pbox').classList.toggle('hid');b.setAttribute('aria-pressed',on);$$('.shown').forEach(x=>x.classList.remove('shown'));return}
  if(d.c)return mount(d.c);
  if(b.id==='shut')$('#sheet').hidden=true;
  if(b.id==='play')mount(curC);
  if(b.id==='trace'&&writer){$('#meta').textContent='Draw the strokes in order.';writer.quiz({onComplete:r=>{$('#meta').textContent=r.totalMistakes?r.totalMistakes+' missed strokes. Try it again.':'Every stroke right!'}})}
});

/* ---------- words ---------- */
function words(q){
  const f=(q||'').trim().toLowerCase(),L=new Set(ls.get('book1:learned',[]));
  const hit=w=>(w.h+w.p+plain(w.p).replace(/ /g,'')+w.e+(w.v||'')).toLowerCase().includes(f);
  const html=(f?U:[U[S.n-1]]).map(u=>u.parts.map(p=>{const ws=p.w.filter(w=>!f||hit(w));return ws.length?`<h3 class="part">${f?'Lesson '+u.n+' · ':''}${rb(p.n)}</h3><div class="grid">${ws.map(w=>`<article class="w${L.has(w.h)?' on':''}"><button class="seal" data-seal="${esc(w.h)}" aria-label="Mark as learned">會</button><div class="z">${rb(w.h)}${hear(w.h)}</div>${w.hs&&w.hs!==w.h?`<div class="small">简体 <span class="hs" lang="zh-Hans">${esc(w.hs)}</span></div>`:''}<div class="e">${esc(w.e)}</div><div class="v">${esc(w.v||'')}</div>${w.sh?`<div class="s"><div class="z">${rb(w.sh)}${hear(w.sh)}</div><div class="e">${esc(w.se||'')}</div><div class="v">${esc(w.sv||'')}</div></div>`:''}</article>`).join('')}</div>`:''}).join('')).join('')||'<p class="small">No words match that search.</p>';
  if(q!=null&&$('#wl'))return $('#wl').innerHTML=html;
  $('#main').innerHTML=`<div class="nav"></div><div class="bar"><input id="find" type="search" placeholder="Search all 15 lessons: characters, pinyin, meaning" aria-label="Search words"><span class="small">Tap a character to practise its strokes. Tap ${rb('會')} when you know the word.</span></div><div id="wl">${html}</div>
  <details style="margin-top:32px"><summary class="link">Stroke order rules and 注音 sounds</summary>${RULES.map((r,i)=>`<p>${i+1}. ${esc(r[0])} <span class="zh">${rb(r[1])}</span></p>`).join('')}${SND.map(r=>`<div class="sound">${r.map(x=>`<button data-say="${esc(x[2])}">${esc(x[0])}<small>${esc(x[1])}</small></button>`).join('')}</div>`).join('')}</details>`;
}

/* ---------- paragraphs ---------- */
function para(){
  const P=PARA[S.n],all=P.s.map(s=>s.h).join(''),a=ART['L'+S.n]||{};
  let d='';try{d=localStorage.getItem('workbook3:tw1:para'+S.n)||''}catch(e){}
  $('#main').innerHTML=`<div class="nav"></div><section class="card" id="pbox">${art(pick(a.d||['friends'],1),'deco')}<div class="btns" style="margin-bottom:18px"><button class="btn" data-say="${esc(all)}">Hear the paragraph</button><button class="btn" data-hide aria-pressed="false">Hide the Chinese</button><span class="small">When it's hidden, tap a sentence to show it.</span></div>
  <div class="full"><div class="z">${rb(all)}</div></div><div style="margin-top:20px">${P.s.map(s=>`<div class="sen"><div>${hear(s.h)}</div><div><div class="z">${rb(s.h)}</div><div class="e">${esc(s.e)}</div><div class="v">${esc(s.v)}</div></div></div>`).join('')}</div>
  <div class="ans" style="margin-top:12px"><span class="big">${rb(P.tip)}</span><div class="e">${rb(P.te)}</div><div class="v">${rb(P.tv)}</div></div>
  <p class="small">Your turn: hide the Chinese and write it from the meaning, or change it to your own story.</p><textarea class="free" data-draft="1" aria-label="Your paragraph" spellcheck="false">${esc(d)}</textarea></section>`;
}

/* ---------- practice square ---------- */
let writer=null,curC='';
function openWord(c){
  const raw=x=>x.lastChild.textContent,line=$$('.c',c.closest('.z,.pat,h2,.e,.v,.big,li,.t')||c.parentElement),i=line.indexOf(c),t=line.map(raw).join('');
  let w=raw(c);for(let n=6;n>1;n--)for(let k=Math.max(0,i-n+1);k<=i;k++){const x=t.slice(k,k+n);if(x.length===n&&DICT[x]){w=x;n=0;break}}
  const d=DICT[w];$('#sh').innerHTML=`<div class="z">${rb(w)}${hear(w)}</div>${d?`<div class="e">${esc(d[1])}</div><div class="v">${esc(d[2])}</div>`:''}`;
  $('#ctabs').innerHTML=[...new Set(cjk(w))].map(x=>`<button data-c="${x}">${x}</button>`).join('');
  $('#sheet').hidden=false;mount(raw(c));
}
function mount(x){
  curC=x;$('#writer').innerHTML='';$('#ghost').textContent='';$('#meta').textContent='';writer=null;
  $$('#ctabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.c===x));
  const off=()=>{writer=null;$('#ghost').textContent=x;$('#meta').textContent='Connect to the internet to see the strokes.'};
  if(typeof HanziWriter==='undefined')return off();
  const z=Math.round($('#stage').clientWidth);
  writer=HanziWriter.create($('#writer'),x,{width:z,height:z,padding:z*.05,showCharacter:false,showOutline:true,strokeColor:'#3A3233',outlineColor:'#E6E1DE',radicalColor:'#7A2440',highlightColor:'#7A2440',drawingColor:'#7A2440',drawingWidth:z/13,delayBetweenStrokes:260,
   ...(STROKES[x]?{charDataLoader:()=>STROKES[x]}:{}),onLoadCharDataSuccess:d=>{$('#meta').textContent=d.strokes.length+' strokes';writer.animateCharacter()},onLoadCharDataError:off});
}
draw();
