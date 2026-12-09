/**
 * Scénarios de départ : de quoi recréer un monde initial à l'identique à partir d'une graine.
 * La sauvegarde garde le nom du scénario et la graine (monde.origine), ce qui permet de rejouer.
 */

import { creerMondeVide, table, type Monde } from './core/monde';
import type { Livree } from './model/types';
import { estCouleur } from './systems/joueur/livree';
import { Moteur } from './core/moteur';
import { installerDemo } from './systems/demo';
import { chargerDonnees, type FichiersDonnees } from './generation/chargement';
import { ErreurDonnees, Lecteur, lireCsv } from './generation/csv';
import { construireMonde } from './generation/construction';
import { installerSaison } from './systems/saison';
import { installerHumain } from './systems/humain';
import { installerEconomie } from './systems/economie';
import { installerCarriere } from './systems/carriere';
import { installerDeveloppeur } from './systems/developpeur';
import { installerJuniors } from './systems/juniors';
import { installerTechnique } from './systems/technique';
import { installerMonoplaces } from './systems/monoplaces';
import { installerInformation } from './systems/information';
import { installerStands } from './systems/stands';
import { installerPolitique } from './systems/politique';
import { installerJoueur } from './systems/joueur';
import { installerMedias } from './systems/medias';
import { installerSponsoring } from './systems/economie/sponsoring';

/** D-185 : départs proposés au joueur (V1 : écurie imposée selon le mode choisi), lus dans `departs.csv` (données, jamais dans le code). */
export interface DepartPropose {
  mode: string; ecurie: string; libelle: string; description: string;
  /** D-300 : pilote parti avant la prise de fonction (retraité, ou titulaire dont le contrat tombe avec l'ancien team principal). Facultatif. */
  pilotePart?: string;
  /** D-300 : profils déjà étudiés par le directeur sportif pour le baquet libéré (identifiants, par priorité). Facultatif. */
  listeCourte?: string[];
}

export interface Scenario {
  nom: string;
  description: string;
  /** D-185 : départs proposés au joueur ; absent = choix libre parmi toutes les écuries. */
  departs?: DepartPropose[];
  creerMonde(graine: number): Monde;
  creerMoteur(): Moteur;
}

/** Phase 1 : monde vide + systèmes de démonstration. */
export const scenarioVideDemo: Scenario = {
  nom: 'vide-demo',
  description: 'Monde vide et systèmes de démonstration (test du noyau, phase 1).',
  creerMonde(graine) {
    const monde = creerMondeVide(graine, 'vide-demo', { annee: 2027, semaine: 1 });
    table(monde, 'organisations')['org_demo'] = { id: 'org_demo', nom: 'Écurie de démonstration' };
    return monde;
  },
  creerMoteur() {
    return installerDemo(new Moteur());
  },
};

const SCENARIOS: Record<string, Scenario> = { [scenarioVideDemo.nom]: scenarioVideDemo };

export function scenario(nom: string): Scenario {
  const s = SCENARIOS[nom];
  if (!s) throw new Error(`Scénario inconnu : ${nom}. Disponibles : ${Object.keys(SCENARIOS).join(', ')}`);
  return s;
}

export function enregistrerScenario(s: Scenario): void {
  SCENARIOS[s.nom] = s;
}

export function nomsScenarios(): string[] {
  return Object.keys(SCENARIOS);
}

/**
 * Phase 2 : départ inspiré de la grille 2026 (D-042). Les fichiers de données sont fournis
 * par la plateforme (lus sur le disque, ou embarqués dans le site).
 */
