/* La traversée et le pouvoir de Moka. Tous les choix restent locaux à la partie. */
const roueMatin='<svg viewBox="0 0 128 128" aria-hidden="true"><g stroke="#6d381d" stroke-width="2.8" stroke-linejoin="round">'+Array.from({length:8},(_,i)=>'<g transform="rotate('+45*i+' 64 64)"><path d="M60 63L61 21Q54 16 59 9C54 1 74 1 69 9Q74 16 67 21L68 63Z" fill="#d77c30"/><path d="M63 16V9" stroke="#ffe597" stroke-linecap="round"/></g>').join('')+'<circle cx="64" cy="64" r="44" fill="none" stroke-width="15"/><circle cx="64" cy="64" r="44" fill="none" stroke="#ce742b" stroke-width="10"/><circle cx="64" cy="64" r="46.4" fill="none" stroke="#ffc46c" stroke-width="3"/><circle cx="64" cy="64" r="14" fill="#fcb332"/><circle cx="64" cy="64" r="7" fill="#0b676d"/><path d="M54 62Q55 55 63 54" stroke="#fff299" fill="none" stroke-linecap="round"/></g></svg>';
const autoMatin='<svg viewBox="0 0 112 100" aria-hidden="true"><g stroke="#662819" stroke-width="3.3" stroke-linejoin="round"><path fill="#f54b24" d="M7 68Q5 52 13 43L25 39 40 20Q44 14 67 16Q78 16 91 40Q108 43 106 64L103 74H10Z"/><path fill="#95e5f1" d="M35 39 46 23H56V39ZM64 23Q73 22 82 39H64Z"/><rect x="4" y="61" width="104" height="11" rx="5" fill="#ffb629"/><path stroke="#ffada0" fill="none" d="M16 50Q24 45 42 46H84"/><circle cx="96" cy="52" r="6" fill="#fff6bb"/><path d="M52 50H59"/><g fill="#183f47">'+[28,82].map(x=>'<circle cx="'+x+'" cy="71" r="14"/><circle cx="'+x+'" cy="71" r="7" fill="#fbd86a"/>').join('')+'</g></g></svg>';
const pouvoirIcone='<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#db461c" stroke="#ffd04d" stroke-width="5"/><path d="M48 13H73L55 43H77L35 89 44 56H24Z" fill="#ffef82" stroke="#fffcbe" stroke-width="4" stroke-linejoin="round"/></svg>';
let pouvoirConnu=false;
function capitaine(){
 tableau(24,'capitaine');
 const barre=element(0,58,87,31,'Tourner la barre du bateau',roueMatin);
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
 recit(['capTouche'])
}

function pontDesVoitures(){
 tableau(36,'voitures');
 // Le hublot de l'illustration est le seul geste à réaliser sur ce pont.
 const fenetre=element(0,86,33,24,'Regarder par le hublot','<span aria-hidden="true"></span>');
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
 recit(['encoreBas','enHaut','tropCourt','dommage','portAction'],null,k=>{
   if(k==='dommage'||k==='portAction')fenetre.disabled=false
 })
}

function finMatin(phrase){
 if(mat.end)return;
 mat.end=true;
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
 recit(pouvoirConnu?['etSi','appelEclair']:['etSi','pouvoir','appelEclair'],null,k=>{
   if(k===(pouvoirConnu?'etSi':'pouvoir'))eveiller();
   if(k==='appelEclair')embleme.disabled=false
 });
 action(embleme,()=>{
   locked=true;embleme.disabled=true;hush();repeat=null;
   sparkle(embleme,24);sound('air');stage.classList.add('ouvreCarte');
   apart(480,carteMatin)
 })
}

// En revenant dans le temps, le film repasse par les scènes réellement vécues.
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
 recit(['okTemps']);
 apart(moins?1200:1750,()=>{
   if(cible==='soleil'){departMatin();return}
   mat=retourBriques(mat,Number(cible));interruption(mat.early)
 })
}

