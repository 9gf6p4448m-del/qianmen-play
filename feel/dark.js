const QD=(()=>{
// ---------- 暗牌＋喊牌 engine (v13) ----------
let rnd=Math.random;
const CAT={a:'攻',d:'守',t:'陷',s:'術'};
const CATN={a:'攻擊',d:'防禦',t:'陷阱',s:'千術'};
const BEAT={d:'a',t:'d',a:'t'}; // key beats value
const beats=(x,y)=>BEAT[x]===y;
const counter=y=>Object.keys(BEAT).find(x=>BEAT[x]===y);
const CFG={coachHp:40,truceSilver:30,truceWind:2,escSilver:20,escN:3,baitBet:.3,huoBet:1,qiAtk:3,qiMode:1,qiW:.65,qiCalm:1,qiStart:0,tieSilver:5,readMul:27,handP:4,habPow:3,reactDet:1,eHp:1.2,deep:1,dmul:1,peekTie:1,chipMax:5,chipTie:.05,gallMax:5,xuMul:2,kongMul:4,gallDistrust:.15,gallReact:.08,amb:5,ambMax:3,ambClear:1,ambWin:0,startMax:2,setM:4,lean:1,avoid:1,hp:40,bet:8,betMul:2,windMax:3,windDmg:10,hand:3,refl:0.5,truthBonus:4,jiuding:6,hexiP:1.25,hexiE:1,fsDmg:3,jdMul:1.5,sjLose:15,sjWin:10,msDmg:5,up:3,glove:2,setB:3,setC:3,setTpo:3,rage:3,rageEvery:8};
const TRUTH={pa:.8,da:.95,yao:.85,lao:.6,boss:.45},REACT={pa:.9,da:.7,yao:.6,lao:.8,boss:.15};
// face fields: dmg, po, blk, heal (on 攻 = heal when it hits), trap, self, calm, stir, trick
// r: route for run cards (b 爆發 / t 千術 / c 控場), bait: dangerous card
const K={
 quan:{name:'拳腳',c:'a',o:'p',you:{dmg:6},foe:{dmg:5}},
 du:{name:'毒刃',c:'a',o:'p',you:{dmg:3,po:3},foe:{dmg:3}},
 jing:{name:'鏡盾',c:'d',o:'p',you:{blk:8},foe:{blk:8}},
 jie:{name:'借刀',c:'t',o:'p',you:{trap:7},foe:{trap:5}},
 er:{name:'餌',c:'t',o:'p',you:{trap:5},foe:{trap:2}},
 kan:{name:'看破',c:'s',o:'p',you:{trick:'peek'},foe:{trick:'peek'}},
 duan:{name:'斷魂刀',c:'a',o:'p',r:'b',you:{dmg:10},foe:{dmg:8}},
 tgj:{name:'透骨釘',c:'a',o:'p',r:'b',you:{dmg:8,po:1},foe:{dmg:4}},
 zui:{name:'孤注一擲',c:'a',o:'p',r:'b',you:{dmg:14},foe:{dmg:11}},
 xue:{name:'血契',c:'a',o:'p',r:'b',you:{dmg:12,self:3},foe:{dmg:6}},
 xian:{name:'對賭',c:'t',o:'p',r:'t',you:{trap:9},foe:{trap:6}},
 jili:{name:'鐵蒺藜',c:'t',o:'p',r:'t',you:{trap:5,po:2},foe:{trap:4}},
 thr:{name:'偷天換日',c:'s',o:'p',r:'t',you:{trick:'swap'},foe:{trick:'swap'}},
 sq:{name:'順手牽羊',c:'s',o:'p',r:'t',you:{trick:'steal'},foe:{trick:'steal'}},
 mi:{name:'迷香',c:'d',o:'p',r:'c',you:{blk:7,calm:1},foe:{blk:5}},
 tbs:{name:'鐵布衫',c:'d',o:'p',r:'c',you:{blk:6,heal:4,calm:1},foe:{blk:6,heal:3}},
 xi:{name:'吸星',c:'a',o:'p',r:'c',you:{dmg:6,heal:4},foe:{dmg:4,heal:3}},
 ban:{name:'絆索',c:'t',o:'p',r:'m',you:{trap:9,lay:1},foe:{trap:1,lay:1}},
 lian:{name:'連環扣',c:'t',o:'p',r:'m',you:{trap:11,chain:1},foe:{trap:2,chain:1}},
 yin:{name:'引蛇',c:'t',o:'p',r:'m',you:{trap:10,lure:1},foe:{trap:2,lure:1}},
 xu:{name:'虛張',c:'a',o:'p',r:'g',you:{dmg:5,bluff:2},foe:{dmg:4,bluff:1}},
 mian:{name:'面不改色',c:'d',o:'p',r:'g',you:{blk:6,nerve:1},foe:{blk:5,nerve:1}},
 kong:{name:'空城計',c:'s',o:'p',r:'g',you:{trick:'kong'},foe:{trick:'kong'}},
 suo:{name:'梭哈',c:'a',o:'p',r:'k',you:{dmg:7,allin:3},foe:{dmg:4,allin:3}},
 dui:{name:'對沖',c:'d',o:'p',r:'k',you:{blk:9,hedge:4},foe:{blk:5,hedge:4}},
 chou:{name:'抽水',c:'t',o:'p',r:'k',you:{trap:7,rake:1},foe:{trap:3,rake:1}},
 jc:{name:'金蟬脫殼',c:'s',o:'p',r:'c',you:{trick:'shield'},foe:{trick:'shield'}},
  tlw:{name:'天羅地網',c:'t',o:'p',r:'m',lock:1,you:{trap:8,lay:1,po:2},foe:{trap:2,lay:1}},
 tiez:{name:'鐵嘴',c:'d',o:'p',r:'g',lock:1,you:{blk:7,bluff:1},foe:{blk:5,bluff:1}},
 fanb:{name:'翻本',c:'d',o:'p',r:'k',lock:1,you:{blk:7,rake:1},foe:{blk:5,rake:1}},
 pozhan:{name:'破綻',c:'a',o:'p',fixed:1,you:{dmg:0},foe:{dmg:10}},
 hu:{name:'虎頭鍘',c:'a',o:'p',bait:1,you:{dmg:12},foe:{dmg:12}},
 huo:{name:'火藥桶',c:'a',o:'p',bait:1,you:{dmg:10,stir:1},foe:{dmg:10,stir:1}},
 jin:{name:'金元寶',c:'d',o:'p',bait:1,you:{blk:2,heal:6},foe:{blk:2,heal:12}},
 dao:{name:'短刀',c:'a',o:'e',you:{dmg:4},foe:{dmg:7}},
 shai:{name:'灌鉛骰',c:'a',o:'e',you:{dmg:5},foe:{dmg:9}},
 gun:{name:'棍棒',c:'a',o:'e',you:{dmg:5},foe:{dmg:8}},
 dun:{name:'藤牌',c:'d',o:'e',you:{blk:5},foe:{blk:9}},
 zhen:{name:'銀針',c:'t',o:'e',you:{trap:4},foe:{trap:8}},
 yao:{name:'回春散',c:'d',o:'e',you:{blk:4,heal:3},foe:{blk:6,heal:8}},
 tou:{name:'千里眼',c:'s',o:'e',you:{trick:'peek'},foe:{trick:'peek'}},
 huoq:{name:'火拳',c:'a',o:'e',you:{dmg:9,stir:1},foe:{dmg:12}},
 tian:{name:'甜言蜜語',c:'s',o:'e',you:{trick:'sweet'},foe:{trick:'sweet'}},
};
// ---------- 卡牌深化（草稿）：剋到 w / 打平 t / 被剋 l 的附帶。只在 CFG.deep 時生效 ----------
const DEEP={
 quan:{you:{t:{dmg:2}},foe:{t:{dmg:2}}},
 du:{you:{w:{po:2}},foe:{w:{po:1}}},
 duan:{you:{w:{dmg:3,chainW:5,chainNL:1}},foe:{w:{dmg:2,chainW:4,chainNL:1}}},
 zui:{you:{w:{dmg:5},l:{self:5}},foe:{w:{dmg:3},l:{self:4}}},
 tgj:{you:{l:{poO:3}},foe:{l:{poO:1}}},
 xue:{you:{l:{nAtk:6}},foe:{l:{nAtk:2}}},
 xi:{you:{t:{heal:3}},foe:{t:{heal:2}}},
 dao:{you:{t:{dmg:2}},foe:{t:{dmg:2}}},
 shai:{you:{w:{dmg:2}},foe:{w:{dmg:3}}},
 gun:{you:{l:{nAtk:2}},foe:{l:{nAtk:2}}},
 jing:{you:{w:{rfull:.75}},foe:{w:{rfull:.75}}},
 mi:{you:{t:{nPeek:1}},foe:{t:{nPeek:1}}},
 tbs:{you:{l:{nMul:1}},foe:{l:{nMul:1}}},
 mian:{you:{t:{gall:1}},foe:{t:{gall:1}}},
 dun:{you:{t:{nBlk:2}},foe:{t:{nBlk:3}}},
 yao:{you:{l:{healHalf:1}},foe:{l:{healHalf:1}}},
 jie:{you:{w:{trap:3}},foe:{w:{trap:2}}},
 er:{you:{l:{hurtO:4}},foe:{l:{hurtO:1}}},
 xian:{you:{t:{steal:1}},foe:{}},
 jili:{you:{w:{po:2}},foe:{w:{po:2}}},
 tlw:{you:{w:{trap:3},t:{poO:2}},foe:{w:{trap:2}}},
 tiez:{you:{w:{nAtk:3},t:{gall:1}},foe:{t:{gall:1}}},
 fanb:{you:{t:{heal:2},l:{nBlk:4}},foe:{l:{nBlk:2}}},
 zhen:{you:{w:{po:1}},foe:{w:{po:2}}},
};
const RES={w:'剋到',t:'打平',l:'被剋'};
// 一條附帶的短句。side 'p' = 你用那面（你是出牌的人），'e' = 敵用那面（他是出牌的人）
function rdesc(x,side){const P=side==='p',me=P?'你':'他',ot=P?'他':'你',o=[];
 if(x.dmg)o.push(`多打 ${x.dmg}`+(x.chainW?`（上一手沒被剋：多打 ${x.chainW}）`:''));
 if(x.trap)o.push(`多打 ${x.trap}`);if(x.po)o.push(`${ot}再中毒 ${x.po} 層`);if(x.heal)o.push(`多回 ${x.heal}`);
 if(x.self)o.push(`${me}多失去 ${x.self}`);if(x.rfull)o.push(`反彈改成擋下的${x.rfull>=1?'全部':'四分之三'}`);
 if(x.healHalf)o.push('照回一半');if(x.poO)o.push(`${ot}照樣中毒 ${x.poO} 層`);if(x.hurtO)o.push(`${ot}也受 ${x.hurtO}`);
 if(x.nAtk)o.push(`${me}下一手出攻，多打 ${x.nAtk}`);if(x.nBlk)o.push(`${me}下一手出守，多擋 ${x.nBlk}`);if(x.nMul)o.push(`${me}下一手 ×1.5`);
 if(x.nPeek)o.push(P?'下一手先看他蓋哪類':'下一手他先看你蓋哪類');if(x.steal)o.push(P?'拿他一張手牌':'他拿你一張手牌');if(x.gall)o.push(`${me}底氣再 +${x.gall}`);
 return o.join('，')}
function riders(k,side){if(!CFG.deep)return[];const D=(QD.DEEPX||DEEP)[k];const d=D&&D[side==='p'?'you':'foe'];if(!d)return[];return['w','t','l'].filter(r=>d[r]).map(r=>[r,rdesc(d[r],side)])}
const DS=(x,o)=>{const D={...DEEP};for(const k in o)D[k]=o[k];return D};
const NUMS=['dmg','po','blk','heal','trap','self'];
function face(k,side,u){const f={...K[k][side==='p'?'you':'foe']};
 if(side==='p'&&u==='+'){if(f.trick)f.free=1;else{let n=0;for(const x of['dmg','blk','trap'])if(f[x]){f[x]+=CFG.up;n++}if(!n&&f.heal)f.heal+=CFG.up}}
 if(side==='e'&&u==='-'){for(const x of NUMS)if(f[x])f[x]=Math.floor(f[x]/2);if(f.trick)f.dud=1}
 return f}
const TRICK={kong:`拿底氣 ×${CFG.kongMul} 打他，底氣歸零`,peek:'他先蓋，你看他蓋哪類。打平：補抽一張',swap:'亮牌後被剋：換成手上剋得回去的牌',steal:'從他手上隨手摸走 1 張',shield:'這回合被剋：他的牌對你無效，加碼也不賠',sweet:`他下回合只拿 ${2} 張`};
const ETRICK={kong:`拿他的底氣 ×${CFG.kongMul} 打你，他的底氣歸零`,peek:'他先看你蓋哪類，再出剋你的牌。打平：他補抽一張',swap:'他亮牌後被你剋：換成手上剋你的牌',steal:'他從你手上隨手摸走 1 張',shield:'這回合被你剋：你的牌對他無效',sweet:`你下回合只拿 ${3} 張`};
function text(k,side,u,mode){const d=K[k],f=face(k,side,u),c=d.c;const R=mode==='base'?[]:riders(k,side).map(([r,t])=>`${RES[r]}：${t}`);
 if(f.trick){if(side==='p')return`千術，${f.free?'不升風聲':'風聲 +1'}。${TRICK[f.trick]}`;return f.dud?'他用了也無效':ETRICK[f.trick]}
 const o=[];
 if(side==='p'){
  if(f.dmg)o.push(`打 ${f.dmg}`);if(f.po)o.push(c==='t'?`踩中：他再中毒 ${f.po} 層`:`他沒出守：中毒 ${f.po} 層`);if(f.blk)o.push(`擋 ${f.blk}，反彈擋下的一半`);
  if(f.heal)o.push(c==='a'?`打中：回 ${f.heal}`:`他沒出陷：回 ${f.heal}`);if(f.trap)o.unshift(`他出守：打 ${f.trap}`);
  if(f.self)o.push(`你自損 ${f.self}`);if(f.calm)o.push('風聲 −1');if(f.stir)o.push('風聲 +1');
  if(f.lay)o.push('被剋也留下 1 個埋伏');if(f.chain)o.push('這回合他踩埋伏：你每個埋伏多算一次');if(f.lure)o.push('喊守出這張，不算吹牛。他出陷剋你：多留 1 個埋伏');
  if(f.bluff)o.push(`喊別類又剋到他：再打底氣 ×${f.bluff}`);if(f.nerve)o.push('打出：底氣 +1。下次吹牛被拆穿，不升風聲');
  if(f.allin)o.push(`加碼又剋到他：花光籌碼，每個多打 ${f.allin}`);if(f.hedge)o.push(`加碼被剋：只賠 ${f.hedge}`);if(f.rake)o.push('加碼後互不相剋：也拿 1 籌碼');
 }else{
  if(f.dmg)o.push(`打你 ${f.dmg}`);if(f.po)o.push(c==='t'?`踩中：你再中毒 ${f.po} 層`:`你沒出守：中毒 ${f.po} 層`);if(f.blk)o.push(`他擋 ${f.blk}，反彈擋下的一半`);
  if(f.heal)o.push(c==='a'?`打中：他回 ${f.heal}`:`你沒出陷：他回 ${f.heal}`);if(f.trap)o.unshift(`你出守：受 ${f.trap}`);
  if(f.stir)o.push('風聲 +1');
  if(f.lay)o.push('被剋也留下 1 個埋伏');if(f.chain)o.push('這回合你踩埋伏：他每個埋伏多算一次');if(f.lure)o.push('他喊守出這張，不算吹牛。你出陷：他多留 1 個埋伏');
  if(f.bluff)o.push(`他喊別類又剋到你：再打他的底氣 ×${f.bluff}。這張在手，他嘴就不老實`);if(f.nerve)o.push('他打出：底氣 +1。他下次吹牛被拆穿，不扣生命');
  if(f.allin)o.push(`他加碼又剋到你：花光他的籌碼，每個多打 ${f.allin}。這張在手，他手就癢`);if(f.hedge)o.push(`他加碼被剋：只賠 ${f.hedge}`);if(f.rake)o.push('他加碼後互不相剋：也拿 1 籌碼');
 }
 const b=o.join('。')||'沒有效果';return R.length?b+'。'+R.join('。'):b;}
const DECK=['quan','quan','du','du','duan','jing','jing','tbs','xian','jie','kan','thr'];
const FOE={
 pa:{name:'扒手',hp:28,cards:['dao','dao','shai','zhen'],ai:'pa',
  pool:['pa1','pa2','pa3','pa4','pa5','pa6','pa7'],habit:'急躁，手腳快。',shoutHabit:'喊牌多半說真話。'},
 da:{name:'打手',hp:31,cards:['gun','gun','dun','yao'],ai:'da',
  pool:['da1','da2','da3','da4','da5','da6','da7'],habit:'老實，力氣大。',shoutHabit:'喊牌幾乎都說真話。'},
 yao:{name:'藥師',hp:35,cards:['yao','yao','zhen','zhen'],ai:'yao',
  pool:['yao1','yao2','yao3','yao4','yao5','yao6','yao7'],habit:'保守，會用毒。',shoutHabit:'喊牌多半說真話。'},
 lao:{name:'老千',hp:34,cards:['zhen','shai','tou','dao'],ai:'lao',
  pool:['lao1','lao2','lao3','lao4','lao5','lao6','lao7'],habit:'奸巧，滿嘴跑馬。',shoutHabit:'喊牌常常吹牛，你喊什麼他也常反著想。'},
 boss:{name:'賭坊老闆',hp:50,cards:['shai','shai','tou','yao'],ai:'boss',boss:1,
  pool:['boss1','boss2','boss3','boss4','boss5','boss6','boss7'],habit:'沉得住氣，手上最多的那一類是他的明牌。',shoutHabit:'喊牌常常吹牛；他信不信你喊的，要看你之前老不老實。'},
 // v24 千門八將. tier 2 = act 2 (reads one thing), 3 = act 3 (reads two), 4 = 正將／影子 (reads everything)
 feng:{name:'風將',hp:42,cards:['dun','zhen','zhen','shai'],ai:'feng',tier:2,pool:['feng1','feng2','feng3','feng4','feng5','feng6','feng7'],read:'讀你這一場出過哪些類別。',habit:'耳目靈通，記得你每一手。',shoutHabit:'從不喊牌，也不理你喊什麼。'},
 yaoj:{name:'謠將',hp:44,cards:['dao','dao','yao','zhen'],ai:'yaoj',tier:2,liar:1,pool:['yaoj1','yaoj2','yaoj3','yaoj4','yaoj5','yaoj6'],read:'讀你喊的牌。',habit:'專放消息，專聽消息。',shoutHabit:'他喊的牌一定是假的；謊話被拆穿也不扣他生命。'},
 fan:{name:'反將',hp:40,cards:['gun','dun','zhen','shai'],ai:'fan',tier:2,pool:['fan1','fan2','fan3','fan4','fan5','fan6'],read:'讀你手上各類有幾張。',habit:'看你的牌下菜。',shoutHabit:'永遠喊你手上最多的那一類。'},
 ti:{name:'提將',hp:58,cards:['zhen','zhen','dun','yao'],ai:'ti',tier:2,boss:1,amb0:2,pool:['ti1','ti2','ti3','ti4','ti5','ti6'],read:'讀你什麼時候加碼。',habit:'開局就埋好兩個伏，半血再補一個。',shoutHabit:'喊牌一半真一半假；你喊的，他看你老不老實再決定信不信。'},
 tuo:{name:'脫將',hp:44,cards:['dao','dao','dun','yao'],ai:'tuo',tier:3,esc:1,pool:['tuo1','tuo2','tuo3','tuo4','tuo5','tuo6'],read:'讀上一手誰剋誰，還有雙方血量。',habit:'打不贏就跑：半血後倒數三回合，沒打倒他就帶著你 20 兩溜走。',shoutHabit:'喊牌多半說真話。'},
 chu:{name:'除將',hp:46,cards:['dun','dun','yao','shai'],ai:'chu',tier:3,truce:1,pool:['chu1','chu2','chu3','chu4','chu5','chu6'],read:'讀你的血量和風聲。',habit:'半血時會開口求和一次。',shoutHabit:'喊牌多半說真話。'},
 huo:{name:'火將',hp:42,cards:['huoq','huoq','gun','gun'],ai:'huo',tier:3,huo:1,pool:['huo1','huo2','huo3','huo4','huo5','huo6'],read:'讀你這一場升了幾次風聲，和你上一手。',habit:'你每升一次風聲，他下一手一定出「攻」並加碼。',shoutHabit:'從不喊牌。'},
 zheng:{name:'正將',hp:60,cards:['tian','tou','shai','dun'],ai:'zheng',tier:4,net:1,pool:['zheng1','zheng2','zheng3','zheng4','zheng5','zheng6'],read:'讀你信不信他喊的、你出過的類別、你什麼時候加碼。',habit:'先說真話養信用，等你照他喊的剋他兩次就收網。',shoutHabit:'喊牌一直是真的，直到收網那一手。'},
 ying:{name:'影子',hp:75,cards:[],ai:'ying',tier:4,boss:1,shadow:1,fixed:1,pool:['ying1','ying2'],read:'什麼都讀：你出過的、上一手、你喊的、你加碼的。',habit:'拿你牌組的複本跟你打；半血後反著學你。',shoutHabit:'你多老實他就多老實；半血後反過來。'},
};
const TELL={y:'他用指節敲了兩下桌面。',n:'他神色如常，慢慢喝了口茶。'};
// v41 習慣池: each foe has a pool of 6 to 8 habits; every fight draws CFG.habDraw (3) of them, shown at the start. Tutorial keeps its first three, 影子 keeps both.
function habDraw(F,h,tut){const P=F.pool,n=CFG.habDraw||3;if(tut||F.fixed||P.length<=n)return P.slice(0,Math.max(n,F.fixed?P.length:n));
 const rest=shuffle(P.filter(x=>x!==h));const o=h?[h].concat(rest.slice(0,n-1)):rest.slice(0,n);return o.sort((a,b)=>P.indexOf(a)-P.indexOf(b))}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
// o: {deck:[{k,u}], hp, max, wind, relics:[], set, ehp}
function create(fk,o){o=o||{};const F=FOE[fk];const ehp=o.coach?CFG.coachHp:Math.round((o.ehp||F.hp)*(o.tut?1:(CFG.eHp||1)));
 const deck=(o.deck||DECK.map(k=>({k,u:null}))).map(c=>({k:c.k,u:c.u||null}));
 const rel=o.relics||[];
 const S={F,fk,ai:F.ai,name:F.name,hp:{p:o.hp??CFG.hp,e:ehp},max:{p:o.max??CFG.hp,e:ehp},po:{p:0,e:0},wind:o.wind||0,round:0,
  draw:shuffle(deck.concat(F.shadow?deck.map(c=>({k:c.k,u:c.u,sh:1})):F.cards.concat(o.extraE?F.cards.slice(0,o.extraE):[],o.coach?['dun']:[]).map(k=>({k,u:null}))).map((c,id)=>({id,k:c.k,u:c.u,sh:c.sh||0}))),disc:[],hand:{p:[],e:[]},log:[],phase:null,over:null,
  cover:{p:null,e:null},bet:{p:false,e:false},peek:{p:false,e:false},swap:{p:false,e:false},shield:{p:false,e:false},trickUsed:false,last:null,hist:[],
  shoutOn:true,shout:{p:null,e:null},rec:{p:{n:0,t:0},e:{n:0,t:0}},ePlan:null,tut:!!o.tut,hab:null,habSw:o.noSw?1:0,post:null,_lik:null,rel,set:o.set||null,freeTricks:0,lost:0,rage:0,tell:null,bossPlan:null,amb:{p:0,e:0},gall:{p:0,e:0},nerve:{p:0,e:0},chip:{p:0,e:0},carry:{p:{},e:{}},dstat:null,pmem:o.pmem||null,hero:o.hero||null,silver0:o.silver||0,windFloor:o.windFloor||0,reshuf:!!o.reshuf,hideHab:!!o.hideHab,silverGain:0,eat:{n:0,y:null},fol:0,baitEaten:0,huoQ:0,huoQs:0,huoEat:0,esc:0,lim:{p:0,e:0},aside:{p:[],e:[]}};
 if(S.hero==='qi'&&CFG.qiStart&&S.wind<CFG.qiStart){S.wind=CFG.qiStart;log(S,`啞巴阿七一上桌就有人盯著：風聲至少 ${CFG.qiStart}。`,'wind')}S.pool=habDraw(F,o.hab,S.tut);S.hab=o.hab||(S.tut||F.fixed?S.pool[0]:S.pool[Math.floor(rnd()*S.pool.length)]);if(o.eliteAmb){S.amb.e=Math.min(CFG.ambMax,S.amb.e+o.eliteAmb);log(S,`${F.name}是堂主，開局先埋 ${o.eliteAmb} 個伏。`,'bad')}if(F.amb0){S.amb.e=Math.max(S.amb.e,F.amb0);log(S,`${F.name}開局先埋好 ${F.amb0} 個伏：你出守就全踩中。`,'bad')}S.post={};S.pool.forEach(h=>S.post[h]=1/S.pool.length);if(!S.tut&&!F.fixed&&!o.hideHab&&!o.noSw&&F.pool.length>S.pool.length)log(S,`${F.name}有 ${F.pool.length} 種習慣，這場抽出 ${S.pool.length} 種：${S.pool.map((h,i)=>`（${'一二三四五'[i]}）${HAB[h].n}`).join('')}。他用其中一種，剩半血時暗中換。`,'sys');
 S.handN=(CFG.handP||CFG.hand)+(rel.includes('xiu')?1:0);
 if(rel.includes('qian'))S.freeTricks++;
 if(S.set==='t'){S.freeTricks++;S.po.e+=CFG.setTpo;log(S,`暗算成套：${S.name}開局中毒 ${CFG.setTpo} 層。`,'sys')}
 {const st=o.start||{},n=x=>Math.min(CFG.startMax,st[x]||0);S.gall.p=n('g');S.chip.p=n('k');S.amb.p=Math.min(CFG.ambMax,n('m'));const t=[S.gall.p?`${S.gall.p} 點底氣`:'',S.chip.p?`${S.chip.p} 個籌碼`:'',S.amb.p?`${S.amb.p} 個埋伏`:''].filter(Boolean);if(t.length)log(S,`流派牌：你開局帶 ${t.join('、')}。`,'sys')}
 if(S.set==='c'&&S.wind>0){S.wind--;log(S,`控場成套：風聲降到 ${S.wind}。`,'sys')}
 if(o.coach&&!F.shadow)coachStack(S);
 for(let i=0;i<S.handN;i++)draw(S,'p');for(let i=0;i<CFG.hand;i++)draw(S,'e');
 startRound(S);return S;}
// v42 新手教學：只有畫面上的教學局會開（o.coach），模擬不會走到這裡
const COACH={1:{sh:'a',c:'a',b:true},2:{sh:'d',c:'d',b:false},3:{sh:'a',c:'t',b:false}};
const coR=S=>S.coach?COACH[S.round]:null;
function coachStack(S){const take=(f)=>{const j=S.draw.findIndex(f);return j<0?null:S.draw.splice(j,1)[0]};
 const P=[take(c=>c.k==='jing')||take(c=>K[c.k].c==='d'&&K[c.k].o==='p'),take(c=>K[c.k].c==='t'&&K[c.k].o==='p'),take(c=>c.k==='quan')||take(c=>K[c.k].c==='a'&&K[c.k].o==='p'),take(c=>c.k==='kan')];
 const E=[take(c=>c.k==='dao'),take(c=>c.k==='dun'),take(c=>c.k==='zhen')];
 if(P.some(x=>!x)||E.some(x=>!x)){S.draw=shuffle(S.draw.concat(P.concat(E).filter(Boolean)));return}
 S.draw=S.draw.concat(E.slice().reverse(),P.slice(0,S.handN).reverse());S.coach=1}
function log(S,t,c){S.log.push({t,c:c||''})}
function draw(S,s){if(!S.draw.length){if(!S.disc.length)return null;S.draw=shuffle(S.disc);S.disc=[];log(S,'牌堆見底，棄牌洗回去。','sys')}let c=S.draw.pop();if(s==="e"&&QD.drawHook)c=QD.drawHook(S,c);S.hand[s].push(c);return c}
const NM=(S,s)=>s==='p'?'你':S.name;
function hurt(S,s,n){if(n<=0)return 0;S.hp[s]=Math.max(0,S.hp[s]-n);
 if(s==='p'&&S.rel.includes('xuegu')){S.lost+=n;while(S.lost>=CFG.rageEvery){S.lost-=CFG.rageEvery;S.rage+=CFG.rage}}
 return n}
function heal(S,s,n){const h=Math.max(0,Math.min(n,S.max[s]-S.hp[s]));S.hp[s]+=h;return h}
function checkOver(S){if(S.over)return true;if(S.hp.p<=0||S.hp.e<=0){S.over={winner:S.hp.e<=0&&S.hp.p>0?'p':'e'};S.phase='over';log(S,S.over.winner==='p'?`你贏了${S.name}。`:`你被${S.name}打倒了。`,'sys');return true}return false}
function windUp(S){S.wind++;if(S.F.huo){S.huoQ++;log(S,`火將聽到風聲：他下一手必出攻，還加碼。`,'bad')}let t=`風聲 ${S.wind}／${CFG.windMax}`;if(S.wind>=CFG.windMax){S.wind=S.windFloor||0;if(S.rel.includes('fengsheng')){S.windX=1;if(CFG.fsDmg)hurt(S,'p',CFG.fsDmg);t+=`，風聲滿了。風生水起：火將只打你 ${CFG.fsDmg}，你下一手效果兩倍`}else{const dm=S.rel.includes('menshen')&&!S.msUsed?(S.msUsed=1,CFG.msDmg):CFG.windDmg;hurt(S,'p',dm);t+=`，風聲滿了，火將出手，你失去 ${dm} 生命${dm<CFG.windDmg?'（門神擋了一半）':''}`}}log(S,t,'wind');checkOver(S)}
function calm(S){if(S.wind>0){S.wind--;log(S,`風聲降到 ${S.wind}／${CFG.windMax}`,'sys')}}
const handCats=h=>h.filter(c=>K[c.k].c!=='s').map(c=>K[c.k].c);
function bossRead(S){ // public: his most common cat (明牌) and the cat that beats your counter to it
 const cs=handCats(S.hand.e);if(!cs.length)return{m:null,tgt:null};const cnt={};cs.forEach(x=>cnt[x]=(cnt[x]||0)+1);
 const m=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]||'adt'.indexOf(a)-'adt'.indexOf(b))[0];
 const px=handCats(S.hand.p).includes(counter(m))?counter(m):null;const tgt=px&&cs.includes(counter(px))?counter(px):null;return{m,tgt}}
