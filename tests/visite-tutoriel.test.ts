/**
 * D-303 : tutoriel guidé du choix du pilote (visite du directeur sportif). Interface seulement : on vérifie l'ordre des étapes (choix du
 * pilote d'abord), les cases à encadrer, les étapes qui attendent une action, les textes remplis, et la bulle de la première réponse.
 */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, executerCommandeJoueur, projets, table, TABLES, teamPrincipal, versions, type Monde, type OffreMarche } from '../src/engine';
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
    // D-313 : après l'offre, le directeur technique (option A) : qui pilote le développement, « Continuer », fabrication, développement
    // (guidé ou présenté selon la délégation), bulle de fin ; la visite des écrans du bureau est retirée.
    expect(liste.map((e) => e.cible ?? '-')).toEqual(['-', '-', 'rapports', 'formulaire-offre', '-', '-', 'fab-versions', '-', 'continuer', 'fab-quantite', 'fab-approche', 'fab-confirmer', 'soufflerie', 'projets-en-cours', '-', 'plan-president']);
    // D-312 : deux images, puis le joueur a la main dès la 3e étape (bandeau discret) ; l'explication de l'offre vient quand il ouvre
    // le formulaire, puis la pause jusqu'au bureau.
    expect(liste.slice(0, 2).every((e) => e.scene)).toBe(true);
    expect(liste[2]!.ecran).toBe('marche');
    expect(liste.slice(2, 4).every((e) => e.discret)).toBe(true);
    expect(liste.filter((e) => e.attendre).map((e) => e.attendre)).toEqual(['fiche', 'offre', 'semaine', 'fabrication', 'projet']);
    expect(liste.findIndex((e) => e.pause)).toBe(4);
    expect(liste[5]!.texte(c)).toContain(`Va voir ${c.dt}`);
    expect(liste[7]!.choix).toBe('delegation');
    // Porteur (15/12) : le directeur technique commence à l'atelier, par le stock ; la commande est guidée, « Continuer » et « Confirmer » bloquants.
    expect(liste[6]!.texte(c)).toContain('un seul exemplaire de rechange');
    expect(liste.filter((e) => e.bloquer).map((e) => e.cible)).toEqual(['continuer', 'fab-confirmer']);
    expect(liste.slice(6, -1).every((e) => e.dt) && !!liste.at(-1)!.president).toBe(true);
    expect(liste.slice(0, 6).some((e) => e.dt)).toBe(false);
    // Une seule des deux étapes de développement est montrée, selon la délégation.
    expect(liste[12]!.sauter!({ ...c, delegue: false })).toBe(false);
    expect(liste[13]!.sauter!({ ...c, delegue: false })).toBe(true);
    expect(liste[12]!.sauter!({ ...c, delegue: true })).toBe(true);
    expect(liste[12]!.clics!(c)).toEqual(['tech-nouveau', 'porte-conception', `projet-${c.piece!.type}`]);
    expect(liste.some((e) => e.texte(c).includes('A (on fonce)'))).toBe(false);
    for (const e of liste) {
      const t = e.texte(c);
      expect(t).not.toMatch(/undefined|null|NaN|\{|\}/);
      expect(t.length).toBeGreaterThan(20);
    }
    expect(liste[1]!.texte(c)).toContain('choisir ton pilote');
    expect(liste[1]!.texte(c)).toContain('étudié à fond');
    expect(c.piece?.type).toBe('aileron_avant');
    expect(liste[6]!.texte(c)).toContain(c.dt);
    expect(liste.at(-2)!.texte(c)).toContain('Recherche et avenir');
    // D-314 : le président rappelle son plan (Audy : 8e fin 2029, 4e fin 2032, 3e ou mieux fin 2035), sur l'écran Direction.
    expect(liste.at(-1)!.ecran).toBe('direction');
    expect(liste.at(-1)!.texte(c)).toContain('8e à la fin de 2029, 4e fin 2032, et fin 2035, 3e ou mieux');
    expect(liste.at(-1)!.texte(c)).toContain('Bonne saison');
  });

  it('sans baquet à pourvoir : l’accueil, puis directement le directeur technique (D-313)', () => {
    const { m } = partie(false);
    const { c, liste } = etapes(m);
    expect(c.baquet).toBeUndefined();
    expect(liste).toHaveLength(12);
    expect(liste.map((e) => e.ecran ?? '-')).toEqual(['tableau', '-', 'technique', 'technique', '-', 'technique', '-', '-', '-', '-', 'technique', 'direction']);
    expect(liste.filter((e) => e.attendre).map((e) => e.attendre)).toEqual(['semaine', 'fabrication', 'projet']);
  });

  it('D-313 : le déroulé tient dans le moteur (budget après la 1re semaine, réserve d’aileron avant, projet ou délégation)', () => {
    for (const delegue of [false, true]) {
      const { m, moteur } = partie();
      const tp = teamPrincipal(m, 'eq_audi')!.id;
      const cmd = (type: string, parametres: Record<string, unknown>) => moteur.commandes.executer(m, { type, auteur: tp, source: 'exterieur', parametres });
      expect(cmd('joueur.deleguer', { ecurie: 'eq_audi', domaine: 'recherche', actif: delegue }).ok).toBe(true);
      const aileron = () => versions(m, 'eq_audi', 'aileron_avant').at(-1)!;
      // Semaine 1 : budget pas encore fixé, la fabrication est refusée (d'où le « Continuer » demandé par la visite).
      expect(cmd('fabrication.lancer', { ecurie: 'eq_audi', piece: aileron().id, quantite: 2, approche: 'normale' }).ok).toBe(false);
      moteur.avancerUneSemaine(m);
      expect(aileron().stock).toBe(1); // une seule rechange pour les deux voitures (D-238)
      expect(cmd('fabrication.lancer', { ecurie: 'eq_audi', piece: aileron().id, quantite: 2, approche: 'normale' }).ok).toBe(true);
      const nb = projets(m, 'eq_audi').filter((p) => p.type === 'aileron_avant').length;
      // Délégué : le directeur technique a lancé ses projets, dont l'aileron avant ; sinon, aucun : le joueur lance le premier.
      expect(nb).toBe(delegue ? 1 : 0);
      expect(contexteVisite(m).delegue).toBe(delegue);
    }
  });

  it('offre envoyée : la fin de la visite la cite ; la bulle vient à la première réponse, une seule', () => {
    const { m, moteur } = partie();
    expect(offresBaquet(m)).toHaveLength(0);
    expect(offrir(m, moteur, 'per_okon').ok).toBe(true);
    expect(offresBaquet(m)).toHaveLength(1);
    // D-331 : l'agent répond tout de suite (ici, offre insultante : rupture) ; la fin de la visite ne promet plus de réponse à venir.
    const o = offresBaquet(m)[0]! as OffreMarche;
    expect(o.statut).toBe('refusee');
    expect(reponseBaquet(m)).not.toBeNull();
    let { c, liste } = etapes(m);
    expect(c.baquet?.offre).toContain('Okon');
    expect(liste.at(-1)!.texte(c)).not.toContain('Okon répond');
    // Réponse remise à la semaine prochaine (autres offres en cours) : la fin de la visite l'annonce, pas de bulle avant la réponse.
    o.statut = 'en_attente';
    ({ c, liste } = etapes(m));
    expect(liste.at(-1)!.texte(c)).toContain('Okon répond');
    expect(reponseBaquet(m)).toBeNull();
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
