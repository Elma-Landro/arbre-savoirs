/* La tour du matin. Le temps de réflexion, de mouvement et d'écoute ne coûte rien. */
let mat,scene,stage,travaux=[],stopJeu=null;
const ciel=['debout','combinaison','inquietude','orage','aBord','tropTard','chemin','pardon','table','vite','lait','port'];
const legende=['Moka attend en pyjama dans sa chambre.','Moka porte sa combinaison jaune.','Maman montre sa montre à Moka.','Papa crie et Moka se bouche les oreilles.','Moka pilote le bateau avec ses parents.','Moka est en larmes. Le bateau est parti sans eux.','Ils montent à pied jusqu’à l’école.','Papa se met à la hauteur de Moka et lui présente ses excuses.','Les trois héros se retrouvent à table.','Maman surveille sa montre. La famille se dépêche.','Du lait a éclaboussé la table.','Le port et le ponton.', 'Moka dort au lever du jour.', 'Il ouvre les yeux et aperçoit ses briques.', 'Moka joue en pyjama avec ses briques.', 'Maman tend sa tenue à Moka, qui tient encore sa brique.', 'Moka et ses parents restent près des voitures, au pont inférieur du bateau.', 'Dans le hublot, le quai de l’école est déjà tout proche.', 'L’éclair de Moka brille. Il découvre son pouvoir de remonter le temps.', 'Au port, le bateau traverse le chenal entre le ponton et l’école.', 'Papa présente ses excuses à Moka.', 'Moka retrouve sa tour après le petit déjeuner.', 'Moka brandit son drapeau rouge.', 'Moka retrouve ses briques après l’école.'];
const dessins=['Tenue jaune','Cape rouge','Locomotive','Pot de lait','Bol','Cuillère','Torchon','Cartable','Bateau'];
const heures=['On a le temps de jouer','Il faut se préparer','Le bateau va partir'];
const palette=['#46c9a9','#ffc349','#ef8151'];
function apart(ms,fn){const t=setTimeout(fn,ms);travaux.push(()=>clearTimeout(t));return t}
function clearJourney(){
 travaux.splice(0).forEach(f=>f());stopJeu?.();stopJeu=null;
}
function departMatin(){
 state={chapter:0};mat=matinee(0);
 eveil()
}
function sprite(i){
 return '<span class="objet obj'+i+'" aria-hidden="true" style="--dx:'+([0,49,98][i%3])+'%;--dy:'+([0,49,99][Math.floor(i/3)])+'%"></span>';
}
function pendule(){
 const n=mat.early,places=tempsPourJouer(mat);
 return '<div class="tide turn'+n+'" aria-label="'+heures[n]+', '+places+' briques après le petit déjeuner" style="--tide:'+palette[n]+'">'+
 '<svg aria-hidden="true" viewBox="0 0 64 64"><circle cx="32" cy="33" r="28" fill="#ffefc0" stroke="#ae6930" stroke-width="3"/><circle cx="32" cy="33" r="23" fill="var(--tide)" stroke="#fffcdd" stroke-width="2"/><path d="M32 13v3 M32 50v3 M12 33h3 M49 33h3" stroke="#fff9cd" stroke-width="4" stroke-linecap="round"/><path d="M32 33V20 M32 33l'+['-14 3','12 -5','3 -18'][n]+'" stroke="#123f47" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="33" r="3.6" fill="#fff3c1" stroke="#aa6124" stroke-width="1.5"/></svg>'+
 '<div class="jetons">'+Array.from({length:6},(_,j)=>'<i class="'+(j<places?'full':'')+'"></i>').join('')+'</div>'+sprite(8)+'</div>'
}
function tableau(index,key,nom){
 const pic=index;
 const title=legende[index-20]||descriptions[index]||'';
 display('jour','<section class="screen jour" data-scene="'+key+'"><div class="bande">'+pendule()+'</div><div class="rum"><div class="plateau"><div class="decor" role="img" aria-label="'+title+'">'+art(pic)+'</div><div class="jeu"></div></div></div><div class="lecteur"><div class="quote" aria-live="polite"><div id="portrait"></div><p id="subtitle"></p>'+round('read','Réécouter','listen','read')+'</div></div></section>');
 cleanup=clearJourney;scene=$('.jeu');stage=$('.plateau');
 $('#read').onclick=replay;$('#game').dataset.partie=key;
}
function recit(keys,apres=null,indice=null){
 const area=scene;
 const rows=keys.map(k=>[repertoire[k][0],repertoire[k][1],null,k]);
 const show=(key,words,who)=>{
  if(scene!==area||!area?.isConnected)return;
  indice?.(key);
  const caption=$('#portrait');
  caption.setAttribute('aria-label',whoNames[who]||'');
  $('#subtitle').classList.toggle('longue',words.length>78);
  caption.innerHTML=item(who);
  if(['orage','pardon','manqué','marche'].includes($('.jour').dataset.scene)&&[8,9,10].includes(who)){
   caption.innerHTML='<span class="qui">'+({8:'Moka',9:'Papa',10:'Maman'})[who]+'</span>'
  }
  $('#subtitle').textContent=words;
  if(key==='angry'){sound('boom');stage.classList.remove('grondement');void stage.offsetWidth;stage.classList.add('grondement')}
  if(key==='first2')sound('bell');
  if(key==='rewind2'||key==='book'){const targets=scene.querySelectorAll('.boutfin button');targets.forEach((b,j)=>b.classList.toggle('indiquer',j===(key==='book'?1:0)))}
 };
 const over=()=>{if(area?.isConnected&&apres){repeat=()=>narrate(rows,null,show);apres()}};
 repeat=()=>narrate(rows,apres?over:null,show);
 repeat()
}
function place(el,x,y,w){
 el.style.setProperty('--px',x+'%');el.style.setProperty('--py',y+'%');
 if(w)el.style.setProperty('--pw',w+'%');
}
function element(i,x,y,w,name,markup){
 const b=document.createElement(name===false?'div':'button');
 b.className='thing '+(name===false?'staticObj':'activeObj');
 b.innerHTML=markup||sprite(i);place(b,x,y,w);
 if(name!==false){b.setAttribute('aria-label',name||dessins[i]);b.draggable=false}
 scene.append(b);return b
}
function sparkle(el,n=12){
 const r=el.getBoundingClientRect();burst(r.x+r.width*.5,r.y+r.height*.5,n)
}
function action(b,cb){
 b.onclick=e=>{if(locked||!b.isConnected)return;enableSound();cb(e)}
}
function bye(b,cb,delay=330){
 if(locked)return;locked=true;hush();repeat=null;
 b.classList.add('taken');sound('cloth');sparkle(b);
 apart(delay,cb)
}
function point(e){
 const r=scene.getBoundingClientRect();
 return [(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100]
}
function ring(x,y,r=17){
 const t=document.createElement('span');t.className='aim';place(t,x,y,r);scene.append(t);return t
}
function bindMove(b,onMove,onEnd,onTap,onStart,onCancel){
 let ptr=null,startX,startY,drag=false,suppress=false;
 b.onpointerdown=e=>{
  if(locked||ptr!==null||e.button>0||!e.isPrimary||!b.isConnected)return;
  enableSound();ptr=e.pointerId;startX=e.clientX;startY=e.clientY;drag=false;suppress=false;
  b.setPointerCapture(ptr);b.classList.add('chosen');onStart?.()
 };
 b.onpointermove=e=>{
   if(e.pointerId!==ptr)return;
   if(!drag&&Math.hypot(e.clientX-startX,e.clientY-startY)<6)return;
   drag=true;onMove?.(...point(e))
 };
 b.onpointerup=e=>{
   if(e.pointerId!==ptr)return;
   ptr=null;suppress=true;b.classList.remove('chosen');
   if(drag)onEnd?.(...point(e));else onTap?.()
 };
 b.onlostpointercapture=b.onpointercancel=e=>{
   if(e.pointerId!==ptr)return;ptr=null;b.classList.remove('chosen');onCancel?.()
 };
 b.onclick=e=>{if(!locked&&(!suppress||e.detail===0)&&b.isConnected){enableSound();onTap?.()}suppress=false}
}
/* Le geste est montré après un temps d'hésitation. Il n'y a pas de pénalité de temps. */
function guide(b,tx,ty,delai=5800){
 if(!b.isConnected||!scene.contains(b)||b.dataset.guide)return;
 b.dataset.guide='1';
 const area=scene;
 let hand=null,timer;
 const off=()=>{clearTimeout(timer);hand?.remove();hand=null};
 const schedule=()=>{off();timer=setTimeout(demo,delai)};
 function demo(){
   if(!area.isConnected||!b.isConnected||b.disabled||b.classList.contains('docking'))return;
   if(locked||$('.carteMatin')||area.querySelector('.chosen,.verse,.doigt')||document.hidden){schedule();return}
   const x=parseFloat(b.style.getPropertyValue('--px')),y=parseFloat(b.style.getPropertyValue('--py'));
   hand=document.createElement('span');hand.className='doigt';hand.setAttribute('aria-hidden','true');
   hand.innerHTML='<svg viewBox="0 0 70 86" fill="none"><circle cx="18" cy="17" r="13" fill="#ffe292a8" stroke="#fff3ac" stroke-width="4"/><g transform="rotate(-16 18 17)" stroke="#154450" stroke-linejoin="round" stroke-width="3.1"><path d="M22 76Q10 70 6 55L1 42Q-1 35 6 34Q10 34 15 43L13 17C12 8 24 7 25 15L28 35C31 28 38 29 40 35Q48 31 52 38Q60 36 61 46L60 57Q59 67 52 74L51 80H24Z" fill="#fffdf3"/><path d="M22 73Q38 77 54 72L55 82H22Z" fill="#ffc149"/></g></svg>';
   hand.style.cssText='--x1:'+Math.min(89,x+2)+'%;--y1:'+Math.min(79,y+1)+'%;--x2:'+tx+'%;--y2:'+ty+'%';
   area.append(hand);timer=setTimeout(schedule,2120)
 }
 area.addEventListener('pointerdown',schedule,{passive:true,capture:true});
 travaux.push(off);schedule()
}
function moveTo(b,tx,ty,done,r=21,parallel=false){
 const from=[b.style.getPropertyValue('--px'),b.style.getPropertyValue('--py')].map(parseFloat);
 const t=ring(tx,ty,r);
 if(!parallel)guide(b,tx,ty);
 const reset=()=>{place(b,...from);t.classList.remove('showAim','onAim')};
 const hit=(x,y)=>Math.hypot(x-tx,(y-ty)*.6)<r*.93;
 const ok=()=>{
   if(locked||b.classList.contains('docking'))return;
   b.style.pointerEvents='none';b.classList.add('docking');t.classList.remove('showAim','onAim');
   place(b,tx,ty);if(!parallel)locked=true;hush();repeat=null;
   apart(220,()=>{t.remove();if(!parallel)locked=false;done()})
 };
 let bad=0;
 bindMove(b,(x,y)=>{place(b,x,y);t.classList.toggle('onAim',hit(x,y))},(x,y)=>{
   if(hit(x,y))ok();else{reset();sound('tap');if(++bad===2)recit(['cant'])}
 },ok,()=>t.classList.add('showAim'),reset);
}
function chambre(){
 tableau(20,'chambre');
 const suit=element(0,16,58,28,'Habiller Moka');
 moveTo(suit,51,55,()=>{sound('cloth');sparkle(suit);mettreTenue()},27);
 recit(['tenueSeule'])
}
function mettreTenue(){
 tableau(21,'gants');
 let hands=0;
 const glove='<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#0a3741" stroke-width="3.8" stroke-linejoin="round"><path fill="#116876" d="M28 66Q6 48 10 34C12 28 18 27 23 30L34 42 21 20Q18 7 28 8L44 29 41 13Q41 1 51 5L60 30 65 15Q71 5 78 15L76 40 85 34Q96 32 91 45L75 70 76 81 36 90Z"/><path fill="#f3b237" d="M27 72 77 63 82 82 35 93Z"/><path fill="none" stroke="#57bcb3" d="M32 53q10 8 24 6M49 32l-3-15M30 18l9 15"/></g></svg>';
 const both=[element(3,16,75,15,'Gant gauche',glove),element(3,84,75,15,'Gant droit',glove)];
 both[1].classList.add('miroir');
 both.forEach((g,j)=>{
  moveTo(g,j?69:34,46,()=>{
    sound('cloth');sparkle(g,7);place(g,j?69:34,46,12);g.classList.remove('activeObj');g.disabled=true;
    if(++hands===2)cape();
    else if(!both[1-j].classList.contains('docking'))guide(both[1-j],j?34:69,46,3750)
  },17,true)
 });
 guide(both[0],34,46,4600);recit(['glove'])
}
function cape(){
 const cape=element(1,17,68,26,'Attacher la cape');
 moveTo(cape,52,43,()=>{
  bye(cape,()=>{mat.dress=true;tableau(mat.early===2?29:3,'prêt');sound('ready');recit([mat.early===2?'quick':'ready'],dejeuner)},220)
 },21);
 recit(['cape'])
}
function dejeuner(){
 tableau(mat.early===2?29:28,'lait');
 const bowl=element(4,51,82,23,false);bowl.classList.add('bowl');
 const dairy=document.createElement('div');dairy.className='liquid';bowl.append(dairy);
 const jug=element(3,79,78,24,'Verser le lait');
 const dial=document.createElement('div');dial.className='jauge';
 dial.innerHTML='<div class="limite"></div><div class="rempli"></div><div class="trait"></div>';
 scene.append(dial);
 const aim=ring(51,76,23);
 let pouring=false,level=0,frame=0,last=0,alert=false,holding=false;
 const sync=()=>{
  dial.style.setProperty('--level',level+'%');
  dairy.style.setProperty('--lait',Math.min(1,level/63));
  dial.classList.toggle('juste',level>=51&&level<98)
 };
 const animate=t=>{
  if(!pouring)return;
  if(!last)last=t;
  level+=Math.min(350,t-last)/46;last=t;sync();
  if(!alert&&level>=51){
   alert=true;sound('bell');recit([holding?'stopword':'stopNow'])
  }
  if(level>100){complete(false);return}
  frame=requestAnimationFrame(animate)
 };
 travaux.push(()=>cancelAnimationFrame(frame));
 function rest(){aim.classList.remove('showAim');jug.classList.remove('verse');place(jug,79,78)}
 function complete(ok){
  if(locked)return;
  hush();repeat=null;locked=true;pouring=false;cancelAnimationFrame(frame);rest();
  if(ok){sound('ready');sparkle(bowl);dial.remove();jug.remove();recit(['fine'],()=>{locked=false;manger(bowl)})}
  else {sound('boom');apart(140,nettoyer)}
 }
 function start(hold=false){
  if(pouring||locked)return;holding=hold;
  pouring=true;last=0;hush();aim.classList.remove('showAim');
  place(jug,63.5,54);jug.classList.add('verse');
  tone(300,0,.32,.045,580);tone(283,.28,.32,.036,405);
  recit([holding?'stop':'stopTap']);frame=requestAnimationFrame(animate)
 }
 function stop(){
  if(!pouring)return;
  if(level>=51){complete(true);return}
  pouring=false;last=0;rest();cancelAnimationFrame(frame);
  recit(['stopmore','milkhelp'])
 }
 function tap(){if(locked)return;if(pouring)stop();else start()}
 bindMove(jug,(x,y)=>{
   if(!pouring){place(jug,x,y);if(Math.hypot(x-51,(y-76)*.6)<16)start(true)}
 },(x,y)=>{
   if(pouring&&level<8){holding=false;recit(['stopTap']);return}
   if(pouring)stop();else rest()
 },tap,()=>{if(!pouring)aim.classList.add('showAim')},()=>{if(pouring)stop();else rest()});
 scene.addEventListener('click',e=>{if(pouring&&!e.target.closest('button'))stop()});

 guide(jug,51,70,4850);recit(['pour','milkhelp'])
}
function nettoyer(){
 tableau(30,'torchon');
 const stains=[[25,84],[52,82],[78,84]].map(([x,y])=>{
  const d=element(0,x,y,17,'Essuyer la tache de lait','<svg viewBox="0 0 120 86"><path fill="#fff8df" stroke="#e9c9ad" stroke-width="2" d="M15 54Q-7 29 23 27Q35 13 61 24Q86 1 91 30Q126 24 110 50Q89 60 79 56Q69 82 49 65Q30 76 15 54Z"/><ellipse cx="46" cy="39" rx="18" ry="5" fill="#ffffff"/></svg>');
  d.classList.add('tache');return {x,y,d}
 });
 const towel=element(6,15,53,21,'Frotter avec le torchon');let count=0;
 function wipe(s){
  if(s.off||locked)return;s.off=true;s.d.disabled=true;s.d.classList.add('efface');sound('cloth');sparkle(s.d,6);
  if(++count===3){
   locked=true;recit(['wiped'],()=>{
    tableau(mat.early===2?29:28,'cuillère');
    const bowl=element(4,51,82,23,false);bowl.classList.add('bowl');
    bowl.insertAdjacentHTML('beforeend','<div class="liquid" style="--lait:1"></div>');manger(bowl)
   })
  }
 }
 stains.forEach(s=>bindMove(s.d,rub,rub,()=>rub(s.x,s.y),()=>rub(s.x,s.y)));
 scene.addEventListener('pointerdown',e=>{
   if(locked||e.target!==scene||!e.isPrimary||e.button>0||point(e)[1]<62)return;
   scene.setPointerCapture(e.pointerId);rub(...point(e))
 });
 scene.addEventListener('pointermove',e=>{if(scene.hasPointerCapture(e.pointerId))rub(...point(e))});
 function rub(x,y){if(locked)return;place(towel,Math.min(92,Math.max(8,x)),Math.min(89,Math.max(10,y)));stains.forEach(s=>{if(Math.hypot(s.x-x,(s.y-y)*.6)<14)wipe(s)})}
 function one(){const s=stains.find(s=>!s.off);if(s)rub(s.x,s.y)}
 bindMove(towel,rub,rub,one);guide(towel,76,78,4200);
 recit(['splash','tip'])
}
function manger(bowl){
 scene.querySelector('.aim')?.remove();
 let count=0;
 function fork(){
  const spoon=element(5,60,74,20,'Donner une cuillère à Moka');
  moveTo(spoon,56,mat.early===2?50:48,()=>{
   tone(420,0,.23,.04,128);sparkle(spoon,7);spoon.remove();count++;
   const dairy=bowl.querySelector('.liquid');dairy.style.setProperty('--lait',count===1?.54:0);
   if(count<2)fork();else{
     locked=true;mat.ate=true;hush();repeat=null;apart(360,()=>mat.early===2?cartable():constructionApres())
   }
  },20);
  recit([count?'eat2':'yum'])
 }
 fork()
}
function orage(){
 tableau(23,'orage');
 recit(['angry','cry'],()=>{
  tableau(40,'pardon');
  recit(['sorry','sesActes','responsable'],chambre)
 })
}
function cartable(){
 const late=mat.early===2;
 tableau(late?6:3,'cartable');
 const b=element(7,late?38:81,73,25,'Mettre le cartable');
 moveTo(b,late?68:48,57,()=>bye(b,quai),23);
 recit([late?'mustgo':'bagcall','bag'])
}
function sirene(){
 [207.6,261.6,311].forEach((v,j)=>{tone(v,0,1.3,.048-j*.009,v*.96,'triangle');tone(v,1.01,1.25,.04-j*.009,v*.94,'triangle')})
}
function quai(){
 const missed=mat.early===2;
 tableau(39,'quai');
 const bat=element(8,mat.early?60:43,59,31,missed?false:'Monter dans le bateau');
 bat.classList.add('bateau');
 if(missed){
   sirene();bat.classList.add('parti');recit(['miss']);
   apart(3170,()=>{
    tableau(25,'manqué');
    recit(['lost','lost2'],chemin)
   });
 }else{
   action(bat,()=>{sound('bell');bye(bat,mat.early===0?capitaine:pontDesVoitures)});
   recit(['board'])
 }
}
function clocheDuPort(){
 const bell=element(0,90,17,13,'Faire sonner la cloche',
 '<svg viewBox="0 0 90 92" aria-hidden="true"><g stroke="#794124" stroke-width="4" fill="#ffb31f"><circle cx="45" cy="14" r="9"/><circle cx="45" cy="74" r="11"/><path d="M12 69C27 61 12 17 45 17S64 56 78 69Z"/><rect x="7" y="65" width="76" height="10" rx="5" fill="#ffdf64"/><path d="M30 50 Q29 29 42 27" stroke="#fff299" stroke-width="7" fill="none" stroke-linecap="round"/></g></svg>');
 action(bell,()=>{
   sound('bell');sparkle(bell,21);sirene();bell.classList.add('sonne');
   bell.disabled=true;finMatin('capJoie')
 });
 recit(['capCloche'])
}
function chemin(){
 tableau(26,'marche');
 let i=0;
 const tracks=[[19,83],[40,79],[63,73],[82,61],[90,30]];
 function step(){
   const [x,y]=tracks[i];
   const p=element(0,x,y,12,'Avancer sur le chemin','<svg viewBox="0 0 85 85" aria-hidden="true"><g fill="#23454c" transform="rotate(28 43 43)"><ellipse cx="22" cy="26" rx="9" ry="12"/><ellipse cx="43" cy="17" rx="9" ry="13"/><ellipse cx="64" cy="26" rx="9" ry="12"/><path d="M44 34C29 32 11 54 16 64S38 68 43 68 66 78 71 64 54 34 44 34Z"/></g></svg>');
   p.classList.add('token','pas');p.style.setProperty('--tilt',i%2?'12deg':'-9deg');
   action(p,()=>{
     p.disabled=true;p.setAttribute('aria-hidden','true');p.className='thing token trace';tone(134,0,.24,.055,68,'triangle');
     if(++i===tracks.length)finMatin('walkback');
     else{if(i===2)recit(['walk2']);step()}
   })
 }
 step();recit(['walk'])
}
