'use strict';
const $=q=>document.querySelector(q);
const view=$('#view'), tools=$('#tools');
const icons={
 sound:'<path d="M5 13h6l7-6v22l-7-6H5Z" fill="currentColor"/><path d="M23 12q6 6 0 12M28 7q11 11 0 22"/>',
 mute:'<path d="M5 13h6l7-6v22l-7-6H5Z" fill="currentColor"/><path d="m23 13 10 10M33 13 23 23"/>',
 full:'<path d="M5 14V6h9M22 6h9v8M31 22v8h-9M14 30H5v-8"/>',
 small:'<path d="M6 14h8V6M22 6v8h8M30 22h-8v8M14 30v-8H6"/>',
 home:'<path d="M3 17 18 5l15 12M7 16v14h8V20h6v10h8V16"/>',
 book:'<path d="M18 10Q11 5 3 8v20q9-3 15 2 6-5 15-2V8q-8-3-15 2v20Z"/>',
 play:'<path d="M8 5Q8 1 12 3L32 16Q35 18 32 20L12 33Q8 35 8 31Z" fill="currentColor"/>',
 listen:'<path d="M6 21v-4a12 12 0 0 1 24 0v4M6 19h5v10H8q-3 0-3-3v-4q0-3 1-3ZM30 19h-5v10h3q3 0 3-3v-4q0-3-1-3Z"/>'
};
function svg(icon){return '<svg viewBox="0 0 36 36" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round">'+icons[icon]+'</svg>'}
const item=(i,add='')=>'<span class="ico '+add+'" aria-hidden="true" style="--ix:'+((i%4)*100/3)+'%;--iy:'+(Math.floor(i/4)*100/3)+'%"></span>';
const round=(id,label,icon,add='')=>'<button class="round '+add+'" id="'+id+'" aria-label="'+label+'" title="'+label+'">'+svg(icon)+'</button>';
const artNames=['morning','breakfast','storm','parents','extras','tenues','boat2','kitchen2','aube','hublot','famille'];
const descriptions=[
"Moka se réveille. Sa tenue et son train l’attendent.", "Moka joue en pyjama. Maman passe la tête par la porte.", "Un gant sur la tête, Moka fait rire Papa.", "Moka a enfilé sa tenue jaune et sa cape rouge.",
"Le petit déjeuner attend Moka et Maman.", "Papa a une drôle de moustache de lait.", "La famille se dépêche pour partir.", "La famille marche vers l’école près du port.",
"Maman tient à sa cape. Moka est déçu.", "Les poings de Moka font des étincelles. Les coussins volent.", "Moka souffle sur une plume.", "Maman et Moka font une tour de coussins.",
"La voix de Papa tonne. Moka se bouche les oreilles.", "Papa s’accroupit pour écouter Moka.", "Le vent de Maman emporte les coussins.", "Moka serre son petit train contre lui.", "Papa garde ses lunettes de vol.", "Moka joue tout seul avec son train.", "Tous les trois construisent une gare en coussins.", "Le phare près du port."
];
function art(n,focus=50,y=42){
 return '<div class="art" role="img" aria-label="'+(descriptions[n]||legende[n-20]||'')+'" style="background-image:url('+artNames[Math.floor(n/4)]+'.webp);--x:'+(n%2?99.77:.23)+'%;--y:'+(n%4>=2?99.77:.23)+'%;--pos:'+focus+'%;--up:'+y+'%"></div>';
}
let soundOn=true,ctx,utter,epoch=0,cleanup=null,repeat=null,id='',state={},locked=false;
function enableSound(){
 if(!soundOn)return;
 try{const Audio=window.AudioContext||window.webkitAudioContext;if(!ctx&&Audio)ctx=new Audio();if(ctx?.state==='suspended')ctx.resume().catch(()=>{})}catch{}
}
function tone(hz,when,len=.16,vol=.035,end=hz,kind='sine'){
 if(!ctx||ctx.state!=='running'||!soundOn)return;
 const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+when;
 o.type=kind;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+len);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+Math.min(.032,len*.22));g.gain.exponentialRampToValueAtTime(.0001,t+len);
 o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+len+.01);
}
function sound(type='tap'){
 if(!soundOn)return;
 if(type==='train'){[390,490,580].forEach(f=>{tone(f,0,.4,.029,f*1.1,'triangle');tone(f,.34,.65,.029,f*1.14,'triangle')});return}
 if(type==='bell'){[870,1305,2230].forEach((f,i)=>tone(f,0,1.1,.063/(i+1)));return}
 if(type==='boom'){tone(131,0,.46,.085,45,'triangle');tone(78,.07,.45,.06,42);return}
 if(type==='air'){tone(338,0,.65,.03,792);tone(663,.2,.77,.024,1102);return}
 const notes={tap:[550,740],start:[392,494,587,784],ready:[523,660,784],end:[523,659,784,1046],cloth:[300,493],laugh:[723,490,740]}[type]||[554];
 notes.forEach((f,i)=>tone(f,i*(type==='tap'?.043:.105),type==='tap'?.13:.36,.044,f*1.022,'triangle'));
}
function replay(){if(!soundOn){soundOn=true;toolbar()}enableSound();repeat?.()}
function burst(x,y,n=11){
 for(let i=0;i<n;i++){
   const a=Math.PI*2*i/n, d=32+Math.random()*65,el=document.createElement('i');
   el.className='glitter';el.style.cssText='left:'+x+'px;top:'+y+'px;--x:'+Math.cos(a)*d+'px;--y:'+Math.sin(a)*d+'px;background:'+['#ffdc59','#fff2ab','#ff9045'][i%3]+';animation:burst .66s ease-out both';
   $('#fx').append(el);setTimeout(()=>el.remove(),720)
 }
}
function toolbar(){
 let add=id==='cover'?'':id==='menu'?round('home','Accueil','home'):round('home','Choisir une aventure','book');
 tools.innerHTML=add+round('voice',soundOn?'Couper le son':'Activer le son',soundOn?'sound':'mute')+(document.fullscreenEnabled?round('zoom',document.fullscreenElement?'Quitter le plein écran':'Plein écran',document.fullscreenElement?'small':'full'):'');
 if($('#home'))$('#home').onclick=()=>{enableSound();sound();id==='menu'?home():menu()};
 $('#voice').setAttribute('aria-pressed',String(soundOn));
 $('#voice').onclick=()=>{soundOn=!soundOn;if(soundOn){enableSound();sound();if(repeat)repeat();else if(id==='cover')narrate([['Bonjour ! Moi, c’est Moka !',8]])}else{hush();ctx?.suspend().catch(()=>{});if(id==='jour'&&repeat)repeat()}toolbar()};
 if($('#zoom'))$('#zoom').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('#zoom')?.remove()}};
}
document.addEventListener('fullscreenchange',toolbar);
document.addEventListener('visibilitychange',()=>{if(document.hidden)hush();else if(repeat)repeat()});
function display(key,html){
 cleanup?.();cleanup=null;repeat=null;hush();id=key;locked=false;
 view.innerHTML=html;toolbar();
}
function home(){
 let stars=[[5,31],[34,66],[39,48],[53,25],[75,72],[92,56],[81,33],[36,16],[22,76],[58,68]].map(([x,y],j)=>'<i aria-hidden="true" class="glitter" style="left:'+x+'%;top:'+y+'%;--delay:-'+(j*.73)+'s"></i>').join('');
 display('cover','<section class="screen home"><div class="cover" role="img" aria-label="Moka, Papa et Maman volent ensemble au-dessus du port."></div>'+stars+'<div class="launch">'+$('#logo').innerHTML+'<button class="play" id="start">'+svg('play')+'Jouer</button></div></section>');
 $('#start').onclick=e=>{enableSound();sound('start');burst(e.clientX,e.clientY);menu()};
}
const chapters=[
 ['La tour du matin',34,7,'wake',50],
 ['Papa et maman disent toujours non !',9,12,'refuse',37],
 ['À toi la cape !',18,5,'switch',49]
];
function menu(){
 display('menu','<section class="screen book"><h1>Choisis ton aventure</h1><div class="shelf">'+chapters.map(([name,pic,icon],i)=>'<button class="chapter" aria-label="'+name+'" style="--tilt:'+[-2,1.5,-1][i]+'deg"><span class="photowell">'+art(pic,chapters[i][4])+'</span>'+(i===0?'<span class="ico emblB">'+emblemeBrique()+'</span>':item(icon))+'<span class="chaptertitle">'+name+'</span></button>').join('')+'</div></section>');
 const buttons=[...document.querySelectorAll('.chapter')];
 buttons.forEach((b,i)=>b.onclick=()=>{sound('ready');begin(i)});
 repeat=()=>narrate([['Choisis ton aventure !',14],...chapters.map((c,i)=>[c[0],14,buttons[i]])]);repeat()
}
function begin(i){if(i===0){departMatin();return}state={chapter:i,earlies:0,dressed:false,ate:false,free:0,role:null,power:false};go(chapters[i][3])}
const whoNames={8:'Moka',9:'Papa Tonnerre',10:'Maman Rafale',14:'Le matin',11:'Tous ensemble',6:'La plume',12:'À toi de jouer',7:'La tour',1:'Le petit train',3:'Super-force',13:'Coup de vent',15:'À toi la cape !'};
function page(key,pic,speaker,words,choices,opts={}){
 let focus=opts.focus??[51,51,47,51,51,47,50,48,50,44,47,50,47,50,47,50,48,50,50,50][pic];
 const steps=state.chapter===2&&state.role&&key!=='finish'?'<div class="you">'+item(state.role)+'Tu joues '+(state.role===9?'Papa':'Maman')+'</div>':'';
 display(key,'<section class="screen story"><div class="scene">'+art(pic,focus,opts.y??42)+steps+'</div><div class="page"><div class="lines"><h2 class="who">'+item(speaker)+(opts.name||whoNames[speaker])+' '+round('read','Réécouter','listen','read')+'</h2><p class="speech" aria-live="polite">'+words+'</p></div><div class="options">'+choices.map(([icon,title])=>'<button class="choice">'+(i===0?'<span class="ico emblB">'+emblemeBrique()+'</span>':item(icon))+'<span>'+title+'</span></button>').join('')+'</div></div></section>');
 const buttons=[...document.querySelectorAll('.choice')];
 function act(index,e){
  if(locked)return;locked=true;enableSound();
  if(e?.clientX)burst(e.clientX,e.clientY,7);
  const target=choices[index][2];sound(choices[index][3]||'tap');
  if(typeof target==='string')go(target);else target();
 }
 buttons.forEach((el,i)=>el.onclick=e=>act(i,e));
 $('#read').onclick=replay;
 repeat=()=>narrate([[words,speaker],...choices.map((c,i)=>[c[4]||c[1],14,buttons[i]])]);repeat();
 if(opts.mark)dragItem(opts.mark,act);
 if(opts.fx)sound(opts.fx);
}
function dragItem([icon,label,x,y,index=0],act){
 const scene=$('.scene'),obj=document.createElement('button');
 scene.insertAdjacentHTML('beforeend','<div class="target"></div>');
 obj.className='marker';obj.setAttribute('aria-label','Toucher ou déplacer. '+label);obj.innerHTML=item(icon);
 function reset(){obj.style.cssText='left:'+x+'%;top:'+y+'%;margin:-'+(obj.offsetWidth/2)+'px 0 0 -'+(obj.offsetWidth/2)+'px';scene.classList.remove('dragging');obj.classList.remove('hold')}
 scene.append(obj);reset();let pid=null,px,py,moved=false,block=false;
 const ro=new ResizeObserver(()=>{if(pid===null)reset()});ro.observe(scene);cleanup=()=>ro.disconnect();
 obj.onpointerdown=e=>{
  if(pid!==null)return;
  pid=e.pointerId;px=e.clientX;py=e.clientY;moved=false;block=false;obj.setPointerCapture(pid);
 };
 obj.onpointermove=e=>{
  if(e.pointerId!==pid)return;
  if(!moved&&Math.hypot(e.clientX-px,e.clientY-py)<8)return;
  moved=true;scene.classList.add('dragging');obj.classList.add('hold');
  const r=scene.getBoundingClientRect();obj.style.left=e.clientX-r.left+'px';obj.style.top=e.clientY-r.top+'px';
 };
 obj.onpointerup=e=>{
   if(pid!==e.pointerId)return;pid=null;
   if(!moved)return;
   block=true;
   const r=scene.querySelector('.target').getBoundingClientRect();
   if(Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<r.width*.79){act(index,e)}else reset()
 };
 obj.onpointercancel=()=>{pid=null;reset()};
 obj.onclick=e=>{if(!block||!e.detail)act(index,e);block=false};
}
function finish(title,pic,words){
 page('finish',pic,11,words,[[8,'Rejouer',()=>begin(state.chapter),'start'],[14,'Les aventures',menu]],{noSteps:true,name:title,fx:'end'});
}
function go(k){
 const {role,power}=state;
 const p=(...args)=>page(k,...args);
 const parent=role===9?'Papa':'Maman';
 switch(k){
 case 'refuse':
  p(16,8,'Avec les lunettes de Papa, je pourrais voir jusqu’à la Lune ! Je vais lui demander.',[[9,'Tu me les prêtes ?','goggles']]);break;
 case 'goggles':
  p(16,9,'Non, Moka, je garde mes lunettes. J’en ai besoin pour voler au-dessus des nuages.',[[8,'Oh, encore non !','cape']]);break;
 case 'cape':
  p(8,8,'Papa et maman disent toujours non ! Et toi, Maman, tu me prêtes ta cape pour faire voler les coussins ?',[[5,'Écouter Maman','limit']]);break;
 case 'limit':
  p(8,10,'Non, je garde ma cape. C’est elle qui guide le vent. Je vois que tu es déçu.',[[12,'Mais je la veux !','insist'],[11,'Je suis déçu','talk']]);break;
 case 'insist':
  p(8,10,'Je t’ai entendu. Ma réponse reste non. Oh, tes poings font des étincelles…',[[3,'Taper du pied !','thunder','boom'],[6,'Desserrer mes poings','feather','air']]);break;
 case 'talk':
  p(8,8,'Je voulais faire voler les coussins ! Je suis encore fâché. Et avec ma cape rouge, ça marcherait ?',[[4,'Essayer ma cape','red','air'],[6,'Souffler un peu','feather','air']]);break;
 case 'thunder':
  state.power=true;
  p(9,10,'Boum ! J’ai eu peur quand le coussin a volé près de ma tête. Je recule un peu.',[[6,'Souffler','feather','air'],[11,'Parle-moi, Maman','withmum']]);break;
 case 'withmum':
  p(8,10,'Je suis là. Tu as le droit d’être en colère. On garde nos pieds tout doux. Regarde, une plume !',[[6,'Essayer ensemble','feather','air']]);break;
 case 'feather':
  p(10,8,'J’ouvre mes pattes… Je souffle doucement. Tu fais voler la plume avec moi ?',[[6,'Faire voler la plume',()=>floatFeather(power?'repair':'red'),'air']],{focus:42,mark:[6,'Faire voler la plume',22,54]});break;
 case 'repair':
  p(10,8,'Oups. J’ai fait voler les coussins. Pardon, Maman. Je vais les ramasser.',[[7,'Faire une tour','stack','cloth']],{mark:[7,'Ramasser les coussins',80,67]});break;
 case 'red':
  p(11,10,'Ma cape reste sur mon dos. Hop, la tienne transporte les coussins ! On construit un phare pour la mouette ?',[[7,'Empiler les coussins','stack','cloth']]);break;
 case 'stack':
  pile('mumEnd');break;
 case 'mumEnd':
  finish('Le phare tout mou',11,power?'On a remis les coussins ensemble. Merci, Moka ! Et la mouette a trouvé son nid.':'J’aurais bien aimé ta cape. Avec la mienne, on a fait un phare pour la mouette !');break;
 case 'switch':
  p(15,15,'Cette fois, c’est toi le grand ! Tu préfères la voix de Papa Tonnerre ou le vent de Maman Rafale ?',[[9,'Papa Tonnerre',()=>{state.role=9;go('ask')},'boom'],[10,'Maman Rafale',()=>{state.role=10;go('ask')},'air']]);break;
 case 'ask':
  p(15,role,'Que ce petit train est beau ! Je peux faire un tour avec ta locomotive, Moka ?',[[8,'Écouter Moka','answer']]);break;
 case 'answer':
  p(15,8,'Non, '+parent+' ! Je ne veux pas prêter mon train. C’est ma locomotive préférée !',[[11,'Je t’écoute','respect'],[role===9?12:13,role===9?'Insister très fort':'Insister avec le vent',role===9?'voice':'wind',role===9?'boom':'air']]);break;
 case 'voice':
  state.power=true;
  p(12,8,'Aïe, Papa ! Quand tu parles si fort, je me bouche les oreilles. Je n’entends plus rien.',[[6,'Baisser la voix','soft','air'],[11,'Dire pardon','sorry']]);break;
 case 'soft':
  p(13,9,'Je descends le volume… Encore un peu… Tu m’entends, là, Moka ?',[[11,'Lui dire pardon','sorry']]);break;
 case 'wind':
  state.power=true;
  p(14,8,'Oh ! Maman, ta tornade ! J’ai eu peur. Mon train, je veux le garder, même si tu souffles très fort.',[[6,'Calmer le vent','windCalm','air'],[11,'Dire pardon','sorry']]);break;
 case 'windCalm':
  p(14,10,'Je ramène le vent au creux de ma patte. Plus rien ne s’envole. Moka, j’ai quelque chose à te dire.',[[11,'Dire pardon','sorry']]);break;
 case 'sorry':
  p(role===9?13:14,role,role===9?'Pardon, j’ai crié. C’est à moi de régler ma voix. Tu peux garder ton train.':'Pardon pour la tornade. Je vais ramasser les coussins. Tu peux garder ton train.',[[role===9?11:7,role===9?'Écouter Moka':'Tout ranger',role===9?'respect':()=>pile('respect')]]);break;
 case 'respect':
  p(15,role,'D’accord, Moka. C’est ton train, tu peux le garder. Je vais te laisser de la place.',[[1,'Je le laisse jouer','myself'],[7,'Je propose une gare','station']]);break;
 case 'station':
  p(15,8,'Toi, tu construis la gare. Moi, je conduis le train. Et si le chef de gare était une mouette ?',[[7,'Construire la gare',()=>pile('stationEnd'),'ready']]);break;
 case 'stationEnd':
  finish('En voiture !',18,'La gare est prête ! Moka a gardé son train. Ça te dit de jouer à la mouette qui siffle le départ ?');break;
 case 'myself':
  finish('Chacun son tour',17,'Merci de m’avoir écouté, '+parent+'. Je joue encore un peu tout seul. Quand j’aurai fini, je viendrai te chercher.');break;
 default:menu()
 }
}
function floatFeather(next){
 const f=$('.marker');if(!f){go(next);return}
 hush();f.disabled=true;
 if(!f.animate||matchMedia('(prefers-reduced-motion: reduce)').matches){go(next);return}
 const a=f.animate([{transform:'translate(0,0)'},{transform:'translate(45%,-75%) rotate(18deg)'},{transform:'translate(105%,-130%) rotate(-12deg)'},{transform:'translate(150%,-220%) rotate(42deg)',opacity:0}],{duration:1850,easing:'ease-in-out',fill:'forwards'});
 a.onfinish=()=>go(next);cleanup=combine(cleanup,()=>a.cancel())
}
function combine(a,b){return ()=>{a?.();b()}}
function pillow(i,angle=0){
  const [col,dark,light]=[['#ea6540','#a43625','#ff9165'],['#ebb029','#b96717','#ffda63'],['#318e8b','#1b555a','#60c8ae']][i];
  return '<svg class="pillow" viewBox="0 0 220 86" style="--angle:'+angle+'deg" aria-hidden="true">'+
   '<path d="M15 39Q-2 6 8 4Q13 1 36 11Q109-2 185 11Q228-9 206 37Q211 49 207 57Q230 92 187 75Q94 90 32 74Q-5 94 13 54Z" fill="'+col+'" stroke="'+dark+'" stroke-width="4" stroke-linejoin="round"/>'+
   '<path d="M15 54Q59 69 126 62T207 49L204 58L211 75L187 70Q93 86 31 70L10 77Z" fill="'+dark+'" opacity=".65"/>'+
   '<path d="M28 34Q47 11 123 15M156 16L177 20" fill="none" stroke="'+light+'" stroke-width="7" stroke-linecap="round"/>'+
   '<g fill="#fff2c9" opacity=".92">'+[0,1,2,3,4].map(j=>'<circle r="6.8" cx="'+(29+j*40)+'" cy="'+(j%2?25:38)+'"/><circle r="5" cx="'+(42+j*37)+'" cy="'+(j%2?50:58)+'"/>').join('')+'</g>'+
   '<path d="M14 54Q103 81 206 53M18 37L24 40M201 33L194 39" stroke="'+dark+'" stroke-width="2.7" fill="none"/></svg>'
}
function pile(next){
 const tower=next==='mumEnd';
 const lines=tower?['Une tour jusqu’aux nuages ! Choisis le premier coussin.','Un autre par-dessus ! Tu préfères quelle couleur ?','Et tout en haut, un nid pour la mouette !']:next==='stationEnd'?['On fabrique une gare pour le train. Quelle couleur pour le premier mur ?','Et pour l’autre côté ?','Un grand coussin pour le toit !']:['Le vent a tout mélangé ! Quel coussin ranger en premier ?','Et le deuxième ?','Il reste un dernier coussin.'];
 const labels=['Rouge','Jaune','Vert'];
 let colors=[0,1,2],level=0,timer;
 const title=tower?'La tour des nuages':next==='stationEnd'?'La gare de Moka':'Après la tornade';
 display('building','<section class="screen story"><div class="scene craft">'+art(19,50,73)+'<div class="floor"></div><div class="construction '+(next==='stationEnd'?'station':'tower')+'"></div></div><div class="page"><div class="lines"><h2 class="who">'+item(7)+title+' '+round('read','Réécouter','listen','read')+'</h2><p class="speech" aria-live="polite"></p></div><div class="options"></div></div></section>');
 const field=$('.construction'),opts=$('.options');
 function refresh(){
  locked=false;
  $('.speech').textContent=lines[level];
  const options=next==='respect'?colors.slice(0,2):[level,(level+1)%3];
  opts.innerHTML=options.map(i=>'<button class="choice">'+pillow(i)+'<span>'+labels[i]+'</span></button>').join('');
  const buttons=[...opts.children];
  buttons.forEach((b,j)=>b.onclick=()=>{
    if(locked)return;
    locked=true;enableSound();hush();repeat=null;sound('cloth');
    const which=options[j];
    colors=colors.filter(c=>c!==which);
    const block=document.createElement('div');block.className='block layer'+level;block.innerHTML=pillow(which,[2,-4,2][level]);field.append(block);
    level++;
    timer=setTimeout(()=>{
      const r=block.getBoundingClientRect();burst(r.x+r.width*.5,r.y+r.height*.33);sound(level===3?'ready':'tap');
      if(level<3)refresh();
      else{opts.innerHTML='';$('.speech').textContent=next==='respect'?'Tout est rangé !':next==='stationEnd'?'Tchou tchou !':'Tout là-haut !';repeat=null;
      timer=setTimeout(()=>go(next),950)}
    },480);
  });
  repeat=()=>narrate([[lines[level],14],...options.map((i,j)=>[labels[i],14,buttons[j]])]);repeat();
 }
 $('#read').onclick=replay;cleanup=()=>clearTimeout(timer);refresh();
}
home();
for(const name of ['icons',...artNames]){let pic=new Image();pic.src=name+'.webp'}