function startRound(S){
 if(checkOver(S))return;
 S.round++;S.cover={p:null,e:null};S.bet={p:false,e:false};S.peek={p:false,e:false};S.swap={p:false,e:false};S.shield={p:false,e:false};S.trickUsed=false;S.eCommitted=false;S.last=null;S.tell=null;S.bossPlan=null;
 for(const s of['p','e'])if(S.po[s]){hurt(S,s,S.po[s]);log(S,`${NM(S,s)}中毒，失去 ${S.po[s]} 生命。`,'po');S.po[s]--}
 if(checkOver(S))return;
 habCheck(S);S.huoQs=S.huoQ;
 for(const s of['p','e'])if(S.lim[s]){const n=S.lim[s];S.lim[s]=0;while(S.hand[s].length>n){const j=Math.floor(rnd()*S.hand[s].length);S.aside[s].push(S.hand[s].splice(j,1)[0])}if(S.aside[s].length)log(S,s==='p'?`甜言蜜語：這回合你只拿 ${n} 張牌。`:`甜言蜜語：這回合${S.name}只拿 ${n} 張牌。`,s==='p'?'bad':'good')}
 if(S.F.truce&&!S.truceAsk&&S.hp.e>0&&S.hp.e<=S.max.e/2){S.truceAsk=1;S.phase='truce';log(S,`${S.name}開口求和：「到此為止，給你 ${CFG.truceSilver} 兩，風聲我替你壓下 ${CFG.truceWind} 點。」接受：這場收手，不拿牌和遺物。`,'tell');return}
 contRound(S)}
