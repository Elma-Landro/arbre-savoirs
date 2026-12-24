/* La traversée et le pouvoir de Moka. Tous les choix restent locaux à la partie. */
const roueMatin='<svg viewBox="0 0 128 128" aria-hidden="true"><g stroke="#6d381d" stroke-width="2.8" stroke-linejoin="round">'+Array.from({length:8},(_,i)=>'<g transform="rotate('+45*i+' 64 64)"><path d="M60 63L61 21Q54 16 59 9C54 1 74 1 69 9Q74 16 67 21L68 63Z" fill="#d77c30"/><path d="M63 16V9" stroke="#ffe597" stroke-linecap="round"/></g>').join('')+'<circle cx="64" cy="64" r="44" fill="none" stroke-width="15"/><circle cx="64" cy="64" r="44" fill="none" stroke="#ce742b" stroke-width="10"/><circle cx="64" cy="64" r="46.4" fill="none" stroke="#ffc46c" stroke-width="3"/><circle cx="64" cy="64" r="14" fill="#fcb332"/><circle cx="64" cy="64" r="7" fill="#0b676d"/><path d="M54 62Q55 55 63 54" stroke="#fff299" fill="none" stroke-linecap="round"/></g></svg>';
const autoMatin='<svg viewBox="0 0 112 100" aria-hidden="true"><g stroke="#662819" stroke-width="3.3" stroke-linejoin="round"><path fill="#f54b24" d="M7 68Q5 52 13 43L25 39 40 20Q44 14 67 16Q78 16 91 40Q108 43 106 64L103 74H10Z"/><path fill="#95e5f1" d="M35 39 46 23H56V39ZM64 23Q73 22 82 39H64Z"/><rect x="4" y="61" width="104" height="11" rx="5" fill="#ffb629"/><path stroke="#ffada0" fill="none" d="M16 50Q24 45 42 46H84"/><circle cx="96" cy="52" r="6" fill="#fff6bb"/><path d="M52 50H59"/><g fill="#183f47">'+[28,82].map(x=>'<circle cx="'+x+'" cy="71" r="14"/><circle cx="'+x+'" cy="71" r="7" fill="#fbd86a"/>').join('')+'</g></g></svg>';
const pouvoirIcone='<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#db461c" stroke="#ffd04d" stroke-width="5"/><path d="M48 13H73L55 43H77L35 89 44 56H24Z" fill="#ffef82" stroke="#fffcbe" stroke-width="4" stroke-linejoin="round"/></svg>';
let pouvoirConnu=false;

// Le dessin 16:9 et les zones tactiles se déplacent ensemble. Leurs
// coordonnées restent celles du dessin, y compris après une rotation d'écran.
function cadrerPont(x,y){
 stage.style.setProperty('--centrePont',x);
 stage.style.setProperty('--hauteurPont',y)
}
function tableauPont(n,nom,x,y){
 tableau(n,nom);
 stage.classList.add('pontMoka');
 const cadre=document.createElement('div');
 cadre.className='cadrePont';
 cadre.append(stage.querySelector('.decor'),scene);
 stage.replaceChildren(cadre);
 cadrerPont(x,y)
}
function gestePont(x,y,largeur,nom,classe){
 const b=element(0,x,y,largeur,nom,'<span aria-hidden="true"></span>');
 b.className='thing gestePont '+classe;
 return b
}
function cibleCloche(){
 return gestePont(91.4,14.4,12.7,'Faire sonner la cloche','clocheDuPort')
}
function capitaine(){
 tableauPont(24,'capitaine',.637,1);
 const barre=gestePont(64.4,87.5,32,'Tourner la barre','barreDuBateau');
 let doigt=null,angle=0,dernier=0,depart=0,termine=false;
 function cap(e){
   const b=barre.getBoundingClientRect();
   return Math.atan2(e.clientY-b.bottom,e.clientX-b.x-b.width/2)*180/Math.PI
 }
 function tourner(){
   if(termine||!barre.isConnected)return;
   termine=true;barre.disabled=true;hush();repeat=null;cible8(null);
   sound('ready');sparkle(barre);stage.classList.add('virement');
   cadrerPont(.85,0);
   apart(670,clocheDuPort)
 }
 barre.onpointerdown=e=>{
   if(termine||!e.isPrimary||e.button>0)return;
   enableSound();doigt=e.pointerId;barre.setPointerCapture(doigt);dernier=cap(e);depart=angle
 };
 barre.onpointermove=e=>{
   if(doigt!==e.pointerId||termine)return;
   const val=cap(e);angle+=(val-dernier+540)%360-180;dernier=val;
   barre.style.setProperty('--angle',angle+'deg');
   if(Math.abs(angle-depart)>32)tourner()
 };
 barre.onpointerup=e=>{if(doigt===e.pointerId){doigt=null;tourner()}};
 barre.onpointercancel=barre.onlostpointercapture=()=>{doigt=null};
 action(barre,tourner);
 cible8(barre);consigne(['capTouche'])
}

