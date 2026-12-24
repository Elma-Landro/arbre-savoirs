#!/usr/bin/env node
// Depuis le dépôt ou le jeu exporté : node tests/lecture.cjs ou node outils/lecture.cjs
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const racine = path.resolve(__dirname, '..');
const dossier = fs.existsSync(path.join(racine,'interface8.js')) ? racine : path.join(racine,'dist');
const lire = nom => fs.readFileSync(path.join(dossier,nom),'utf8');

// Seules les sorties du navigateur sont simulées. Les événements du lecteur
// audio et les millisecondes d'attente sont déclenchés séparément par le test.
let temps=0,prochain=0;
const attentes=new Map();
function programmer(fn,delai=0){
  attentes.set(++prochain,{fn,instant:temps+delai});
  return prochain;
}
function avancer(ms){
  const fin=temps+ms;
  for(let n=0;;n++){
    assert.ok(n<1000,'Minuteur sans fin');
    const tache=[...attentes].sort((a,b)=>a[1].instant-b[1].instant)[0];
    if(!tache||tache[1].instant>fin)break;
    attentes.delete(tache[0]);
    temps=tache[1].instant;
    tache[1].fn();
  }
  temps=fin;
}

const vide=()=>{};
function element(){
  const classes=new Set();
  return {
    classList:{
      add:c=>classes.add(c),remove:c=>classes.delete(c),contains:c=>classes.has(c),
      toggle:(c,oui)=>oui?classes.add(c):classes.delete(c)
    },
    dataset:{},style:{setProperty(k,v){this[k]=v}},
    setAttribute(k,v){this[k]=v},isConnected:true,append:vide,play:vide,pause:vide,
    querySelector:chercher,querySelectorAll:()=>[]
  };
}
const noeuds=Object.fromEntries([
  '#view','#tools','#logo','#start','#game','.jour','.lecteur','.qui8',
  '#portrait','#subtitle','#read','#continue','.bande','.plateau','.jeu'
].map(n=>[n,element()]));
const suite=noeuds['#continue'],bande=noeuds['.bande'];
const anneau=()=>suite.classList.contains('decompte9');
function chercher(sel){
  if(sel==='.decompte9')return anneau()?suite:null;
  return noeuds[sel]||null;
}
let secours=null,annulations=0;
class Parole{constructor(texte){this.text=texte}}
const contexte=vm.createContext({
  setTimeout:programmer,clearTimeout:id=>attentes.delete(id),
  document:{
    body:element(),createElement:element,addEventListener:vide,
    querySelector:chercher,querySelectorAll:()=>[]
  },
  Image:class {},SpeechSynthesisUtterance:Parole,
  window:{
    SpeechSynthesisUtterance:Parole,
    speechSynthesis:{
      speak(t){secours=t;t.onstart?.()},
      cancel(){annulations++}
    }
  }
});
for(const nom of ['lecture.js','briques.js','jour.js','matin.js','interface8.js','moka.js']){
  vm.runInContext(lire(nom),contexte,{filename:nom,timeout:2000});
}
const jeu=vm.runInContext(`
  // S'appuyer sur les textes livrés dans lecture.js sans charger les MP3.
  for(const ligne of Object.values(repertoire))ligne[2]='simule';
  ({piste,tableau,recit,consigne,matinee,emboiter,approcheMer,tempsPourJouer,
    afficher(m){mat=m;majMer()},son(actif){soundOn=actif}})
`,contexte);
const piste=jeu.piste;
jeu.tableau(32,'sommeil');
assert.match(noeuds['#view'].innerHTML,/class="anneau9"/);
assert.match(lire('interface8.css'),/\.decompte9\s+\.anneau9\s*\{[^}]*animation:[^}]*\s(?:1s|1000ms)\b/);
const relire=()=>noeuds['#read'].onclick();
const texte=()=>noeuds['#subtitle'].textContent.replace(/\s+/gu,' ').trim();
const passages=[];
let fins=0;
const raconter=(...cles)=>jeu.recit(cles,()=>fins++,k=>passages.push(k));

// Ni le temps passé à écouter ni une ancienne fin de piste ne valent un clic.
raconter('lever','reveCapitaine');
piste.onplaying();
avancer(2400);
assert.equal(anneau(),false);
const premiereFin=piste.onended;
premiereFin();
assert.equal(anneau(),true);
avancer(999);
assert.deepEqual(passages,['lever']);
avancer(1);
assert.deepEqual(passages,['lever','reveCapitaine']);
assert.equal(anneau(),false);
premiereFin();
assert.equal(anneau(),false,'La piste précédente ne doit pas armer la suivante');

// Réécouter à mi-décompte remet l'anneau à zéro et annule l'ancien départ.
piste.onplaying();piste.onended();avancer(500);
assert.ok(anneau());
relire();piste.onplaying();
assert.equal(anneau(),false);
avancer(2000);
assert.equal(fins,0);
assert.deepEqual(passages,['lever','reveCapitaine','reveCapitaine']);
piste.onended();avancer(999);
assert.equal(fins,0);
avancer(1);
assert.equal(fins,1);
assert.equal(anneau(),false);