function truce(S,yes){if(S.phase!=='truce')return false;if(yes){S.over={winner:'truce'};S.phase='over';log(S,`你接受了${S.name}的求和。`,'sys')}else{log(S,`你不收，${S.name}只好接著打。`,'sys');contRound(S)}return true}
function contRound(S){
 // enemy trick
 const allS=S.hand.e.every(c=>K[c.k].c==='s');const ti=S.hand.e.findIndex(c=>K[c.k].c==='s'&&!(face(c.k,'e',c.u).trick==='kong'&&S.gall.e<2&&!allS));
 if(ti>=0&&!coR(S)&&eWantsTrick(S)){const c=S.hand.e.splice(ti,1)[0];S.disc.push(c);const f=face(c.k,c.sh?'p':'e',c.u);
  if(f.dud)log(S,`${S.name}用了千術「${K[c.k].name}」，可是這張被你動過手腳，無效。`,'etrick');
  else{log(S,`${S.name}用了千術「${K[c.k].name}」：${ETRICK[f.trick]}。`,'etrick');doTrick(S,'e',f.trick)}
  if(c.sh)S.disc.pop();
  if(K[c.k].o==='p'&&!c.sh&&S.rel.includes('glove')){hurt(S,'e',CFG.glove);log(S,`倒刺手套：${S.name}用了你的牌，失去 ${CFG.glove} 生命。`,'good')}
  draw(S,'e');if(checkOver(S))return}
 if(S.ai==='boss'){if(HAB[S.hab].tell){const{m,tgt}=bossRead(S);const bluff=!!tgt&&rnd()<.5;S.bossPlan=bluff?tgt:m;S.tell=rnd()<(bluff?.8:.2)}else S.tell=rnd()<.4;log(S,'賭坊老闆：'+(S.tell?TELL.y:TELL.n),'tell')}
 S.shout={p:null,e:null};S.ePlan=null;S._lik=null;S.miPeek={p:false,e:false};
 if(CFG.deep&&S.carry.e.nPeek){S.peek.e=true;S.miPeek.e=true;log(S,`${S.name}上一手打平看出門道，這回合先看你蓋哪類。`,'peek')}
 S.peekI=(S.hero==='shen'||(S.round===1&&S.rel.includes('laohua')))&&S.hand.e.length?Math.floor(rnd()*S.hand.e.length):-1;
 const w=planD(S,S.hab,true);S.ePlan=pickC(w);S.phase='shout';
}
function eWantsTrick(S){if(!S.hand.e.some(c=>K[c.k].c!=='s'))return true;return S.ai==='boss'||S.ai==='lao'?rnd()<.7:rnd()<.5}
function doTrick(S,s,tr){const o=s==='p'?'e':'p';
 if(tr==='peek'){S.peek[s]=true;if(s==='p'){if(!S.peek.e){eCover(S);S.eCommitted=true;log(S,S.cover.e.k?`${S.name}先蓋了一張「${CAT[K[S.cover.e.k].c]}」。`:`${S.name}手上只有千術，只能空手。`,'peek')}else log(S,`可是${S.name}也在看你，兩邊都看破，誰也沒佔便宜。`,'peek')}}
 else if(tr==='kong'){const n=S.gall[s]*CFG.kongMul;S.gall[s]=0;if(n){hurt(S,o,n);log(S,s==='p'?`空城計：你把底氣全押上，${S.name}受 ${n} 傷害，你的底氣歸零。`:`${S.name}用空城計把底氣全押上，你受 ${n} 傷害，他的底氣歸零。`,s==='p'?'good':'bad');checkOver(S)}else log(S,s==='p'?'空城計：你還沒有底氣，無效。':`${S.name}用空城計，可是他沒有底氣，無效。`,'sys')}
 else if(tr==='swap')S.swap[s]=true;
 else if(tr==='sweet'){S.lim[o]=s==='p'?2:3;log(S,s==='p'?`甜言蜜語：${S.name}下回合只拿 2 張牌。`:`${S.name}的甜言蜜語：你下回合只拿 3 張牌。`,s==='p'?'ptrick':'etrick')}
 else if(tr==='shield')S.shield[s]=true;
 else if(tr==='steal'){const h=S.hand[o];if(!h.length){log(S,`${NM(S,o)}手上沒牌可拿。`,'sys');return}const j=Math.floor(rnd()*h.length);const c=h.splice(j,1)[0];S.hand[s].push(c);
  log(S,s==='p'?`你從${S.name}手上拿走「${K[c.k].name}」（${CAT[K[c.k].c]}）。`:`${S.name}從你手上拿走「${K[c.k].name}」（${CAT[K[c.k].c]}）。`,s==='p'?'ptrick':'etrick');
  if(s==='p'&&S.eCommitted&&S.cover.e===c)S.eCommitted=false}}
// ---------- tricks (player) ----------
function trickCost(S,c){return face(c.k,'p',c.u).free||S.freeTricks>0?0:1}
function canTrick(S,i){const c=S.hand.p[i];return S.phase==='cover'&&!S.trickUsed&&c&&K[c.k].c==='s'}
function useTrick(S,i,pay){if(!canTrick(S,i))return false;const c=S.hand.p.splice(i,1)[0];if(!c.sh)S.disc.push(c);S.trickUsed=true;const f=face(c.k,'p',c.u);
 const free=f.free?1:S.freeTricks>0?(S.freeTricks--,2):pay==='chip'&&S.chip.p>0?(S.chip.p--,3):0;
 log(S,`你用了千術「${K[c.k].name}」${free===1?'（升級過，不升風聲）':free===2?'（這次不升風聲）':free===3?`（付 1 個籌碼，不升風聲；還剩 ${S.chip.p} 個）`:''}。`,'ptrick');
 doTrick(S,'p',f.trick);
 draw(S,'p');if(!free)windUp(S);return true}
