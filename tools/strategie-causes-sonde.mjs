/**
 * Sonde de lecture pour `tools/strategie-causes.mts` (diagnostic D-284/D-285, suite de l'enquête Yas Marinna, 21/12/2026).
 * Crochet de chargement Node : au chargement de `src/engine/systems/saison/course-piste.ts`, trois appels de lecture sont insérés EN
 * MÉMOIRE (le fichier du dépôt n'est pas modifié), puis le TypeScript est compilé par esbuild. Les appels ne font que lire l'état de la
 * course et ne sont faits que si l'outil a posé ses fonctions sur `globalThis` ; ils ne sont jamais appelés dans une course projetée par
 * le stratège (`e.projection`). Rien de ceci n'est livré dans le jeu.
 */
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { transform } from 'esbuild';

const CIBLE = '/src/engine/systems/saison/course-piste.ts';

/** Chaque remplacement doit trouver son texte exactement une fois, sinon le chargement échoue (sonde périmée). */
const REMPLACEMENTS = [
  // 1. Fin du calcul du temps propre d'un tour : composante pneus (% du tour), usure, vie du train, chauffe, perte d'arrêt.
  ['    s += perteArretS;\n  }\n  return { s, arret, perteArretS };\n}',
    '    s += perteArretS;\n  }\n  if (!e.projection) (globalThis as any).__sondeTdt?.(e, v, p, pneus, eq, vie, n, facteurChauffe(e), s, perteArretS, arret);\n  return { s, arret, perteArretS };\n}'],
  // 2. Fin d'un tour non neutralisé : temps propres, écarts du tour précédent, temps après les interactions en piste.
  ['  e.tour = t;\n  e.ordre = [...nouvel.filter',
    '  if (!e.projection) (globalThis as any).__sondeTour?.(e, partants, circuit, prevOrdre, ecartDevant, propre, t);\n  e.tour = t;\n  e.ordre = [...nouvel.filter'],
  // 3. Départ : état initial (temps de départ, premier train monté).
  ['nouveauTrain(e.voitures[p.id]!, p, tirage); }\n',
    'nouveauTrain(e.voitures[p.id]!, p, tirage); }\n  (globalThis as any).__sondeDebut?.(e, partants, circuit);\n'],
];

export async function load(url, context, nextLoad) {
  if (!url.startsWith('file:') || !url.split('?')[0].endsWith(CIBLE)) return nextLoad(url, context);
  let src = await readFile(fileURLToPath(url.split('?')[0]), 'utf8');
  for (const [avant, apres] of REMPLACEMENTS) {
    const n = src.split(avant).length - 1;
    if (n !== 1) throw new Error(`sonde : motif trouvé ${n} fois dans course-piste.ts : ${avant.slice(0, 60)}`);
    src = src.replace(avant, apres);
  }
  const { code } = await transform(src, { loader: 'ts', format: 'esm', target: 'es2022', sourcefile: url });
  return { format: 'module', source: code, shortCircuit: true };
}
