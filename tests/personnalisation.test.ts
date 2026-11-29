/**
 * D-214 — nom et livrée de l'écurie du joueur (fiche docs/systemes/fiche-menu-personnalisation.md).
 */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, deserialiser, executerCommandeJoueur, managerJoueur, serialiser, table, TABLES, VERSION_FORMAT, type Ecurie, type Livree } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const LIVREE: Livree = { principale: '#cc2222', secondaire: '#ffffff', ailerons: '#111111', motif: 'chevron', casque: '#ffcc00', numeros: [7, 17] };

function partie() {
  const monde = sc.creerMonde(11), moteur = sc.creerMoteur();
  const r = executerCommandeJoueur(moteur, monde, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: 'eq_audi', prenom: 'Alex', nom: 'Martin' } });
  expect(r.ok).toBe(true);
  const auteur = managerJoueur(monde)!.id;
  const perso = (parametres: Record<string, unknown>) => executerCommandeJoueur(moteur, monde, { type: 'ecurie.personnaliser', auteur, parametres: { ecurie: 'eq_audi', ...parametres } });
  return { monde, moteur, perso };
}
const ecurie = (m: ReturnType<typeof sc.creerMonde>, id: string) => table(m, TABLES.ecuries)[id] as unknown as Ecurie;

describe('D-214 — personnalisation de l’écurie', () => {
  it('les écuries de l’IA reçoivent leurs couleurs du fichier de données', () => {
    const m = sc.creerMonde(3);
    for (const e of Object.values(table(m, TABLES.ecuries)) as unknown as Ecurie[]) if (e.statut === 'active') expect(e.livree?.principale).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it('renommer l’écurie : nom, nom court, livrée et événement enregistrés', () => {
    const { monde, perso } = partie();
    const ancien = ecurie(monde, 'eq_audi').nom;
    expect(perso({ nom: 'Équipe Martin', nomCourt: 'Martin', livree: LIVREE }).ok).toBe(true);
    const e = ecurie(monde, 'eq_audi');
    expect(e.nom).toBe('Équipe Martin');
    expect(e.nomCourt).toBe('Martin');
    expect(e.livree).toEqual(LIVREE);
    const ev = Object.values(monde.evenements).find((x) => x.type === 'ecurie.renommee')!;
    expect(ev.contexte).toMatchObject({ ancienNom: ancien, nouveauNom: 'Équipe Martin' });
  });

  it('refus : nom trop court ou déjà pris, couleur invalide, numéros égaux ou hors bornes, autre écurie, autre auteur', () => {
    const { monde, moteur, perso } = partie();
    expect(perso({ nom: 'AB' }).ok).toBe(false);
    expect(perso({ nom: ecurie(monde, 'eq_ferrari').nom }).ok).toBe(false);
    expect(perso({ nomCourt: ecurie(monde, 'eq_ferrari').nomCourt }).ok).toBe(false);
    expect(perso({ nom: 'Valide', livree: { ...LIVREE, principale: 'rouge' } }).ok).toBe(false);
    expect(perso({ nom: 'Valide', livree: { ...LIVREE, numeros: [8, 8] } }).ok).toBe(false);
    expect(perso({ nom: 'Valide', livree: { ...LIVREE, numeros: [1, 8] } }).ok).toBe(false);
    expect(perso({ nom: 'Valide', livree: { ...LIVREE, motif: 'damier' } }).ok).toBe(false);
    expect(perso({}).ok).toBe(false);
    expect(executerCommandeJoueur(moteur, monde, { type: 'ecurie.personnaliser', auteur: managerJoueur(monde)!.id, parametres: { ecurie: 'eq_ferrari', nom: 'Autre nom' } }).ok).toBe(false);
    expect(executerCommandeJoueur(moteur, monde, { type: 'ecurie.personnaliser', auteur: 'quelqu_un', parametres: { ecurie: 'eq_audi', nom: 'Autre nom' } }).ok).toBe(false);
  });

  it('la livrée survit à la sauvegarde ; une sauvegarde au format 38 est migrée', () => {
    const { monde, perso } = partie();
    perso({ nom: 'Équipe Martin', livree: LIVREE });
    const relu = deserialiser(serialiser(monde));
    expect(ecurie(relu, 'eq_audi').livree).toEqual(LIVREE);
    expect(relu.versionFormat).toBe(VERSION_FORMAT);
    const ancien = serialiser(monde).replace(`"versionFormat":${VERSION_FORMAT}`, '"versionFormat":38');
    expect(deserialiser(ancien).versionFormat).toBe(VERSION_FORMAT);
  });

  it('la livrée n’a aucun effet sur la simulation (affichage seulement)', () => {
    const a = partie(), b = partie();
    b.perso({ nom: 'Équipe Martin', livree: LIVREE });
    a.moteur.avancer(a.monde, 20); b.moteur.avancer(b.monde, 20);
    const res = (m: ReturnType<typeof sc.creerMonde>) => (Object.values(table(m, TABLES.grandsPrix)) as unknown as { termine?: boolean; resultats?: unknown }[]).filter((g) => g.termine).map((g) => JSON.stringify(g.resultats));
    expect(res(b.monde)).toEqual(res(a.monde));
  });
});