// ---------- enemy AI: habits ----------
// each enemy has a pool of 6 to 8 habits (v41); every fight draws 3, uses one, and at half HP silently switches to another of those 3.
const lastH=S=>S.hist[S.hist.length-1];
const HAB={
 pa1:{n:'出「攻」時很愛加碼',truth:.8,react:{k:'bel',p:.5},bet:(S,c)=>c==='a'?.8:.1,w:(S,c)=>c==='a'?3:1},
 pa2:{n:'愛連出同一類',truth:.8,react:{k:'bel',p:.3},bet:()=>.3,w:(S,c)=>{const h=lastH(S);return h&&h.ec?(c===h.ec?8:1):(c==='a'?2:1)}},
 pa3:{n:'被剋了一定換一類，沒被剋就照舊',truth:.8,react:{k:'bel',p:.3},bet:()=>.3,w:(S,c)=>{const h=lastH(S);if(!h||!h.ec)return c==='a'?2:1;return h.pc&&beats(h.pc,h.ec)?(c===h.ec?.02:1):(c===h.ec?5:1)}},
 da1:{n:'硬攻到底',truth:.95,react:{k:'bel',p:.2},bet:()=>.15,w:(S,c)=>c==='a'?8:1},
 da2:{n:'受了傷就改出「守」',truth:.95,react:{k:'bel',p:.2},bet:()=>.15,w:(S,c)=>{const h=lastH(S);return h&&h.eHurt?(c==='d'?8:1):(c==='a'?4:1)}},
 da3:{n:'把你喊的當真，專出剋你喊的那類',truth:.95,react:{k:'ctr',p:.9},bet:()=>.15,w:(S,c)=>c==='a'?2:1},
 yao1:{n:'愛下陷阱',truth:.85,react:{k:'bel',p:.3},bet:()=>.15,w:(S,c)=>c==='t'?5:1},
 yao2:{n:'學你上一手',truth:.85,react:{k:'bel',p:.2},bet:()=>.15,w:(S,c)=>{const h=lastH(S);return h&&h.pc?(c===h.pc?8:1):1}},
 yao3:{n:'你喊「守」，他就出「陷」',truth:.85,react:{k:'yaoD',p:.3},bet:()=>.15,w:(S,c)=>c==='d'?3:1},
 lao1:{n:'愛吹牛',truth:.25,react:{k:'bel',p:.5},bet:()=>.4,w:(S,c)=>c==='t'&&handCats(S.hand.p).includes('d')?3:1},
 lao2:{n:'喊的牌，正好被他出的那類剋',truth:'opp',react:{k:'bel',p:.2},bet:()=>.4,w:()=>1},
 lao3:{n:'你風聲越高，他越愛加碼',truth:.6,react:{k:'bel',p:.5},bet:S=>Math.min(.9,.15+.28*S.wind),w:(S,c)=>c==='t'&&handCats(S.hand.p).includes('d')?3:1},
 boss1:{n:'敲桌面就是在詐',truth:.45,react:{k:'bel',p:.15},bet:()=>.45,tell:1,w:(S,c,plan)=>plan&&c===plan?30:1},
 boss2:{n:'跟你喊同一類',truth:.45,react:{k:'same',p:.85},bet:()=>.35,w:(S,c)=>c===bossRead(S).m?4:1},
 boss3:{n:'落後才加碼',truth:.45,react:{k:'bel',p:.3},bet:S=>S.hp.e/S.max.e<S.hp.p/S.max.p?.8:.05,w:(S,c)=>c===bossRead(S).m?4:1},
 // v41 習慣池: four more for each act-1 foe. Each one reads only what both sides can see (the last hand, HP, your calls and bets, your hand's classes, poison, 風聲).
 pa4:{n:'上一手被剋，這手就加碼',truth:.8,react:{k:'bel',p:.3},bet:S=>lost2(lastH(S))?.85:.1,w:(S,c)=>c==='a'?3:1},
 pa5:{n:'三類輪著出：攻、守、陷',truth:.8,react:{k:'bel',p:.3},bet:()=>.3,w:(S,c)=>{const h=lastH(S);return h&&h.ec?(c===NX[h.ec]?8:1):(c==='a'?2:1)}},
 pa6:{n:'你喊什麼，他就跟著出什麼',truth:.8,react:{k:'same',p:.9},bet:()=>.3,w:(S,c)=>c==='a'?2:1},
 pa7:{n:'剋到你就再出同一類並加碼',truth:.8,react:{k:'bel',p:.3},bet:S=>won2(lastH(S))?.85:.15,w:(S,c)=>{const h=lastH(S);return won2(h)?(c===h.ec?8:1):(c==='a'?2:1)}},
 da4:{n:'被你剋了，就出剋你那張的類別',truth:.95,react:{k:'bel',p:.2},bet:()=>.15,w:(S,c)=>{const h=lastH(S);return lost2(h)?(c===counter(h.pc)?8:1):(c==='a'?4:1)}},
 da5:{n:'攻、守輪流出',truth:.95,react:{k:'bel',p:.2},bet:()=>.15,w:(S,c)=>{const h=lastH(S);return h&&h.ec==='a'?(c==='d'?8:1):(c==='a'?8:1)}},
 da6:{n:'剋你上一手',truth:.95,react:{k:'bel',p:.2},bet:()=>.15,w:(S,c)=>{const h=lastH(S);return h&&h.pc?(c===counter(h.pc)?8:1):(c==='a'?4:1)}},
 da7:{n:'你加碼了，他下一手就出「守」',truth:.95,react:{k:'bel',p:.2},bet:()=>.15,w:(S,c)=>{const h=lastH(S);return h&&h.pb?(c==='d'?8:1):(c==='a'?4:1)}},
 yao4:{n:'你手上「守」有兩張以上，他就出「陷」',truth:.85,react:{k:'bel',p:.3},bet:()=>.15,w:(S,c)=>cntOf(handCats(S.hand.p)).d>=2?(c==='t'?8:1):(c==='d'?4:1)},
 yao5:{n:'「守」、「陷」輪流出',truth:.85,react:{k:'bel',p:.2},bet:()=>.15,w:(S,c)=>{const h=lastH(S);return h&&h.ec==='d'?(c==='t'?8:1):(c==='d'?8:1)}},
 yao6:{n:'被你剋了就學你那一手',truth:.85,react:{k:'bel',p:.2},bet:()=>.15,w:(S,c)=>{const h=lastH(S);return lost2(h)?(c===h.pc?8:1):(c==='t'?3:1)}},
 yao7:{n:'你中毒時他出「守」拖時間',truth:.85,react:{k:'bel',p:.2},bet:()=>.15,w:(S,c)=>S.po.p>0?(c==='d'?8:1):(c==='t'?3:1)},
 lao4:{n:'專剋你喊的那類',truth:.25,react:{k:'ctr',p:.9},bet:()=>.4,w:(S,c)=>c==='t'?2:1},
 lao5:{n:'剋你上一手，喊的多半是假',truth:.25,react:{k:'bel',p:.2},bet:()=>.4,w:(S,c)=>{const h=lastH(S);return h&&h.pc?(c===counter(h.pc)?8:1):1}},
 lao6:{n:'三類倒著輪：攻、陷、守',truth:.25,react:{k:'bel',p:.2},bet:()=>.4,w:(S,c)=>{const h=lastH(S);return h&&h.ec?(c===PV[h.ec]?8:1):(c==='a'?2:1)}},
 lao7:{n:'你上一手加碼，他這手就跟著加碼',truth:.6,react:{k:'bel',p:.5},bet:S=>{const h=lastH(S);return h&&h.pb?.85:.15},w:(S,c)=>c==='t'&&handCats(S.hand.p).includes('d')?3:1},
 boss4:{n:'血比你多就出「守」',truth:.45,react:{k:'bel',p:.2},bet:()=>.3,w:(S,c)=>S.hp.e/S.max.e>S.hp.p/S.max.p?(c==='d'?6:1):(c===bossRead(S).m?4:1)},
 boss5:{n:'剋你上一手',truth:.45,react:{k:'bel',p:.2},bet:()=>.35,w:(S,c)=>{const h=lastH(S);return h&&h.pc?(c===counter(h.pc)?6:1):(c===bossRead(S).m?4:1)}},
 boss6:{n:'專剋你喊的那類',truth:.45,react:{k:'ctr',p:.85},bet:()=>.35,w:(S,c)=>c===bossRead(S).m?4:1},
 boss7:{n:'剋到你就換一類，被剋就照舊',truth:.45,react:{k:'bel',p:.3},bet:()=>.35,w:(S,c)=>{const h=lastH(S);if(!h||!h.ec)return c===bossRead(S).m?4:1;return won2(h)?(c===h.ec?.05:1):(c===h.ec?5:1)}},
};
const NX={a:'d',d:'t',t:'a'},PV={a:'t',t:'d',d:'a'};
const won2=h=>h&&h.pc&&h.ec&&beats(h.ec,h.pc),lost2=h=>h&&h.pc&&h.ec&&beats(h.pc,h.ec); // from his side: he won / he lost the last hand
// v23: enemies stick to their habit (habit weights sharpened, reaction to your call near-never or near-always)
for(const h in HAB){const H=HAB[h],f=H.w;H.w=(S,c,p)=>{const v=f(S,c,p);return CFG.habPow&&CFG.habPow!==1?Math.pow(v,CFG.habPow):v};if(H.react&&CFG.reactDet)H.react.p0=H.react.p,H.react.p=H.react.p<.5?.05:.95}