export function creerScenarioGrille2026(fichiers: FichiersDonnees): Scenario {
  const donnees = chargerDonnees(fichiers);
  const couleurs = lireCouleurs(fichiers, new Set(donnees.ecuries.map((e) => e.id)));
  return {
    departs: lireDeparts(fichiers, new Set(donnees.ecuries.map((e) => e.id)), new Set(donnees.personnes.map((p) => p.id))),
    nom: 'grille-2026',
    description: 'Départ en 2027 avec la grille inspirée de 2026 (data/grille-2026).',
    creerMonde: (graine) => appliquerCouleurs(construireMonde(graine, donnees, 'grille-2026'), couleurs),
    creerMoteur: () => installerSponsoring(installerMedias(installerJoueur(installerDeveloppeur(installerStands(installerInformation(installerJuniors(installerCarriere(installerHumain(installerPolitique(installerMonoplaces(installerTechnique(installerSaison(installerEconomie(new Moteur())))))))))))))),
  };
}

/** D-185 : lecture de `departs.csv` (facultatif) ; chaque écurie doit exister. */
function lireDeparts(fichiers: FichiersDonnees, ecuries: Set<string>, personnes?: Set<string>): DepartPropose[] | undefined {
  const texte = fichiers['departs.csv'];
  if (texte === undefined) return undefined;
  const r = new Lecteur('departs.csv');
  const res: DepartPropose[] = lireCsv('departs.csv', texte, ['mode', 'ecurie', 'libelle', 'description']).map((l) => {
    const d: DepartPropose = { mode: r.texte(l, 'mode'), ecurie: r.texte(l, 'ecurie'), libelle: r.texte(l, 'libelle'), description: r.texte(l, 'description') };
    // D-300 : colonnes facultatives (pilote lié au départ de l'ancien team principal, profils étudiés séparés par des virgules).
    const lie = r.texte(l, 'pilotePart', false).trim();
    if (lie) d.pilotePart = lie;
    const liste = r.texte(l, 'listeCourte', false).split(',').map((x) => x.trim()).filter(Boolean);
    if (liste.length) d.listeCourte = liste;
    return d;
  });
  const ids = personnes ?? new Set<string>();
  const inconnues = [
    ...r.problemes, ...res.filter((d) => !ecuries.has(d.ecurie)).map((d) => `departs.csv : écurie inconnue ${d.ecurie}`),
    ...(personnes ? res.flatMap((d) => [d.pilotePart, ...(d.listeCourte ?? [])].filter((x): x is string => !!x && !ids.has(x)).map((x) => `departs.csv : personne inconnue ${x}`)) : []),
  ];
  if (inconnues.length) throw new ErreurDonnees(inconnues);
  return res;
}

/** D-214 : couleurs des écuries (`couleurs.csv`, facultatif ; inventées, jamais copiées d'une livrée réelle) ; chaque écurie doit exister. */
function lireCouleurs(fichiers: FichiersDonnees, ecuries: Set<string>): Map<string, Livree> {
  const texte = fichiers['couleurs.csv'];
  const res = new Map<string, Livree>();
  if (texte === undefined) return res;
  const r = new Lecteur('couleurs.csv');
  const problemes: string[] = [];
  for (const l of lireCsv('couleurs.csv', texte, ['ecurie', 'principale', 'secondaire'])) {
    const id = r.texte(l, 'ecurie'), principale = r.texte(l, 'principale'), secondaire = r.texte(l, 'secondaire');
    if (!ecuries.has(id)) problemes.push(`couleurs.csv : écurie inconnue ${id}`);
    if (!estCouleur(principale) || !estCouleur(secondaire)) problemes.push(`couleurs.csv : couleur invalide pour ${id} (attendu #rrggbb)`);
    res.set(id, { principale, secondaire, ailerons: secondaire, motif: 'aucun', casque: principale });
  }
  if (r.problemes.length || problemes.length) throw new ErreurDonnees([...r.problemes, ...problemes]);
  return res;
}

function appliquerCouleurs(monde: Monde, couleurs: Map<string, Livree>): Monde {
  for (const [id, l] of couleurs) { const e = table(monde, 'ecuries')[id] as { livree?: Livree } | undefined; if (e) e.livree = { ...l }; }
  return monde;
}
