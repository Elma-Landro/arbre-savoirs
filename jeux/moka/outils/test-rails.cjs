#!/usr/bin/env node
// Exécution locale, sans dépendance : node tests/chemins.cjs [chemin/vers/matin.js]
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
const planSVG = vm.runInNewContext(code('briques.js') + '\n' + code('pouvoir.js')+'\n'+fs.readFileSync(source, 'utf8') + '\n;planSVG;', contexte,
  {filename: source, timeout: 2000});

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
  const etat = {early, dress, ate, free, decided, end};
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
      assert.equal((html.match(/class="eclairRetour"/g) || []).length, 2, titre + ' — un éclair par choix');
      assert.equal(controles.length, 6, titre + ' — trois retours et trois écoutes');
      boutons(controles, 'data-ligne', ['0', '1', '2'], titre);
      boutons(controles, 'data-retour', ['0', '1', 'soleil'], titre);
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
  const etat = {early, decided:true, end:true};
  for (const preview of [0,1,2]) {
    const html = planSVG(Object.freeze({...etat,preview}));
    const trace = html.match(/<path d="([^"]+)" class="piste essai"/)?.[1];
    assert.ok(trace.endsWith(['55 79','180 79','304 79'][preview]));
    assert.ok(!html.includes('iciMoka'));
    assert.equal((html.match(/tour fait/g) || []).length, preview);
    assert.equal((html.match(/bonus fait/g) || []).length, 2-preview);
  }
}

// Test du branchement réel des touches. On simule uniquement les éléments du DOM,
// la fin de la narration et le passage du temps pendant le film de retour.
for (const id of ['0','1','soleil']) {
  const bouton = {dataset:{retour:id}};
  const plan = {
    classList:{toggle(){}},
    querySelector(){return bouton},
    querySelectorAll(sel){return sel==='[data-ligne]'?[]:[bouton]}
  };
  const vide = () => {};
  const elements = {
    '.railsCarte':plan, '.carteMatin':{append:vide}, '.rum':{}, '.atelierLibre':{},
    '#game':{dataset:{}}, '.jour':{dataset:{}, classList:{add:vide}}
  };
  const reprises = [], voix = [];
  Object.assign(contexte,{
    $:sel=>elements[sel], locked:false, repeat:null, scene:null, stage:null,
    lignes8:keys=>keys, narrate:lignes=>voix.push(...lignes),
    cible8:vide, hush:vide, sparkle:vide, tone:vide,
    recit:(keys,fin)=>fin?.(), consigne:(keys,fin)=>fin?.(), apart:(d,fin)=>fin(),
    action:(b,fn)=>{b.onclick=fn},
    window:{matchMedia:()=>({matches:false})},
    document:{createElement:()=>({setAttribute:vide,querySelector:()=>({})})},
    departMatin:()=>reprises.push('soleil')
  });
  vm.runInNewContext('mat=matinee(0);for(let i=0;i<4;i++)emboiter(mat.tour,4);mat.souvenirs=[copieTour(mat.tour)];',contexte);
  contexte.interruption=n=>reprises.push(String(n));
  vm.runInNewContext('carteMatin()',contexte);
  assert.equal(bouton.disabled,false);
  bouton.onclick();
  assert.deepEqual(voix,['okTemps']);
  assert.deepEqual(reprises,[id],'Un seul geste doit reprendre le jeu à '+id);
  if(id!=='soleil')assert.equal(contexte.mat.tour.pieces.length,4+Number(id));
}
console.log('Neuf écoutes possibles et les trois retours en un appui vérifiés.');