// ---------- v24 千門八將: enemies that read you, and bait you once you keep eating the same read ----------
// Every read uses only what both sides can see (your revealed classes, your calls and bets, the classes in your hand, HP, 風聲), so a careful player can learn each one.
const pcs=S=>S.hist.map(x=>x.pc).filter(Boolean);
const cntOf=a=>{const f={a:0,d:0,t:0};a.forEach(c=>{if(c)f[c]++});return f};
function most(f,S){const L=pcs(S);let b=null,bv=0,br=-2;for(const c of SH){const v=f[c]||0,r=L.lastIndexOf(c);if(v>bv||(v===bv&&v>0&&r>br)){bv=v;b=c;br=r}}return b} // ties: the one you played most recently, then 攻守陷
const mostHeld=S=>most(cntOf(handCats(S.hand.p)),S);
const heldOrder=S=>{const f=cntOf(handCats(S.hand.p)),L=pcs(S);return SH.filter(c=>f[c]>0).sort((a,b)=>f[b]-f[a]||L.lastIndexOf(b)-L.lastIndexOf(a))}; // most first; ties: the one you played most recently
const leastHeld=S=>{const o=heldOrder(S);return o.length?o[o.length-1]:'a'};
const secondHeld=S=>{const o=heldOrder(S);return o[1]||o[0]||'a'};
const betCls=S=>cntOf(S.hist.filter(x=>x.pb).map(x=>x.pc));
const sxOf=S=>S._sxo!==undefined?S._sxo:S.shout.p;
const ratio=(S,s)=>S.hp[s]/S.max[s];
const lastX=S=>S.hist[S.hist.length-1]||null;
const won=x=>x&&x.pc&&x.ec&&beats(x.pc,x.ec),lost=x=>x&&x.pc&&x.ec&&beats(x.ec,x.pc);
const T=(c,m)=>c?{tg:c,m:m||8}:null;
const GH={
 // 風將: your classes this fight
 feng1:{n:'記總帳：剋你這一場出最多的那類',call:'none',tg:S=>pcs(S).length<2?null:T(counter(most(cntOf(pcs(S)),S)))},
 feng2:{n:'記上一手：剋你上一手',call:'none',tg:S=>pcs(S).length<2?null:T(counter(pcs(S).slice(-1)[0]))},
 feng3:{n:'記你沒出的：剋你最久沒出的那類',call:'none',tg:S=>{const L=pcs(S);if(L.length<2)return null;let b=null,bi=1e9;for(const c of SH){const i=L.lastIndexOf(c);if(i<bi){bi=i;b=c}}return T(counter(b))}},
 // 謠將: your call
 yaoj1:{n:'你喊的不出：你沒喊的兩類裡，剋你手上較多的那類',call:'lie',tg:S=>{const x=sxOf(S);if(!x)return T(counter(mostHeld(S)),3);const h=cntOf(handCats(S.hand.p));const o=SH.filter(c=>c!==x);const f={};o.forEach(c=>f[c]=h[c]+.001);return T(counter(most(f,S)||o[0]))}},
 yaoj2:{n:'跟你打平：出你喊的那類',call:'lie',tg:S=>{const x=sxOf(S);return x?T(x):T(counter(mostHeld(S)),3)}},
 yaoj3:{n:'看你上一手：上一手你說真話就信你，否則當你喊的不出',call:'lie',tg:S=>{const x=sxOf(S);if(!x)return T(counter(mostHeld(S)),3);const l=lastX(S);if(l&&l.ps&&l.ps===l.pc)return T(counter(x));return GH.yaoj1.tg(S)}},
 // 反將: the classes in your hand
 fan1:{n:'投其所好：剋你手上最多的那類',call:'held',tg:S=>T(counter(mostHeld(S)))},
 fan2:{n:'堵你缺的：出你手上剋不了的那類',call:'held',tg:S=>{const h=cntOf(handCats(S.hand.p));if(!h.d)return T('a');if(!h.t)return T('d');if(!h.a)return T('t');return T(counter(mostHeld(S)))}},
 fan3:{n:'陪你打平：出你手上最多的那類',call:'held',tg:S=>T(mostHeld(S))},
 // 提將 (act 2 王): your betting
 ti1:{n:'你加碼就變招：你上一手加碼，他就剋你上一手；不然偏愛「陷」',call:.5,react:{k:'bel',p:.95},tg:S=>{const l=lastX(S);return l&&l.pb&&l.pc?T(counter(l.pc)):T('t',3)}},
 ti2:{n:'記你有把握的：剋你加碼時最常出的那類；不然偏愛「陷」',call:.5,react:{k:'bel',p:.95},tg:S=>{const m=most(betCls(S),S);return m?T(counter(m)):T('t',3)}},
 ti3:{n:'你贏了他就加碼：你上一手加碼又剋到他，他就剋你上一手並加碼；不然偏愛「陷」',call:.5,react:{k:'bel',p:.95},tg:S=>{const l=lastX(S);return l&&l.pb&&won(l)?T(counter(l.pc)):T('t',3)},b:S=>{const l=lastX(S);return l&&l.pb&&won(l)?.9:.2}},
 // 脫將: last result and HP
 tuo1:{n:'被剋就換：被你剋了就剋你上一手；沒被剋就照舊',call:.8,tg:S=>{const l=lastX(S);if(!l||!l.ec||!l.pc)return null;return T(won(l)?counter(l.pc):l.ec)}},
 tuo2:{n:'被剋就止血：被你剋了就出跟你上一手同類；沒被剋就照舊',call:.8,tg:S=>{const l=lastX(S);if(!l||!l.ec||!l.pc)return null;return T(won(l)?l.pc:l.ec)}},
 tuo3:{n:'看血量：你的血比例比他高他就守，比他低他就攻',call:.8,tg:S=>{const a=ratio(S,'p'),b=ratio(S,'e');return a>b?T('d'):a<b?T('a'):null}},
 // 除將: your HP and 風聲
 chu1:{n:'看血量：你的血比例比他低他就攻（多半加碼），比他高他就守',call:.7,tg:S=>{const a=ratio(S,'p'),b=ratio(S,'e');return a<b?T('a'):a>b?T('d'):null},b:(S,c,st)=>st.tg==='a'&&ratio(S,'p')<ratio(S,'e')?.7:.2},
 chu2:{n:'看風聲：你風聲 2 以上他剋你喊的，1 以下他跟你喊的打平',call:.7,tg:S=>{const x=sxOf(S);if(!x)return null;return T(S.wind>=2?counter(x):x)}},
 chu3:{n:'看你求穩：你風聲 2 以上他出「陷」，1 以下他剋你上一手',call:.7,tg:S=>{if(S.wind>=2)return T('t');const L=pcs(S);return L.length?T(counter(L[L.length-1])):null}},
 // 火將: 風聲 you raised (fixed rule, see gState) and your last hand
 huo1:{n:'硬攻',call:'none',tg:S=>T('a',3)},
 huo2:{n:'記上一手：剋你上一手',call:'none',tg:S=>{const L=pcs(S);return L.length?T(counter(L[L.length-1])):null}},
 huo3:{n:'等你守：偏愛「陷」',call:'none',tg:S=>T('t',4)},
 // 正將: trust in his calls, your classes, your betting
 zheng1:{n:'記總帳：剋你這一場出最多的那類',call:1,tg:S=>pcs(S).length<2?null:T(counter(most(cntOf(pcs(S)),S)))},
 zheng2:{n:'記上一手：剋你上一手',call:1,tg:S=>pcs(S).length<2?null:T(counter(pcs(S).slice(-1)[0]))},
 zheng3:{n:'記你有把握的：剋你加碼時最常出的那類',call:1,tg:S=>{const m=most(betCls(S),S);return m?T(counter(m)):null}},
 // v41 習慣池: more reads for each of the 八將, each on the same thing he already reads
 feng4:{n:'記上兩手：你上兩手同類就剋它，不然出你上兩手都沒出的那類',call:'none',tg:S=>{const L=pcs(S);if(L.length<2)return null;const a=L[L.length-1],b=L[L.length-2];return a===b?T(counter(a)):T(SH.find(c=>c!==a&&c!==b))}},
 feng5:{n:'記最少：剋你這一場出最少的那類',call:'none',tg:S=>{const L=pcs(S);if(L.length<2)return null;const f=cntOf(L);let b=null,bv=1e9;for(const c of SH)if(f[c]<bv){bv=f[c];b=c}return T(counter(b))}},
 feng6:{n:'跟你打平：出你這一場出最多的那類',call:'none',tg:S=>pcs(S).length<2?null:T(most(cntOf(pcs(S)),S))},
 feng7:{n:'猜你輪著出：剋你上一手的下一類（攻、守、陷）',call:'none',tg:S=>{const L=pcs(S);return L.length<2?null:T(counter(NX[L[L.length-1]]))}},
 yaoj4:{n:'把你喊的當真：剋你喊的那類',call:'lie',tg:S=>{const x=sxOf(S);return x?T(counter(x)):T(counter(mostHeld(S)),3)}},
 yaoj5:{n:'看你老不老實：上一手你說真話他就剋你喊的，不然跟你喊的打平',call:'lie',tg:S=>{const x=sxOf(S);if(!x)return T(counter(mostHeld(S)),3);const l=lastX(S);return T(l&&l.ps&&l.ps===l.pc?counter(x):x)}},
 yaoj6:{n:'你不喊就剋你上一手，喊了就跟你喊的打平',call:'lie',tg:S=>{const x=sxOf(S);if(x)return T(x);const L=pcs(S);return L.length?T(counter(L[L.length-1])):T(counter(mostHeld(S)),3)}},
 fan4:{n:'剋你手上最少的那類',call:'held',tg:S=>T(counter(leastHeld(S)))},
 fan5:{n:'陪你打平：出你手上最少的那類',call:'held',tg:S=>T(leastHeld(S))},
 fan6:{n:'剋你手上第二多的那類',call:'held',tg:S=>T(counter(secondHeld(S)))},
 ti4:{n:'你沒加碼就剋你上一手；加碼了就偏愛「陷」',call:.5,react:{k:'bel',p:.95},tg:S=>{const l=lastX(S);return l&&!l.pb&&l.pc?T(counter(l.pc)):T('t',3)}},
 ti5:{n:'記你沒把握的：剋你沒加碼時最常出的那類；不然偏愛「陷」',call:.5,react:{k:'bel',p:.95},tg:S=>{const f=cntOf(S.hist.filter(x=>!x.pb).map(x=>x.pc));const m=pcs(S).length>=2?most(f,S):null;return m?T(counter(m)):T('t',3)}},
 ti6:{n:'你加碼比他多就出「守」，不然偏愛「陷」',call:.5,react:{k:'bel',p:.95},tg:S=>{const a=S.hist.filter(x=>x.pb).length,b=S.hist.filter(x=>x.eb).length;return a>b?T('d'):T('t',3)}},
 tuo4:{n:'被剋就學你：被你剋了就出你上一手；不然剋你上一手',call:.8,tg:S=>{const l=lastX(S);if(!l||!l.ec||!l.pc)return null;return T(won(l)?l.pc:counter(l.pc))}},
 tuo5:{n:'看血量反著來：你的血比例比他高他就攻，比他低他就守',call:.8,tg:S=>{const a=ratio(S,'p'),b=ratio(S,'e');return a>b?T('a'):a<b?T('d'):null}},
 tuo6:{n:'打平就換：上一手打平就剋你上一手，不然照舊',call:.8,tg:S=>{const l=lastX(S);if(!l||!l.ec||!l.pc)return null;return T(!won(l)&&!lost(l)?counter(l.pc):l.ec)}},
 chu4:{n:'看風聲：你風聲 2 以上他出「攻」，1 以下他出「守」',call:.7,tg:S=>T(S.wind>=2?'a':'d')},
 chu5:{n:'看你的血：過半他剋你喊的，不到一半他跟你喊的打平',call:.7,tg:S=>{const x=sxOf(S);if(!x)return null;return T(ratio(S,'p')>.5?counter(x):x)}},
 chu6:{n:'看你的血：不到一半他出「陷」，過半他剋你上一手',call:.7,tg:S=>{if(ratio(S,'p')<=.5)return T('t');const L=pcs(S);return L.length?T(counter(L[L.length-1])):null}},
 huo4:{n:'學你上一手',call:'none',tg:S=>{const L=pcs(S);return L.length?T(L[L.length-1]):null}},
 huo5:{n:'你風聲 2 以上他出「守」，不然硬攻',call:'none',tg:S=>S.wind>=2?T('d'):T('a',3)},
 huo6:{n:'隔一手：剋你上上一手',call:'none',tg:S=>{const L=pcs(S);return L.length>=2?T(counter(L[L.length-2])):null}},
 zheng4:{n:'記最少：剋你這一場出最少的那類',call:1,tg:S=>GH.feng5.tg(S)},
 zheng5:{n:'記你沒把握的：剋你沒加碼時最常出的那類',call:1,tg:S=>{const f=cntOf(S.hist.filter(x=>!x.pb).map(x=>x.pc));const m=pcs(S).length>=2?most(f,S):null;return m?T(counter(m)):null}},
 zheng6:{n:'跟你打平：出你這一場出最多的那類',call:1,tg:S=>pcs(S).length<2?null:T(most(cntOf(pcs(S)),S))},
 // 影子: everything, and after half HP the opposite of you
 ying1:{n:'學你',call:'mirror',tg:S=>yingW(S,0),b:S=>yingBet(S,0)},
 ying2:{n:'反著學你',call:'mirror',tg:S=>yingW(S,1),b:S=>yingBet(S,1)},
};
function yingW(S,half){const w={a:1,d:1,t:1};const L=pcs(S);L.forEach(c=>w[counter(c)]+=1);if(L.length)w[counter(L[L.length-1])]+=3;
 const x=sxOf(S);if(x&&trust(S,'p')>.6)w[counter(x)]+=3;const m=most(betCls(S),S);if(m)w[counter(m)]+=3;
 if(half){const f=cntOf(L);let lc='a',lv=1e9;for(const c of SH)if(f[c]<lv){lv=f[c];lc=c}w[counter(lc)]*=3}return{w}}
function yingBet(S,half){const n=S.hist.length;const r=n?S.hist.filter(x=>x.pb).length/n:.3;return half?1-r:r}
for(const h in GH){const G=GH[h];G.g=1;G.truth=typeof G.call==='number'?G.call:1;HAB[h]={...G,bet:(S,c)=>gBet(S,HAB[h],c),w:()=>1}}
// what he will do this hand: bait / 收網 / forced 攻 (火將) / escape (脫將) / his habit's read
function gState(S,H){const F=S.F;const r=H.tg?H.tg(S):null;const base=r||{tg:null};if(base.w&&!base.tg){let bv=-1;for(const c of SH)if((base.w[c]||1)>bv){bv=base.w[c]||1;base.tg=c}base.ws=1}
 if(!F.tier||F.tier<2)return base;
 if(F.esc&&S.esc>0)return{mode:'esc',w:{d:3}};
 if(F.huo&&S.huoQs>0){const fb=S.huoEat>=2;return{mode:'fz',tg:fb?'t':'a',fb}}
 if(!QD.IGNB){const tg=base.tg||'a';
  if(F.net&&S.fol>=2)return{mode:'net',tg,plan:counter(counter(tg))};
  const n=F.tier>=4&&S.baitEaten?1:2;if(S.eat.n>=n&&S.eat.y)return{mode:'bait',tg,plan:counter(S.eat.y)}}
 return base}
function gPlanW(st){const b={a:1,d:1,t:1};if(st.plan)b[st.plan]=8;else if(st.w)Object.assign(b,st.w);else if(st.tg)b[st.tg]=st.m||8;else b.a=2;return b}
function gBet(S,H,c){const st=gState(S,H);if(st.mode==='esc')return 0;if(st.mode==='fz')return CFG.huoBet;
 const base=H.b?H.b(S,c,st):S.F.shadow?0:S.F.ai==='feng'?(lastX(S)&&lastX(S).tg&&lastX(S).tg===st.tg?.7:.1):S.F.ai==='yaoj'?(()=>{const l=lastX(S);return l&&l.ps&&l.ps!==l.pc&&!won(l)?.8:.2})():S.F.ai==='fan'?(Object.values(cntOf(handCats(S.hand.p))).some(v=>v>=3)?.8:.1):S.F.ai==='tuo'?(lost(lastX(S))?.7:.15):S.F.ai==='huo'?.15:.2;
 if(st.mode==='bait'||st.mode==='net')return S.F.tier>=3?1:Math.min(1,base+CFG.baitBet);
 if(S.F.shadow){const pd=planD(S,S.hab,true);if(Math.max(...Object.values(pd))>=.6)return 1}
 return base}
