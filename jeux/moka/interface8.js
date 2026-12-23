'use strict';
// L'orthographe affichée est indépendante des clés et textes de la bande son.
function typo8(s){return String(s).replace(/\s*([!?:;])/gu,'\u00a0$1').replace(/-/g,'\u2011')}
const images8=new Map();
function charger8(...noms){
 for(const nom of noms){
  if(images8.has(nom))continue;
  const pic=new Image();images8.set(nom,pic);pic.src=nom+'.webp';pic.decode?.().catch(()=>{});
 }
}
function cible8(el){
 view.querySelectorAll('.guide8').forEach(b=>{if(b!==el)b.classList.remove('guide8')});
 el?.classList.add('guide8')
}
function toolbar(){
 tools.innerHTML=id==='cover'?'':id==='menu'?round('home','Accueil','home')+round('voice',soundOn?'Couper le son':'Activer le son',soundOn?'sound':'mute'):round('home','Choisir une aventure','book');
 if($('#home'))$('#home').onclick=()=>{enableSound();sound();id==='menu'?home():menu()};
 const voix=$('#voice');
 if(voix){
  voix.setAttribute('aria-pressed',String(soundOn));
  voix.onclick=()=>{
   soundOn=!soundOn;
   if(soundOn){enableSound();sound();repeat?.()}else{hush();ctx?.suspend().catch(()=>{})}
   toolbar()
  }
 }
}
// Garder l'ancien décor à l'écran le temps du fondu, sans dupliquer les contrôles actifs.
function fondu8(){
 $('.sortie8')?.remove();
 if(!view.firstElementChild||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const avant=view.firstElementChild.cloneNode(true);
 avant.classList.add('sortie8');avant.setAttribute('aria-hidden','true');avant.inert=true;
 avant.querySelectorAll('[id]').forEach(n=>{if(n.closest('svg'))return;n.dataset.ancien=n.id;n.removeAttribute('id')});
 avant.querySelectorAll('button').forEach(b=>{b.tabIndex=-1;b.classList.remove('guide8','reading')});
 view.after(avant);
 setTimeout(()=>avant.remove(),340)
}
function display(key,html){
 fondu8();cleanup?.();cleanup=null;repeat=null;hush();id=key;locked=false;
 delete $('#game').dataset.partie;
 view.innerHTML=html;toolbar()
}
const fins8=new Set();
try{
 const acquis=JSON.parse(localStorage.getItem('moka.fins')||'[]');
 if(Array.isArray(acquis))acquis.forEach(k=>fins8.add(k))
}catch{}
function finTrouvee8(aventure,issue){
 fins8.add(aventure+'-'+issue);
 try{localStorage.setItem('moka.fins',JSON.stringify([...fins8]))}catch{}
}
function menu(){
 const fins=[[roueMatin,autoMatin,pattesMatin],[item(7),item(6)],[item(1),item(8)]];
 function carte([nom,pic],i){
  const badges=fins[i].map((icone,j)=>{
   const trouve=fins8.has(i+'-'+j);
   return '<span class="fin8 '+(trouve?'trouve8':'')+'">'+(trouve?icone:'?')+'</span>'
  }).join('');
  return '<button class="chapter"><span class="photowell">'+art(pic,[49,30,45][i])+'</span><span class="chapText"><span class="chapTitle">'+typo8(nom)+'</span><span class="pastilles" aria-hidden="true">'+badges+'</span></span></button>'
 }
 display('menu','<section class="screen book"><h1>Choisis ton aventure</h1><div class="shelf">'+chapters.map(carte).join('')+'</div></section>');
 const boutons=[...view.querySelectorAll('.chapter')];
 boutons.forEach((b,i)=>b.onclick=()=>{enableSound();sound('ready');begin(i)});
 repeat=()=>narrate([['Choisis ton aventure !',14],...chapters.map((c,i)=>[c[0],14,boutons[i]])]);
 repeat()
}
let derniereMer8=0;
function majMer(){
 const bande=$('.bande');
 if(!bande||!bande.firstElementChild||!mat)return;
 const avance=mat.early===2?2:mat.early+(mat.ate?Math.max(0,mat.free)/6:0);
 const valeur=Math.min(1.58,avance);
 const regle=v=>{
  bande.style.setProperty('--merX',(29+v*49)+'%');
  bande.style.setProperty('--merS',1.06-v*.29);
 };
 if(bande.dataset.avant===undefined){
  bande.dataset.avant='1';regle(Math.min(derniereMer8,valeur));
  if(derniereMer8>=1.58&&avance===2)bande.hidden=true;
  void bande.offsetWidth
 }
 regle(valeur);
 bande.classList.toggle('partie8',avance===2);
 bande.setAttribute('aria-label',avance===2?'Le bateau est parti':avance>0?'Le bateau s’éloigne':'Le bateau est à quai');
 derniereMer8=valeur
}
function tableau(index,key){
 const temps=mat?.early!==2 && state.chapter===0 && ['briques','suite-tour','encore','drapeau','rallonge','demande','montre','habillage','retrouvailles','choix','chambre','gants','prêt','lait','cuillère','torchon','orage','cartable','pardon','appel','tenue','interruption','maman','rappel','tour','apres'].includes(key);
 if(key==='sommeil')derniereMer8=0;
 const mer=temps?'<div class="mer8">'+art(39,30,66)+sprite(8)+'</div>':'';
 const focus={9:34,10:63,12:53,15:55,16:44,23:49,32:54,33:50,34:50,35:54,40:51}[index]||50;
 const illustration=art(index,focus);
 display('jour','<section class="screen jour" data-scene="'+key+'"><div class="bande" role="img">'+mer+'</div><div class="rum"><div class="plateau"><div class="fond8" aria-hidden="true">'+illustration+'</div><div class="decor">'+illustration+'</div><div class="jeu"></div></div></div><div class="lecteur"><div id="portrait"></div><span class="qui8"></span><p id="subtitle" aria-live="polite"></p>'+round('read','Réécouter','sound','read')+'<button id="continue" class="round suite8" aria-label="Continuer"><svg aria-hidden="true" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 18h23M19 8l10 10-10 10"/></svg></button></div></section>');
 $('.jour').dataset.image=index;cleanup=clearJourney;scene=$('.jeu');stage=$('.plateau');
 $('#read').onclick=replay;$('#game').dataset.partie=key;
 majMer()
}
const geste8='<svg aria-hidden="true" viewBox="0 0 68 84"><path d="M22 76Q10 70 6 55L1 42Q-1 35 6 34Q10 34 15 43L13 17C12 8 24 7 25 15L28 35C31 28 38 29 40 35Q48 31 52 38Q60 36 61 46L60 57Q59 67 52 74L51 80H24Z" fill="#fff9df" transform="rotate(10 34 42)"/></svg>';
// Recadrages des visages dans les illustrations, en pourcentages de la scène.
const grosPlans8={
 8:{8:[79,47],10:[25,30]},9:{8:[30,44],10:[80,30]},
 12:{9:[31,26],8:[77,42]},13:{9:[43,28],8:[74,44]},
 14:{10:[28,28],8:[81,46]},15:{8:[50,48]},
 16:{8:[28,57],9:[68,31]},22:{10:[23,26],8:[71,48]},
 23:{9:[32,24],8:[71,52]},25:{8:[41,55],10:[61,22]},
 26:{8:[55,54],9:[36,31],10:[77,29]},29:{8:[50,49],10:[73,39],9:[28,30]},
 35:{8:[83,42],10:[34,28]},36:{8:[39,56],9:[24,24],10:[63,49]},
 40:{9:[49,27],8:[72,40]}
};
function portrait8(who){
 const num=Number($('.jour').dataset.image);
 const visage=grosPlans8[num]?.[who];
 if(!visage||$('.jour').classList.contains('avecCarte'))return item([8,9,10].includes(who)?who:14);
 const [x,y]=visage;
 const gauche=Math.max(-300,Math.min(0,50-4*x)),haut=Math.max(-125,Math.min(0,50-2.25*y));
 return '<span class="visage8" style="--g:'+gauche+'%;--h:'+haut+'%" aria-hidden="true">'+art(num)+'</span>'
}
function panneau8(agir,who,texte){
 const lecteur=$('.lecteur'),prenom=$('.qui8');
 const role={8:'Moka',9:'Papa',10:'Maman',11:'En famille',14:'Histoire',15:'Histoire'}[who]||whoNames[who]||'Histoire';
 lecteur.classList.toggle('action8',agir);lecteur.dataset.role=agir?'jeu':who;
 $('#continue').hidden=agir;
 $('#portrait').innerHTML=agir?geste8:portrait8(who);
 prenom.textContent=typo8(agir?'À toi !':role);
 const p=$('#subtitle');
 p.textContent=typo8(texte==='Pardon, j’ai crié. Je suis pressé. Je vais parler doucement.'?texte.replaceAll('. ','.\n'):texte);p.scrollTop=0;p.classList.remove('serre8');
 if(p.scrollHeight>p.clientHeight+1)p.classList.add('serre8')
}
function lignes8(keys){return keys.map(k=>[repertoire[k][0],repertoire[k][1],null,k])}
function recit(keys,cb,indice){dialoguer8(lignes8(keys),cb,indice)}
function consigne(keys,cb,indice,texte){agir8(lignes8(keys),cb,indice,texte)}
function dialoguer8(rows,cb=null,indice=null){
 const suite=$('#continue'),lecteur=$('.lecteur');
 let i=0;
 function lire(){
  if(!lecteur.isConnected)return;
  cible8(null);
  const ligne=rows[i];
  suite.disabled=false;
  suite.onclick=()=>{
   if(!lecteur.isConnected||suite.disabled)return;
   enableSound();suite.disabled=true;hush();repeat=null;cible8(null);
   if(++i<rows.length)lire();else cb?.()
  };
  repeat=()=>{
   cible8(null);
   narrate([ligne],()=>{if(lecteur.isConnected&&!suite.hidden&&!suite.disabled)cible8(suite)},(key,words,who)=>{
    panneau8(false,who,words);indice?.(key);
    if(key==='angry'){sound('boom');stage.classList.remove('grondement');void stage.offsetWidth;stage.classList.add('grondement')}
    if(key==='first2')sound('bell');
    if(!soundOn)cible8(suite)
   })
  };
  repeat()
 }
 if(rows.length)lire();else cb?.()
}
function agir8(rows,cb=null,indice=null,texte=null){
 const lecteur=$('.lecteur'),suite=$('#continue');
 if(suite.classList.contains('guide8'))cible8(null);
 suite.hidden=true;suite.onclick=null;
 const afficher=(key,words)=>{if(lecteur.isConnected){panneau8(true,12,texte||words);indice?.(key)}};
 let fini=false;
 repeat=()=>narrate(rows,()=>{if(lecteur.isConnected){if(!fini){fini=true;cb?.()}else if(rows.filter(row=>row[2]).length>1)cible8(null)}},afficher);
 if(rows.length)repeat();else{hush();afficher(null,texte||'À toi !');cb?.()}
}
