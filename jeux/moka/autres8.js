'use strict';
// Les autres aventures partagent le lecteur et le panneau de La tour du matin.
function titreScene8(titre, portrait) {
 const entete=document.createElement('h2');
 entete.className='titreScene8';
 if(portrait) entete.innerHTML=item(portrait);
 entete.append(typo8(titre));
 scene.append(entete);
}

function cartes8(choix,choisir) {
 const zone=document.createElement('div');
 zone.className='cartes8';
 const boutons=choix.map(([icone,texte],i)=>{
  const bouton=document.createElement('button');
  bouton.className='reponse8';
  bouton.innerHTML=icone+'<span>'+typo8(texte)+'</span>';
  bouton.onclick=e=>choisir(i,e);
  zone.append(bouton);
  return bouton;
 });
 scene.append(zone);
 return boutons;
}

// Prononcer tous les choix, en indiquant uniquement celui qui est entendu.
function proposer8(choix,boutons,consigne) {
 const lignes=choix.map((c,i)=>[c[4]||c[1],14,boutons[i]]);
 if(consigne) lignes.unshift([consigne,14]);
 const indices=choix.map(c=>parTexte.get(c[4]||c[1]));
 function montrer(cle) {
  const cible=boutons.length===1 ? boutons[0] : boutons[indices.indexOf(cle)];
  cible8(cible||null);
 }
 agir8(lignes,()=>{
  cible8(boutons.length===1?boutons[0]:null);
  if(consigne)panneau8(true,12,consigne)
 },montrer);
}

function page(key,pic,speaker,words,choices,opts={}) {
 // Deux tours de parole dans le même dessin conservent le point de départ du panoramique.
 const avant=view.querySelector('.jour');
 const ancien=avant?.dataset.image===String(pic)?avant.querySelector('.plateau>.decor>.art'):null;
 tableau(pic,key);
 if(ancien){
  const image=stage.querySelector('.decor>.art');
  image.style.setProperty('--centre',ancien.style.getPropertyValue('--centre')||.5);
  image.style.setProperty('--vertical',ancien.style.getPropertyValue('--vertical')||.45);
  void image.offsetWidth;
  document.querySelector('.sortie8')?.remove()
 }
 scene.classList.add('autre8');
 if(opts.name) titreScene8(opts.name);
 else if(state.chapter===2 && state.role) titreScene8(state.role===9?'Tu joues Papa':'Tu joues Maman', state.role);
 if(opts.fx)sound(opts.fx);
 function act(index,e) {
  if(locked)return;
  locked=true;enableSound();hush();repeat=null;cible8(null);
  if(e?.clientX)burst(e.clientX,e.clientY,7);
  const target=choices[index][2];
  sound(choices[index][3]||'tap');
  if(typeof target==='string')go(target);else target();
 }
 const cle=parVoix.get(speaker+' '+words)||parTexte.get(words);
 dialoguer8([[words,speaker,null,cle]],()=>{
  locked=false;
  const boutons=opts.mark ? [dragItem(opts.mark,act)] :
    cartes8(choices.map(([icone,texte])=>[item(icone),texte]),act);
  proposer8(choices,boutons,choices.length>1?repertoire.etToi[0]:null);
 });
}

function dragItem([icon,label],act) {
 const zone=scene;
 const obj=document.createElement('button');
 const cible=document.createElement('div');
 cible.className='cibleObjet8';
 obj.className='objetLibre8';
 obj.setAttribute('aria-label',typo8('Toucher ou déplacer. '+label));
 obj.innerHTML=item(icon);
 const bac=document.createElement('div');
 bac.className='tiroir bacObjet9';
 zone.append(bac,cible,obj);
 let pid=null,px,py,moved=false,block=false;
 function reset(){
  obj.style.removeProperty('left');obj.style.removeProperty('top');
  cible.classList.remove('visible');obj.classList.remove('saisi');
 }
 reset();
 obj.onpointerdown=e=>{
  if(locked||pid!==null||e.button!==0)return;
  pid=e.pointerId;px=e.clientX;py=e.clientY;moved=false;block=false;obj.setPointerCapture(pid);
 };
 obj.onpointermove=e=>{
  if(e.pointerId!==pid)return;
  if(!moved&&Math.hypot(e.clientX-px,e.clientY-py)<8)return;
  moved=true;cible.classList.add('visible');obj.classList.add('saisi');
  const r=zone.getBoundingClientRect();
  obj.style.left=e.clientX-r.left+'px';obj.style.top=e.clientY-r.top+'px';
 };
 obj.onpointerup=e=>{
  if(pid!==e.pointerId)return;
  pid=null;
  if(!moved)return;
  block=true;
  const r=cible.getBoundingClientRect();
  if(Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<r.width*.79){
   cible.classList.remove('visible');act(0,e);
  }else reset();
 };
 obj.onpointercancel=obj.onlostpointercapture=e=>{
  if(pid===e.pointerId){pid=null;reset()}
 };
 obj.onclick=e=>{if(!block||!e.detail)act(0,e);block=false};
 return obj;
}