function gCall(S,H,plan){if(H.call==='none'||!plan)return{};const st=gState(S,H);
 if(H.call==='lie'){const o={};SH.filter(c=>c!==plan).forEach(c=>o[c]=.5);return o}
 if(H.call==='held')return{[mostHeld(S)||plan]:1};
 if(st.mode==='bait'||st.mode==='net')return{[st.tg]:1};
 let t=H.call==='mirror'?(S.hab==='ying2'?1-trust(S,'p'):trust(S,'p')):H.truth;const o={[plan]:t};SH.filter(c=>c!==plan).forEach(c=>o[c]=(o[c]||0)+(1-t)/2);return o}
// after the reveal: count what you ate, reset after a bait, explain it in the log
function gAfter(S,x){const F=S.F;if(!F.tier||F.tier<2||!x.ec)return;const pc=x.pc,ec=x.ec;
 if(x.gm==='fz'){if(S.huoQ>0)S.huoQ--;if(x.fb){S.huoEat=0;log(S,pc&&beats(ec,pc)?`他早料到你聽到風聲會出「守」。`:'火將想反過來釣你，被你看穿了。',pc&&beats(ec,pc)?'tell':'good')}else if(ec==='a'&&pc==='d')S.huoEat++;return}
 if(x.gm==='bait'||x.gm==='net'){S.eat={n:0,y:null};S.fol=0;const c=pc&&beats(ec,pc);
  log(S,c?`${x.gm==='net'?'收網：':''}他早料到你會照舊出「${CAT[pc]}」。`:pc&&beats(pc,ec)?`${x.gm==='net'?'他想收網':'他想反過來釣你'}，被你看穿了。`:`${x.gm==='net'?'他想收網':'他想反過來釣你'}，沒得逞。`,c?'tell':'good');
  if(pc&&beats(pc,ec))S.baitEaten=1;return}
 if(x.gm==='esc')return;
 if(F.net&&x.es&&pc===counter(x.es))S.fol++;
 if(x.tg&&ec===x.tg&&pc===counter(x.tg)){S.eat.n++;S.eat.y=pc}}
function gHalf(S){S.eat={n:0,y:null};S.fol=0;
 if(S.F.amb0&&S.amb.e<CFG.ambMax){S.amb.e++;log(S,`${S.name}半血，又補埋了 1 個伏（現在 ${S.amb.e} 個）。`,'bad')}
 if(S.F.esc){S.esc=CFG.escN;log(S,`${S.name}眼睛往門口瞟：再 ${S.esc} 回合沒打倒他，他就帶著你的銀兩溜走。這幾手他多半縮著出守，不加碼。`,'tell')}}

// ---------- v24 prep: enemies that read YOU (反讀) and bait you (釣) ----------
// Everything here is computed only from what both sides can see (your revealed cards, both calls), so a reader can be learned, not guessed.
// pModel: what he knows about you. This fight's hands, plus (for enemies that remember) your whole run so far (S.pmem, kept by the run).
function pModel(S){const f={a:0,d:0,t:0},L=[];S.hist.forEach(x=>{if(x.pc){f[x.pc]++;L.push(x.pc)}});
 const fol={n:0,f:0};S.hist.forEach(x=>{if(x.es&&x.pc){fol.n++;if(x.pc===counter(x.es))fol.f++}}); // how often you play the counter to his call
 const h=lastH(S);return{f,last:L[L.length-1]||null,lastH:h,n:L.length,fol,run:S.pmem}}
// READ[k](S,M) -> the class he expects you to cover, or null (no read yet). He then leans to the class that beats it.
const READ={
 freq:(S,M)=>{if(M.n<2)return null;let b=null,bv=-1;for(const c of SH){const v=M.f[c];if(v>bv||(v===bv&&c===M.last)){bv=v;b=c}}return b}, // your most-played class this fight
 last:(S,M)=>M.last,                                                                    // you repeat your last class
 loss:(S,M)=>{const h=M.lastH;return h&&h.pc&&h.ec&&beats(h.ec,h.pc)?counter(h.ec):null}, // you got countered, so you go for what beats his last card
 win:(S,M)=>{const h=M.lastH;return h&&h.pc&&h.ec&&beats(h.pc,h.ec)?h.pc:null},        // you won, so you keep the winner
 runFav:(S,M)=>{const r=M.run;if(!r)return null;let b=null,bv=0;for(const c of SH)if((r[c]||0)>bv){bv=r[c];b=c}return bv>=3?b:null}, // your favourite class across the whole run
};
function readF(S,H){if(!H.read||!H.read.length)return null;const M=pModel(S);const o={};
 for(const r of H.read){const k=r.k||r,x=READ[k](S,M);if(!x)continue;const c=counter(x);o[c]=(o[c]||1)*(r.m||CFG.readMul)}return o}
// bait: he calls honestly until your record shows you play the counter to his call, then he calls the class that his real card beats
function baitOn(S,H){if(!H.bait)return false;const M=pModel(S);return M.fol.n>=(H.bait.n||2)&&M.fol.f/M.fol.n>=(H.bait.r||.5)}

function habCheck(S){if(S.tut||S.habSw||S.hp.e<=0||S.hp.e>S.max.e/2)return;S.habSw=1;const o=S.pool.filter(x=>x!==S.hab);S.hab=o[Math.floor(rnd()*o.length)];gHalf(S);if(S.reshuf&&S.F.boss){S.draw=shuffle(S.draw.concat(S.hand.p,S.hand.e,S.disc));S.hand.p=[];S.hand.e=[];S.disc=[];log(S,`${S.name}拍桌：「重來！」牌堆和雙方手牌全部洗回去重發。`,'bad')}}
function normO(o){let t=0;for(const k in o)t+=o[k];const r={};for(const k in o)r[k]=t?o[k]/t:0;return r}
function pickC(d){let x=rnd(),last=null;for(const c in d){last=c;x-=d[c];if(x<0)return c}return last}
// plan distribution for habit h. live=true: the boss's actual plan; otherwise what can be inferred from the tell.
function planD(S,h,live){const cs=[...new Set(handCats(S.hand.e))];if(!cs.length)return{};const H=HAB[h];
 const af=c=>c==='a'?1+CFG.lean*S.amb.p:c==='d'?1/(1+CFG.avoid*S.amb.p):1; // he leans to 攻 (and away from 守) the more ambushes you have
 if(H.g){const b=gPlanW(gState(S,H));const o={};cs.forEach(c=>o[c]=Math.pow(b[c]||1,CFG.habPow||1)*af(c));return normO(o)}
 const rf=readF(S,H)||{};const rx=H.readOnly&&Object.keys(rf).length; // readOnly: when he has a read on you, it replaces his habit; until then the habit leads
 const one=plan=>{const o={};cs.forEach(c=>o[c]=(rx?1:H.w(S,c,plan))*af(c)*(rf[c]||1));return normO(o)};
 if(!H.tell)return one(null);
 if(live)return one(S.bossPlan);
 const{m,tgt}=bossRead(S);const pb=tgt?(S.tell?.8:.2):0;const A=one(m),B=tgt?one(tgt):{};const o={};cs.forEach(c=>o[c]=A[c]*(1-pb)+(B[c]||0)*pb);return o}
function tellP(S,h){if(S.ai!=='boss'||S.tell==null)return 1;if(!HAB[h].tell)return S.tell?.4:.6;const{tgt}=bossRead(S);const p=tgt?.5:.2;return S.tell?p:1-p}
function shoutD(S,h,plan){const H=HAB[h];if(H.g)return gCall(S,H,plan);let t=H.truth;if(H.bait)t=baitOn(S,H)?'opp':(H.bait.t??1);if(!plan)return{};if(t==='opp')return{[counter(plan)]:1};const o={[plan]:t};SH.filter(c=>c!==plan).forEach(c=>o[c]=(1-t)/2);return o}
function finalD(S,h,plan,sx){const o={};const av=new Set(handCats(S.hand.e));const put=(c,p)=>{if(!av.has(c))c=plan;o[c]=(o[c]||0)+p};
 const r=HAB[h].react;if(!sx){put(plan,1);return o}
 if(HAB[h].g&&!r){const q=S.chip.p?Math.min(.5,CFG.chipTie*S.chip.p):0;put(plan,1-q);if(q)put(sx,q);return o}
 let p=Math.min(.95,r.p+CFG.gallReact*S.gall.p);const tg={};const bel=()=>{const b=believe(S)*Math.max(0,1-CFG.gallDistrust*S.gall.p);tg[counter(sx)]=b;tg[sx]=(tg[sx]||0)+1-b};
 if(r.k==='bel')bel();else if(r.k==='ctr')tg[counter(sx)]=1;else if(r.k==='same')tg[sx]=1;
 else if(r.k==='yaoD'){if(sx==='d'){p=.9;tg.t=1}else bel()}
 if(S.chip.p){const q=Math.min(.5,CFG.chipTie*S.chip.p);for(const c in tg)tg[c]*=1-q;tg[sx]=(tg[sx]||0)+q;p=Math.max(p,q)}
 put(plan,1-p);for(const c in tg)put(c,p*tg[c]);return o}
// joint likelihood under habit h of what was seen this round: tell, his shout Y, his final cat (and his bet)
function joint(S,h,sx,Y,fc){let L=0;const o0=S._sxo;S._sxo=sx===undefined?S.shout.p:sx;const pd=planD(S,h,false);
 for(const pl in pd){const y=Y===undefined?1:(shoutD(S,h,pl)[Y]||0);if(!y)continue;const f=finalD(S,h,pl,sx);L+=pd[pl]*y*(fc===undefined?1:(f[fc]||0))}
 S._sxo=o0;return L*tellP(S,h)}
// what a reader who knows his habit pool (but not which one) expects him to cover. sx = your call; Y = his call (undefined = not yet known); eb = his bet (undefined = not yet known)
function predict(S,sx,Y,eb,post){post=post||S.post;const cs=[...new Set(handCats(S.hand.e))];const o={};cs.forEach(c=>o[c]=0);
 for(const h of S.pool){const w=post[h]||0;if(!w)continue;for(const c of cs){let v=joint(S,h,sx,Y,c);if(eb!==undefined){const b=HAB[h].bet(S,c);v*=eb?b:1-b}o[c]+=w*v}}
 return normO(o)}
function eCover(S,pc){if(S.cover.e)return;const h=S.hand.e;const has=c=>h.findIndex(x=>K[x.k].c===c);
 if(!h.some(x=>K[x.k].c!=='s')){S.cover.e={k:null,id:-1};return}
 let c;const co=coR(S);
 if(co&&has(co.c)>=0)c=co.c;
 else if(pc&&has(counter(pc))>=0)c=counter(pc);
 else{const plan=S.ePlan&&has(S.ePlan)>=0?S.ePlan:pickC(planD(S,S.hab,true));c=pickC(finalD(S,S.hab,plan,S.shout.p));if(has(c)<0)c=plan;
  if(!pc){S._lik={};for(const x of S.pool)S._lik[x]=joint(S,x,S.shout.p,S.shout.e==null?undefined:S.shout.e,c)}}
 if(HAB[S.hab].g)S._gst=gState(S,HAB[S.hab]);
 let best=-1,bv=-1;h.forEach((x,j)=>{if(K[x.k].c===c){const v=pw(x.k,x.sh?'you':'foe');if(v>bv){bv=v;best=j}}});
 if(best<0)best=h.findIndex(x=>K[x.k].c!=='s');
 S.cover.e=h.splice(best,1)[0]}
function dpw(k,side){if(!CFG.deep)return 0;const D=(QD.DEEPX||DEEP)[k];const d=D&&D[side];if(!d)return 0;let v=0;for(const r in d){const x=d[r];v+=(x.dmg||0)+(x.po||0)+(x.trap||0)+(x.heal||0)+(x.poO||0)+(x.hurtO||0)+(x.nAtk||0)*.5+(x.nBlk||0)*.3+(x.nMul?3:0)+(x.nPeek?3:0)+(x.rfull?3:0)+(x.steal?2:0)+(x.gall?2:0)+(x.healHalf?1.5:0)-(x.self||0)}return v/3}
function pw(k,side){const f=K[k][side];return dpw(k,side)+(f.dmg||0)+(f.po||0)+(f.blk||0)/2+(f.heal||0)+(f.trap||0)+(f.allin||f.hedge||f.rake?2:0)+(f.bluff||f.nerve?2:0)}
function eBet(S){const c=S.cover.e.k?K[S.cover.e.k].c:null;if(!c)return false;
 if(coR(S))return coR(S).b;
 if(S.peek.e)return true;if(S.cover.e.k==='suo'&&S.chip.e>0&&rnd()<.6)return true;const b=rnd()<HAB[S.hab].bet(S,c);
 if(S._lik)for(const x of S.pool){const q=HAB[x].bet(S,c);S._lik[x]*=b?q:1-q}
 return b}
