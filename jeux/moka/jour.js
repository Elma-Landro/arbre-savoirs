/* La tour du matin. Le temps de réflexion, de mouvement et d'écoute ne coûte rien. */
let mat,scene,stage,travaux=[],stopJeu=null;
const ciel=['debout','combinaison','inquietude','orage','aBord','tropTard','chemin','pardon','table','vite','lait','port'];
const legende=['Moka attend en pyjama dans sa chambre.','Moka porte sa combinaison jaune.','Maman montre sa montre à Moka.','Papa crie et Moka se bouche les oreilles.','Moka pilote le bateau avec ses parents.','Moka est en larmes. Le bateau est parti sans eux.','Ils montent à pied jusqu’à l’école.','Papa se met à la hauteur de Moka et lui présente ses excuses.','Les trois héros se retrouvent à table.','Maman surveille sa montre. La famille se dépêche.','Du lait a éclaboussé la table.','Le port et le ponton.', 'Moka dort au lever du jour.', 'Il ouvre les yeux et aperçoit ses briques.', 'Moka joue en pyjama avec ses briques.', 'Maman tend sa tenue à Moka, qui tient encore sa brique.', 'Moka et ses parents restent près des voitures, au pont inférieur du bateau.', 'Dans le hublot, le quai de l’école est déjà tout proche.', 'L’éclair de Moka brille. Il découvre son pouvoir de remonter le temps.', 'Au port, le bateau traverse le chenal entre le ponton et l’école.', 'Papa présente ses excuses à Moka.', 'Moka retrouve sa tour après le petit déjeuner.', 'Moka brandit son drapeau rouge.', 'Moka retrouve ses briques après l’école.'];
const dessins=['Tenue jaune','Cape rouge','Locomotive','Pot de lait','Bol','Cuillère','Torchon','Cartable','Bateau'];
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
 cible8(b);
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
   cible8(null);
   b.style.pointerEvents='none';b.classList.add('docking');t.classList.remove('showAim','onAim');
   place(b,tx,ty);if(!parallel)locked=true;hush();repeat=null;
   apart(220,()=>{t.remove();if(!parallel)locked=false;done()})
 };
 let bad=0;
 bindMove(b,(x,y)=>{place(b,x,y);t.classList.toggle('onAim',hit(x,y))},(x,y)=>{
   if(hit(x,y))ok();else{reset();sound('tap');if(++bad===2)consigne(['cant'])}
 },ok,()=>t.classList.add('showAim'),reset);
}
/* Les emplacements restent dans le tiroir. Seul l'objet pris par l'enfant
   suit le doigt vers Moka, puis il laisse place à l'illustration suivante. */