function finish(title,pic,words) {
 finTrouvee8(state.chapter,state.chapter===1 ? Number(state.power) : Number(pic===17));
 const speaker=pic===17 ? 8 : 11;
 page('finish',pic,speaker,words,[[8,'Rejouer',()=>begin(state.chapter),'start'],[14,'Les aventures',menu]],{name:title,fx:'end'});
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
  p(10,8,'J’ouvre mes pattes… Je souffle doucement. Tu fais voler la plume avec moi ?',[[6,'Faire voler la plume',()=>floatFeather(power?'repair':'red'),'air']],{mark:[6,'Faire voler la plume']});break;
 case 'repair':
  p(10,8,'Oups. J’ai fait voler les coussins. Pardon, Maman. Je vais les ramasser.',[[7,'Faire une tour','stack','cloth']],{mark:[7,'Faire une tour']});break;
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
 const f=scene.querySelector('.objetLibre8');if(!f){go(next);return}
 hush();f.disabled=true;
 if(!f.animate||matchMedia('(prefers-reduced-motion: reduce)').matches){go(next);return}
 f.classList.remove('guide8');
 const a=f.animate([{transform:'translate(0,0)'},{transform:'translate(-40%,-70%) rotate(18deg)'},{transform:'translate(30%,-135%) rotate(-12deg)'},{transform:'translate(-55%,-230%) rotate(42deg)',opacity:0}],{duration:1450,easing:'ease-in-out',fill:'forwards'});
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
// Même principe que les briques. La touche simple reste possible.
function glisserCoussin9(b,poser){
 let copie=null;
 const ranger=()=>{copie?.remove();copie=null;b.classList.remove('pris9');scene.classList.remove('depot9')};
 function suivre(x,y){
  if(!copie){
   copie=b.querySelector('svg').cloneNode(true);
   copie.classList.add('coussin9');scene.append(copie);
   b.classList.add('pris9');scene.classList.add('depot9')
  }
  copie.style.left=x+'%';copie.style.top=y+'%'
 }
 bindMove(b,suivre,(x,y)=>{
  ranger();
  if(y<70&&x>=3&&x<=97)poser()
 },poser,null,ranger)
}
function pile(next){
 const tower=next==='mumEnd';
 const lines=tower?['Une tour jusqu’aux nuages ! Choisis le premier coussin.','Un autre par-dessus ! Tu préfères quelle couleur ?','Et tout en haut, un nid pour la mouette !']:next==='stationEnd'?['On fabrique une gare pour le train. Quelle couleur pour le premier mur ?','Et pour l’autre côté ?','Un grand coussin pour le toit !']:['Le vent a tout mélangé ! Quel coussin ranger en premier ?','Et le deuxième ?','Il reste un dernier coussin.'];
 const labels=['Rouge','Jaune','Vert'];
 let colors=[0,1,2],level=0;
 const title=tower?'La tour des nuages':next==='stationEnd'?'La gare de Moka':'Après la tornade';
 tableau(19,'building');
 titreScene8(title,7);
 scene.classList.add('autre8','atelier8');
 const field=document.createElement('div');
 field.className='construction8'+(next==='stationEnd'?' gare8':'');
 scene.append(field);
 function refresh(){
  locked=false;
  const options=next==='respect'?colors.slice(0,2):[level,(level+1)%3];
  const choix=options.map(i=>[pillow(i),labels[i]]);
  const boutons=cartes8(choix,poser);
  boutons[0].parentElement.classList.add('tiroir','bacCoussins9');
  boutons.forEach((b,j)=>glisserCoussin9(b,()=>poser(j)));
  proposer8(choix,boutons,lines[level]);
  function poser(j){
   if(locked)return;
   locked=true;enableSound();hush();repeat=null;cible8(null);sound('cloth');
   boutons.forEach(b=>b.disabled=true);
   const which=options[j];
   colors=colors.filter(c=>c!==which);
   const block=document.createElement('div');
   block.className='bloc8 couche'+level;
   block.innerHTML=pillow(which,[2,-4,2][level]);
   field.append(block);
   level++;
   apart(480,()=>{
    const r=block.getBoundingClientRect();
    burst(r.x+r.width*.5,r.y+r.height*.33);
    sound(level===3?'ready':'tap');
    boutons[0].parentElement.remove();
    if(level<3)refresh();
    else go(next);
   });
  }
 }
 refresh();
}