function learn(S){if(!S._lik)return;const o={};for(const h of S.pool)o[h]=Math.pow(S.post[h]||1e-9,.75)*Math.max(1e-6,S._lik[h]);S.post=normO(o);S._lik=null}
// what the record shows: how often he covered each class, and his last three
function eRecord(S){const n={a:0,d:0,t:0};const L=[];S.hist.forEach(x=>{if(x.ec){n[x.ec]++;L.push(x.ec)}});return{n,last:L.slice(-3)}}
// ---------- shout (喊牌) ----------
const SH=['a','d','t'];
function trust(S,s){const r=S.rec[s];return(r.t+1)/(r.n+2)}
function believe(S){const t=trust(S,'p');return S.ai==='boss'||S.ai==='lao'?t*t:t}
function shout(S,x){if(S.phase!=='shout')return false;S.shout.p=SH.includes(x)&&S.hero!=='qi'?x:null;
 if(HAB[S.hab].g&&S.ePlan)S.ePlan=pickC(planD(S,S.hab,true));
 const pl=S.ePlan;let e=pl?pickC(shoutD(S,S.hab,pl)):null;
 if(pl==='a'&&S.hand.e.some(c=>c.k==='xu')&&rnd()<.6)e=rnd()<.5?'d':'t';
 if(coR(S))e=coR(S).sh;
 S.shout.e=e;
 log(S,`你${S.shout.p?`喊「${CAT[S.shout.p]}」`:'不喊'}；${S.name}${e?`喊「${CAT[e]}」`:'不喊'}。`,'shout');
 S.phase='cover';
 if(CFG.deep&&S.carry.p.nPeek){S.miPeek.p=true;log(S,'迷香：上一手打平，這回合你先看他蓋哪類。','peek');doTrick(S,'p','peek')}
 return true}
// ---------- player actions ----------
function canCover(S,i){const c=S.hand.p[i];return S.phase==='cover'&&c&&K[c.k].c!=='s'}
function cover(S,i){
 if(S.phase!=='cover')return false;
 const hasReal=S.hand.p.some(c=>K[c.k].c!=='s');
 if(i===-1){if(hasReal)return false;S.cover.p={k:null,id:-1}}else{if(!canCover(S,i))return false;S.cover.p=S.hand.p.splice(i,1)[0]}
 if(!S.cover.e)eCover(S,S.peek.e&&S.cover.p.k?K[S.cover.p.k].c:null);
 S.bet.e=eBet(S);
 S.phase='bet';return true}
