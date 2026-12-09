/**
 * D-214 — trois emplacements de sauvegarde (interface ; le moteur n'en sait rien). Chaque emplacement garde la partie, sa sauvegarde de
 * secours et de petites informations (manager, écurie, couleur, date de jeu, date réelle) pour la liste « Charger une partie ».
 * Reprise de l'existant : l'ancienne sauvegarde unique devient l'emplacement 1, l'« ancienne partie » l'emplacement 2.
 */
import { type Monde } from '../../engine';
import { dateJeu } from './dates';
import { chargerAvecSecours, copierAvecSecours, enregistrer, enregistrerInfos, existe, lireInfos, supprimer } from '../../platform/navigateur/stockage';
import { ecurieJoueur, nom, personne, type Partie } from './partie';
import { couleurEcurie } from './Livree';

export const EMPLACEMENTS = ['partie-1', 'partie-2', 'partie-3'] as const;
export type Emplacement = (typeof EMPLACEMENTS)[number];
/** Anciens noms (avant D-214), gardés tels quels après la reprise (rien n'est effacé). */
const ANCIEN_PRINCIPAL = 'partie-joueur', ANCIEN_REMPLACE = 'partie-joueur-ancienne', REPRISE_FAITE = 'emplacements-repris';

export interface InfosEmplacement { manager: string; ecurie: string; couleur: string; date: string; enregistreLe: number }

function infosDe(m: Monde): InfosEmplacement {
  const e = ecurieJoueur(m);
  return { manager: m.joueur ? nom(personne(m, m.joueur.personne)) : '—', ecurie: e?.nom ?? '—', couleur: e ? couleurEcurie(e) : '#888888', date: dateJeu(m.date), enregistreLe: Date.now() };
}

/** Sauvegarde la partie dans son emplacement (le premier par défaut). Renvoie la taille compressée (octets). */
export async function sauvegarderPartie(p: Partie): Promise<number> {
  const nomE = p.emplacement ?? EMPLACEMENTS[0];
  const o = await enregistrer(nomE, p.monde);
  await enregistrerInfos(nomE, infosDe(p.monde) as unknown as Record<string, unknown>);
  return o;
}

/** Reprise unique des sauvegardes d'avant D-214 dans les emplacements 1 et 2. */
export async function reprendreAnciennesSauvegardes(): Promise<void> {
  if (await lireInfos(REPRISE_FAITE)) return;
  for (const [ancien, vers] of [[ANCIEN_PRINCIPAL, EMPLACEMENTS[0]], [ANCIEN_REMPLACE, EMPLACEMENTS[1]]] as const) {
    if (!(await existe(ancien)) || (await existe(vers))) continue;
    await copierAvecSecours(ancien, vers);
    const r = await chargerAvecSecours(vers).catch(() => null);
    if (r) await enregistrerInfos(vers, infosDe(r.monde) as unknown as Record<string, unknown>);
  }
  await enregistrerInfos(REPRISE_FAITE, { fait: true });
}

/** État des trois emplacements (null : libre). */
export async function lireEmplacements(): Promise<Record<Emplacement, InfosEmplacement | null>> {
  const res = {} as Record<Emplacement, InfosEmplacement | null>;
  for (const e of EMPLACEMENTS) res[e] = (await existe(e)) ? (((await lireInfos(e)) as unknown as InfosEmplacement | null) ?? { manager: '?', ecurie: 'Partie sauvegardée', couleur: '#888888', date: '', enregistreLe: 0 }) : null;
  return res;
}

export const supprimerEmplacement = (e: Emplacement) => supprimer(e);