// La carte est réservée au dénouement. Écouter ou choisir un souvenir ne déplace jamais Moka.
function carteMatin(){
 // La transition de l’éclair est terminée. La carte gère ses touches pendant le récit.
 locked=false;
 const premier=!pouvoirConnu;
 const section=$('.jour');
 section.classList.add('avecCarte');section.dataset.scene='chemins';
 $('#game').dataset.partie='chemins';
 $('.rum').inert=true;$('.bande').inert=true;
 section.insertAdjacentHTML('beforeend','<div class="titrePlan"><h1>Les chemins du matin</h1><button class="atelierLibre" aria-label="Retrouver ma tour après l’école" hidden>'+emblemeBrique()+'</button></div><div class="carteMatin"><div class="feuille"><div class="railsCarte"></div><div class="commandeTemps"></div></div></div>');
 const libreTour=$('.atelierLibre');
 action(libreTour,()=>jeuTour('libre'));
 const plan=$('.railsCarte'), commande=$('.commandeTemps');
 let choix=null,libre=false;
 const souvenirs={soleil:['retourSoleil',soleilMatin],0:['retourMere',item(10)],1:['retourMontre',montreMatin]};
 function dessiner(version=mat){
   plan.classList.toggle('possible',version!==mat);
   plan.innerHTML=planSVG(version);
   const passeMontre=(version.preview??version.early)>0;
   const suite=[...plan.querySelectorAll('.depart,.maman,.fait'+(passeMontre?',.montre':''))];
   suite.sort((a,b)=>parseFloat(a.style.left)-parseFloat(b.style.left));
   suite.forEach((v,i)=>{
     v.style.setProperty('--passage',Math.round(i*3060/(suite.length-1))+'ms');
     v.classList.add('parcours')
   });
   autoriser(libre)
 }
 function autoriser(ok){
   libre=ok;plan.classList.toggle('recap',!ok);
   plan.querySelectorAll('button').forEach(b=>b.disabled=!ok)
 }
 function retirer(){
   choix=null;commande.replaceChildren();
   plan.querySelectorAll('.memoire').forEach(b=>b.classList.remove('memoire'));
   plan.classList.remove('ecouteSuite','ecouteChoix')
 }
 function expliquer(){
   retirer();libre=false;dessiner();
   const suite=[premier?'premiereFois':'tempsVoir','choix'+mat.early,'effet'+mat.early];
   if(premier)suite.push('sensEffet','autresIssues');
   suite.push('choixTemps');
   recit(suite,()=>{
     pouvoirConnu=true;repeat=expliquer;
     if(premier)apart(9000,()=>{
       if(choix!==null||locked||sequence||document.hidden||plan.classList.contains('possible')||repeat!==expliquer)return;
       recit(['vraieVie','invitation'],()=>{repeat=expliquer})
     })
   },k=>{
     if(k==='autresIssues'||k==='choixTemps'){
       autoriser(true);pouvoirConnu=true;libreTour.hidden=false;
     }
     plan.classList.toggle('ecouteSuite',k==='autresIssues');
     plan.classList.toggle('ecouteChoix',k==='choixTemps')
   })
 }
 function entendre(i){
   retirer();dessiner({...mat,preview:i});
   sound('bell');
   recit([['siCapitaine','siVoiture','siAPied'][i]],()=>{
     dessiner();plan.classList.add('ecouteChoix');
     recit(['choixTemps'],()=>{repeat=expliquer})
   })
 }
 function souvenir(cible,b){
   retirer();choix=cible;
   if(plan.classList.contains('possible')){dessiner();b=plan.querySelector('[data-retour="'+cible+'"]')}
   b.classList.add('memoire');
   const [texte,portrait]=souvenirs[cible];
   commande.innerHTML='<div class="destination">'+portrait+'<svg class="vers" viewBox="0 0 44 40" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 20H39M25 7 39 20 25 33"/></svg><button aria-label="Confirmer le retour dans le temps" class="validerTemps" disabled>'+pouvoirIcone+'</button></div>';
   const oui=commande.querySelector('button');
   sound('tap');
   recit([texte,'validerTemps'],null,k=>{if(k==='validerTemps')oui.disabled=false});
   action(oui,()=>{
     if(choix!==cible||oui.disabled)return;
     oui.disabled=true;autoriser(false);sparkle(oui);
     retourAuMatin(cible)
   })
 }
 plan.onclick=e=>{
   const b=e.target.closest('button');
   if(!libre||!b||b.disabled||locked)return;
   enableSound();
   if(b.hasAttribute('data-ligne'))entendre(Number(b.dataset.ligne));
   else souvenir(b.dataset.retour,b)
 };
 expliquer()
}
