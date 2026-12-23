/* La traversée et le pouvoir de Moka. Tous les choix restent locaux à la partie. */
const roueMatin='<svg viewBox="0 0 128 128" aria-hidden="true"><g stroke="#6d381d" stroke-width="2.8" stroke-linejoin="round">'+Array.from({length:8},(_,i)=>'<g transform="rotate('+45*i+' 64 64)"><path d="M60 63L61 21Q54 16 59 9C54 1 74 1 69 9Q74 16 67 21L68 63Z" fill="#d77c30"/><path d="M63 16V9" stroke="#ffe597" stroke-linecap="round"/></g>').join('')+'<circle cx="64" cy="64" r="44" fill="none" stroke-width="15"/><circle cx="64" cy="64" r="44" fill="none" stroke="#ce742b" stroke-width="10"/><circle cx="64" cy="64" r="46.4" fill="none" stroke="#ffc46c" stroke-width="3"/><circle cx="64" cy="64" r="14" fill="#fcb332"/><circle cx="64" cy="64" r="7" fill="#0b676d"/><path d="M54 62Q55 55 63 54" stroke="#fff299" fill="none" stroke-linecap="round"/></g></svg>';
const autoMatin='<svg viewBox="0 0 112 100" aria-hidden="true"><g stroke="#662819" stroke-width="3.3" stroke-linejoin="round"><path fill="#f54b24" d="M7 68Q5 52 13 43L25 39 40 20Q44 14 67 16Q78 16 91 40Q108 43 106 64L103 74H10Z"/><path fill="#95e5f1" d="M35 39 46 23H56V39ZM64 23Q73 22 82 39H64Z"/><rect x="4" y="61" width="104" height="11" rx="5" fill="#ffb629"/><path stroke="#ffada0" fill="none" d="M16 50Q24 45 42 46H84"/><circle cx="96" cy="52" r="6" fill="#fff6bb"/><path d="M52 50H59"/><g fill="#183f47">'+[28,82].map(x=>'<circle cx="'+x+'" cy="71" r="14"/><circle cx="'+x+'" cy="71" r="7" fill="#fbd86a"/>').join('')+'</g></g></svg>';
const pouvoirIcone='<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#db461c" stroke="#ffd04d" stroke-width="5"/><path d="M48 13H73L55 43H77L35 89 44 56H24Z" fill="#ffef82" stroke="#fffcbe" stroke-width="4" stroke-linejoin="round"/></svg>';
let pouvoirConnu=false;
function capitaine(){
 tableau(24,'capitaine');
 const barre=element(0,59,79,30,'Tourner la barre du bateau',roueMatin);
 barre.className='thing barreDuBateau';
 const roue=barre.querySelector('svg');
 let doigt=null,angle=0,dernier=0,depart=0,termine=false;
 function cap(e){
   const b=barre.getBoundingClientRect();
   return Math.atan2(e.clientY-b.y-b.height/2,e.clientX-b.x-b.width/2)*180/Math.PI
 }
 function tourner(){
   if(termine||!barre.isConnected)return;
   termine=true;barre.disabled=true;hush();repeat=null;
   roue.style.transition='rotate .65s cubic-bezier(.15,.83,.3,1.04)';
   roue.style.rotate=(angle+(angle<0?-68:68))+'deg';
   sound('ready');sparkle(barre);stage.classList.add('virement');
   apart(670,clocheDuPort)
 }
 barre.onpointerdown=e=>{
   if(termine||!e.isPrimary||e.button>0)return;
   enableSound();doigt=e.pointerId;barre.setPointerCapture(doigt);dernier=cap(e);depart=angle
 };
 barre.onpointermove=e=>{
   if(doigt!==e.pointerId||termine)return;
   const val=cap(e);angle+=(val-dernier+540)%360-180;dernier=val;
   roue.style.rotate=angle+'deg';
   if(Math.abs(angle-depart)>32)tourner()
 };
 barre.onpointerup=e=>{if(doigt===e.pointerId){doigt=null;tourner()}};
 barre.onpointercancel=barre.onlostpointercapture=()=>{doigt=null};
 action(barre,tourner);
 cible8(barre);consigne(['capTouche'])
}

function pontDesVoitures(){
 tableau(36,'voitures');
 // Le hublot de l'illustration est le seul geste à réaliser sur ce pont.
 const fenetre=element(0,88,33,23,'Regarder par le hublot','<span aria-hidden="true"></span>');
 fenetre.className='thing hublot';fenetre.disabled=true;
 action(fenetre,()=>{
   locked=true;hush();repeat=null;fenetre.disabled=true;
   stage.classList.add('approche');sound('air');
   apart(580,()=>{
     tableau(37,'rive');
     [0,.16,.66].forEach(t=>tone(1160,t,.32,.021,840));
     finMatin('dejaRive')
   })
 });
 recit(['encoreBas','enHaut','tropCourt','dommage'],()=>{
   fenetre.disabled=false;cible8(fenetre);consigne(['portAction'])
 })
}

