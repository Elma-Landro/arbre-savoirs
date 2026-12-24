#!/usr/bin/env node
// Depuis jeux/moka, lancer node outils/test-rails.cjs [chemin/vers/matin.js]
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = process.argv[2] || path.join(__dirname, '..',
  fs.existsSync(path.join(__dirname,'..','matin.js')) ? 'matin.js' : 'dist/matin.js');
assert.ok(source, 'Indiquer le chemin de matin.js en argument.');

// Seuls les dessins externes sont remplacés. Les voies, les embranchements et
// les commandes de retour sont ceux de la vraie fonction du jeu.
const dessin = (n,classe='') => '<span class="'+classe+'" data-dessin="' + n + '"></span>';
const contexte = {typo8:s=>s,document:{addEventListener(){}},item: dessin, sprite: dessin, art: dessin, svg: dessin};
const code = nom => fs.readFileSync(path.join(path.dirname(source), nom), 'utf8');
const sources = ['briques.js','pouvoir.js','jour.js','tour8.js'].map(code).concat(fs.readFileSync(source, 'utf8'));
const jeu = vm.runInNewContext(sources.join('\n') + `
;({planSVG,matinee,copieTour,emboiter,retourBriques,
  ouvrir(etat){mat=etat;pouvoirConnu=false;carteMatin()},
  get etat(){return mat}
})`, contexte, {filename:source,timeout:2000});
const {planSVG,matinee,copieTour,emboiter,retourBriques}=jeu;

function matin(early,free=0){
  const m=matinee(early);
  for(let i=0;i<4+early;i++){
    m.tour.choix=i%3;
    emboiter(m.tour,(i*2)%7);
    if(i===3||i===4)m.souvenirs[i-3]=copieTour(m.tour);
  }
  for(let i=0;i<free;i++)emboiter(m.tour,4);
  return m;
}

function boutons(balises, attribut, attendus, nom) {
  const valeurs = [];
  const cle = new RegExp('\\s' + attribut + '\\s*=\\s*["\']?([^\\s"\'>]+)', 'i');
  for (const balise of balises) {
    const valeur = balise.match(cle)?.[1];
    if (valeur === undefined) continue;
    valeurs.push(valeur);
    if (attribut === 'data-retour') {
      assert.doesNotMatch(balise, /\s(?:disabled|inert|hidden)(?:\s|=|>)|aria-disabled=["']?true/i,
        nom + ' — retour bloqué vers ' + valeur);
    }
  }
  assert.deepEqual(valeurs.sort(), attendus, nom + ' — boutons ' + attribut);
}

let cas = 0;
const fins = new Set();
function verifier(nom, early, decided, dress = false, ate = false, free = 0, end = false) {
  const etat = {...matin(early,free), dress, ate, free, decided, end};
  for (const mini of [false, true]) {
    const titre = nom + (mini ? ' · miniature' : ' · carte');
    const html = planSVG({...etat}, mini);
    assert.equal(typeof html, 'string', titre);
    assert.ok(html.trim(), titre + ' vide');
    assert.ok(!/NaN|undefined|Infinity/.test(html), titre + ' — valeur invalide dans le dessin');
    const controles = html.match(/<button\b[^>]*>/gi) || [];
    if (end) {
      const rail = html.match(/<path d="([^"]+)" class="piste parcouru"/)?.[1];
      assert.ok(rail && rail.startsWith('M303 381'), titre + ' — départ en bas au soleil');
      assert.ok(rail.includes('103 322'), titre + ' — passage par Maman');
      assert.equal(rail.includes('251 289'), early > 0, titre + ' — passage par la montre');
      assert.ok(rail.endsWith(['55 79','180 79','304 79'][early]), titre + ' — arrivée en haut');
      if (!mini) {
        assert.equal((html.match(/bonus fait/g) || []).length, [2,1,0][early], titre + ' — temps libre');
        assert.equal((html.match(/tour fait/g) || []).length, early, titre + ' — briques en pyjama');
        assert.equal((html.match(/iciMoka/g) || []).length, 1, titre + ' — position de Moka');
        assert.equal((html.match(/arrivee fait/g) || []).length, 1, titre + ' — une seule arrivée active');
        const groupes = [...html.matchAll(/class="etape (bonus|tour) fait"[^>]*><svg[^>]*>(.*?)<\/svg>/g)];
        const total = groupes.reduce((somme, m) => somme + (m[2].match(/<g transform=/g) || []).length, 4);
        assert.equal(total, [10,8,6][early], titre + ' — nombre final de briques');
      }
    }
    if (mini) {
      assert.equal(controles.length, 0, titre + ' — bouton imbriqué');
    } else {
      assert.equal((html.match(/class="eclairRetour"/g) || []).length, early ? 2 : 1, titre + ' — un éclair par choix vécu');
      assert.equal(controles.length, early ? 6 : 5, titre + ' — retours et trois écoutes');
      assert.equal(html.includes('montre eteinte'),early===0,titre + ' — montre éteinte si choix non vécu');
      for(const nomFin of ['En bateau','En voiture','À pied'])assert.ok(html.includes('>'+nomFin+'</span>'));
      boutons(controles, 'data-ligne', ['0', '1', '2'], titre);
      boutons(controles, 'data-retour', early ? ['0', '1', 'soleil'] : ['0','soleil'], titre);
      for (const nomIssue of ['Capitaine à la barre', 'Sur le pont des voitures', 'À pied vers l’école']) {
        assert.ok(html.includes('Écouter le chemin. ' + nomIssue), 'Issue manquante ' + nomIssue);
      }
      if (end) fins.add(html);
    }
    cas++;
  }
}