function pontDesVoitures(){
 tableauPont(36,'voitures',.29,.2);
 const fenetre=gestePont(86.7,33,24.5,'Regarder par le hublot','hublot');
 fenetre.disabled=true;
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
   cadrerPont(.85,.21);
   fenetre.disabled=false;cible8(fenetre);consigne(['portAction'])
 },k=>{
   const personne=repertoire[k][1];
   if(personne===9)cadrerPont(.29,.2);
   else if(personne===10)cadrerPont(.61,.43);
   else cadrerPont(.43,.55)
 })
}

function finMatin(phrase){
 if(mat.end)return;
 mat.end=true;finTrouvee8(0,mat.early);
 if(mat.early===0)cadrerPont(.54,.42);
 recit([phrase],decouverte)
}

function decouverte(){
 tableauPont(38,'éclair',.51,.73);
 $('.bande').innerHTML='';
 const embleme=gestePont(51.5,80.8,15.2,'Découvrir les chemins du matin','eclairMoka');
 embleme.disabled=true;
 const eveiller=()=>{
   [392,494,587,784,988].forEach((hz,i)=>tone(hz,i*.1,.6,.028));
   sparkle(embleme,16)
 };
 recit(pouvoirConnu?['etSi']:['etSi','pouvoir'],()=>{
   cadrerPont(.51,.96);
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

// Une touche coupe la réplique en cours et ramène directement au choix.
function retourAuMatin(cible){
 const reprise=cible==='soleil'?null:retourBriques(mat,Number(cible));
 if(!reprise&&cible!=='soleil')return;
 locked=true;hush();repeat=null;cible8(null);
 [988,784,587,494,392].forEach((f,j)=>tone(f,j*.06,.15,.02,f*.84));
 if(cible==='soleil'){departMatin();return}
 mat=reprise;interruption(mat.early)
}

// Les trois fins s'écoutent sans modifier la construction ni les fins découvertes.
function carteMatin(){
 locked=false;hush();repeat=null;
 const premier=!pouvoirConnu;
 const section=$('.jour');
 section.classList.add('avecCarte');section.dataset.scene='chemins';
 $('#game').dataset.partie='chemins';
 $('.rum').innerHTML='<div class="titrePlan"><h1>Les chemins du matin</h1><button class="atelierLibre" aria-label="Retrouver ma tour après l’école">'+emblemeBrique()+'</button></div>'+
   '<div class="carteMatin"><div class="railsCarte"></div></div>';
 scene=stage=$('.carteMatin');
 const libreTour=$('.atelierLibre'),plan=$('.railsCarte');
 action(libreTour,()=>jeuTour('libre'));
 function dessiner(version=mat){
   plan.innerHTML=planSVG(version);
   plan.querySelectorAll('[data-ligne]').forEach(b=>action(b,()=>entendre(Number(b.dataset.ligne))));
   plan.querySelectorAll('[data-retour]').forEach(b=>action(b,()=>{
     sparkle(b);retourAuMatin(b.dataset.retour)
   }))
 }
 function agir(){
   consigne(['choixTemps'],null,()=>cible8(plan.querySelector(mat.early?'.montre':'.maman')))
 }
 function entendre(i){
   dessiner({...mat,preview:i});
   sound('bell');
   recit([['siCapitaine','siVoiture','siAPied'][i]],()=>{
     dessiner();agir()
   })
 }
 // Les boutons sont déjà branchés pendant le parcours de la lumière,
 // les explications et les écoutes des autres fins.
 dessiner();
 const suite=[premier?'premiereFois':'tempsVoir','choix'+mat.early,'effet'+mat.early];
 if(premier)suite.push('sensEffet','vraieVie','autresIssues','invitation');
 recit(suite,()=>{pouvoirConnu=true;agir()})
}