function noBet(S){return S.rel.includes('beishui')&&S.hp.p<=S.max.p/2}
function bet(S,yes){if(S.phase!=='bet')return false;S.bet.p=!!yes&&!noBet(S);resolve(S);return true}
// ---------- resolve ----------
function resolve(S){
 let P=S.cover.p,E=S.cover.e;const eh0=S.hp.e;
 const cp=()=>P.k?K[P.k].c:null,ce=()=>E.k?K[E.k].c:null;
 const own=(c,s)=>c.k&&K[c.k].o!==(s==='p'?'p':'e')?(s==='p'?'，他的牌':'，你的牌'):'';
 log(S,`亮牌：你「${P.k?K[P.k].name:'空手'}」（${P.k?CAT[cp()]:'—'}${own(P,'p')}） 對 ${S.name}「${E.k?K[E.k].name:'空手'}」（${E.k?CAT[ce()]:'—'}${own(E,'e')}）。`,'rev');
 const trySwap=(s)=>{const me=s==='p'?P:E,ot=s==='p'?E:P;if(!me.k||!ot.k)return;const mc=K[me.k].c,oc=K[ot.k].c;if(!beats(oc,mc))return;
  const want=counter(oc);const h=S.hand[s];const j=h.findIndex(c=>K[c.k].c===want);if(j<0){log(S,`${NM(S,s)}想偷天換日，可是手上沒有剋得回去的牌。`,'sys');return}
  const nc=h.splice(j,1)[0];h.push(me);if(s==='p')P=nc;else E=nc;log(S,`${NM(S,s)}偷天換日！換成「${K[nc.k].name}」（${CAT[K[nc.k].c]}）。`,s==='p'?'ptrick':'etrick')};
 if(S.swap.p)trySwap('p');if(S.swap.e)trySwap('e');
 S.cover.p=P;S.cover.e=E;
 const a=cp(),b=ce();
 const win={p:a&&b?beats(a,b):false,e:a&&b?beats(b,a):false};
 const mul={p:S.bet.p&&win.p?CFG.betMul:1,e:S.bet.e&&win.e?CFG.betMul:1};
 if(S.round===1&&S.rel.includes('shuang')&&a&&!win.e){mul.p*=2;log(S,'雙響砲：第一回合你的牌效果兩倍。','good')}
 if(S.rel.includes('hexi')&&a&&a===b){mul.p*=CFG.hexiP;mul.e*=CFG.hexiE;log(S,`和氣生財：打平，你的牌效果 ×${CFG.hexiP}，他的 ×${CFG.hexiE}。`,'good')}
 if(S.windX&&a){S.windX=0;mul.p*=2;log(S,'風生水起：這一手你的牌效果兩倍。','good')}
 if(S.hero==='qi'&&CFG.qiMode&&win.p&&S.wind){const x=1+CFG.qiW*S.wind;mul.p*=x;log(S,`啞巴阿七：風聲 ${S.wind}，這一手剋到他，效果 ×${+x.toFixed(2)}。`,'good');if(a==='d'&&CFG.qiCalm)S._qiCalm=1}
 if(S.rel.includes('beishui')&&win.p&&S.hp.p<=S.max.p/2){mul.p*=2;log(S,'背水一戰：你剋到他，效果兩倍。','good')}
 const out={p:{},e:{}};
 const jd=S.rel.includes('jiedao')&&P.k&&K[P.k].o==='e'&&K[P.k].c!=='s';if(jd&&a){mul.p*=CFG.jdMul}
 let fp=P.k?face(P.k,jd?'e':'p',P.u):{},fe=E.k?face(E.k,E.sh?'p':'e',E.u):{};
 const RS={p:win.p?'w':win.e?'l':(a&&b&&a===b)?'t':null,e:win.e?'w':win.p?'l':(a&&b&&a===b)?'t':null};
 const RD={p:{},e:{}};const CR={p:S.carry.p,e:S.carry.e};S.carry={p:{},e:{}};
 if(CFG.deep){const D=QD.DEEPX||DEEP;const prevW=(s,nl)=>{const h=S.hist[S.hist.length-1];if(!h||!h.pc||!h.ec)return false;const w=s==='p'?beats(h.pc,h.ec):beats(h.ec,h.pc),l=s==='p'?beats(h.ec,h.pc):beats(h.pc,h.ec);return nl?!l:w};
  const mod=(s,f,cs)=>{f={...f};const c=CR[s];
   if(c.nMul&&cs){for(const x of['dmg','blk','trap','heal','po'])if(f[x])f[x]=Math.floor(f[x]*1.5);RD[s].carryUsed=1}
   if(c.nAtk&&cs==='a'){f.dmg=(f.dmg||0)+c.nAtk;RD[s].carryUsed=1}
   if(c.nBlk&&cs==='d'){f.blk=(f.blk||0)+c.nBlk;RD[s].carryUsed=1}
   const card=s==='p'?P:E;const r=RS[s];const dd=card.k&&D[card.k]&&D[card.k][s==='p'||card.sh?'you':'foe'];const x=dd&&r&&dd[r];
   if(x){RD[s].fired=r;const m=CFG.dmul;
    if(x.dmg){let v=x.dmg;if(x.chainW&&prevW(s,x.chainNL))v=x.chainW;f.dmg=(f.dmg||0)+Math.round(v*m)}
    if(x.po)f.po=(f.po||0)+Math.round(x.po*m);if(x.trap)f.trap=(f.trap||0)+Math.round(x.trap*m);if(x.heal)f.heal=(f.heal||0)+Math.round(x.heal*m);
    if(x.self)f.self=(f.self||0)+Math.round(x.self*m);if(x.rfull)f.rfull=x.rfull;if(x.healHalf)f.healHalf=1;
    if(x.poO)f.poO=Math.round(x.poO*m);if(x.hurtO)f.hurtO=Math.round(x.hurtO*m);
    if(x.nAtk)S.carry[s].nAtk=Math.round(x.nAtk*m);if(x.nBlk)S.carry[s].nBlk=Math.round(x.nBlk*m);if(x.nMul)S.carry[s].nMul=1;if(x.nPeek)S.carry[s].nPeek=1;
    if(x.steal)f.dsteal=1;if(x.gall)f.dgall=x.gall}
   return f};
  if(a)fp=mod('p',fp,a);if(b)fe=mod('e',fe,b);
  for(const s of['p','e']){const c=CR[s],card=s==='p'?P:E,cs=s==='p'?a:b,who=s==='p'?'你':S.name;
   if(RD[s].carryUsed){const t=[];if(c.nMul)t.push('效果 ×1.5');if(c.nAtk&&cs==='a')t.push(`多打 ${c.nAtk}`);if(c.nBlk&&cs==='d')t.push(`多擋 ${c.nBlk}`);if(t.length)log(S,`${who}上一手留下的後勁：這一手${t.join('、')}。`,s==='p'?'good':'bad')}
   if(RD[s].fired){const d=(D[card.k]||{})[s==='p'||card.sh?'you':'foe'];const x=d&&d[RD[s].fired];if(x){let t=rdesc(x,s);if(x.chainW&&x.dmg)t=prevW(s,x.chainNL)?`上一手沒被剋，多打 ${x.chainW}`:`多打 ${x.dmg}`;log(S,`${who}的「${K[card.k].name}」${RES[RD[s].fired]}：${t}。`,s==='p'?'good':'bad')}}}}
 const safe=(s,o)=>S.shield[s]&&win[o]; // s shielded and countered by o: o's card does nothing to s
 const add=(s,k,n)=>{if(n)out[s][k]=(out[s][k]||0)+n};
 const act=(s,f,g,cs,co)=>{const o=s==='p'?'e':'p';const m=mul[s];
  if(cs==='a'){let d=(f.dmg||0)*m;if(s==='p'){if(S.set==='b')d+=CFG.setB;if(S.hero==='qi'&&S.wind&&!CFG.qiMode)d+=S.wind*CFG.qiAtk;if(S.rage){d+=S.rage;log(S,`血換骨：這次傷害 +${S.rage}。`,'good');S.rage=0}}
   if(safe(o,s))d=0;
   if(co==='d'){const bl=g.blk||0;const r=Math.floor(Math.min(d,bl)*(g.rfull||CFG.refl))*mul[o];const dealt=Math.max(0,d-bl);if(Math.min(d,bl))add(o,'blk',Math.min(d,bl));if(dealt){hurt(S,o,dealt);add(o,'dmg',dealt)}if(r&&!safe(s,o)){hurt(S,s,r);add(s,'refl',r)}if(dealt&&f.heal)add(s,'heal',heal(S,s,f.heal*m))}
   else if(d){hurt(S,o,d);add(o,'dmg',d);if(f.po){S.po[o]+=f.po*m;add(o,'po',f.po*m)}if(f.heal)add(s,'heal',heal(S,s,f.heal*m))}}
  if(cs==='d'&&co!=='t'&&f.heal){let hv=f.heal*m;if(s==='p'&&S.set==='c')hv+=CFG.setC;add(s,'heal',heal(S,s,hv))}
  if(cs==='d'&&co==='t'&&f.heal&&f.healHalf)add(s,'heal',heal(S,s,Math.floor(f.heal*m/2)));
  if(f.poO&&!safe(o,s)){S.po[o]+=f.poO;add(o,'po',f.poO)}
  if(f.hurtO&&!safe(o,s)){hurt(S,o,f.hurtO);add(o,'dmg',f.hurtO)}
  if(cs==='t'&&co==='d'&&!safe(o,s)){const d=(f.trap||0)*m;hurt(S,o,d);add(o,'trap',d);if(f.po){S.po[o]+=f.po*m;add(o,'po',f.po*m)}}
  if(f.self){hurt(S,s,f.self);add(s,'self',f.self)}
 };
 if(a)act('p',fp,fe,a,b);if(b)act('e',fe,fp,b,a);
 // 埋伏: an uncountered 陷 that didn't spring stays on the table. 守 springs all of the other side's; 攻 clears them.
 const ambTxt=[];const A0={...S.amb};
 for(const s of['p','e']){const o=s==='p'?'e':'p',cs=s==='p'?a:b,co=s==='p'?b:a,f=s==='p'?fp:fe,who=s==='p'?'你':S.name,them=s==='p'?S.name:'你';
  if(S.amb[s]&&co==='d'){const x=(f.chain&&cs==='t')?2:1;const d=S.amb[s]*(CFG.amb+(s==='p'&&S.set==='m'?CFG.setM:0))*x;hurt(S,o,d);add(o,'amb',d);ambTxt.push(`${them}出「守」，踩中${who}的 ${S.amb[s]} 個埋伏${x>1?'（連環扣，每個多算一次）':''}，受 ${d} 傷害`);S.amb[s]=0}
  else if(S.amb[s]&&co==='a'){const x=Math.min(S.amb[s],CFG.ambClear);S.amb[s]-=x;ambTxt.push(S.amb[s]?`${them}出「攻」，拆了${who}的 ${x} 個埋伏（還剩 ${S.amb[s]} 個）`:`${them}出「攻」，把${who}的埋伏全拆了`)}
  if(cs==='t'&&!(s==='e'&&CFG.foeNoAmbP&&K[(E.k)].o==='p')){let n=(co!=='a'&&(co!=='d'||CFG.ambWin))?1:0;if(f.lay||(s==='p'&&S.hero==='liu'))n=1;if(f.lure&&S.shout[s]==='d'&&co==='t')n++;
   const nn=Math.min(CFG.ambMax,S.amb[s]+n)-S.amb[s];if(nn>0){S.amb[s]+=nn;ambTxt.push(`${who}留下 ${nn} 個埋伏（現在 ${S.amb[s]} 個）`)}}}
 if(E.k&&K[E.k].o==='p'&&!E.sh&&S.rel.includes('glove')){hurt(S,'e',CFG.glove);add('e','glove',CFG.glove)}
 const shTxt=[];
 for(const s of['p','e']){const x=S.shout[s];if(!x)continue;const real=s==='p'?a:b;
  if(x==='d'&&real==='t'&&(s==='p'?fp:fe).lure){shTxt.push(`${NM(S,s)}喊「守」引蛇，不算吹牛`);continue}const truth=x===real;S.rec[s].n++;if(truth)S.rec[s].t++;
  const o=s==='p'?'e':'p';
  if(truth&&!win[o]&&real){const tb=s==='p'&&S.rel.includes('jiuding')?CFG.jiuding:CFG.truthBonus;hurt(S,o,tb);add(o,'dmg',tb);shTxt.push(`${NM(S,s)}說到做到，多打 ${tb}`)}
  else if(!truth&&!win[s]){if(s==='e'&&S.F.liar){shTxt.push(`${S.name}喊的本來就是假話，不扣他生命`)}else if(S.nerve[s]){S.nerve[s]=0;shTxt.push(s==='p'?'你吹牛被拆穿，可是你面不改色，風聲不升':`${S.name}吹牛被你拆穿，可是他面不改色，不扣生命`)}else{if(s==='p')S._lieCaught=1;shTxt.push(s==='p'?'你吹牛被拆穿，風聲 +1':`${S.name}吹牛被你拆穿，他少 ${CFG.truthBonus} 生命`);if(s==='e'){hurt(S,'e',CFG.truthBonus);add('e','dmg',CFG.truthBonus)}}}
  else if(!truth&&win[s]){const g0=S.gall[s];S.gall[s]=Math.min(CFG.gallMax,g0+1);shTxt.push((s==='p'?'你吹牛騙到他了':`${S.name}吹牛騙到你了`)+(S.gall[s]>g0?`，${NM(S,s)==='你'?'你的':'他的'}底氣 +1（現在 ${S.gall[s]}）`:`，底氣已經滿了（${CFG.gallMax}）`));
   const f=s==='p'?fp:fe;if(f.bluff&&S.gall[s]){const x=S.gall[s]*f.bluff;hurt(S,o,x);add(o,'gall',x);shTxt.push(`虛張聲勢：${s==='p'?S.name:'你'}多受 ${x} 傷害（底氣 ${S.gall[s]} × ${f.bluff}）`)}}}
 for(const s of['p','e']){const f=s==='p'?fp:fe,cs=s==='p'?a:b;if(f.nerve&&cs){const g0=S.gall[s];S.gall[s]=Math.min(CFG.gallMax,g0+1);S.nerve[s]=1;shTxt.push(`${NM(S,s)}面不改色${S.gall[s]>g0?`，底氣 +1（現在 ${S.gall[s]}）`:''}`)}}
 for(const s of['p','e']){const f=s==='p'?fp:fe;if(f.dgall){const g0=S.gall[s];S.gall[s]=Math.min(CFG.gallMax,g0+f.dgall);if(S.gall[s]>g0)shTxt.push(`${NM(S,s)}打平，底氣再 +1（現在 ${S.gall[s]}）`)}}
 const loss={p:fp.hedge&&a?fp.hedge:CFG.bet,e:fe.hedge&&b?fe.hedge:CFG.bet};
 for(const s of['p','e'])if(S.bet[s]&&win[s==='p'?'e':'p']&&!S.shield[s]){if(s==='p'&&S.rel.includes('shenjia')){const have=(S.silver0||0)+S.silverGain;if(have>=CFG.sjLose){S.silverGain-=CFG.sjLose;log(S,`押上身家：押錯，賠 ${CFG.sjLose} 兩銀子，不賠生命。`,'bad');continue}}hurt(S,s,loss[s]);out[s].lostBet=loss[s]}
 if(S.bet.p&&win.p&&S.rel.includes('shenjia')){S.silverGain+=CFG.sjWin;log(S,`押上身家：押中，多拿 ${CFG.sjWin} 兩。`,'good')}
 // 籌碼: bet and counter +1, bet and countered −1, 抽水 tie +1; 梭哈 spends all on a winning bet
 const chTxt=[];
 for(const s of['p','e']){if(!S.bet[s])continue;const o=s==='p'?'e':'p',f=s==='p'?fp:fe,cs=s==='p'?a:b,who=NM(S,s),his=s==='p'?'你的':'他的',c0=S.chip[s];
  if(win[s]){S.chip[s]=Math.min(CFG.chipMax,c0+1);if(s==='p'&&S.hero==='tie'){S.silverGain+=CFG.tieSilver;chTxt.push(`鐵算盤：押中多拿 ${CFG.tieSilver} 兩`)}}else if(win[o])S.chip[s]=Math.max(0,c0-1);else if(f.rake&&cs)S.chip[s]=Math.min(CFG.chipMax,c0+1);
  if(S.chip[s]!==c0)chTxt.push(`${his}籌碼 ${S.chip[s]>c0?'+1':'−1'}（現在 ${S.chip[s]}）`+(!win[s]&&!win[o]?'，抽水':''));
  if(f.allin&&cs==='a'&&win[s]&&S.chip[s]){const x=S.chip[s]*f.allin;hurt(S,o,x);add(o,'allin',x);chTxt.push(`${who}梭哈，花光 ${S.chip[s]} 個籌碼，${s==='p'?S.name:'你'}多受 ${x} 傷害`);S.chip[s]=0}}
 const res=[];
 if(win.p)res.push(`你的「${CAT[a]}」剋他的「${CAT[b]}」`);else if(win.e)res.push(`他的「${CAT[b]}」剋你的「${CAT[a]}」`);else res.push('互不相剋');
 if(win.e&&S.shield.p)res.push('金蟬脫殼：他的牌對你沒效果');if(win.p&&S.shield.e)res.push(`${S.name}金蟬脫殼，你的牌對他沒效果`);
 const desc=s=>{const x=out[s],o=[];if(x.dmg)o.push(`受 ${x.dmg} 傷害`);if(x.trap)o.push(`踩陷阱受 ${x.trap} 傷害`);if(x.amb)o.push(`踩埋伏受 ${x.amb} 傷害`);if(x.blk)o.push(`擋下 ${x.blk}`);if(x.refl)o.push(`被反彈 ${x.refl}`);if(x.po)o.push(`中毒 ${x.po} 層`);if(x.heal)o.push(`回 ${x.heal} 生命`);if(x.self)o.push(`自損 ${x.self}`);if(x.glove)o.push(`被倒刺手套扎 ${x.glove}`);if(x.lostBet)o.push(`加碼賠 ${x.lostBet}`);return o};
 const dp=desc('p'),de=desc('e');
 if(S.bet.p)res.push(win.p?'你加碼押中，效果加倍':win.e?(S.shield.p?'你加碼押錯，但金蟬脫殼不用賠':`你加碼押錯，賠 ${loss.p} 生命${loss.p<CFG.bet?'（對沖）':''}`):'你加碼，沒分勝負，不賠不賺');
 if(S.bet.e)res.push(win.e?`${S.name}加碼押中，效果加倍`:win.p?`${S.name}加碼押錯，賠 ${loss.e} 生命${loss.e<CFG.bet?'（對沖）':''}`:`${S.name}加碼，沒分勝負`);
 res.push(...chTxt);
 res.push(...shTxt,...ambTxt);
 log(S,res.join('；')+'。'+(dp.length?'你'+dp.join('、')+'。':'')+(de.length?S.name+de.join('、')+'。':''),win.p?'good':win.e?'bad':'');
 S.last={p:P,e:E,win,bet:{...S.bet},out,a,b,rs:RS,rd:RD,shield:{...S.shield},amb:ambTxt,sh:shTxt,ch:chTxt};
 S.hist.push({r:S.round,amb0:A0,pc:a,ec:b,ps:S.shout.p,es:S.shout.e,eb:S.bet.e,pb:S.bet.p,tell:S.tell,eHurt:S.hp.e<eh0,tg:S._gst&&S._gst.tg||null,gm:S._gst&&S._gst.mode||null,fb:S._gst&&S._gst.fb||0});S._gst=null;gAfter(S,S.hist[S.hist.length-1]);learn(S);
 if(S.esc>0&&S.hp.e>0&&S.hp.p>0){S.esc--;if(!S.esc){S.over={winner:'esc'};S.phase='over';log(S,`${S.name}趁亂溜了，順手摸走你的銀兩。`,'bad')}else log(S,`${S.name}還差 ${S.esc} 回合就要溜了。`,'tell')}
 habCheck(S);
 for(const c of[P,E])if(c.k&&!c.sh)S.disc.push(c);
 if(checkOver(S))return;
 if(a&&fp.calm)calm(S);
 if(S._qiCalm){S._qiCalm=0;log(S,'阿七用守剋到他，風聲壓下 1。','good');calm(S)}
 if(fp.stir&&a)windUp(S);if(S.over)return;
 if(fe.stir&&b){log(S,`${S.name}的「${K[E.k].name}」驚動了街坊。`,'wind');windUp(S);if(S.over)return}
 if(S._lieCaught){S._lieCaught=0;if(S.hero!=='liu'){windUp(S);if(S.over)return;if(S.rel.includes('jiuding')){log(S,'一言九鼎：吹牛被拆穿，風聲多升 1。','bad');windUp(S);if(S.over)return}}}
 if(CFG.deep){for(const s of['p','e']){const o=s==='p'?'e':'p';const f=s==='p'?fp:fe;
   if(f.dsteal&&S.hand[o].length){const j=Math.floor(rnd()*S.hand[o].length);const c=S.hand[o].splice(j,1)[0];S.hand[s].push(c);log(S,s==='p'?`對賭打平：你拿走${S.name}的「${K[c.k].name}」。`:`對賭打平：${S.name}拿走你的「${K[c.k].name}」。`,s==='p'?'good':'bad')}
   if(CFG.peekTie&&RS[s]==='t'&&S.peek[s]&&!S.miPeek[s]){draw(S,s);log(S,s==='p'?'看破了也只打平：你補抽一張。':`${S.name}看破後打平，補抽一張。`,'sys')}}}
 for(const s of['p','e'])if(S.aside[s].length){S.hand[s].push(...S.aside[s]);S.aside[s]=[]}
 while(S.hand.p.length<S.handN&&draw(S,'p'));while(S.hand.e.length<CFG.hand&&draw(S,'e'));
 S.phase='done';
}
function next(S){if(S.phase==='done')startRound(S)}
function remaining(S){const n={a:0,d:0,t:0,s:0};S.draw.forEach(c=>n[K[c.k].c]++);return n}
return{truce,gState,GH,READ,pModel,readF,baitOn,DEEP,RES,riders,rdesc,DS,HAB,predict,eRecord,planD,SH,TELL,trust,believe,shout,K,CAT,CATN,BEAT,beats,counter,CFG,FOE,DECK,face,text,create,canTrick,trickCost,useTrick,canCover,cover,bet,next,remaining,bossRead,pw,handCats,setRnd:f=>{rnd=f}};
})();
if(typeof module!=='undefined')module.exports=QD;
