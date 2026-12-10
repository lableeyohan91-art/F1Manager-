/**
 * D-303 : tutoriel guidé du choix du pilote (visite du directeur sportif). Interface seulement : on vérifie l'ordre des étapes (choix du
 * pilote d'abord), les cases à encadrer, les étapes qui attendent une action, les textes remplis, et la bulle de la première réponse.
 */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, executerCommandeJoueur, table, TABLES, teamPrincipal, type Monde, type OffreMarche } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';
import { contexteVisite, ETAPES_VISITE, offresBaquet, reponseBaquet } from '../src/ui/jeu/Visite';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const depart = sc.departs!.find((d) => d.ecurie === 'eq_audi')!;

function partie(avecBaquet = true) {
  const m = sc.creerMonde(3), moteur = sc.creerMoteur();
  const r = executerCommandeJoueur(moteur, m, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: 'eq_audi', prenom: 'Camille', nom: 'Essai', ...(avecBaquet ? { pilotePart: depart.pilotePart, listeCourte: depart.listeCourte } : {}) } });
  expect(r.ok).toBe(true);
  return { m, moteur };
}
const etapes = (m: Monde) => { const c = contexteVisite(m); return { c, liste: ETAPES_VISITE.filter((x) => !x.si || x.si(c)) }; };
const offrir = (m: Monde, moteur: ReturnType<typeof sc.creerMoteur>, pers: string) =>
  moteur.commandes.executer(m, { type: 'marche.offre', auteur: teamPrincipal(m, 'eq_audi')!.id, source: 'exterieur', parametres: { ecurie: 'eq_audi', personne: pers, salaire: 2, duree: 1, debut: m.date.annee } });

describe('D-303 — tutoriel du choix du pilote', () => {
  it('avec un baquet à pourvoir : le choix du pilote vient d’abord, case par case, puis la visite des écrans', () => {
    const { m } = partie();
    const { c, liste } = etapes(m);
    expect(c.baquet?.profils.length).toBeGreaterThan(1);
    expect(liste.map((e) => e.cible ?? '-')).toEqual(['-', '-', 'rapports', 'rapports-onglets', 'rapport', 'faire-offre', 'fiche', 'formulaire-offre', 'envoyer-offre', 'cibles', '-', '-', '-', '-', '-', '-', 'continuer']);
    // D-305 : pause juste après la liste des pilotes, avant le bureau.
    expect(liste.findIndex((e) => e.pause)).toBe(10);
    expect(liste[11]!.ecran).toBe('tableau');
    expect(liste.filter((e) => e.attendre).map((e) => e.attendre)).toEqual(['onglet', 'fiche', 'offre']);
    // D-308 : les deux étapes d'arrivée sur une image plein écran, sans l'interface ; le marché vient ensuite.
    expect(liste.slice(0, 2).every((e) => e.scene)).toBe(true);
    expect(liste[2]!.ecran).toBe('marche');
    // D-306 : le rapport est dans une fenêtre ; les étapes qui le montrent l'ouvrent si le joueur ne l'a pas fait.
    expect(liste.filter((e) => e.rapportParDefaut).map((e) => e.cible)).toEqual(['rapport', 'faire-offre']);
    // Les étapes de la fiche ne changent pas d'écran (le joueur y est déjà, ou la visite ouvre la fiche du premier profil).
    expect(liste.filter((e) => e.ficheParDefaut).every((e) => !e.ecran)).toBe(true);
    for (const e of liste) {
      const t = e.texte(c);
      expect(t).not.toMatch(/undefined|null|NaN|\{|\}/);
      expect(t.length).toBeGreaterThan(20);
    }
    expect(liste[1]!.texte(c)).toContain('choisir ton pilote');
    expect(liste.at(-1)!.texte(c)).toContain('Le temps ne repartira pas');
  });

  it('sans baquet à pourvoir : la visite d’origine (8 étapes), sans tutoriel', () => {
    const { m } = partie(false);
    const { c, liste } = etapes(m);
    expect(c.baquet).toBeUndefined();
    expect(liste).toHaveLength(8);
    expect(liste.map((e) => e.ecran)).toEqual(['tableau', 'tableau', 'equipe', 'technique', 'calendrier', 'finances', 'actualites', 'tableau']);
    expect(liste.some((e) => e.attendre)).toBe(false);
  });

  it('offre envoyée : la fin de la visite la cite ; la bulle vient à la première réponse, une seule', () => {
    const { m, moteur } = partie();
    expect(offresBaquet(m)).toHaveLength(0);
    expect(offrir(m, moteur, 'per_okon').ok).toBe(true);
    expect(offresBaquet(m)).toHaveLength(1);
    const { c, liste } = etapes(m);
    expect(c.baquet?.offre).toContain('Okon');
    expect(liste.at(-1)!.texte(c)).toContain('je reviens te voir');
    expect(reponseBaquet(m)).toBeNull(); // pas encore de réponse
    const o = offresBaquet(m)[0]! as OffreMarche;
    const textes: Record<string, string> = {};
    for (const s of ['refusee', 'contre_offre', 'expiree', 'acceptee'] as const) {
      o.statut = s; if (s === 'contre_offre') o.salaireDemande = 9.5;
      const r = reponseBaquet(m)!;
      expect(r.offre.id).toBe(o.id);
      expect(r.texte).toContain('Okon');
      expect(r.texte).not.toMatch(/undefined|NaN/);
      textes[s] = r.texte;
    }
    expect(textes['contre_offre']).toContain('9.5 M€');
    expect(textes['acceptee']).toContain('dit oui');
    expect(new Set(Object.values(textes)).size).toBe(4);
    o.statut = 'retiree';
    expect(reponseBaquet(m)).toBeNull();
  });

  it('les offres des autres écuries ou pour une autre saison ne comptent pas', () => {
    const { m } = partie();
    const autres = (Object.values(table(m, TABLES.offres)) as unknown as OffreMarche[]).filter((o) => o.ecurie !== 'eq_audi');
    expect(offresBaquet(m).some((o) => autres.includes(o))).toBe(false);
  });
});