// Clic avant la fin de la voix, puis clic pendant l'anneau. Les callbacks
// déjà en file d'attente ne doivent sauter aucune réplique.
raconter('lever','reveil');
const avant=suite.onclick,finTardive=piste.onended;
avant();finTardive();avant();
assert.deepEqual(passages.slice(-2),['lever','reveil']);
assert.equal(fins,1);
piste.onplaying();piste.onended();avancer(999);
const accelerer=suite.onclick;
accelerer();accelerer();avancer(2000);
assert.equal(fins,2);
assert.equal(anneau(),false);

// Remplacement d'une réplique pendant son décompte par un écran « À toi ».
raconter('lever');
piste.onended();avancer(300);
const continuerPerime=suite.onclick;
jeu.consigne(['etToiMatin']);
continuerPerime();
for(let i=0;i<2;i++){
  if(i)relire();
  piste.onplaying();piste.onended();
  avancer(60000);
  assert.equal(texte(),'Et toi, tu fais quoi ? Tu t’habilles, ou tu joues encore ?');
  assert.ok(suite.hidden&&suite.onclick===null&&!anneau());
  assert.equal(fins,2);
  assert.equal(attentes.size,0,'Aucun décompte sur un écran d’action');
}
console.log('Anneau de 1 000 ms, réécoute, accélération, événements tardifs et attente du geste validés.');

// La piste ne démarre pas, puis la synthèse de secours se lance sans
// jamais signaler sa fin. Le garde-fou doit rester armé même après onstart.
raconter('lever');
avancer(1749);assert.equal(secours,null);
avancer(1);assert.ok(secours);
const annulationsAvant=annulations,finSynthese=secours.onend;
avancer(Math.max(4600,secours.text.length*140)-1);
assert.equal(anneau(),false);
avancer(1);
assert.equal(annulations,annulationsAvant+1);
assert.ok(anneau());
finSynthese();avancer(999);
assert.equal(fins,2);
avancer(1);
assert.equal(fins,3);
assert.equal(attentes.size,0);
console.log('La synthèse de secours bloquée se termine une seule fois, puis le dialogue reprend.');

// Sans son, la fin des sous-titres ne doit pas non plus valider une action.
jeu.son(false);
raconter('reveil');
avancer(60000);
assert.equal(fins,4);
jeu.consigne(['pour']);
avancer(60000);
assert.equal(texte(),'Verse le lait. Stop au trait jaune !');
assert.ok(suite.hidden&&!anneau());
assert.equal(attentes.size,0);
jeu.son(true);
raconter('lever');
piste.duration=2;piste.onplaying();avancer(4999);
assert.equal(anneau(),false);
avancer(1);assert.equal(anneau(),true);
avancer(1000);assert.equal(fins,5);
assert.equal(attentes.size,0);

// Même suite de poses que dans la mission, avec les pièces réelles de la tour.
// On vérifie à la fois la valeur calculée et le déplacement affiché sur le ruban.
bande.firstElementChild=element();
const x=()=>parseFloat(bande.style['--merX']);
const taille=()=>Number(bande.style['--merS']);
for(const chemin of [0,1,2]){
  const m=jeu.matinee();
  jeu.afficher(m);
  assert.equal(jeu.approcheMer(m),0);
  const large=x();
  function poser(phase){
    const precedent=jeu.approcheMer(m),ancienX=x(),avant=taille();
    assert.ok(precedent<1);
    jeu.emboiter(m.tour,4);
    if(phase==='pyjama')m.early++;
    if(phase==='apres')m.free++;
    jeu.afficher(m);
    assert.ok(jeu.approcheMer(m)>precedent&&x()<ancienX&&taille()>avant,
      'Le bateau doit se rapprocher à la pose '+m.tour.pieces.length+' du chemin '+chemin);
  }
  for(let i=0;i<4;i++)poser('debut');
  for(let i=0;i<chemin;i++)poser('pyjama');
  m.dress=m.ate=m.decided=true;
  const reste=jeu.tempsPourJouer(m);
  assert.equal(reste,[6,3,0][chemin]);
  for(let i=0;i<reste;i++)poser('apres');
  assert.equal(jeu.approcheMer(m),1);
  assert.equal(m.tour.pieces.length,[10,8,6][chemin]);
  assert.equal(bande['aria-label'],'Le bateau est à quai');
  const quai=x();
  if(chemin===2){
    jeu.afficher(m);
    assert.equal(attentes.size,1,'Un seul départ');
    avancer(729);assert.equal(x(),quai);
    avancer(1);
    assert.equal(x(),large);
    assert.ok(bande.classList.contains('partie8'));
    jeu.afficher(m);
    assert.equal(x(),large,'Le bateau reste au large après son départ');
  }else{
    avancer(60000);
    assert.equal(x(),quai);
    assert.ok(!bande.classList.contains('partie8'));
  }
  assert.equal(attentes.size,0);
}
console.log('24 poses sur les trois chemins, arrivée à quai et départ sans Moka validés.');