verifier('Maman demande de s’habiller', 0, false);
verifier('Maman montre sa montre', 1, false);
for (const early of [0, 1, 2]) {
  const briques = [6, 3, 0][early];
  const trajet = 'Trajet ' + early;
  verifier(trajet + ' · habillage', early, true);
  verifier(trajet + ' · petit déjeuner', early, true, true);
  for (let free = 0; free <= briques; free++) {
    verifier(trajet + ' · après le repas, briques posées ' + free, early, true, true, true, free);
  }
  verifier(trajet + ' · arrivée', early, true, true, true, briques, true);
}
assert.equal(fins.size, 3, 'Les trois itinéraires finaux doivent se distinguer.');
console.log(cas + ' rendus validés, deux bifurcations et trois trajets, en carte et en miniature.');

// Explorer une autre fin ne change ni l'état réel ni la marque de fin trouvée.
for (const early of [0,1,2]) {
  const etat = {...matin(early), decided:true, end:true};
  for (const preview of [0,1,2]) {
    const html = planSVG(Object.freeze({...etat,preview}));
    const trace = html.match(/<path d="([^"]+)" class="piste essai"/)?.[1];
    assert.ok(trace.endsWith(['55 79','180 79','304 79'][preview]));
    assert.ok(!html.includes('iciMoka'));
    assert.equal(html.includes('data-retour="1"'),early>0,'Écouter ne débloque pas de nouvel éclair');
    assert.equal((html.match(/tour fait/g) || []).length, preview);
    assert.equal((html.match(/bonus fait/g) || []).length, 2-preview);
  }
}

// La tour du deuxième choix doit exister réellement. Si on repasse par
// le premier choix, le deuxième souvenir reste fidèle à la tour construite.
assert.equal(retourBriques(matin(0),1),null);
const partie=matin(2);
const retour=retourBriques(partie,0);
assert.deepEqual(retourBriques(retour,1).tour,partie.souvenirs[1]);
assert.ok(planSVG(retour).includes('data-retour="1"'));

// Brancher les boutons produits par le jeu, sans attendre la fin d'une
// réplique ni simuler l'écoulement d'un délai. L'action, l'interruption
// ou le réveil exécutés sont ceux du jeu. Seuls le DOM et la sortie
// audiovisuelle sont simulés.
const vide=()=>{};
let controles,finLecture;
const reprises=[],phrases=[];
const plan={
  set innerHTML(html){
    controles=[...html.matchAll(/<button\b[^>]*data-(ligne|retour)="([^"]+)"[^>]*>/g)]
      .map(([tag,attr,id])=>({dataset:{[attr]:id},isConnected:true,disabled:tag.includes('disabled')}));
  },
  querySelectorAll(sel){
    return controles.filter(b=>sel==='button'||sel==='[data-'+Object.keys(b.dataset)[0]+']');
  },
  querySelector(sel){return controles.find(b=>b.dataset.retour===(sel==='.montre'?'1':'0'))}
};
const elements = {
  '.railsCarte':plan, '.carteMatin':{}, '.rum':{}, '.atelierLibre':{isConnected:true},
  '#game':{dataset:{}}, '.jour':{dataset:{}, classList:{add:vide}}
};
Object.assign(contexte,{
  $:sel=>elements[sel],locked:false,repeat:null,state:{},
  cible8:vide,hush:()=>{finLecture=null},sparkle:vide,tone:vide,sound:vide,enableSound:vide,
  tableau:(image,nom)=>reprises.push(nom),
  recit:(keys,fin)=>{finLecture=fin;phrases.push([...keys])},
  consigne:(keys,fin,indice,texte)=>{
    assert.equal(texte,undefined,'Le texte doit être celui de la voix');
    phrases.push([...keys]);indice?.();
  }
});
function toucher(attr,id){
  const b=controles.find(b=>b.dataset[attr]===id);
  assert.ok(b&&!b.disabled,'Touche active '+attr+' '+id);
  b.onclick();
}
let raccourcis=0;
for(const early of [0,1,2]){
  for(const phase of ['ouverture','0','1','2','consigne']){
    for(const id of early?['0','1','soleil']:['0','soleil']){
      const m=matin(early,[6,3,0][early]);
      m.end=m.decided=true;
      reprises.length=phrases.length=0;
      jeu.ouvrir(m);
      assert.equal(phrases[0][0],'premiereFois');
      if(phase==='consigne'){
        finLecture();
        assert.deepEqual(phrases.at(-1),['choixTemps']);
      }else if(phase!=='ouverture'){
        toucher('ligne',phase);
        assert.deepEqual(phrases.at(-1),[['siCapitaine','siVoiture','siAPied'][phase]]);
      }
      assert.equal(controles.some(b=>b.dataset.retour==='1'),early>0);
      assert.deepEqual(reprises,[],'Aucun retour automatique');
      toucher('retour',id);
      assert.deepEqual(reprises,[{0:'demande',1:'montre',soleil:'sommeil'}[id]],'Reprise immédiate depuis '+phase);
      if(id==='soleil')assert.equal(jeu.etat.souvenirs.length,0);
      else {
        assert.deepEqual(jeu.etat.tour,m.souvenirs[id]);
        assert.notEqual(jeu.etat.tour,m.souvenirs[id]);
      }
      raccourcis++;
    }
  }
}
console.log(raccourcis+' retours immédiats vérifiés à l’ouverture, pendant chaque écoute et après la consigne.');
