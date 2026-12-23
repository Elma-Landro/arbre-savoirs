#!/usr/bin/env node
// Exécution locale, sans dépendance : node outils/test-rails.cjs [chemin/vers/matin.js]
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = process.argv[2] || path.join(__dirname, '..', 'matin.js');
assert.ok(source, 'Indiquer le chemin de matin.js en argument.');

// Seuls les dessins externes sont remplacés. Les voies, les embranchements et
// les commandes de retour sont ceux de la vraie fonction du jeu.
const dessin = n => '<span data-dessin="' + n + '"></span>';
const contexte = {document:{addEventListener(){}},item: dessin, sprite: dessin, art: dessin, svg: dessin};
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
      assert.ok(rail && rail.endsWith('H913'), titre + ' — voie incomplète');
      assert.equal(rail.includes('H436'), early > 0, titre + ' — passage par la montre');
      assert.ok(rail.includes(['350 103','551 244','550 398'][early]), titre + ' — mauvaise arrivée');
      if (!mini) {
        assert.equal((html.match(/bonus fait/g) || []).length, [2,1,0][early], titre + ' — temps libre');
        assert.equal((html.match(/tour fait/g) || []).length, early, titre + ' — briques en pyjama');
        const groupes = [...html.matchAll(/class="etape (bonus|tour) fait"[^>]*><svg[^>]*>(.*?)<\/svg>/g)];
        const total = groupes.reduce((somme, m) => somme + (m[2].match(/<g transform=/g) || []).length, 4);
        assert.equal(total, [10,8,6][early], titre + ' — nombre final de briques');
      }
    }
    if (mini) {
      assert.equal(controles.length, 0, titre + ' — bouton imbriqué');
    } else {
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