function finMatin(phrase){
 if(mat.end)return;
 mat.end=true;finTrouvee8(0,mat.early);
 recit([phrase],decouverte)
}

function decouverte(){
 tableau(38,'éclair');
 $('.bande').innerHTML='';
 const embleme=element(0,51.3,80,17,'Découvrir les chemins du matin','<span aria-hidden="true"></span>');
 embleme.className='thing eclairMoka';embleme.disabled=true;
 const eveiller=()=>{
   stage.classList.add('lumiere');
   [392,494,587,784,988].forEach((hz,i)=>tone(hz,i*.1,.6,.028));
   sparkle(embleme,16)
 };
 recit(pouvoirConnu?['etSi']:['etSi','pouvoir'],()=>{
   embleme.disabled=false;cible8(embleme);consigne(['appelEclair'])
 },k=>{
   if(k===(pouvoirConnu?'etSi':'pouvoir'))eveiller();

 });
 action(embleme,()=>{
   locked=true;embleme.disabled=true;hush();repeat=null;
   sparkle(embleme,24);sound('air');stage.classList.add('ouvreCarte');
   apart(480,carteMatin)
 })
}

// Le geste sur un éclair déclenche à lui seul le film et la reprise.
function retourAuMatin(cible){
 locked=true;hush();repeat=null;
 const photos=[mat.early===2?26:mat.early?36:24,mat.early===2?29:28,21];
 if(mat.early||cible==='1')photos.push(22);
 if(cible!=='1')photos.push(35);
 if(cible==='soleil')photos.push(34);
 const echo=document.createElement('div');
 echo.className='souvenirs';
 echo.setAttribute('aria-hidden','true');
 echo.innerHTML='<div class="pellicule"><div class="decor"></div></div><div class="tourneTemps">'+montreMatin+'</div>';
 $('.carteMatin').append(echo);
 const moins=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function imageDuPasse(i){echo.querySelector('.decor').innerHTML=art(i)}
 if(moins)imageDuPasse(photos[photos.length-1]);
 else photos.forEach((v,j)=>apart(1710*j/photos.length,()=>imageDuPasse(v)));
 [988,784,587,494,392].forEach((f,j)=>tone(f,j*.18,.44,.03,f*.84));
 cible8(null);narrate(lignes8(['okTemps']));
 apart(moins?1200:1750,()=>{
   if(cible==='soleil'){departMatin();return}
   mat=retourBriques(mat,Number(cible));interruption(mat.early)
 })
}

// Les trois fins s'écoutent sans modifier la construction ni les fins découvertes.
function carteMatin(){
 locked=false;hush();repeat=null;
 const premier=!pouvoirConnu;
 const section=$('.jour');
 section.classList.add('avecCarte');section.dataset.scene='chemins';
 $('#game').dataset.partie='chemins';
 $('.rum').innerHTML='<div class="titrePlan"><h1>Les chemins du matin</h1><button class="atelierLibre" aria-label="Retrouver ma tour après l’école" disabled>'+emblemeBrique()+'</button></div>'+
   '<div class="carteMatin"><div class="railsCarte"></div></div>';
 scene=stage=$('.carteMatin');
 const libreTour=$('.atelierLibre'),plan=$('.railsCarte');
 action(libreTour,()=>jeuTour('libre'));
 function autoriser(ok){
   libreTour.disabled=!ok;
   plan.classList.toggle('recap',!ok);
   plan.querySelectorAll('button').forEach(b=>b.disabled=!ok)
 }
 function dessiner(version=mat){
   plan.innerHTML=planSVG(version);
   autoriser(false);
   plan.querySelectorAll('[data-ligne]').forEach(b=>action(b,()=>entendre(Number(b.dataset.ligne))));
   plan.querySelectorAll('[data-retour]').forEach(b=>action(b,()=>{
     autoriser(false);
     sparkle(b);retourAuMatin(b.dataset.retour)
   }))
 }
 function agir(){
   autoriser(true);
   consigne(['choixTemps'],null,()=>cible8(plan.querySelector(mat.early?'.montre':'.maman')),
     typo8('Touche un éclair pour remonter le temps !'))
 }
 function entendre(i){
   dessiner({...mat,preview:i});
   sound('bell');
   recit([['siCapitaine','siVoiture','siAPied'][i]],()=>{
     dessiner();agir()
   })
 }
 dessiner();
 const suite=[premier?'premiereFois':'tempsVoir','choix'+mat.early,'effet'+mat.early];
 if(premier)suite.push('sensEffet','vraieVie');
 recit(suite,()=>{
   pouvoirConnu=true;
   if(!premier){agir();return}
   autoriser(true);
   consigne(['autresIssues','invitation'],agir,k=>{
     cible8(k==='invitation'?libreTour:plan.querySelector('.arrivee:not(.fait)'))
   })
 })
}
