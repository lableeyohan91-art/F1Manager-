/**
 * Audit externe (CLAUDE.md : « pas de nombre magique ») — les fichiers du moteur de course ne contiennent plus de coefficient écrit en dur.
 * Tout nombre hors 0, 1 et 100 doit être soit rangé dans `src/engine/balance/`, soit un nombre de STRUCTURE listé ci-dessous (avec sa
 * raison). Un nouveau nombre fait échouer ce test : le ranger dans les coefficients, ou l'ajouter ici en le justifiant.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const AUTORISES = new Set(['0', '1', '100']);
/** Nombres de structure admis, par fichier : valeur → nombre d'occurrences et raison. */
const STRUCTURE: Record<string, Record<string, [number, string]>> = {
  'src/engine/systems/saison/course-piste.ts': {
    '2': [11, 'deuxième élément, moitié, parité (pluie/sec), relais à 2 et 3 composés, tour suivant, double arrêt (au moins deux voitures)'],
    '3': [2, 'trois séances de qualification (Q1, Q2, Q3) ; 3 relais au minimum pour la recherche à 2 arrêts'],
    '0.5': [1, 'milieu du tour (masse de carburant au milieu du tour)'],
    '1e-9': [1, 'tolérance de comparaison de nombres à virgule'],
  },
  'src/engine/systems/saison/propositions.ts': {
    '2': [8, 'stratégies à 1 et 2 arrêts (2 relais), voisins sur la grille, deux composés différents'],
    '3': [1, 'stratégie à 2 arrêts avec les trains restants (3 relais, D-213)'],
    '10': [13, 'arrondi au dixième (affichage ; D-234 : plans évalués ; D-236 : effet d’une consigne jusqu’à l’arrivée)'],
    '0.01': [1, 'pas du calcul des plages d’humidité (affichage)'],
    '1e-9': [1, 'tolérance de comparaison de nombres à virgule'],
  },
};

function litteraux(fichier: string): Map<string, number> {
  const src = readFileSync(fichier, 'utf8');
  const net = src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/\/\/.*$/gm, '')
    .replace(/'(?:\\.|[^'\\])*'/g, "''").replace(/"(?:\\.|[^"\\])*"/g, '""').replace(/`(?:\\.|[^`\\])*`/g, '``');
  const n = new Map<string, number>();
  for (const m of net.matchAll(/(?<![\w.$])(\d+(?:\.\d+)?(?:e-?\d+)?)(?![\w.])/g)) if (!AUTORISES.has(m[1]!)) n.set(m[1]!, (n.get(m[1]!) ?? 0) + 1);
  return n;
}

describe('Audit externe — pas de nombre magique dans le moteur de course', () => {
  for (const [fichier, admis] of Object.entries(STRUCTURE)) {
    it(fichier, () => {
      const trouves = Object.fromEntries(litteraux(fichier));
      const attendus = Object.fromEntries(Object.entries(admis).map(([v, [k]]) => [v, k]));
      expect(trouves).toEqual(attendus);
    });
  }
});
