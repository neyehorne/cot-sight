/* Звіти CFTC (позиції великих гравців): дані з відкритого API, розрахунки й вигляд. */
window.CotView=(()=>{
let root,app,APP,D,DT=[],T=[],LAST=0,PR={},on=false;
const $=(s,r=root)=>r.querySelector(s),$$=(s,r=root)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion:reduce)'),PH=matchMedia('(max-width:600px)');
const IC_={left:'chevron-left',right:'chevron-right',down:'chevron-down',check:'check',max:'maximize-2',x:'x',list:'list',map:'activity',sort:'sliders-horizontal',spark:'star',play:'play',pause:'pause',download:'download',up:'arrow-up',dn:'arrow-down'};
const ic=k=>IC_[k]?UI.icon(IC_[k]):'';
/* значок інструмента чи пари */
const ICO={GBP:'GBPUSD',EUR:'EURUSD',JPY:'USDJPY',CHF:'USDCHF',AUD:'AUDUSD',CAD:'USDCAD',NZD:'NZDUSD',DX:'DXY',ES:'US500',NQ:'NAS100',YM:'US30',XAU:'XAUUSD',XAG:'XAGUSD',CL:'USOIL',BTC:'BTCUSD',ETH:'ETHUSD'};
const pico=k=>APP.pairIco(ICO[k]||k);
/* n назва, a знахідний, g родовий, c розділ, sub, code контракт CFTC, q котирування, inv: котирування йде проти ф'ючерса */
const I={
GBP:{n:'Фунт',a:'фунт',g:'фунта',c:'cur',x:'CME',code:'096742',q:'GBPUSD'},EUR:{n:'Євро',a:'євро',g:'євро',c:'cur',x:'CME',code:'099741',q:'EURUSD'},
JPY:{n:'Єна',a:'єну',g:'єни',c:'cur',x:'CME',code:'097741',q:'USDJPY',inv:1},CHF:{n:'Франк',a:'франк',g:'франка',c:'cur',x:'CME',code:'092741',q:'USDCHF',inv:1},
AUD:{n:'Австралійський долар',s:'AUD',a:'австралійський долар',g:'австралійського долара',c:'cur',x:'CME',code:'232741',q:'AUDUSD'},CAD:{n:'Канадський долар',s:'CAD',a:'канадський долар',g:'канадського долара',c:'cur',x:'CME',code:'090741',q:'USDCAD',inv:1},
NZD:{n:'Новозеландський долар',s:'NZD',a:'новозеландський долар',g:'новозеландського долара',c:'cur',x:'CME',code:'112741',q:'NZDUSD'},DX:{n:'Індекс долара',s:'DXY',a:'індекс долара',g:'індексу долара',c:'cur',x:'ICE',code:'098662',q:'DXY'},
ES:{n:'S&P 500',a:'S&P 500',g:'S&P 500',c:'idx',x:'CME',code:'13874A',q:'S&P 500'},NQ:{n:'Nasdaq 100',s:'Nasdaq',a:'Nasdaq 100',g:'Nasdaq 100',c:'idx',x:'CME',code:'209742',q:'NAS100'},YM:{n:'Dow Jones',s:'Dow',a:'Dow Jones',g:'Dow Jones',c:'idx',x:'CBOT',code:'124603',q:'US30'},
XAU:{n:'Золото',a:'золото',g:'золота',c:'com',x:'COMEX',code:'088691',q:'XAUUSD'},XAG:{n:'Срібло',a:'срібло',g:'срібла',c:'com',x:'COMEX',code:'084691',q:'XAGUSD'},CL:{n:'Нафта WTI',s:'Нафта',a:'нафту',g:'нафти',c:'com',x:'NYMEX',code:'067651',q:'WTI'},
BTC:{n:'Біткоїн',a:'біткоїн',g:'біткоїна',c:'cry',x:'CME',code:'133741',q:'BTCUSD'},ETH:{n:'Ефір',a:'ефір',g:'ефіру',c:'cry',x:'CME',code:'146021',q:'ETHUSD'}};
/* пари: [базовий контракт, знак] або крос [база, котирувана] */
const CUR=['GBP','EUR','AUD','NZD','JPY','CHF','CAD'];
const SINGLE={GBPUSD:['GBP',1],EURUSD:['EUR',1],AUDUSD:['AUD',1],NZDUSD:['NZD',1],USDJPY:['JPY',-1],USDCHF:['CHF',-1],USDCAD:['CAD',-1],DXY:['DX',1],XAUUSD:['XAU',1],XAGUSD:['XAG',1],
NAS100:['NQ',1],US100:['NQ',1],USTEC:['NQ',1],NQ:['NQ',1],US30:['YM',1],DJ30:['YM',1],US500:['ES',1],SPX500:['ES',1],SP500:['ES',1],ES:['ES',1],USOIL:['CL',1],WTI:['CL',1],BTCUSD:['BTC',1],BTCUSDT:['BTC',1],ETHUSD:['ETH',1],ETHUSDT:['ETH',1],GOLD:['XAU',1]};
const DEF_PAIRS=['EURUSD','GBPUSD','USDJPY','XAUUSD','NAS100','US30'];
const norm=p=>String(p||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const prOf=p=>{if(SINGLE[p])return SINGLE[p];const a=p.slice(0,3),b=p.slice(3);return p.length===6&&a!==b&&CUR.includes(a)&&CUR.includes(b)?[a,b]:null};
/* «Мої пари»: людина обирає сама; одна пара на інструмент */
const CHOICE=['EURUSD','GBPUSD','USDJPY','USDCHF','AUDUSD','USDCAD','NZDUSD','DXY','GBPJPY','EURJPY','EURGBP','AUDJPY','XAUUSD','XAGUSD','USOIL','NAS100','US30','US500','BTCUSD','ETHUSD'];
const own=()=>{try{const a=JSON.parse(localStorage.getItem('cot-pairs'));if(Array.isArray(a)&&a.length)return a.filter(p=>CHOICE.includes(p))}catch(_){}return DEF_PAIRS};
function myPairs(){const out={},seen=new Set();for(const raw of own()){const v=prOf(raw);if(!v)continue;const key=String(v);if(seen.has(key))continue;seen.add(key);out[raw]=v}
if(!Object.keys(out).length)for(const p of DEF_PAIRS)out[p]=prOf(p);return out}
const isX=k=>typeof PR[k]?.[1]==='string';
/* назви груп лишаємо як у звітах CFTC: f фінансові ф'ючерси, c товари */
const GN={f:['Dealer','Asset Manager','Leveraged Funds','Other Reportables','Non-Reportable'],c:['Producer/Merchant','Swap Dealers','Managed Money','Other Reportables','Non-Reportable']};
const GM=[[2,'Хедж-фонди й керовані фонди, заробляють на русі ціни'],[0,'Банки, виробники й покупці товару, часто навпроти фондів'],[1,'Інвестиційні фонди, у товарах своп-дилери'],[3,'Великі учасники поза іншими групами'],[4,'Дрібні учасники, нижчі за поріг звітності']];
const DAY=864e5;
const MO=['січ','лют','бер','кві','тра','чер','лип','сер','вер','жов','лис','гру'],WD=['нд','пн','вт','ср','чт','пт','сб'];
const dd=(t,y)=>{const d=new Date(t);return d.getUTCDate()+' '+MO[d.getUTCMonth()]+(y?' '+d.getUTCFullYear():'')},wd=t=>WD[new Date(t).getUTCDay()]+' '+dd(t);
const K=v=>{const a=Math.abs(v);return a>=1e6?(a/1e6).toFixed(2)+'M':a>=1e5?Math.round(a/1e3)+'K':a>=1e3?(a/1e3).toFixed(1)+'K':String(Math.round(a))};
const sg=(v,f=K)=>{const s=f(Math.abs(v));return(/^0(\.0+)?[%R]?$/.test(s)?'':v<0?'−':'+')+s},nk=v=>(v<0?'−':'')+K(v),n0=v=>Math.round(v),r1=v=>v.toFixed(1)+'R',pf=(v,k)=>v>=1e4?Math.round(v).toLocaleString('uk'):v>=100?v.toFixed(k==='GBPJPY'||k==='JPY'?2:1):v>=10?v.toFixed(2):v.toFixed(4);
const pl=(n,a,b,c)=>{const x=n%100,y=n%10;return n+' '+(x>10&&x<20||y>4||!y?c:y===1?a:b)};
/* ── розрахунки ── */
let cache={};const memo=(k,f)=>cache[k]??(cache[k]=f());
const net=(k,g)=>memo('n'+k+g,()=>D.ins[k].g[g][0].map((v,i)=>v-D.ins[k].g[g][1][i]));
/* місце в діапазоні за 3 роки: частка звітів, де чиста позиція була нижчою */
const pct=(k,g)=>memo('p'+k+g,()=>{const a=net(k,g);return a.map((v,i)=>{let j=i,c=0,m=0;while(--j>=0&&T[i]-T[j]<=1096*DAY){m++;if(a[j]<v)c++}return m<20?null:c/m*100})});
/* перекос пари −100…+100: крос = база мінус котирувана */
const bias=(p,g)=>memo('b'+p+g,()=>{const[a,b]=PR[p],A=pct(a,g);if(isX(p)){const B=pct(b,g);return A.map((v,i)=>v==null?null:v-B[i])}return A.map(v=>v==null?null:b*(2*v-100))});
/* звіти виходять двічі на тиждень, тому зміну рахуємо за 7 днів, а не від попереднього звіту */
const back=(i,days)=>{let j=i;while(j>0&&(T[i]-T[j])/DAY<days-1)j--;return j};
const chg=(a,i,d=7)=>a[i]-a[back(i,d)];
const price=()=>null;
/* Z-score: (зараз − середнє за 3 роки) / стандартне відхилення; індекс: місце між мінімумом і максимумом за 26 тижнів */
const zs=a=>a.map((v,i)=>{if(v==null)return null;let n=0,s=0,q=0;for(let j=i;j>=0&&T[i]-T[j]<=1096*DAY;j--)if(a[j]!=null){n++;s+=a[j];q+=a[j]*a[j]}const m=s/n,d=Math.sqrt((q-n*m*m)/(n-1));return n<20||!d?null:(v-m)/d}),
ix26=a=>a.map((v,i)=>{if(v==null)return null;let lo=v,hi=v,n=0;for(let j=i;j>=0&&T[i]-T[j]<=183*DAY;j--)if(a[j]!=null){n++;lo=Math.min(lo,a[j]);hi=Math.max(hi,a[j])}return n<8||hi===lo?null:(v-lo)/(hi-lo)*100});
const ser=(k,g)=>isX(k)?bias(k,g):net(k,g),Z=(k,g)=>memo('z'+k+g,()=>zs(ser(k,g))),X6=(k,g)=>memo('i'+k+g,()=>ix26(ser(k,g)));
const zf=v=>v==null?'—':sg(v,x=>x.toFixed(2)),qnt=(a,i,f)=>{const w=[];for(let j=i;j>=0&&T[i]-T[j]<=1096*DAY;j--)w.push(a[j]);w.sort((x,y)=>x-y);return w[Math.round(f*(w.length-1))]};
const rk=(k,g,q)=>memo('r'+k+g+q,()=>{const a=D.ins[k].g[g][q];return a.map((v,i)=>{let c=0,m=0;for(let j=i-1;j>=0&&T[i]-T[j]<=1096*DAY;j--){m++;if(a[j]<v)c++}return m<20?null:c/m*100})});
/* [багато лонгів, багато шортів]; для USDJPY сторони навпаки, для кроса дивимось на сильний перекос */
const heavy=(k,g,n=LAST)=>{if(isX(k)){const b=bias(k,g)[n];return[b>=70,b<=-70]}const p=PR[k],c=p?p[0]:k,h=[rk(c,g,0)[n]>=90,rk(c,g,1)[n]>=90];return p&&p[1]<0?h.reverse():h},hc=h=>h[0]||h[1]?`ct-hl${h[0]?' L':''}${h[1]?' H':''}`:'',ht=h=>(h[0]?'<span class="ct-tl">багато лонгів</span>':'')+(h[1]?'<span class="ct-th">багато шортів</span>':'');
const streak=(k,g)=>{const a=ser(k,g);let i=LAST,n=0;const d=Math.sign(chg(a,i));while(i>8&&d&&a[back(i,7)]!=null&&Math.sign(chg(a,i))===d){n++;i=back(i,7)}return[n,d]};
/* ── стан ── */
const LS={get:k=>{try{return localStorage.getItem(k)}catch(_){}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}}};
let S;const state=()=>({home:LS.get('cot-view')==='data'?'data':'ai',dt:'o',nw:false,lv:LS.get('cot-level')==='pro'?'pro':'easy',gd:!LS.get('cot-guide'),m:'p',tb:'s',fs:false,tab:'my',g:2,sort:'x',view:'list',ch:['bars','rope'].includes(LS.get('cot-chart'))?LS.get('cot-chart'):'wave',det:null,dv:'o',cat:'all',slide:0,dir:false,at:null,met:null,rng:52,all:null,rows:52,tr:true});let listY=0,fsY=0;
const TABS=[['my','Мої пари'],['all','Усі'],['cur','Валюти'],['idx','Індекси'],['com','Товари'],['cry','Крипто']];
const SORTS=[['x','Спочатку крайні'],['c','Найбільша зміна'],['z','Найбільший Z-score'],['n','За назвою'],['v','Найбільше значення']];
const th=(k,t,c='')=>`<button type="button" class="ct-th_ ${c}" data-sort="${k}" aria-pressed="${S.sort===k}"><span>${t}</span>${S.sort===k?ic(S.dir?'up':'dn'):''}</button>`;
const gname=(k,g=S.g)=>GN[D.ins[k].rep][g],gl=g=>{const t=S.det?(isX(S.det)?'f':D.ins[S.det].rep):S.tab==='com'?'c':S.tab==='my'||S.tab==='all'?'':'f',a=GN.f[g],b=GN.c[g];return t?GN[t][g]:a===b?a:a+' / '+b},gsel=()=>gl(S.g);
const items=()=>{const g=S.g,my=S.tab==='my';const l=my?Object.keys(PR).map(p=>{const b=bias(p,g),j=back(LAST,28);return{k:p,my,n:p,sub:isX(p)?I[PR[p][0]].a+' проти '+I[PR[p][1]].g:PR[p][1]<0?"ф'ючерс на "+I[PR[p][0]].a+', навпаки':I[PR[p][0]].n,v:b[LAST],p:(b[LAST]+100)/2,q:(b[j]+100)/2,c:chg(b,LAST),s:b,z:isX(p)?Z(p,g)[LAST]:PR[p][1]*Z(PR[p][0],g)[LAST],i:isX(p)?X6(p,g)[LAST]:PR[p][1]>0?X6(PR[p][0],g)[LAST]:100-X6(PR[p][0],g)[LAST]}}):
Object.keys(I).filter(k=>S.tab==='all'||I[k].c===S.tab).map(k=>{const a=net(k,g),p=pct(k,g);return{k,n:I[k].n,sub:I[k].x+' · '+I[k].q,v:a[LAST],p:p[LAST],q:p[back(LAST,28)],c:chg(a,LAST),cr:chg(a,LAST)/D.ins[k].oi[LAST],s:a,z:Z(k,g)[LAST],i:X6(k,g)[LAST],o:a[LAST]/D.ins[k].oi[LAST]*100}});
const sorted=S.sort==='v'?l.sort((a,b)=>b.v-a.v):S.sort==='n'?l.sort((a,b)=>a.n.localeCompare(b.n,'uk')):S.sort==='z'?l.sort((a,b)=>Math.abs(b.z)-Math.abs(a.z)):S.sort==='c'?l.sort((a,b)=>Math.abs(b.cr??b.c)-Math.abs(a.cr??a.c)):l.sort((a,b)=>Math.abs(b.p-50)-Math.abs(a.p-50));return S.dir?sorted.reverse():sorted};
const word=p=>p>=90?'майже максимум за 3 роки':p<=10?'майже мінімум за 3 роки':p>=65?'вище звичного':p<=35?'нижче звичного':'звичний рівень';
const than=(p,b)=>{const u=p>=50,v=n0(u?p:100-p);return v>=100?`${u?'найвища':'найнижча'} за 3 роки`:`${u?'вища':'нижча'}, ніж у ${b?`<b>${v}%</b>`:v+'%'} звітів за 3 роки`};
const bw=(k,b)=>{const a=Math.abs(b);if(a<20)return'звичний рівень';return(a>=70?'набагато ':'')+(b>0?'вище звичного':'нижче звичного')};
/* лінія з нулем: зелене вище нуля, червоне нижче */
let uid=0;
const spark=(a,n=56,h=34,zero=true)=>{const y=a.slice(-n),W=200,lo=Math.min(...y,zero?0:1/0),hi=Math.max(...y,zero?0:-1/0),m=3,Y=v=>m+(hi-v)/((hi-lo)||1)*(h-2*m),X=i=>i/(y.length-1)*W,d=y.map((v,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)).join(''),z=Y(0).toFixed(1),u='q'+uid++;
return`<svg class="ct-s" viewBox="0 0 ${W} ${h}" preserveAspectRatio="none" aria-hidden="true"><clipPath id="${u}a"><path d="M0 0H${W}V${z}H0z"/></clipPath><clipPath id="${u}b"><path d="M0 ${z}H${W}V${h}H0z"/></clipPath>${[['a','--up'],['b','--dn']].map(([c,v])=>`<g clip-path="url(#${u}${c})"><path d="${d}L${W} ${z}L0 ${z}z" fill="var(${v})" opacity=".16"/><path d="${d}" fill="none" stroke="var(${v})" stroke-width="1.6" vector-effect="non-scaling-stroke"/></g>`).join('')}<path d="M0 ${z}H${W}" stroke="var(--flat)" stroke-width="1" vector-effect="non-scaling-stroke" opacity=".6"/></svg>`};
const track=(x)=>`<div class="ct-tk${x.my?' z':''}" role="img" aria-label="${x.my?'Перекос '+sg(x.v,n0):'Вище, ніж '+n0(x.p)+'% звітів за 3 роки'}"><i class="g" data-m="${x.k}g" style="--p:${x.q.toFixed(1)}"></i><i data-m="${x.k}" style="--p:${x.p.toFixed(1)}"></i></div>`;
/* позначки їдуть з того місця, де стоять зараз; рухається лише transform */
function glide(paint){const o={};$$('.ct-tk i').forEach(e=>o[e.dataset.m]=new DOMMatrix(getComputedStyle(e).transform).e/(e.offsetWidth||1)*100);paint();if(RM.matches)return;$$('.ct-tk i').forEach(e=>{const a=o[e.dataset.m],b=+e.style.getPropertyValue('--p');if(a!=null&&Math.abs(a-b)>.4)e.animate([{transform:`translateX(${a}%)`},{transform:`translateX(${b}%)`}],APP.tSpring(1,320))})}
/* ── висновки ── */
/* головне за тиждень: що змінилося за 7 днів у спекулянтів; твої пари першими. Рахує код, не ШІ */
const mine=k=>Object.keys(PR).filter(p=>!isX(p)&&PR[p][0]===k)[0];
const news=()=>memo('news',()=>{const g=2,j=back(LAST,7),o=[];for(const k of Object.keys(I)){const a=net(k,g),p=pct(k,g),h=heavy(k,g),w=heavy(k,g,j),dp=p[LAST]-p[j];let e;
if(Math.sign(a[LAST])!==Math.sign(a[j]))e={t:`Перейшли з ${a[j]>0?'лонгу':'шорту'} в ${a[LAST]>0?'лонг':'шорт'}`,s:100,c:a[LAST]>0?'L':'H'};
else if(h[1]&&!w[1])e={t:'Стало незвично багато шортів',s:90,c:'H'};else if(h[0]&&!w[0])e={t:'Стало незвично багато лонгів',s:90,c:'L'};
else if(w[1]&&!h[1])e={t:'Шортів уже не так багато',s:60,c:''};else if(w[0]&&!h[0])e={t:'Лонгів уже не так багато',s:60,c:''};
else if(Math.abs(dp)>=15)e={t:`Позиція різко ${dp>0?'зросла':'впала'}: процентиль ${n0(p[j])} → ${n0(p[LAST])}`,s:Math.abs(dp),c:dp>0?'L':'H'};
if(!e){const r=chg(a,LAST)/D.ins[k].oi[LAST]*100;if(Math.abs(r)>=5)e={t:`Великий рух: ${r>0?'куплено':'продано'} ${Math.abs(r).toFixed(1)}% усіх контрактів`,s:Math.abs(r)*2,c:r>0?'L':'H'}}
if(e)o.push({...e,k,m:mine(k),d:chg(a,LAST),v:a[LAST]})}return o.sort((a,b)=>!a.m-!b.m||b.s-a.s)});
const tone=c=>c==='L'?'ct-tl':c==='H'?'ct-th':'mu';
const newsCard=()=>{const l=news(),v=S.nw?l:l.slice(0,3),j=back(LAST,7);return`<div class="nw" id="anchor"><div class="nwh"><h2>Головне за тиждень</h2><span class="mu">Leveraged Funds і Managed Money, за 7 днів</span></div>${l.length?`<div class="ct-nws${S.nw?' all':''}">${v.map(e=>{const a=net(e.k,2);return`<button type="button" class="ct-nc ${e.c}" data-go="${e.k}"><span class="ct-top">${pico(e.m||e.k)}<b>${I[e.k].n}</b>${e.m?`<span class="tag">${e.m}</span>`:''}</span><span class="ct-ncv"><b data-count="${e.d}" class="${e.d>0?'pos':e.d<0?'neg':''}">${sg(e.d)}</b><small>контрактів за 7 днів</small></span><span class="ct-nct">${e.t}</span><span class="ct-ncs">${spark(a,26,44)}</span><span class="ct-ncf"><span>чиста за пів року</span><span>${nk(a[j])} → <b>${nk(a[LAST])}</b></span></span></button>`}).join('')}</div>`:'<p class="mu">Цього тижня без помітних змін.</p>'}${l.length>3?`<button type="button" class="nwm" id="nwm" aria-expanded="${S.nw}">${S.nw?'Згорнути':'Ще '+pl(l.length-3,'зміна','зміни','змін')}${ic('down')}</button>`:''}</div>`};
const top2=v=>`<div class="top2" id="sw" role="group" aria-label="Що показати">${[['ai',ic('spark')+'AI Sight'],['data','Дані']].map(([k,t])=>`<button type="button" data-top="${k}" aria-pressed="${k===v}">${t}</button>`).join('')}</div>`;
/* ── AI Sight: бульбашки (фізика з bubbles.js), шкала й картки. Усе рахує код, ШІ ще не підключено ── */
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const short=k=>I[k].s||I[k].n;
const side=p=>p>=65?1:p<=35?-1:0;
const tag=`<span class="ct-tagx">Рахує код сторінки, ШІ ще не підключено</span>`;
const CATS=[['all','Усі'],['cur','Валюти'],['idx','Індекси'],['com','Товари'],['cry','Крипто']];
/* пузирі: по одному екземпляру на головну й на інструмент; вузол переживає перемальовування сторінки */
const BUB={};
function bubSrc(slot){
if(slot==='home'){const g=2;return{ts:[],title:'',all:Object.keys(I).filter(k=>S.cat==='all'||I[k].c===S.cat).map(k=>{const a=net(k,g),p=pct(k,g)[LAST],h=heavy(k,g);return{key:k,name:short(k),ico:pico(mine(k)||k),val:n0(p),g:side(p),wt:.12+Math.abs(p-50)/50,sub:p>=50?'лонги сильні':'шорти сильні',tag:h[1]&&side(p)<0?'багато шортів':h[0]&&side(p)>0?'багато лонгів':'',rows:[['чиста',nk(a[LAST])],['7 днів',sg(chg(a,LAST))]],line:a.slice(-52),go:{label:'Відкрити'}}})}}
const k=S.det,n=S.at??LAST,x=isX(k);if(!k)return{ts:[],title:'',all:[]};
return{ts:[],title:'',all:[2,1,0,3,4].map(g=>{const name=(x?GN.f[g]:gname(k,g)).split('/')[0];
if(x){const[a,b]=PR[k],v=bias(k,g)[n]??0;return{key:k+g,gi:g,name,val:sg(v,n0),g:Math.abs(v)<10?0:Math.sign(v),wt:.1+Math.abs(v)/100,sub:'перекос',rows:[[a,n0(pct(a,g)[n]??50)],[b,n0(pct(b,g)[n]??50)]],line:bias(k,g).slice(Math.max(0,n-51),n+1).map(q=>q??0),go:{label:'Дані групи'}}}
const d=D.ins[k],a=net(k,g),v=a[n]/d.oi[n]*100;return{key:k+g,gi:g,name,val:sg(v,q=>q.toFixed(0)+'%'),g:Math.abs(v)<1?0:Math.sign(v),wt:.05+Math.abs(v)/50,sub:'чиста '+nk(a[n]),rows:[['лонги',K(d.g[g][0][n])],['шорти',K(d.g[g][1][n])]],line:a.slice(Math.max(0,n-51),n+1),go:{label:'Дані групи'}}})}}
function bubGo(slot,i){if(slot==='home'){go(i.key);return}S.g=i.gi;S.home='data';S.dv='o';LS.set('cot-view','data');draw_();scrollTo(0,0)}
function bubMake(slot,host){if(!window.CotBubbles)return null;const node=document.createElement('div');node.className='ct-bub';host.append(node);/* кольори читаються лише з вузла в документі */const els={};
const el=name=>name==='pg1'?node:els[name]??(els[name]=node.querySelector(`[data-x="${name}"]`));
const api=window.CotBubbles.init({el,root:node,api:{esc},calm:()=>RM.matches,emptyText:()=>'Немає даних.',source:()=>bubSrc(slot),onGo:i=>bubGo(slot,i)});
return{node,api}}
/* після кожного перемальовування: повернути пузирі на місце, запустити появу й шкалу */
let seen='';
function mountAi(){if($('.ct-deck')){dStop&&dStop();dStop=null;dPaint(S.slide);dMark()}for(const k in BUB)if(BUB[k]&&!BUB[k].node.isConnected)BUB[k].api.vis(false);
const slot=$('[data-bub]');if(slot){const s=slot.dataset.bub,b=BUB[s]||(BUB[s]=bubMake(s,slot));if(b){slot.append(b.node);b.api.vis(true);b.api.show()}}
gauge(true);const key=slot||$('.ct-ai')?String(S.det):'';if(key&&key!==seen)enter();seen=key}
/* поява карток по черзі, на пружині */
function enter(){if(RM.matches)return;
$$('[data-count]').forEach((e,i)=>{const v=+e.dataset.count;setTimeout(()=>APP.spring(0,1000,0,1,120,x=>e.textContent=sg(v*Math.min(1,x/1000)),null,()=>e.textContent=sg(v),-Infinity),i*55)});$$('[data-in]').forEach((e,i)=>{e.style.opacity=0;setTimeout(()=>APP.spring(0,1000,0,.78,230,x=>{const v=x/1000;e.style.opacity=Math.min(1,Math.max(0,v*1.4));e.style.transform=`translateY(${((1-v)*22).toFixed(2)}px)`},null,()=>{e.style.opacity='';e.style.transform=''},-Infinity),i*55)});
$$('[data-grow]').forEach((e,i)=>{e.style.transform='scaleX(0)';setTimeout(()=>APP.spring(0,1000,0,.62,200,x=>e.style.transform=`scaleX(${(x/1000).toFixed(4)})`,null,()=>e.style.transform='',-Infinity),180+i*45)})}
function sight(){const g=2,o=S.g;S.g=g;const l=news(),my=Object.keys(PR).map(p=>{const k=isX(p)?null:PR[p][0];let t,v,pos,chip='',cl='';if(isX(p)){v=bias(p,g)[LAST];const[x1,x2]=PR[p];pos=(v+100)/2;t=Math.abs(v)<20?`Помітного перекосу між ${x1} і ${x2} зараз немає.`:`Перекос на користь ${v>0?x1:x2}. За тиждень ${sg(chg(bias(p,g),LAST),n0)}.`;chip=sg(v,n0)}else{const a=net(k,g),q=pct(k,g)[LAST],h=heavy(k,g),c=chg(a,LAST);pos=q;t=`${gname(k,g)} у ${a[LAST]>=0?'лонгу':'шорті'} (${nk(a[LAST])}), за 7 днів ${sg(c)}. ${h[1]?'Шортів незвично багато.':h[0]?'Лонгів незвично багато.':q>=90?'Позиція біля максимуму за 3 роки.':q<=10?'Позиція біля мінімуму за 3 роки.':'Нічого крайнього.'}${PR[p][1]<0?` Це ф'ючерс на ${I[k].a}, тому для ${p} сторони навпаки.`:''}`;chip=n0(q);cl=hc(h)}
return`<button type="button" class="ct-card ct-my ${cl}" data-go="${p}" data-in><span class="ct-top">${pico(p)}<b>${p}</b><em class="${side(pos)>0?'up':side(pos)<0?'dn':''}">${chip}</em></span><span class="ct-mini" aria-hidden="true"><i data-grow style="width:${Math.abs(pos-50).toFixed(1)}%;${pos>=50?'left:50%;transform-origin:left':'right:50%;transform-origin:right'};background:var(${pos>=50?'--up':'--dn'})"></i></span><span class="ct-t">${t}</span>${tracker(p,26)}</button>`}).join('');S.g=o;
const list=(h,title,cl)=>{const ks=Object.keys(I).filter(k=>heavy(k,g)[h]);return`<div class="ct-card ct-ex" data-in><h3 class="${cl}">${title}</h3><div class="ct-chips">${ks.map(k=>`<button type="button" class="ch2 ${h?'H':'L'}" data-go="${k}">${pico(mine(k)||k)}<b>${short(k)}</b></button>`).join('')||'<span class="mu">Ніде</span>'}</div></div>`};
return`<div class="ct-ai"><div class="ct-aih" data-in><div><h2>Карта ринку на ${wd(T[LAST])}</h2><p class="mu">Число це процентиль за 3 роки. Зелені: лонгів більше звичного. Червоні: шортів. Штовхни чи потягни бульбашку: однакові кольори злипаються.</p></div>${tag}</div>
<div class="ct-aig"><div class="ct-card ct-stage" data-in>${segm(CATS,S.cat,'cat')}<div data-bub="home"></div></div><div class="ct-aiside">${list(0,'Незвично багато лонгів','pos')}${list(1,'Незвично багато шортів','neg')}<div class="ct-card ct-ex" data-in><h3>За тиждень</h3><p>Помітні зміни є в <b>${l.length}</b> інструментах із ${Object.keys(I).length}. Вони зібрані вгорі сторінки.</p></div></div></div>
<div class="ct-h" data-in><h3>Мої пари</h3>${pickBtn()}</div><div class="ct-mys">${my}</div><p class="mu ct-nt">AI Sight пояснює звіт. Він не радить купувати чи продавати й не враховує новини.</p></div>`}
/* смужка: на головній головні зміни, на сторінці інструмента його стан і перемикач */
let io,dk=0,dkOn=false,dkStop;
/* нижній край шапки, разом із відступом плаваючої шапки на комп'ютері */
const headH=()=>{const h=document.querySelector('header.top');return h?h.offsetHeight+(parseFloat(getComputedStyle(h).top)||0):56};
function dkPaint(x){const d=$('#dock');dk=x;d.style.opacity=Math.max(0,Math.min(1,x));d.style.transform=`translateY(${((x-1)*8).toFixed(2)}px)`}
function dockTo(v){if(v===dkOn)return;dkOn=v;const d=$('#dock');dkStop&&dkStop();dkStop=null;if(v)d.style.visibility='visible';const end=()=>{dkStop=null;dkPaint(v?1:0);if(!v)d.style.visibility='hidden'};
if(RM.matches){end();return}dkStop=APP.spring(dk*1000,v?1000:0,0,1,420,x=>dkPaint(x/1000),null,end,-Infinity)}
function dock(){const d=$('#dock'),k=S.det;io?.disconnect();root.style.setProperty('--ct-head',headH()+'px');
if(!k)d.innerHTML=`<div class="sc2">${news().map(e=>`<button type="button" class="ch2 ${e.c}" data-go="${e.k}">${pico(e.m||e.k)}<span><b>${e.m||I[e.k].s||I[e.k].n}</b> <span class="${tone(e.c)}">${sg(e.d)}</span></span></button>`).join('')}</div>`;
else{const x=isX(k),g=S.dv==='a'?2:S.g,o=S.g;S.g=g;const h=heavy(k,g);d.innerHTML=`<div class="ds">${pico(k)}<div><b>${x?k:I[k].s||I[k].n} · ${x?sg(bias(k,g)[LAST],n0):nk(net(k,g)[LAST])}</b><span>${sg(chg(ser(k,g),LAST),x?n0:K)} за 7 днів<span class="x2">${x?'':' · процентиль '+n0(pct(k,g)[LAST])}${h[1]?' · багато шортів':h[0]?' · багато лонгів':''}</span></span></div></div><div class="ct-seg">${[['ai','AI Sight'],['data','Дані']].map(([v,t])=>`<button type="button" data-top="${v}" aria-pressed="${(v==='ai')===(S.dv==='a')}">${t}</button>`).join('')}</div>`;S.g=o}
const el=$('#anchor');if(el){const hh=headH();io=new IntersectionObserver(([en])=>dockTo(!en.isIntersecting&&en.boundingClientRect.top<hh&&!S.fs),{rootMargin:`-${hh}px 0px 0px 0px`});io.observe(el)}else dockTo(false)}
/* ── рівень і пояснення ── */
/* наступна публікація: середа й п'ятниця, 15:30 за Нью-Йорком (свята CFTC тут не враховано, крім 25.12 і 1.01) */
const nxt=()=>{const f=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'short',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',hourCycle:'h23'});const now=Date.now();
for(let d=0;d<12;d++)for(const h of[19,20]){const t=new Date(now+d*DAY);t.setUTCHours(h,30,0,0);if(+t<=now)continue;const p=Object.fromEntries(f.formatToParts(t).map(x=>[x.type,x.value]));
if((p.weekday==='Wed'||p.weekday==='Fri')&&+p.hour===15&&!(p.month==='12'&&p.day==='25')&&!(p.month==='1'&&p.day==='1'))return`${WD[t.getDay()]} ${t.getDate()} ${MO[t.getMonth()]}, ${String(t.getHours()).padStart(2,'0')}:${String(t.getMinutes()).padStart(2,'0')}`}return'за розкладом CFTC'};
const lvl=()=>`<div class="hr"><div class="ct-seg lv" role="group" aria-label="Рівень подачі">${[['easy','Просто'],['pro','Профі']].map(([k,l])=>`<button type="button" data-lv="${k}" aria-pressed="${k===S.lv}">${l}</button>`).join('')}</div><p class="mu" style="font-size:13px">${S.lv==='pro'?'Щільно: усі метрики одразу, без пояснень':'З поясненнями до кожного числа'}</p><button type="button" class="ct-fb ct-gsb" id="gsb" aria-haspopup="dialog">Як це читати</button></div>`;
/* назва, просте пояснення, формула */
const MX={p:['Процентиль','Показує, скільки звітів за 3 роки мали нижчу позицію. 94 означає, що вище було лише у 6 зі 100. Від 90 і до 10 вважаємо крайнім.','Частка звітів за останні 3 роки з чистою позицією, нижчою за поточну.'],
z:['Z-score','Показує, наскільки позиція далеко від середньої. Від −1 до +1 звично, за межами ±2 буває рідко.','(чиста позиція − середнє за 3 роки) / стандартне відхилення за 3 роки.'],
i:['Індекс за 26 тижнів','0 це найнижча позиція за пів року, 100 найвища. Реагує швидше за процентиль, тому перший показує свіжий розворот.','(зараз − мінімум) / (максимум − мінімум) за 26 тижнів, у відсотках. Відомий також як COT index або WCI.'],
o:['Частка від усіх контрактів','Чиста позиція у відсотках від усіх відкритих контрактів. Дає порівняти великий ринок із малим.','(лонги − шорти) / open interest.'],
d:['Розходження з іншим боком','Наскільки дві групи, які зазвичай торгують одна проти одної, стоять по різні боки. Від 50 різниця вже велика.','Процентиль вибраної групи мінус процентиль протилежної групи.'],
s:['Рух поспіль','Скільки тижнів поспіль позиція йде в один бік. Довга серія означає стійкий потік, а не разову зміну.','Кількість кроків по 7 днів з однаковим знаком зміни.'],
b:['Перекос','Порівнює дві валюти: наскільки вибрана група тепліша до першої, ніж до другої, відносно звичного.','Процентиль базової валюти мінус процентиль котируваної.']};
const qb=m=>`<button type="button" class="q" data-q="${m}" aria-label="Що таке: ${MX[m][0]}">?</button>`;
const mets=k=>{const g=S.g,x=isX(k),z=Z(k,g)[LAST],i=X6(k,g)[LAST],[n,d]=streak(k,g),o=[];const add=(m,v,w,t)=>o.push(`<div><div class="l">${MX[m][0]}${qb(m)}</div><div class="n"><b>${v}</b><span>${w}</span></div>${t==null?'':`<div class="ct-tk${m==='z'||m==='d'||m==='b'?' z':''}" aria-hidden="true"><i style="--p:${Math.max(0,Math.min(100,t)).toFixed(1)}"></i></div>`}<p class="ex">${MX[m][1]}</p></div>`);
const zw=Math.abs(z)<1?'звично':(Math.abs(z)<2?'помітно ':'рідкісно ')+(z>0?'високо':'низько'),iw=i>=90?'біля максимуму':i<=10?'біля мінімуму':i>=50?'ближче до максимуму':'ближче до мінімуму';
if(x){const b=bias(k,g)[LAST];add('b',sg(b,n0),bw(k,b),(b+100)/2)}else{const p=pct(k,g)[LAST];add('p',n0(p),word(p).replace(' за 3 роки',''),p)}
add('z',zf(z),zw,(z+3)/6*100);add('i',n0(i),iw,i);
if(!x){const q=g===0?2:0,v=pct(k,g)[LAST]-pct(k,q)[LAST],a=net(k,g)[LAST],oi=D.ins[k].oi[LAST];add('o',sg(a/oi*100,v=>v.toFixed(1)+'%'),`${nk(a)} із ${K(oi)}`);add('d',sg(v,n0),(Math.abs(v)>=50?'по різні боки':Math.abs(v)>=20?'помітна різниця':'близько')+', '+gname(k,q),(v+100)/2)}
add('s',n?pl(n,'тиждень','тижні','тижнів'):'0',d>0?'позиція росте':d<0?'позиція падає':'без змін');
return`<div class="ct-card"><div class="hd"><h3>Ключові метрики</h3><span class="mu" style="font-size:13px">${x?gsel():gname(k)}</span></div><div class="mt">${o.join('')}</div></div>`};
const GX={f:['Банки. Обслуговують клієнтів, тому часто стоять навпроти фондів','Пенсійні й інвестиційні фонди, тримають довго','Хедж-фонди, заробляють на русі ціни','Великі учасники, які не потрапили в інші групи','Усі, хто нижчий за поріг звітності'],c:['Видобувають або купують сам товар і страхуються','Банки, що ведуть угоди клієнтів на товари','Керовані фонди, заробляють на русі ціни','Великі учасники, які не потрапили в інші групи','Усі, хто нижчий за поріг звітності']};
/* ── огляд ── */
const list=()=>{const l=items(),my=S.tab==='my',pro=S.lv==='pro',gc=my?`210px 130px minmax(120px,1fr) 60px 70px ${pro?'60px 60px ':''}`:`${pro?200:240}px ${pro?130:170}px minmax(140px,1fr) 80px 80px${pro?' 56px 56px 56px 62px':''}`,g2='190px 110px minmax(100px,1fr) 66px 66px',mh=pro?(my?'':'<span class="ct-r x">Проц.</span>')+th('z','Z-score','ct-r x')+'<span class="ct-r x">26 тиж.</span>'+(my?'':'<span class="ct-r x">% від усіх</span>'):'';
return`<div class="ct-card list" style="--gc:${gc};--g2:${g2}"><div class="lh">${th('n',my?'Пара':'Інструмент')}<span class="p">${my?'Перекос':'Чиста позиція'} за рік</span>${th('x',my?'Нижче звичного, посередині, вище звичного':'Місце в діапазоні за 3 роки')}${th('v',my?'Зараз':'Чиста','ct-r')}${th('c','За 7 днів','ct-r')}${mh}</div>
${l.map(x=>{const h=heavy(x.k,S.g);return`<button type="button" class="row ${hc(h)}" data-go="${x.k}"><span class="ct-nm">${pico(x.k)}<span><b>${x.n}</b><small>${PH.matches?(pro?`${h[0]||h[1]?ht(h)+'<br>':''}${my?'':'P '+n0(x.p)+' · '}Z ${zf(x.z)} · 26т ${n0(x.i)}`:ht(h)||(my?bw(x.k,x.v):word(x.p))):ht(h)||x.sub}</small></span></span><span class="p">${spark(x.s)}</span>${track(x)}<span class="ct-r ct-v">${my?sg(x.v,n0):nk(x.v)}</span><span class="ct-r d">${my?sg(x.c,n0):sg(x.c)}${PH.matches?' за 7 днів':''}</span>${pro?(my?'':`<span class="ct-r x">${n0(x.p)}</span>`)+`<span class="ct-r x">${zf(x.z)}</span><span class="ct-r x">${n0(x.i)}</span>`+(my?'':`<span class="ct-r x">${sg(x.o,v=>v.toFixed(1)+'%')}</span>`):''}</button>`}).join('')}
<div class="lg"><span><i></i>зараз</span><span><i class="g"></i>4 тижні тому</span><span><i class="l"></i>багато лонгів</span><span><i class="h"></i>багато шортів</span><span><i class="e"></i>крайні 10%</span></div></div>`};
/* графік: три види на вибір (хвиля, стовпи, канат). Ширини й висоти в %, тому перемальовувати при зміні вікна не треба */
const CHARTS=[['wave','Хвиля'],['bars','Стовпи'],['rope','Канат']];
const pos=(n,v)=>`${n}:${(+v).toFixed(2)}%`;
/* рік звітів у масштабі −100…+100: у «Мої пари» перекос, в інших вкладках процентиль навколо середини */
const year=x=>{const s=x.my?x.s:pct(x.k,S.g).map(v=>v==null?null:2*v-100),ix=[];for(let i=0;i<=LAST;i++)if(T[LAST]-T[i]<=365*DAY&&s[i]!=null)ix.push(i);return ix.map(i=>[i,s[i]])};
const months=a=>{let o='',last=new Date(T[a[0][0]]).getUTCMonth(),px=-99;a.forEach(([i],n)=>{const m=new Date(T[i]).getUTCMonth(),x=n/(a.length-1)*100;if(m!==last&&x-px>14&&x<94){o+=`<i style="${pos('left',x)}">${MO[m]}</i>`;px=x}last=m});return`<span class="ct-mo" aria-hidden="true">${o}</span>`};
const wave=x=>{const a=year(x),n=a.length;if(n<2)return'';const X=i=>i/(n-1)*1000,Y=v=>50-v*.46,d=a.map(([,v],i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)).join(''),u='w'+uid++,w=back(LAST,28),j=Math.max(0,a.findIndex(q=>q[0]>=w)),v=a[n-1][1];
return`<span class="ct-wv" aria-hidden="true"><svg viewBox="0 0 1000 100" preserveAspectRatio="none">${[['a','--win',0,50],['b','--loss',100,50]].map(([c,col,y1,y2])=>`<linearGradient id="${u}g${c}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${y1}" y2="${y2}"><stop offset="0" style="stop-color:var(${col});stop-opacity:.55"/><stop offset="1" style="stop-color:var(${col});stop-opacity:.05"/></linearGradient><clipPath id="${u}c${c}"><rect x="-10" y="${c==='a'?-10:50}" width="1020" height="60"/></clipPath>`).join('')}<rect x="${X(j).toFixed(1)}" y="0" width="${(1000-X(j)).toFixed(1)}" height="100" style="fill:var(--soft)"/><path class="ct-z" d="M0 50H1000"/>${[['a','--win'],['b','--loss']].map(([c,col])=>`<g clip-path="url(#${u}c${c})"><path d="${d}L1000 50L0 50z" fill="url(#${u}g${c})"/><path class="ct-line" d="${d}" style="stroke:var(${col})"/></g>`).join('')}</svg><i class="${v<0?'dn':'up'}" style="${pos('top',Y(v))}"></i></span>${months(a)}`};
const bars=x=>{const a=year(x),n=a.length;if(n<2)return'';return`<span class="ct-br" aria-hidden="true">${a.map(([,v],i)=>{const h=Math.max(1,Math.abs(v)/2),o=i===n-1?1:.3+.7*Math.abs(v)/100*(.4+.6*i/(n-1));return`<i class="${v<0?'dn':'up'}${i===n-1?' ct-last':''}"><b style="${pos('height',h)};${v<0?'top:50%':'bottom:50%'};opacity:${o.toFixed(2)}"></b></i>`}).join('')}</span>${months(a)}`};
/* лонги проти шортів у контрактах; для USDJPY сторони ф'ючерса навпаки, крос показує обидва ф'ючерси */
const rope=x=>{const parts=!x.my?[['',x.k,1]]:isX(x.k)?PR[x.k].map(c=>[c,c,1]):[['',...PR[x.k]]],w=back(LAST,28);
return parts.map(([name,k,sign])=>{const g=D.ins[k].g[S.g],L=g[sign<0?1:0],H=g[sign<0?0:1],sh=i=>L[i]+H[i]?L[i]/(L[i]+H[i])*100:50,a=sh(LAST),q=sh(w),side=(t,v,c,cl)=>`<span class="${cl}"><b>${n0(v)}%</b><small>${t} · ${K(c)}</small></span>`;
return`<span class="ct-rp">${name?`<small class="ct-t">ф'ючерс ${name}</small>`:''}<span class="ct-n">${side('лонги',a,L[LAST],'up')}${side('шорти',100-a,H[LAST],'dn')}</span><span class="ct-r2" role="img" aria-label="Лонги ${n0(a)}%, шорти ${n0(100-a)}%, 4 тижні тому лонгів було ${n0(q)}%"><span class="ct-f" style="${pos('--a',a)}"></span><i class="ct-was" style="${pos('left',q)}"></i><i class="ct-k" style="${pos('left',a)}"></i></span><small class="ct-q">4 тижні тому лонгів було ${n0(q)}%</small></span>`}).join('')};
const LG={wave:'<span><i class="up"></i>перевага лонгів</span><span><i class="dn"></i>перевага шортів</span><span><i class="e"></i>останні 4 тижні</span>',bars:'<span>стовпчик це один звіт за рік</span><span><i class="f"></i>останній звіт</span>',rope:'<span><i class="up"></i>лонги</span><span><i class="dn"></i>шорти</span><span><i class="d"></i>4 тижні тому</span>'};
const map=()=>{const l=items(),my=S.tab==='my',draw={wave,bars,rope}[S.ch];
const card=x=>{const d=Math.round((x.p-x.q)*(my?2:1)),h=heavy(x.k,S.g),num=my?sg(x.v,n0):n0(x.p),tone=(my?x.v:x.p-50)<0?'dn':(my?x.v:x.p-50)>0?'up':'';
return`<button type="button" class="ct-card ct-g" data-go="${x.k}"><span class="ct-top"><span class="ct-nm">${pico(x.k)}<span><b>${x.n}</b><small>${ht(h)||(my?bw(x.k,x.v):word(x.p))}</small></span></span><span class="ct-chp ${d>0?'up':d<0?'dn':''}">${d?`${d>0?'▲':'▼'} ${Math.abs(d)} за 4 тижні`:'без змін за 4 тижні'}</span><span class="ct-big ${tone}"><small>${my?'перекос':'процентиль'}</small><b>${num}</b></span></span>${draw(x)}</button>`};
return`<div class="ct-mv"><div class="hd"><div><h3>${S.ch==='rope'?'Лонги проти шортів':my?'Перекос пари за рік':'Місце в діапазоні за рік'}</h3><span class="mu">${gsel()}</span></div>${segm(CHARTS,S.ch,'ch')}</div><div class="ct-gs${l.length>3?' two':''}">${l.map(card).join('')}</div><div class="lg">${LG[S.ch]}</div></div>`};
const segm=(a,cur,attr)=>`<div class="ct-seg">${a.map(([k,l])=>`<button type="button" data-${attr}="${k}" aria-pressed="${String(k)===String(cur)}">${l}</button>`).join('')}</div>`;
const demo=()=>`<p class="demo">Позиції зі звітів CFTC, лише ф'ючерси. Це не порада купувати чи продавати.</p>`;
/* «Як це читати»: слайди з картинками з самої вкладки (живі цифри), гортаються пальцем і кнопками */
function slides(){const g=S.g,top=Object.keys(I).map(k=>({k,p:pct(k,g)[LAST]})).sort((a,b)=>Math.abs(b.p-50)-Math.abs(a.p-50))[0],k=top.k,q=pct(k,g)[back(LAST,28)],mp=Object.keys(PR)[0],b=bias(mp,g);
const clean=h=>h.replace(/ data-m="[^"]*"/g,''),who_=`<div class="ct-sh2">${pico(mine(k)||k)}<b>${I[k].n}</b></div>`;
const hl=(c,h,t)=>`<div class="ct-card ct-hl ${c}">${pico(h)}<span><b>${I[h].n}</b><span class="${c==='L'?'ct-tl':'ct-th'}">${t}</span></span></div>`;
const bub=(c,t,n)=>`<i class="${c}"><b>${n}</b>${t}</i>`;
const L=[
['Лонги мінус шорти','Скільки контрактів група тримає на ріст і скільки на падіння. Різниця це чиста позиція. Нижче справжні цифри зі свіжого звіту.',who_+rope({k,my:false})],
['Місце за 3 роки','Шкала показує, де позиція зараз серед усіх звітів за 3 роки. Повний кружок це сьогодні, порожній 4 тижні тому. Біля краю означає, що так буває рідко.',who_+`<span class="ct-num">${n0(top.p)}<small>зі 100</small></span>`+clean(track({k,p:top.p,q,my:false}))],
['Підсвітка','Зелена: лонгів більше, ніж у 90% звітів. Червона: так само багато шортів. Для кроспар підсвічуємо перекос від 70. Це не сигнал, а привід придивитися.',hl('L','CAD','багато лонгів')+hl('H','EUR','багато шортів')],
['Мої пари: перекос','Число від −100 до +100 порівнює групу з її власним звичним рівнем: −89 по фунту не означає шорт, а те, що чиста позиція незвично низька. Для GBPJPY від місця фунта віднімаємо місце єни.',`<div class="ct-sh2">${pico(mp)}<b>${mp}</b></div><span class="ct-num">${sg(b[LAST],n0)}<small>перекос</small></span>`+clean(track({k:mp,p:(b[LAST]+100)/2,q:(b[back(LAST,28)]+100)/2,my:true,v:b[LAST]}))],
['Бульбашки в AI Sight','Зелені спливають: лонгів більше звичного. Червоні тонуть. Сірі посередині. Чим більша бульбашка, тим далі від звичного. Торкнись, і вона розкриється.',`<div class="ct-bm" aria-hidden="true">${bub('up','лонги',84)}${bub('','звично',54)}${bub('dn','шорти',3)}</div>`],
['Коли чекати звіт',`Середа показує позиції на понеділок, пʼятниця на середу. Свята зсувають дати. Час показано за твоїм годинником. Зміну скрізь рахуємо приблизно за 7 днів.`,`<div class="ct-cal"><span><small>ср</small><b>пн</b></span><span><small>пт</small><b>ср</b></span></div><p class="mu">Наступний: <b>${nxt()}</b></p>`]];
return L}
/* ── ґайд «Як це читати»: шторка знизу (на компʼютері вікно по центру), слайди гортаються пальцем ── */
let gs=null,gsBack,dx_=0,dStop;
const PHONE=matchMedia('(max-width:600px)');
const gsPaint=(g,p)=>{g.__p=p;const h=$('.ct-gsh',g);h.style.transform=`translate3d(0,${(p*(innerHeight-h.offsetTop)).toFixed(1)}px,0)`;$('.ct-gsc',g).style.opacity=Math.max(0,Math.min(1,1-p))};
function gsGo(g,to,v,done){g.__s&&g.__s();g.__s=null;const end=()=>{gsPaint(g,to);g.__s=null;done&&done()};if(RM.matches){end();return}
g.__s=APP.spring(g.__p*1000,to*1000,(v||0)*1000,to?1:.82,to?520:260,x=>gsPaint(g,x/1000),null,end,-Infinity)}
function openGuide(){if(gs)return;const L=slides(),g=gs=document.createElement('div');gsBack=document.activeElement;S.slide=0;dx_=0;g.className='cotr ct-gs';g.dataset.lv='easy';
g.innerHTML=`<div class="ct-gsc"></div><div class="ct-gsh" tabindex="-1" role="dialog" aria-modal="true" aria-label="Як це читати"><i class="ct-gsg" aria-hidden="true"></i><div class="ct-gsd"><span class="mu ct-cnt" aria-live="polite"></span><button type="button" class="ib" data-gx aria-label="Закрити" title="Закрити">${ic('x')}</button></div><div class="ct-deck" aria-roledescription="carousel"><div class="ct-vp"><div class="ct-track">${L.map(([t,p,art],i)=>`<div class="ct-slide" role="group" aria-label="${i+1} з ${L.length}"><div class="ct-art">${art}</div><div class="ct-txt"><h2>${t}</h2><p>${p}</p></div></div>`).join('')}</div></div></div><span class="ct-dots">${L.map((_,i)=>`<button type="button" data-dot="${i}" aria-label="Слайд ${i+1}"><i></i></button>`).join('')}</span><button type="button" class="btn pri" data-gn></button></div>`;
document.body.append(g);document.body.classList.add('ct-gs-open');
g.addEventListener('click',e=>{const b=e.target.closest('[data-gx],[data-gn],[data-dot],.ct-gsc');if(!b)return;if(b.dataset.dot!=null)slide(+b.dataset.dot);else if(b.hasAttribute('data-gn')&&S.slide<L.length-1)slide(S.slide+1);else closeGuide()});
g.addEventListener('pointerdown',gsDrag);
g.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();closeGuide();return}const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();slide(S.slide+d)}});
const h=$('.ct-gsh',g);h.classList.toggle('scroll',h.scrollHeight>h.clientHeight+1);gsPaint(g,1);dMark();gsGo(g,0);artIn();$('[data-gn]',g).focus({preventScroll:true})}
function closeGuide(now,v){const g=gs;if(!g)return;gs=null;dStop&&dStop();dStop=null;S.gd=false;LS.set('cot-guide','1');g.style.pointerEvents='none';document.body.classList.remove('ct-gs-open');
if(now){g.__s&&g.__s();g.remove();return}gsGo(g,1,v,()=>g.remove());(gsBack?.isConnected&&gsBack!==document.body?gsBack:$('.lv [data-lv=easy]'))?.focus({preventScroll:true})}
const dPaint=x=>{dx_=x;const t=gs&&$('.ct-track',gs);if(t)t.style.transform=`translateX(${(-x*100).toFixed(3)}%)`};
function dMark(){if(!gs)return;const n=$$('.ct-slide',gs).length;$('.ct-cnt',gs).textContent=`${S.slide+1} з ${n}`;$$('[data-dot]',gs).forEach((b,i)=>b.setAttribute('aria-current',i===S.slide));$$('.ct-slide',gs).forEach((e,i)=>e.inert=i!==S.slide);$('[data-gn]',gs).textContent=S.slide===n-1?'Зрозуміло':'Далі'}
/* картинка слайда виїжджає знизу частинами */
function artIn(){if(!gs||RM.matches)return;const a=$$('.ct-art',gs)[S.slide];$$('.ct-bm i',a).concat($('.ct-bm',a)?[]:[...a.children]).forEach((e,k)=>{e.__s&&e.__s();const paint=p=>{e.style.translate=`0 ${(28*(1-p)).toFixed(1)}px`;e.style.opacity=Math.max(0,Math.min(1,p))};paint(0);
const t=setTimeout(()=>{e.__s=APP.spring(0,1000,0,.6,260,x=>paint(x/1000),null,()=>{e.style.translate=e.style.opacity='';e.__s=null},-Infinity)},90+k*70);e.__s=()=>clearTimeout(t)})}
function slide(i){if(!gs)return;const n=$$('.ct-slide',gs).length,was=S.slide;S.slide=Math.max(0,Math.min(n-1,i));dMark();if(S.slide!==was)artIn();dStop&&dStop();dStop=null;if(RM.matches){dPaint(S.slide);return}
dStop=APP.spring(dx_*1000,S.slide*1000,0,.82,260,x=>dPaint(x/1000),null,()=>{dPaint(S.slide);dStop=null},-Infinity)}
/* палець: вбік гортає слайди, вниз (на телефоні) тягне шторку, щоб закрити */
function gsDrag(e){if(e.button||e.target.closest('button,.ct-gsc'))return;const g=gs,h=$('.ct-gsh',g),vp=e.target.closest('.ct-vp'),x0=e.clientX,y0=e.clientY,from=dx_,w=h.clientWidth,H=innerHeight-h.offsetTop,t0=performance.now();let axis='';
const off=()=>['pointermove','pointerup','pointercancel'].forEach((n,i)=>h.removeEventListener(n,i?up:move));
const move=m=>{const dx=m.clientX-x0,dy=m.clientY-y0;if(!axis){if(Math.max(Math.abs(dx),Math.abs(dy))<8)return;axis=vp&&Math.abs(dx)>Math.abs(dy)?'x':PHONE.matches&&dy>0&&!h.scrollTop?'y':'';if(!axis){off();return}dStop&&dStop();dStop=null;g.__s&&g.__s();g.__s=null;h.setPointerCapture(m.pointerId)}
if(axis==='y'){gsPaint(g,Math.max(0,dy)/H);return}const n=$$('.ct-slide',g).length-1;let p=from-dx/w;if(p<0)p/=3;if(p>n)p=n+(p-n)/3;dPaint(p)};
const up=u=>{off();if(!axis||gs!==g)return;const d=axis==='x'?u.clientX-x0:u.clientY-y0,v=d/(performance.now()-t0),cancel=u.type==='pointercancel';
if(axis==='y'){if(!cancel&&(d>H*.25||v>.5))closeGuide(false,v*1000/H);else gsGo(g,0);return}slide(!cancel&&(Math.abs(d)>w*.25||Math.abs(v)>.4)?S.slide-Math.sign(d):S.slide)};
['pointermove','pointerup','pointercancel'].forEach((n,i)=>h.addEventListener(n,i?up:move))}
function home(){app.innerHTML=`<div class="hero"><h1>Позиції великих гравців</h1><p class="when">Позиції на <b>${wd(T[LAST])}</b>. Наступний звіт <b>${nxt()}</b></p></div>${newsCard()}${top2(S.home)}
${S.home==='ai'?sight():`${lvl()}<div class="bar">${segm(TABS,S.tab,'tab')}<span class="ct-sp"></span>${S.tab==='my'?pickBtn():''}<button type="button" class="ct-fb" id="grp" aria-haspopup="listbox">${ic('user')}<span>${gsel()}</span>${ic('down')}</button><button type="button" class="ct-ib" id="srt" aria-haspopup="listbox" aria-label="Сортування">${ic('sort')}</button><button type="button" class="ct-ib" id="vw" aria-label="${S.view==='map'?'Показати списком':'Показати графіком'}">${ic(S.view==='map'?'list':'map')}</button></div>
<div id="body">${S.view==='map'?map():list()}</div>`}${demo()}`;dock();if(on&&S.home==='data'&&S.gd&&S.lv!=='pro'){S.gd=false;openGuide()}}
/* ── графіки: спільна вісь часу, у кожної величини своя смуга ── */
function chart(el,ix,ps,tip){const W=el.clientWidth;if(!W)return;const R=54,top=20,gap=26,H=ps.reduce((s,p)=>s+p.h+gap+top,0)+4,X=i=>2+(T[i]-T[ix[0]])/(T[LAST]-T[ix[0]])*(W-R-4);let y0=0,o='';
for(const p of ps){const a=ix.flatMap(i=>p.s.map(s=>s.y[i])).filter(v=>v!=null);let[lo,hi]=p.d||[Math.min(...a),Math.max(...a)];if(!p.d){const m=(hi-lo)*.07;lo-=m;hi+=m;if(p.area){lo=Math.min(lo,0);hi=Math.max(hi,0)}}const t0=y0+top+6,Y=v=>t0+(hi-v)/((hi-lo)||1)*p.h,u='c'+uid++;
if(p.shade)for(let n=1;n<ix.length;n++)if(p.shade(ix[n]))o+=`<rect x="${X(ix[n-1]).toFixed(1)}" y="${t0}" width="${(X(ix[n])-X(ix[n-1])+.5).toFixed(1)}" height="${p.h}" fill="${p.sc||'var(--soft)'}"/>`;
if(p.band)o+=(p.band===1?[[90,100],[0,10]]:p.band).map(([a,b])=>`<rect x="0" y="${Y(b)}" width="${W-R}" height="${Y(a)-Y(b)}" fill="var(--on)"/>`).join('');
const tk=p.ticks||[.12,.5,.88].map(f=>lo+(hi-lo)*f);/* підпис поділки під міткою останнього значення не пишемо */
const last=p.s[0].y[LAST],ly=last==null?-99:Y(last);o+=tk.map(v=>`<path d="M0 ${Y(v).toFixed(1)}H${W-R}" stroke="var(--line)"/>${Math.abs(Y(v)-ly)<16?'':`<text x="${W-R+8}" y="${(Y(v)+4).toFixed(1)}">${p.f(v)}</text>`}`).join('');
for(const s of p.s){const d=ix.filter(i=>s.y[i]!=null).map((i,n)=>(n?'L':'M')+X(i).toFixed(1)+' '+Y(s.y[i]).toFixed(1)).join('');
if(p.area){const z=Y(0).toFixed(1);o+=`<clipPath id="${u}a"><path d="M0 ${t0}H${W-R}V${z}H0z"/></clipPath><clipPath id="${u}b"><path d="M0 ${z}H${W-R}V${t0+p.h}H0z"/></clipPath>${[['a','--up'],['b','--dn']].map(([c,v])=>`<g clip-path="url(#${u}${c})"><path d="${d}L${X(LAST)} ${z}L${X(ix[0])} ${z}z" fill="var(${v})" opacity=".2"/><path d="${d}" fill="none" stroke="var(${v})" stroke-width="2" stroke-linejoin="round"/></g>`).join('')}<path d="M0 ${z}H${W-R}" stroke="var(--flat)"/>`}
else o+=`<path d="${d}" fill="none" stroke="${s.c||'var(--ink)'}" stroke-width="${s.w||2}" stroke-linejoin="round"${s.da?' stroke-dasharray="5 4"':''}/>`}
const s0=p.s[0],lv=s0.y[LAST];if(lv!=null){const yy=Y(lv),c=p.area?`var(${lv>=0?'--up':'--dn'})`:s0.c||'var(--ink)';o+=`<g class="ct-lv"><rect x="${W-R+2}" y="${(yy-9).toFixed(1)}" width="${R-3}" height="18" rx="5" fill="${c}"/><text x="${W-R+8}" y="${(yy+4).toFixed(1)}">${p.f(lv)}</text></g>`}
let lx=0;o+=p.l.map(([t,c,da])=>{const r=(c?`<path d="M${lx} ${y0+11}h16" stroke="${c}" stroke-width="2.5"${da?' stroke-dasharray="5 4"':''}/>`:'')+`<text class="t" x="${lx+(c?22:0)}" y="${y0+15}">${t}</text>`;lx+=(c?22:0)+t.length*7.4+18;return r}).join('');y0+=p.h+gap+top}
const span=(T[LAST]-T[ix[0]])/DAY,n=W<500?4:6;let lab='',px=-99;for(let q=0;q<n;q++){const t=T[ix[0]]+span*DAY*(q+.05)/n,x=2+(t-T[ix[0]])/(span*DAY)*(W-R-4);const d=new Date(t);lab+=`<text x="${x.toFixed(1)}" y="${H-2}">${span<200?dd(t):MO[d.getUTCMonth()]+' '+String(d.getUTCFullYear()).slice(2)}</text>`}
el.innerHTML=`<svg height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${el.dataset.a}">${o}${lab}<path class="x" d="M0 0V${H-18}" stroke="var(--mute)" stroke-dasharray="3 3" visibility="hidden"/></svg>`;
const ln=$('.x',el),tp=$('#tip');const show=(i,cx,cy)=>{ln.setAttribute('visibility','visible');ln.style.transform=`translateX(${X(i)}px)`;tp.innerHTML=`<b>${dd(T[i],1)}</b>`+tip(i).map(([a,b])=>`<p>${a}<b>${b}</b></p>`).join('');tp.hidden=false;const r=tp.getBoundingClientRect();let x=cx+16;if(x+r.width>innerWidth-8)x=cx-r.width-16;tp.style.transform=`translate(${Math.max(8,x)}px,${Math.max(8,Math.min(innerHeight-r.height-8,cy-r.height-14))}px)`},hide=()=>{ln.setAttribute('visibility','hidden');tp.hidden=true};
el.onpointermove=el.onpointerdown=e=>{const x=e.clientX-el.getBoundingClientRect().left;let b=ix[0];for(const i of ix)if(Math.abs(X(i)-x)<Math.abs(X(b)-x))b=i;show(b,e.clientX,e.clientY)};el.onpointerleave=el.onpointercancel=hide;
let cur=LAST;el.tabIndex=0;el.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(!d)return;e.preventDefault();cur=Math.max(ix[0],Math.min(LAST,cur+d));const r=el.getBoundingClientRect();show(cur,r.left+X(cur),r.top+80)};el.onblur=hide}
const win=()=>{const f=back(LAST,S.rng*7);return T.map((_,i)=>i).slice(f)};
const RNG=[[13,'3М'],[26,'6М'],[52,'1Р'],[104,'2Р']];
const pairsOf=k=>PR[k]?[k]:Object.keys(PR).filter(p=>!isX(p)&&PR[p][0]===k);
function verdict(k){const g=S.g;if(isX(k)){const[a,b]=PR[k],v=bias(k,g)[LAST],A=pct(a,g)[LAST],B=pct(b,g)[LAST];return[`${gsel()}: ${Math.abs(v)<20?`між ${a} і ${b} перекосу немає`:`перекос ${v>0?'на користь '+I[a].g+' проти '+I[b].g:'на користь '+I[b].g+' проти '+I[a].g}`}.`,`${I[a].n}: позиція вища, ніж у ${n0(A)}% звітів за 3 роки. ${I[b].n}: вища, ніж у ${n0(B)}%. Перекос показує відхилення від звичного, а не лонг чи шорт. Прямого ф'ючерса ${k} немає, тому перекос є різницею цих двох чисел.`]}
const a=net(k,g),p=pct(k,g)[LAST],L=D.ins[k].g[g][0],H=D.ins[k].g[g][1],c=chg(a,LAST);
return[`${gname(k)} ${a[LAST]>=0?'у лонгу':'у шорті'}, ${p>=90&&a[LAST]<0?'але вище за 3 роки майже не бувало':p<=10&&a[LAST]>=0?'але нижче за 3 роки майже не бувало':p>=90?'і вище за 3 роки майже не бувало':p<=10?'і нижче за 3 роки майже не бувало':'чиста позиція '+(p>=65?'вища за звичну':p<=35?'нижча за звичну':'на звичному рівні')}.`,`Чиста позиція ${than(p)}. За 7 днів ${c>=0?'зросла':'знизилася'} на ${K(c)}: лонги ${sg(chg(L,LAST))}, шорти ${sg(chg(H,LAST))}.${I[k].inv?` Лонг по ф'ючерсу означає ставку на падіння ${I[k].q}.`:''}`]}
function detail(){const k=S.det,x=isX(k),v=verdict(k);app.innerHTML=`<button type="button" class="back" id="bck">${ic('left')}Усі позиції</button>
<div class="hero"><div class="ttl">${pico(k)}<div><h1>${x?k:I[k].n}</h1><small>${x?'Розрахунок із двох ф\'ючерсів CME':`${I[k].x}, контракт ${I[k].code}, ${I[k].q}`}</small></div></div><div class="bdg">${x?'':ht(heavy(k,S.g))}${x?`<span>Перекос <b>${sg(bias(k,S.g)[LAST],n0)}</b></span>`:`<span>Процентиль <b>${n0(pct(k,S.g)[LAST])}</b></span>`}<span>Z <b>${zf(Z(k,S.g)[LAST])}</b></span><span>Звіт на <b>${wd(T[LAST])}</b></span></div></div><div id="anchor"></div>${top2(S.dv==='a'?'ai':'data')}
${S.dv==='a'?ai(k,v):`${lvl()}<div class="bar">${segm([['o','Огляд'],['t','Таблиця']],S.dv,'dv')}<span class="ct-sp"></span>${S.dv==='t'&&S.tb!=='s'?'':`<button type="button" class="ct-fb" id="grp" aria-haspopup="listbox">${ic('user')}<span>${x?gsel():gname(k)}</span>${ic('down')}</button>`}${S.dv==='o'?segm(RNG,S.rng,'rng'):''}</div>
${S.dv==='o'?over(k,v):table(k)}`}${demo()}`;document.body.classList.toggle('lock',S.dv==='t'&&S.fs);if(S.dv==='o')draw(k);dock()}
const kp=(t,b,s,c='')=>`<div class="ct-card ${c}"><small>${t}</small><b>${b}</b><small>${s}</small></div>`;
function over(k,v){const g=S.g,x=isX(k),ps=pairsOf(k);let h=`<div style="margin:10px 0 8px"><h2 class="vd">${v[0]}</h2><p class="vs">${v[1]}</p></div>`;
if(x){const[a,b]=PR[k],B=bias(k,g),A=pct(a,g),C=pct(b,g);h+=`<div class="kpi">${kp('Перекос',sg(B[LAST],n0),'від −100 до +100')}${kp('Зміна за 7 днів',sg(chg(B,LAST),n0),'пунктів перекосу')}${kp(I[a].n,n0(A[LAST])+' зі 100',word(A[LAST]))}${kp(I[b].n,n0(C[LAST])+' зі 100',word(C[LAST]))}</div>`}
else{const d=D.ins[k],a=net(k,g),L=d.g[g][0],H=d.g[g][1],hv=heavy(k,g);h+=`<div class="kpi">${kp('Чиста позиція',nk(a[LAST]),sg(chg(a,LAST))+' за 7 днів')}${kp('Лонги',K(L[LAST]),sg(chg(L,LAST))+' за 7 днів'+(hv[0]?`<br>більше, ніж у ${n0(rk(k,g,0)[LAST])}% звітів`:''),hv[0]?'ct-hl L':'')}${kp('Шорти',K(H[LAST]),sg(chg(H,LAST))+' за 7 днів'+(hv[1]?`<br>більше, ніж у ${n0(rk(k,g,1)[LAST])}% звітів`:''),hv[1]?'ct-hl H':'')}${kp('Усі відкриті контракти',K(d.oi[LAST]),sg(chg(d.oi,LAST))+' за 7 днів')}</div>`}
h+=mets(k)+`<div class="ct-card"><div class="hd"><h3>Позиція</h3>${x?'':segm([['p','Процентиль'],['z','Z-score'],['i','26 тижнів']],S.m,'m')}</div><p class="ex">Позиція групи за вибраний період. ${x?'':' Унизу вибрана метрика, сірі смуги позначають крайні рівні.'}</p><div class="ct-ch" id="c1" data-a="Позиція і метрика за період"></div></div>`;
const who1=`<div class="ct-card"><div class="hd"><h3>Хто з якого боку</h3><span class="mu" style="font-size:12px">${x?'перекос':'чиста, % контрактів'}</span></div><p class="ex">Праворуч лонги переважають, ліворуч шорти. Натисни групу, щоб побачити все саме для неї.</p>${who(k)}</div>`;
h+=x?`<div class="g2"><div class="ct-card"><div class="hd"><h3>${I[PR[k][0]].n} і ${I[PR[k][1]].n} окремо</h3></div><p class="ex">Процентиль кожної валюти. Чим далі лінії одна від одної, тим більший перекос.</p><div class="ct-ch" id="c2" data-a="Процентиль двох валют"></div></div>${who1}</div>`:
`<div class="g2"><div class="ct-card"><div class="hd"><h3>Лонги</h3></div><p class="ex">Скільки контрактів на ріст. Зеленим підсвічено тижні, коли їх було незвично багато. Пунктир показує звичні межі за 3 роки.</p><div class="ct-ch" id="c2" data-a="Лонги, межі та Z-score"></div></div><div class="ct-card"><div class="hd"><h3>Шорти</h3></div><p class="ex">Скільки контрактів на падіння. Червоним підсвічено тижні, коли шортів було незвично багато.</p><div class="ct-ch" id="c3" data-a="Шорти, межі та Z-score"></div></div></div>
<div class="g2"><div class="ct-card"><div class="hd"><h3>${gname(k)} проти ${gname(k,g===0?2:0)}</h3></div><p class="ex">Процентиль двох груп, які зазвичай стоять навпроти. Затінено тижні, коли різниця була 50 і більше.</p><div class="ct-ch" id="c4" data-a="Розходження двох груп"></div></div>${who1}</div>`;
return h}
function who(k){const x=isX(k),order=[2,1,0,3,4],r=order.map(g=>({g,v:x?bias(k,g)[LAST]:net(k,g)[LAST]/D.ins[k].oi[LAST]*100})),m=x?100:Math.max(...r.map(a=>Math.abs(a.v)));
return r.map(({g,v})=>{const w=Math.max(1,Math.abs(v)/m*48);return`<button type="button" class="ct-pr" data-g="${g}" aria-pressed="${g===S.g}"><b>${(x?GN.f[g]:gname(k,g)).replace('/','/<wbr>')}<small class="e">${GX[x?'f':D.ins[k].rep][g]}</small></b><span class="dv"><i style="${v>=0?'left:50%':'right:50%'};width:${w}%;background:var(${v>=0?'--up':'--dn'})"></i></span><span class="ct-v">${sg(v,x?n0:y=>y.toFixed(1)+'%')}</span></button>`}).join('')}
function draw(k){const g=S.g,x=isX(k),ix=win(),px=price(k),small=PH.matches,ps=pairsOf(k);
if(x){const B=bias(k,g),A=pct(PR[k][0],g),C=pct(PR[k][1],g);chart($('#c1'),ix,[{h:small?190:240,l:[['Перекос']],s:[{y:B}],area:1,d:[-100,100],ticks:[-100,0,100],f:v=>sg(v,n0)}],i=>[['Перекос',sg(B[i],n0)]]);
chart($('#c2'),ix,[{h:206,l:[[I[PR[k][0]].n,'var(--ink)'],[I[PR[k][1]].n,'var(--mute)',1]],s:[{y:A},{y:C,c:'var(--mute)',da:1}],d:[0,100],ticks:[0,50,100],band:1,f:n0}],i=>[[I[PR[k][0]].n,n0(A[i])],[I[PR[k][1]].n,n0(C[i])]])}
else{const a=net(k,g),p=pct(k,g),L=D.ins[k].g[g][0],H=D.ins[k].g[g][1],zp=(y,h)=>({h,l:[['Z-score']],s:[{y,c:'var(--mute)'}],d:[-3.4,3.4],ticks:[-2,0,2],band:[[2,3.4],[-3.4,-2]],f:v=>sg(v,n0)}),mp=S.m==='z'?zp(Z(k,g),84):{h:84,l:[[S.m==='i'?'Індекс за 26 тижнів':'Процентиль за 3 роки']],s:[{y:S.m==='i'?X6(k,g):p,c:'var(--mute)'}],d:[0,100],ticks:[0,50,100],band:1,f:n0};chart($('#c1'),ix,[{h:small?160:200,l:[['Чиста позиція']],s:[{y:a}],area:1,f:nk},mp],i=>[['Чиста позиція',nk(a[i])],['Процентиль',p[i]==null?'—':n0(p[i])],['Z-score',zf(Z(k,g)[i])],['26 тижнів',X6(k,g)[i]==null?'—':n0(X6(k,g)[i])]]);
const side=(el,y,n,c)=>{const q=f=>{const o=[];ix.forEach(i=>o[i]=qnt(y,i,f));return o},lo=q(.1),hi=q(.9),z=memo('zs'+k+g+n,()=>zs(y));chart($(el),ix,[{h:150,shade:i=>y[i]>hi[i],sc:`color-mix(in srgb,${c} 20%,transparent)`,l:[[n,c],['межі 10 і 90%','var(--mute)',1]],s:[{y,c},{y:lo,c:'var(--mute)',da:1,w:1.2},{y:hi,c:'var(--mute)',da:1,w:1.2}],f:K},zp(z,70)],i=>[[n,K(y[i])],['Межі',K(lo[i])+' і '+K(hi[i])],['Z-score',zf(z[i])]])};side('#c2',L,'Лонги','var(--win)');side('#c3',H,'Шорти','var(--loss)');
const q=g===0?2:0,o=pct(k,q);chart($('#c4'),ix,[{h:230,l:[[gname(k),'var(--ink)'],[gname(k,q),'var(--mute)',1]],s:[{y:p},{y:o,c:'var(--mute)',da:1}],d:[0,100],ticks:[0,50,100],shade:i=>p[i]!=null&&Math.abs(p[i]-o[i])>=50,f:n0}],i=>[[gname(k),n0(p[i])],[gname(k,q),n0(o[i])],['Різниця',sg(p[i]-o[i],n0)]])}}
/* ── таблиця ── */
const it=v=>v==null?'—':Math.round(v).toLocaleString('uk').replace('-','−'),pc=v=>v==null?'—':sg(v,x=>x.toFixed(1)+'%');
/* повна: усі групи, зміни, відкриті контракти й індекс за 26 тижнів; рекорди за весь час пораховано наперед (hx) */
function full(k){const d=D.ins[k],ch=a=>a.map((v,i)=>chg(a,i)),y5=T.map((_,i)=>i).filter(i=>T[LAST]-T[i]<=1827*DAY&&i>1),w13=y5.filter(i=>T[LAST]-T[i]<=91*DAY);const cols=[];
[0,1,2,3,4].forEach(g=>{const L=d.g[g][0],H=d.g[g][1],N=net(k,g);[['Зміна лонгів',ch(L),it,0],['Зміна шортів',ch(H),it,0],['% від усіх',N.map((v,i)=>v/d.oi[i]*100),pc,1],['Зміна чистої',ch(N),it,0],['Чиста',N,it,1]].forEach(([n,a,f,t],j)=>cols.push({n,a,f,t,s:!j}))});
const dO=ch(d.oi);[['Зміна, %',dO.map((v,i)=>v/(d.oi[i]-v)*100),pc,0],['Зміна',dO,it,0],['Разом',d.oi,it,2]].forEach(([n,a,f,t],j)=>cols.push({n,a,f,t,s:!j}));
[0,1,2,3,4].forEach((g,j)=>cols.push({n:gname(k,g),a:X6(k,g),f:v=>v==null?'—':n0(v),t:3,s:!j}));
const V=c=>y5.map(i=>c.a[i]).filter(v=>v!=null);cols.forEach(c=>c.m=Math.max(...V(c).map(Math.abs)));
const end=Math.max(1,LAST-S.rows+1),ix=[];for(let i=LAST;i>=end;i--)ix.push(i);
const td=(c,v)=>{const u=c.t===3?(v-50)/50:v/c.m,a=v==null||c.t===2?0:c.t===3?Math.abs(u)*34:c.t===1?6+Math.abs(u)*30:Math.max(0,Math.abs(u)-.12)*48;return`<td class="${a?'c ':''}${c.s?'gs ':''}${c.t===1&&c.f===it?'n':''}"${a?` style="--h:var(${u>=0?'--win':'--loss'});--a:${a.toFixed(0)}%"`:''}>${c.f(v)}</td>`};
const rec=(l,f)=>`<tr class="sm rec"><td>${l}</td>${cols.map(c=>`<td class="${c.s?'gs':''}">${c.t===3?'':c.f(f(c))}</td>`).join('')}</tr>`;
return`<table class="full"><thead><tr><th></th>${[0,1,2,3,4].map(g=>`<th class="gr gs" colspan="5">${gname(k,g)}</th>`).join('')}<th class="gr gs" colspan="3">Усі контракти <span class="mu" style="font-weight:400">Open Interest</span></th><th class="gr gs" colspan="5">Індекс за 26 тижнів <span class="mu" style="font-weight:400">WCI</span></th></tr><tr><th>Дата</th>${cols.map(c=>`<th class="${c.s?'gs':''}">${c.n}</th>`).join('')}</tr></thead><tbody>${rec('Макс. за 5 років',c=>Math.max(...V(c)))}${rec('Мін. за 5 років',c=>Math.min(...V(c)))}${rec('Середнє, 13 тижнів',c=>w13.reduce((q,i)=>q+c.a[i],0)/w13.length)}${ix.map(i=>`<tr><td>${dd(T[i],1)}</td>${cols.map(c=>td(c,c.a[i])).join('')}</tr>`).join('')}</tbody></table>`}
function table(k){const x=isX(k),end=Math.max(1,LAST-S.rows+1),ix=[];for(let i=LAST;i>=end;i--)ix.push(i);
const heat=(v,m,f=sg)=>`<td class="c" style="--h:var(${v>=0?'--win':'--loss'});--a:${Math.min(34,Math.abs(v)/m*34).toFixed(0)}%">${f(v)}</td>`;let head,rows,sum='';
if(x){const g=S.g,[a,b]=PR[k],B=bias(k,g),A=pct(a,g),C=pct(b,g),na=net(a,g),nb=net(b,g);head=`<tr><th>Дата</th><th>Перекос</th><th>За 7 днів</th><th class="gs">${a}, чиста</th><th>Місце</th><th class="gs">${b}, чиста</th><th>Місце</th></tr>`;rows=ix.map(i=>`<tr><td>${dd(T[i],1)}</td>${heat(B[i],100,v=>sg(v,n0))}<td>${sg(chg(B,i),n0)}</td><td class="gs">${nk(na[i])}</td><td>${n0(A[i])}</td><td class="gs">${nk(nb[i])}</td><td>${n0(C[i])}</td></tr>`).join('')}
else{const gs=[S.g],d=D.ins[k],ser=gs.map(g=>{const L=d.g[g][0],H=d.g[g][1],N=net(k,g),m=a=>Math.max(...ix.map(i=>Math.abs(chg(a,i))),1);return{g,L,H,N,P:pct(k,g),mL:m(L),mZ:m(H),mN:Math.max(...ix.map(i=>Math.abs(N[i])))}});
head=`<tr><th></th>${ser.map(s=>`<th class="gr gs" colspan="5">${gname(k,s.g)}</th>`).join('')}<th class="gr gs" colspan="2">Усі контракти</th></tr><tr><th>Дата</th>${ser.map(()=>'<th class="gs">Чиста</th><th>Лонги, 7 днів</th><th>Шорти, 7 днів</th><th>% від усіх</th><th>Місце</th>').join('')}<th class="gs">Разом</th><th>7 днів</th></tr>`;
const yr=T.map((_,i)=>i).filter(i=>T[LAST]-T[i]<=1096*DAY),q=yr.slice(-13),mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
sum=[['Макс. за 3 роки',a=>Math.max(...yr.map(i=>a[i]))],['Мін. за 3 роки',a=>Math.min(...yr.map(i=>a[i]))],['Середнє, 13 звітів',a=>mean(q.map(i=>a[i]))]].map(([l,f])=>`<tr class="sm"><td>${l}</td>${ser.map(s=>`<td class="gs">${nk(f(s.N))}</td><td></td><td></td><td></td><td></td>`).join('')}<td class="gs">${K(f(d.oi))}</td><td></td></tr>`).join('');
rows=ix.map(i=>`<tr><td>${dd(T[i],1)}</td>${ser.map(s=>`<td class="n gs c" style="--h:var(${s.N[i]>=0?'--win':'--loss'});--a:${(Math.abs(s.N[i])/s.mN*30).toFixed(0)}%">${nk(s.N[i])}</td>${heat(chg(s.L,i),s.mL)}<td>${sg(chg(s.H,i))}</td><td>${sg(s.N[i]/d.oi[i]*100,v=>v.toFixed(1)+'%')}</td><td>${s.P[i]==null?'—':n0(s.P[i])}</td>`).join('')}<td class="gs">${K(d.oi[i])}</td><td>${sg(chg(d.oi,i))}</td></tr>`).join('')}
const opt=x?[['s','Різниця'],['a',PR[k][0]+' повна'],['b',PR[k][1]+' повна']]:[['s','Коротка'],['f','Повна']],fk=x?{a:PR[k][0],b:PR[k][1]}[S.tb]:S.tb==='f'?k:null,tb=opt.some(o=>o[0]===S.tb)?S.tb:'s';
return`<div class="ct-card ct-tb${S.fs?' fs':''}"${S.fs?' role="dialog" aria-modal="true" aria-label="Таблиця на весь екран"':''}><div class="hd"><h3>${S.fs?(x?k:I[k].n)+': звіти':'Звіти CFTC'}</h3>${segm(opt,tb,'tb')}<button type="button" class="ct-fb" id="csv">${ic('download')}<span>CSV</span></button><button type="button" class="ct-ib" id="fs" aria-label="${S.fs?'Закрити повний екран':'На весь екран'}">${ic(S.fs?'x':'max')}</button></div>
<p class="ex">${fk?'Кожен рядок це один звіт. Зелене означає більше лонгів, червоне більше шортів. Чим густіший колір, тим більша зміна. Гортай убік, дата лишається на місці.':'Найважливіше для вибраної групи. Повна таблиця покаже всі групи одразу.'}</p>
<div class="sc" tabindex="0">${fk?full(fk):`<table><thead>${head}</thead><tbody>${sum}${rows}</tbody></table>`}${S.rows<LAST?'<button type="button" class="ct-more" id="more">Показати ще рік</button>':''}</div>${fk?`<details style="margin:20px 0 -14px"><summary>${ic('right')}Що означають колонки</summary><p><b>Зміна</b> лонгів, шортів і чистої позиції рахується приблизно за 7 днів. <b>Чиста</b> це лонги мінус шорти. <b>% від усіх</b> це чиста позиція у відсотках від усіх відкритих контрактів.</p><p><b>Індекс за 26 тижнів</b>: 0 це найнижча чиста позиція за пів року, 100 найвища. Рекорди вгорі взяті за 5 років.</p></details>`:''}</div>`}
/* ── розбір (приклад тексту) ── */
/* стрічка тижнів (як tracker у Tremor): один блок на звіт, колір це бік, насиченість це віддаль від звичного */
const trVals=(k,n)=>{const s=PR[k]?bias(k,2):pct(k,2).map(v=>v==null?null:2*v-100),o=[];for(let i=Math.max(0,LAST-n+1);i<=LAST;i++)o.push([i,s[i]??0]);return o};
const tracker=(k,n,sel)=>`<span class="ct-trk${sel?' sel':''}" role="img" aria-label="Останні ${n} звітів: зелені блоки це лонги понад звичне, червоні шорти">${trVals(k,n).map(([i,v])=>`<i data-i="${i}" title="${dd(T[i],1)} · ${sg(v,n0)}" style="--c:var(${v>=0?'--win':'--loss'});--a:${Math.round(12+Math.abs(v)*.88)}%"></i>`).join('')}</span>`;
const trMark=n=>{for(const e of $$('.ct-trk.sel i'))e.classList.toggle('on',+e.dataset.i===n)};
/* шкала-півколо: стрілка їде пружиною з того місця, де стоїть */
let gv=50,gStop;
const gVal=(k,n)=>{if(isX(k)){const b=bias(k,2)[n]??0;return{p:(b+100)/2,t:sg(b,n0),s:'перекос'}}const p=pct(k,2)[n]??50;return{p,t:n0(p),s:'процентиль за 3 роки'}};
const gAng=p=>(Math.max(0,Math.min(100,p))*1.8-90).toFixed(2);
/* стрілка й число їдуть разом */
function gPaint(p){gv=p;const n=$('.ct-needle'),b=$('.ct-gauge b');if(n)n.style.transform=`rotate(${gAng(p)}deg)`;const c=Math.max(0,Math.min(100,p));if(b)b.textContent=isX(S.det)?sg(c*2-100,n0):n0(c)}
function gauge(fresh){const el=$('.ct-gauge');if(!el||!S.det)return;const n=S.at??LAST,q=gVal(S.det,n);$('small',el).textContent=q.s;trMark(n);el.classList.toggle('up',side(q.p)>0);el.classList.toggle('dn',side(q.p)<0);$('.ct-when').textContent=wd(T[n]);
gStop&&gStop();gStop=null;if(RM.matches){gPaint(q.p);return}gPaint(gv);gStop=APP.spring(gv*10,q.p*10,0,.58,140,x=>gPaint(x/10),null,()=>{gPaint(q.p);gStop=null},-Infinity)}
const gaugeSvg=(was)=>`<svg viewBox="0 0 220 122" aria-hidden="true"><linearGradient id="ct-gg" x1="0" x2="1"><stop offset="0" style="stop-color:var(--loss)"/><stop offset=".5" style="stop-color:var(--line)"/><stop offset="1" style="stop-color:var(--win)"/></linearGradient><path d="M14 110A96 96 0 0 1 206 110" fill="none" stroke="url(#ct-gg)" stroke-width="16" stroke-linecap="round"/><g class="ct-wasm" style="transform:rotate(${gAng(was)}deg)"><circle cx="110" cy="14" r="5"/></g><g class="ct-needle" style="transform:rotate(${gAng(gv)}deg)"><path d="M106 110L110 30L114 110z"/></g><circle class="ct-hub" cx="110" cy="110" r="8"/></svg>`;
/* відтворення історії: крок за звіт, рік назад */
let pl_=0;
function stop(){clearInterval(pl_);pl_=0;const b=$('#play');if(b){b.innerHTML=ic('play');b.setAttribute('aria-label','Показати рік')}}
function seek(n){S.at=n>=LAST?null:n;const r=$('#tm');if(r)r.value=n;gauge();BUB.det?.api.show()}
function play(){if(pl_){stop();return}let n=S.at??Math.max(0,LAST-52);seek(n);const b=$('#play');b.innerHTML=ic('pause');b.setAttribute('aria-label','Пауза');pl_=setInterval(()=>{if(!on||!$('#tm')||n>=LAST){stop();return}seek(++n)},340)}
function ai(k,v){const g=2,x=isX(k),ps=pairsOf(k);const o=S.g;S.g=2;v=verdict(k);S.g=o;const j=back(LAST,28);let ch='',next='';
const[a0,b0]=x?PR[k]:[];const bar=(l,val,max)=>`<div class="ct-db"><span>${l}</span><span class="ct-dbt"><i data-grow class="${val<0?'dn':'up'}" style="width:${(Math.abs(val)/(max||1)*50).toFixed(1)}%;${val<0?'right:50%;transform-origin:right':'left:50%;transform-origin:left'}"></i></span><b class="${val<0?'neg':val>0?'pos':''}">${sg(val,x?n0:K)}</b></div>`;
if(x){const[a,b]=PR[k],B=bias(k,g),A=pct(a,g),C=pct(b,g),d=B[LAST]-B[j],da=A[LAST]-A[j],db=C[LAST]-C[j],m=Math.max(Math.abs(d),Math.abs(da),Math.abs(db));ch=bar('Перекос',d,m)+bar(I[a].n,da,m)+bar(I[b].n,db,m)+`<p>Пара чутлива до обох валют: дивись, яка з них рухає різницю.</p>`;next='Наступний звіт покаже, чи рухаються дві валюти в різні боки, чи перекос тримається лише на одній.'}
else{const a=net(k,g),L=D.ins[k].g[g][0],H=D.ins[k].g[g][1],d=a[LAST]-a[j],dl=L[LAST]-L[j],dz=H[LAST]-H[j],m=Math.max(Math.abs(d),Math.abs(dl),Math.abs(dz)),p=pct(k,g)[LAST];ch=bar('Лонги',dl,m)+bar('Шорти',dz,m)+bar('Чиста',d,m)+`<p>Більше зробили ${Math.abs(dl)>=Math.abs(dz)?'лонги':'шорти'}.</p>`;next=p>=90||p<=10?'Позиція біля краю діапазону. У наступному звіті дивися, чи повертається вона до звичного рівня, чи відходить ще далі.':'Позиція не біля краю, тож місце для руху є в обидва боки. Важливо, чи збережеться напрямок останніх 4 тижнів.'}
const z=Z(k,g)[LAST]??0,i26=X6(k,g)[LAST]??50,p0=x?(bias(k,g)[LAST]+100)/2:pct(k,g)[LAST];
const met=(m,val,pos,word_)=>`<button type="button" class="ct-met" data-met="${m}" aria-expanded="${S.met===m}"><span class="ct-ml">${MX[m][0]}<i aria-hidden="true">?</i></span><b>${val}</b><span class="ct-mini"><i class="ct-pt" style="left:${Math.max(3,Math.min(97,pos)).toFixed(1)}%"></i></span><small>${word_}</small><span class="ct-mx"${S.met===m?'':' hidden'}>${MX[m][1]}</span></button>`;
const mt=met(x?'b':'p',x?sg(bias(k,g)[LAST],n0):n0(p0),p0,x?bw(k,bias(k,g)[LAST]):word(p0))+met('z',zf(z),(z+3)/6*100,Math.abs(z)>=2?'рідкісне відхилення':Math.abs(z)>=1?'помітне відхилення':'близько до середнього')+met('i',n0(i26),i26,i26>=90?'біля максимуму':i26<=10?'біля мінімуму':'всередині діапазону');
const min=Math.max(8,LAST-52);
return`<div class="ct-ai"><div class="ct-card ct-hero ${hc(heavy(k,g))}" data-in><div class="ct-gauge">${gaugeSvg(gVal(k,j).p)}<b></b><small></small><span class="ct-ends"><span>${x?I[b0].n:'шорти'}</span><span>${x?I[a0].n:'лонги'}</span></span></div><div class="ct-say"><h2>${v[0]}</h2><p>${v[1]}</p><p class="mu"><i class="ct-wd"></i>точка на шкалі: 4 тижні тому</p>${tag}</div><div class="ct-hist"><div class="ct-sh2"><b>Рік по тижнях</b><span class="mu">торкнись блока, щоб повернутися в той звіт</span></div>${tracker(k,52,true)}</div></div>
<div class="ct-aig two"><div class="ct-card ct-stage" data-in><div class="ct-sh"><div><h3>Хто з якого боку</h3><p class="mu">Звіт на <b class="ct-when">${wd(T[S.at??LAST])}</b></p></div></div><div data-bub="det"></div><div class="ct-time"><button type="button" class="ct-ib" id="play" aria-label="Показати рік">${ic('play')}</button><input type="range" id="tm" min="${min}" max="${LAST}" value="${S.at??LAST}" aria-label="Тиждень звіту"></div><p class="mu">Прокрути час або натисни кнопку: видно, як групи мінялися місцями за рік.</p></div>
<div class="ct-aiside"><div class="ct-card" data-in><h3>За 4 тижні</h3>${ch}</div><div class="ct-card" data-in><h3>Метрики</h3><div class="ct-mets">${mt}</div></div><div class="ct-card ct-next" data-in><h3>На що дивитися далі</h3><p>${next}</p></div></div></div>
<p class="mu ct-nt">Розбір пояснює звіт. Він не радить купувати чи продавати й не враховує новини.</p></div>`}
/* рівно те, що зараз у таблиці: крапка з комою і BOM, щоб відкривалось в Excel */
function csv(){const rows=$$('.sc tr').map(tr=>[...tr.children].flatMap(c=>[`"${c.textContent.trim().replace(/"/g,'""').replace(/^−/,'-')}"`,...Array((c.colSpan||1)-1).fill('""')]).join(';'));const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download=`cot-${S.det}-${new Date(T[LAST]).toISOString().slice(0,10)}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
/* ── меню ── */
const opt=(v,cur,l)=>`<button type="button" class="opt" data-o="${v}">${l}${v===cur?`<span class="tick">${UI.icon('check')}</span>`:''}</button>`;
function menu(b,html,fn){APP.openPop(b,html,fn||(()=>{}))}
function pick(b,list,cur,set){const id=b.id;menu(b,list.map(([v,l])=>opt(v,cur,l)).join(''),v=>{APP.closePop();set(v);again();$('#'+id)?.focus({preventScroll:true})})}
/* свої пари без прив'язки: меню з галочками, лишається відкритим */
const pickBtn=()=>`<button type="button" class="ct-fb" id="prs" aria-haspopup="listbox">${ic('sort')}<span>Обрати пари</span></button>`;
function pickPairs(b){const cur=own();menu(b,CHOICE.map(p=>`<button type="button" class="opt" data-o="${p}" aria-pressed="${cur.includes(p)}">${pico(p)}${p}<span class="tick">${UI.icon('check')}</span></button>`).join(''),v=>{let a=own();a=a.includes(v)?a.filter(p=>p!==v):[...a,v];if(!a.length)return;LS.set('cot-pairs',JSON.stringify(a));document.querySelector(`#pop [data-o="${v}"]`)?.setAttribute('aria-pressed',a.includes(v));PR=myPairs();cache={};sig='';again()})}
/* ── маршрут ── */
function route(){const h=decodeURIComponent(location.hash.split('/')[1]||'').toUpperCase(),k=I[h]||prOf(h)&&isX(h)?h:PR[h]?PR[h][0]:null;if(k&&!S.det)listY=scrollY;const was=S.det;S.det=k;if(k!==was){S.at=null;S.met=null;closeGuide(true)}if(k!==was){S.dv=S.home==='ai'?'a':'o';S.rows=52;S.tb='s'}S.fs=false;lock();$('#tip').hidden=true;draw_();if(was!==k)scrollTo(0,k?0:listY)}
const lock=()=>document.body.classList.toggle('ct-lock',on&&!!S&&S.fs&&S.dv==='t');
const draw_=()=>{if(!on||!D)return;pl_&&stop();S.det?detail():home();mountAi()};
const redraw=()=>{const y=scrollY;draw_();scrollTo(0,y)};
const again=()=>{if(S.det){detail();mountAi()}else{glide(home);mountAi()}};
const go=k=>{location.hash=k?'cot/'+k.toLowerCase():'cot'};
function click(e){const q=s=>e.target.closest(s);let b;
/* пузирі самі ловлять свої натискання */
if(q('.ct-bub'))return;
if(q('#play')){play();return}
if(b=q('.ct-trk.sel i')){stop();seek(+b.dataset.i);return}
if(b=q('[data-sort]')){const k=b.dataset.sort;if(S.sort===k)S.dir=!S.dir;else{S.sort=k;S.dir=false}redraw();$(`[data-sort=${k}]`).focus({preventScroll:true});return}
if(q('#csv')){csv();return}
if(b=q('[data-sl]')){slide(S.slide+ +b.dataset.sl);return}
if(b=q('[data-dot]')){slide(+b.dataset.dot);return}
if(b=q('[data-cat]')){S.cat=b.dataset.cat;for(const c of $$('[data-cat]'))c.setAttribute('aria-pressed',c===b);BUB.home?.api.show();return}
if(b=q('[data-met]')){const m=b.dataset.met;S.met=S.met===m?null:m;for(const c of $$('[data-met]')){const o=c.dataset.met===S.met,x=$('.ct-mx',c);c.setAttribute('aria-expanded',o);if(x.hidden===o){x.hidden=!o;if(o&&!RM.matches)APP.spring(0,1000,0,.8,260,q=>x.style.opacity=Math.min(1,q/1000),null,()=>x.style.opacity='',-Infinity)}}return}
if(q('#retry')){load(true);return}
if(!D)return;
if(b=q('#grp')){e.stopPropagation();return pick(b,GM.map(([g,s])=>[g,`<span class="ct-ol">${gl(g)}<small>${s}</small></span>`]),S.g,v=>S.g=+v)}
if(b=q('[data-q]')){e.stopPropagation();return menu(b,`<div class="ct-hp"><b>${MX[b.dataset.q][0]}</b><p>${MX[b.dataset.q][1]}</p><p><b>Як рахуємо.</b> ${MX[b.dataset.q][2]}</p></div>`)}
if(b=q('#prs')){e.stopPropagation();return pickPairs(b)}
if(b=q('#srt')){e.stopPropagation();return pick(b,SORTS,S.sort,v=>{S.sort=v;S.dir=false})}
if(b=q('[data-top]')){const v=b.dataset.top,inD=!!q('#dock');S.home=v;LS.set('cot-view',v);if(S.det){if(S.dv!=='a')S.dt=S.dv;S.dv=v==='ai'?'a':S.dt}const y=scrollY;draw_();const top=$('#sw').getBoundingClientRect().top+scrollY-headH()-8;scrollTo(0,inD||y>top?Math.max(0,top):y);$(`#sw [data-top=${v}]`).focus({preventScroll:true});return}
if(q('#nwm')){S.nw=!S.nw;redraw();$('#nwm').focus({preventScroll:true});return}
if(b=q('[data-go]')){go(b.dataset.go);return}
if(q('#bck')){go('');return}
if(q('#vw')){S.view=S.view==='map'?'list':'map';redraw();$('#vw').focus({preventScroll:true});return}
if(b=q('.lv [data-lv]')){S.lv=b.dataset.lv;LS.set('cot-level',S.lv);root.dataset.lv=S.lv;redraw();$(`.lv [data-lv=${S.lv}]`).focus({preventScroll:true});if(S.lv==='easy')openGuide();return}
if(q('#gsb')){openGuide();return}
if(q('#fs')){S.fs=!S.fs;if(S.fs)fsY=scrollY;detail();lock();if(!S.fs)scrollTo(0,fsY);$('#fs').focus({preventScroll:true});return}
if(q('#more')){const y=$('.sc').scrollTop;S.rows+=52;detail();$('.sc').scrollTop=y;return}
for(const a of['tab','dv','rng','tb','m','g','ch'])if(b=q(`[data-${a}]`)){const v=b.dataset[a],sl=b.closest('.ct-seg')?.scrollLeft||0;if(a==='rng'||a==='g')S[a]=+v;else S[a]=v;if(a==='ch')LS.set('cot-chart',v);const y=scrollY;again();lock();scrollTo(0,y);const n=$(`[data-${a}="${v}"]`);if(n){const s=n.closest('.ct-seg');if(s)s.scrollLeft=sl;n.focus({preventScroll:true})}return}}

/* ── дані CFTC: тільки читання відкритого API, без ключа; копія на пристрої для офлайну ── */
const API='https://publicreporting.cftc.gov/resource/',KEY='cot-data',FRESH=3*36e5;
const SRC=[['f','gpe5-46if',['GBP','EUR','JPY','CHF','AUD','CAD','NZD','DX','ES','NQ','YM','BTC','ETH'],[['dealer_positions_long_all','dealer_positions_short_all'],['asset_mgr_positions_long','asset_mgr_positions_short'],['lev_money_positions_long','lev_money_positions_short'],['other_rept_positions_long','other_rept_positions_short'],['nonrept_positions_long_all','nonrept_positions_short_all']]],
['c','72hh-3qpy',['XAU','XAG','CL'],[['prod_merc_positions_long','prod_merc_positions_short'],['swap_positions_long_all','swap__positions_short_all'],['m_money_positions_long_all','m_money_positions_short_all'],['other_rept_positions_long','other_rept_positions_short'],['nonrept_positions_long_all','nonrept_positions_short_all']]]];
let at=0,busy=false,failed=false;
async function fetchData(){const from=new Date(Date.now()-5.2*365*DAY).toISOString().slice(0,10),parts=await Promise.all(SRC.map(async([rep,id,keys,cols])=>{
const p=new URLSearchParams({$select:['cftc_contract_market_code','report_date_as_yyyy_mm_dd','open_interest_all',...cols.flat()].join(),$where:`report_date_as_yyyy_mm_dd>='${from}' and cftc_contract_market_code in(${keys.map(k=>`'${I[k].code}'`).join()})`,$limit:'50000'});
const res=await fetch(API+id+'.json?'+p,{signal:AbortSignal.timeout?.(25000)});if(!res.ok)throw new Error('CFTC '+res.status);return{rep,keys,cols,rows:await res.json()}}));
/* спільні дати для всіх інструментів: пропущений звіт одного не зсуває інших */
const by={};for(const x of parts)for(const row of x.rows)(by[row.cftc_contract_market_code]??={})[row.report_date_as_yyyy_mm_dd.slice(0,10)]=row;
const lists=parts.flatMap(x=>x.keys).map(k=>by[I[k].code]||{}),dates=Object.keys(lists[0]).sort().filter(d=>lists.every(l=>l[d]));if(dates.length<60)throw new Error('CFTC: мало звітів');
const ins={};for(const x of parts)for(const k of x.keys){const l=dates.map(d=>by[I[k].code][d]),n=f=>l.map(r=>{const v=+r[f];if(r[f]==null||!isFinite(v))throw new Error('CFTC: порожнє поле '+f);return v});ins[k]={rep:x.rep,oi:n('open_interest_all'),g:x.cols.map(c=>c.map(n))}}
return{dates,ins}}
function setData(d,t){D=d;DT=d.dates;T=DT.map(x=>Date.parse(x));LAST=T.length-1;at=t;cache={}}
async function load(force){if(!D)try{const c=JSON.parse(localStorage.getItem(KEY));if(c?.d?.dates)setData(c.d,c.at)}catch(_){}
if(busy||(!force&&D&&Date.now()-at<FRESH))return;busy=true;failed=false;if(!D)status();
try{const d=await fetchData(),changed=!D||d.dates.at(-1)!==DT.at(-1);setData(d,Date.now());try{localStorage.setItem(KEY,JSON.stringify({at,d}))}catch(_){}if(changed&&on){redraw()}}
catch(err){console.warn('COT',err);failed=true;if(!D)status()}finally{busy=false}}
const status=()=>{if(on&&!D)app.innerHTML=`<div class="ct-card ct-wait" role="status">${failed?`<b>Не вдалося отримати звіти CFTC</b><p class="mu">Перевір мережу й спробуй ще раз.</p><button type="button" class="ct-fb" id="retry">Спробувати ще раз</button>`:'<div class="ct-skel" aria-label="Завантажую звіти CFTC"><i></i><i></i><i></i><i></i></div>'}</div>`};

/* ── запуск ── */
let sig='';
function init(deps){APP=deps;root=APP.root;S=state();root.dataset.lv=S.lv;root.innerHTML='<div class="ct-dockwrap"><div class="ct-dock" id="dock"></div></div><div class="ct-main" id="app"></div><div class="ct-tip" id="tip" hidden></div>';app=$('#app');
root.addEventListener('click',click);
root.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const c=e.target.closest('.ct-nc,.ct-my');if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-r.left+'px');c.style.setProperty('--my',e.clientY-r.top+'px')},{passive:true});
root.addEventListener('input',e=>{if(e.target.id==='tm'){stop();seek(+e.target.value)}});
addEventListener('keydown',e=>{if(on&&e.key==='Escape'&&S.fs&&!APP.popOpen())$('#fs')?.click()});
let lw=innerWidth;addEventListener('resize',()=>{if(innerWidth===lw)return;lw=innerWidth;if(on)redraw()})}
function render(){const was=on;on=true;const sg_=JSON.stringify([location.hash,own()]);if(was&&sg_===sig)return;sig=sg_;PR=myPairs();cache={};
if(!D)load();if(!D){status();return}
route();load()}
function leave(){if(!on)return;stop();closeGuide(true);on=false;for(const k in BUB)BUB[k]?.api.vis(false);sig='';S.fs=false;lock();io?.disconnect();dockTo(false);$('#tip').hidden=true}
return{init,render,leave};
})();