function vestiaire9(etape){
 tableau(etape?21:20,etape?'gants':'chambre');
 const glove='<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#0a3741" stroke-width="3.8" stroke-linejoin="round"><path fill="#116876" d="M28 66Q6 48 10 34C12 28 18 27 23 30L34 42 21 20Q18 7 28 8L44 29 41 13Q41 1 51 5L60 30 65 15Q71 5 78 15L76 40 85 34Q96 32 91 45L75 70 76 81 36 90Z"/><path fill="#f3b237" d="M27 72 77 63 82 82 35 93Z"/><path fill="none" stroke="#57bcb3" d="M32 53q10 8 24 6M49 32l-3-15M30 18l9 15"/></g></svg>';
 const objets=[[sprite(0)],[glove,glove],[sprite(1)]];
 const noms=[['Habiller Moka'],['Gant gauche','Gant droit'],['Attacher la cape']];
 const espace=$('.rum');
 espace.innerHTML='<div class="vestiaire9"><div class="chambre9">'+art(etape?21:20)+'</div><div class="tiroir"></div></div>';
 scene=stage=espace.firstElementChild;
 const tiroir=scene.querySelector('.tiroir');
 objets.forEach((groupe,i)=>{
  const caseBac=document.createElement('div');
  caseBac.className='pieceBac'+(i===etape?' actuelle9':i<etape?' fait9':'');
  groupe.forEach((dessin,j)=>{
   const b=document.createElement(i===etape?'button':'span');
   b.className='habit9'+(j?' miroir':'');
   if(i===etape)b.setAttribute('aria-label',noms[i][j]);
   else b.setAttribute('aria-hidden','true');
   b.innerHTML=dessin;caseBac.append(b)
  });
  tiroir.append(caseBac)
 });
 return [...tiroir.querySelectorAll('button')]
}
// Les cibles suivent la même portion du dessin quelle que soit la largeur du téléphone.
function habiller9(b,x,y,taille,done,cibleVisible=false){
 const aire=scene,personnage=aire.querySelector('.art');
 const t=ring(0,0,taille);
 if(cibleVisible)t.classList.add('visible9');
 let tx,ty,objet,essais=0;
 function ajuster(){
  const cadre=aire.getBoundingClientRect(),image=personnage.getBoundingClientRect(),slot=b.getBoundingClientRect();
  tx=(image.left-cadre.left+image.width*x/100)*100/cadre.width;
  ty=(image.top-cadre.top+image.height*y/100)*100/cadre.height;
  place(t,tx,ty);place(b,(slot.left-cadre.left+slot.width/2)*100/cadre.width,(slot.top-cadre.top+slot.height/2)*100/cadre.height)
 }
 const tailleEcran=new ResizeObserver(ajuster);
 tailleEcran.observe(aire);travaux.push(()=>tailleEcran.disconnect());ajuster();
 function prendre(){
  if(objet)return;
  objet=element(0,parseFloat(b.style.getPropertyValue('--px')),parseFloat(b.style.getPropertyValue('--py')),taille,false,b.innerHTML);
  objet.classList.add('enMain9');if(b.classList.contains('miroir'))objet.classList.add('miroir');
  t.classList.add('showAim')
 }
 const surCible=(cx,cy)=>Math.hypot(cx-tx,(cy-ty)*.72)<taille;
 function retour(){
  objet?.remove();objet=null;t.classList.remove('showAim','onAim')
 }
 function poser(){
  if(locked||b.disabled)return;
  if(!objet){prendre();void objet.offsetWidth}
  b.disabled=true;b.classList.add('docking');b.classList.remove('guide8');
  // Réécouter doit rester disponible tant que le second gant est dans le bac.
  hush();place(objet,tx,ty);objet.classList.add('docking');
  apart(220,()=>{
   tailleEcran.disconnect();t.remove();sound('cloth');sparkle(objet,8);objet.remove();done()
  })
 }
 bindMove(b,(cx,cy)=>{prendre();place(objet,cx,cy);t.classList.toggle('onAim',surCible(cx,cy))},
  (cx,cy)=>{
   if(surCible(cx,cy))poser();
   else{retour();sound('tap');if(++essais===2)consigne(['cant'])}
  },poser,()=>t.classList.add('showAim'),retour);
 return ()=>{if(!b.disabled)guide(b,tx,ty,4600)}
}
function chambre(){
 const [tenue]=vestiaire9(0);
 habiller9(tenue,51,55,27,mettreTenue)();
 consigne(['tenueSeule'])
}
function mettreTenue(){
 const gants=vestiaire9(1);
 let mains=0;
 const montrer=gants.map((g,j)=>habiller9(g,j?69:34,46,16,()=>{
  if(++mains===2)cape();else montrer[1-j]()
 },true));
 montrer[0]();consigne(['glove'])
}
function cape(){
 const [cape]=vestiaire9(2);
 habiller9(cape,52,43,21,()=>{
  mat.dress=true;tableau(3,'prêt');sound('ready');recit([mat.early===2?'quick':'ready'],dejeuner)
 })();
 consigne(['cape'])
}
function cuisine9(key){
 const numero=key==='torchon'?30:mat.early===2?29:28;
 tableau(numero,key);
 const espace=$('.rum');
 espace.innerHTML='<div class="repas9">'+art(numero)+'<div class="table9" aria-hidden="true">'+art(28)+'</div></div>';
 scene=stage=espace.firstElementChild
}
function bol9(plein=false){
 const bol=element(4,40,73,76,false);
 bol.classList.add('bowl');
 bol.insertAdjacentHTML('beforeend','<div class="interieur9"><div class="surface9"></div><div class="trait9"></div></div>');
 niveau9(bol,plein?1:0);return bol
}
function niveau9(bol,niveau){
 bol.style.setProperty('--niveau9',niveau);
 bol.querySelector('.surface9').hidden=niveau===0
}
function dejeuner(){
 cuisine9('lait');
 const bowl=bol9();
 const jug=element(3,79,79,41,'Verser le lait');
 jug.classList.add('pot9');
 const aim=ring(40,68,31);
 let pouring=false,level=0,frame=0,last=0,alert=false,holding=false;
 const animate=t=>{
  if(!pouring)return;
  if(!last)last=t;
  level+=Math.min(350,t-last)/46;last=t;niveau9(bowl,Math.min(1,level/100));
  if(!alert&&level>=51){
   alert=true;sound('bell');consigne([holding?'stopword':'stopNow'])
  }
  if(level>100){complete(false);return}
  frame=requestAnimationFrame(animate)
 };
 travaux.push(()=>cancelAnimationFrame(frame));
 function rest(){aim.classList.remove('showAim');jug.classList.remove('verse');place(jug,79,79)}
 function complete(ok){
  if(locked)return;
  hush();repeat=null;locked=true;pouring=false;cancelAnimationFrame(frame);rest();
  if(ok){sound('ready');sparkle(bowl);bowl.querySelector('.trait9').remove();jug.remove();recit(['fine'],()=>{locked=false;manger(bowl)})}
  else {sound('boom');apart(140,nettoyer)}
 }
 function start(hold=false){
  if(pouring||locked)return;holding=hold;
  pouring=true;last=0;hush();aim.classList.remove('showAim');
  jug.classList.add('verse');
  tone(300,0,.32,.045,580);tone(283,.28,.32,.036,405);
  consigne([holding?'stop':'stopTap']);frame=requestAnimationFrame(animate)
 }
 function stop(){
  if(!pouring)return;
  if(level>=51){complete(true);return}
  pouring=false;last=0;rest();cancelAnimationFrame(frame);
  consigne(['stopmore','milkhelp'])
 }
 function tap(){if(locked)return;if(pouring)stop();else start()}
 bindMove(jug,(x,y)=>{
   if(!pouring){
    // Même si le doigt monte jusqu'au ruban, le pot reste au niveau de la table.
    place(jug,Math.max(14,Math.min(86,x)),Math.max(61,Math.min(84,y)));
    if(Math.hypot(x-40,(y-68)*.7)<22)start(true)
   }
 },(x,y)=>{
   if(pouring&&level<8){holding=false;consigne(['stopTap']);return}
   if(pouring)stop();else rest()
 },tap,()=>{if(!pouring)aim.classList.add('showAim')},()=>{if(pouring)stop();else rest()});
 scene.addEventListener('click',e=>{if(pouring&&!e.target.closest('button'))stop()});

 guide(jug,40,68,4850);consigne(['pour'])
}
function nettoyer(){
 cuisine9('torchon');
 const stains=[[23,67],[50,64],[77,67]].map(([x,y])=>{
  const d=element(0,x,y,17,'Essuyer la tache de lait','<svg viewBox="0 0 120 86"><path fill="#fff8df" stroke="#e9c9ad" stroke-width="2" d="M15 54Q-7 29 23 27Q35 13 61 24Q86 1 91 30Q126 24 110 50Q89 60 79 56Q69 82 49 65Q30 76 15 54Z"/><ellipse cx="46" cy="39" rx="18" ry="5" fill="#ffffff"/></svg>');
  d.classList.add('tache');return {x,y,d}
 });
 const towel=element(6,50,84,31,'Frotter avec le torchon');towel.classList.add('ustensile9');let count=0;
 function wipe(s){
  if(s.off||locked)return;s.off=true;s.d.disabled=true;s.d.classList.add('efface');sound('cloth');sparkle(s.d,6);
  if(++count===3){
   // Le gros plan de Moka doit déjà montrer la table propre.
   cuisine9('cuillère');locked=true;
   recit(['wiped'],()=>{locked=false;manger(bol9(true))})
  }
 }
 stains.forEach(s=>bindMove(s.d,rub,rub,()=>rub(s.x,s.y),()=>rub(s.x,s.y)));
 scene.addEventListener('pointerdown',e=>{
   if(locked||e.target!==scene||!e.isPrimary||e.button>0||point(e)[1]<62)return;
   scene.setPointerCapture(e.pointerId);rub(...point(e))
 });
 scene.addEventListener('pointermove',e=>{if(scene.hasPointerCapture(e.pointerId))rub(...point(e))});
 function rub(x,y){if(locked)return;place(towel,Math.min(92,Math.max(8,x)),Math.min(86,Math.max(57,y)));stains.forEach(s=>{if(Math.hypot(s.x-x,(s.y-y)*.6)<14)wipe(s)})}
 function one(){const s=stains.find(s=>!s.off);if(s)rub(s.x,s.y)}
 bindMove(towel,rub,rub,one);guide(towel,23,67,4200);
 consigne(['splash','tip'])
}
function manger(bowl){
 scene.querySelector('.aim')?.remove();
 bowl.querySelector('.trait9')?.remove();
 let count=0;
 function fork(){
  const spoon=element(5,79,80,31,'Donner une cuillère à Moka');
  spoon.classList.add('ustensile9');
  moveTo(spoon,56,38,()=>{
   tone(420,0,.23,.04,128);sparkle(spoon,7);spoon.remove();count++;
   niveau9(bowl,count===1?.35:0);
   if(count<2)fork();else{
     locked=true;mat.ate=true;hush();repeat=null;apart(360,()=>mat.early===2?cartable():constructionApres())
   }
  },20);
  consigne([count?'eat2':'yum'])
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
 const b=element(7,50,82,24,'Mettre le cartable');
 moveTo(b,50,52,()=>bye(b,quai),23);
 consigne([late?'mustgo':'bagcall','bag'])
}
function sirene(){
 [207.6,261.6,311].forEach((v,j)=>{tone(v,0,1.3,.048-j*.009,v*.96,'triangle');tone(v,1.01,1.25,.04-j*.009,v*.94,'triangle')})
}
function quai(){
 const missed=mat.early===2;
 tableau(39,'quai');
 const bat=element(8,mat.early?60:43,61,40,missed?false:'Monter dans le bateau');
 bat.classList.add('bateau');
 if(missed){
   sirene();bat.classList.add('parti');recit(['miss'],()=>{
    tableau(25,'manqué');
    recit(['lost','lost2'],chemin)
   });
 }else{
   action(bat,()=>{sound('bell');bye(bat,mat.early===0?capitaine:pontDesVoitures)});
   cible8(bat);consigne(['board'])
 }
}
function clocheDuPort(){
 const bell=cibleCloche();
 action(bell,()=>{
   sound('bell');sparkle(bell,21);sirene();bell.classList.add('sonne');
   bell.disabled=true;finMatin('capJoie')
 });
 cible8(bell);consigne(['capCloche'])
}
function chemin(){
 tableau(26,'marche');
 let i=0;
 const tracks=[[19,77],[40,76],[63,73],[82,61],[90,30]];
 function step(){
   const [x,y]=tracks[i];
   const p=element(0,x,y,12,'Avancer sur le chemin','<svg viewBox="0 0 85 85" aria-hidden="true"><g fill="#23454c" transform="rotate(28 43 43)"><ellipse cx="22" cy="26" rx="9" ry="12"/><ellipse cx="43" cy="17" rx="9" ry="13"/><ellipse cx="64" cy="26" rx="9" ry="12"/><path d="M44 34C29 32 11 54 16 64S38 68 43 68 66 78 71 64 54 34 44 34Z"/></g></svg>');
   p.classList.add('token','pas');p.style.setProperty('--tilt',i%2?'12deg':'-9deg');
   cible8(p);action(p,()=>{
     p.disabled=true;p.setAttribute('aria-hidden','true');p.className='thing token trace';tone(134,0,.24,.055,68,'triangle');
     if(++i===tracks.length)finMatin('walkback');
     else{if(i===2)consigne(['walk2']);step()}
   })
 }
 step();consigne(['walk'])
}
