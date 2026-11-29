/**
 * Phase 10 — parcours complet du joueur dans un vrai navigateur, sur un téléphone simulé (Playwright) :
 * nouvelle partie, prise de fonction, avancer, ouvrir chaque écran, une fiche, sauvegarder, recharger la page, reprendre.
 * Usage : npm run build && npx vite preview --port 4173 & node tools/parcours-joueur.mjs [dossier des captures]
 * Échoue (code 1) si une étape manque ou si la console du navigateur affiche une erreur.
 */
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';

// Playwright est installé hors du projet (outil de test, pas une dépendance du jeu) : chargé par require.
const { chromium, devices } = createRequire(import.meta.url)('playwright');

const URL_SITE = process.env.URL_SITE ?? 'http://localhost:4173/F1Manager-/';
const dossier = process.argv[2] ?? 'sorties/parcours-joueur';
mkdirSync(dossier, { recursive: true });

const navigateur = await chromium.launch();
const erreurs = [];
const etapes = [];
const ok = (x) => { etapes.push(`✔ ${x}`); console.log(`✔ ${x}`); };

async function parcours(nomAppareil, contexteOptions) {
  const ctx = await navigateur.newContext(contexteOptions);
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') erreurs.push(`[${nomAppareil}] ${m.text()}`); });
  page.on('pageerror', (e) => erreurs.push(`[${nomAppareil}] ${e.message}`));
  const allerA = async (ecran) => {
    const bouton = page.locator('.jeu-nav button', { hasText: ecran });
    if (!(await bouton.isVisible())) await page.locator('.jeu-nav button.plus').click(); // téléphone : écrans secondaires derrière « Plus »
    await bouton.click();
  };
  // Habillage : les dépêches des médias s'affichent après une simulation ; le parcours les fait défiler dès qu'elles gênent.
  await page.addLocatorHandler(page.locator('.depeches'), async () => {
    for (let i = 0; i < 5 && await page.locator('.depeches').isVisible(); i++) await page.locator('.depeches .btn.principal').click();
  });
  const capture = (n) => page.screenshot({ path: `${dossier}/${nomAppareil}-${n}.png`, fullPage: false });

  // D-214 : nouvelle partie en 4 étapes (manager, départ, écurie, voiture), puis emplacement de sauvegarde.
  const creerPartie = async (prenom, nomM, depart, { emplacement, captures = false } = {}) => {
    await page.getByRole('button', { name: 'Nouvelle partie' }).click();
    await page.getByRole('heading', { name: 'Nom', exact: true }).waitFor({ timeout: 60_000 });
    await page.getByLabel('Prénom').fill(prenom);
    await page.getByLabel('Nom', { exact: true }).fill(nomM);
    await page.getByRole('button', { name: 'Suivant ▸' }).click();
    await page.locator('.carte-choix')[depart]().click();
    if (captures) await capture('02-choix');
    await page.getByRole('button', { name: 'Suivant ▸' }).click();
    await page.getByLabel('Nom de l’écurie').fill(`${nomM} Racing`);
    await page.getByRole('button', { name: 'Suivant ▸' }).click();
    await page.getByRole('button', { name: 'Style suivant' }).click();
    if (captures) await capture('02b-voiture');
    await page.getByRole('button', { name: 'Suivant ▸' }).click();
    if (emplacement !== undefined) await page.locator('.emplacement').nth(emplacement).getByRole('button').click();
    await page.getByRole('button', { name: 'Commencer la partie' }).click();
  };

  await page.goto(URL_SITE);
  await page.getByRole('heading', { name: 'APEX Manager' }).waitFor();
  await page.getByText('Options avancées').click();
  await page.locator('input.num').first().fill('42');
  await capture('01-accueil');
  await creerPartie('Camille', 'Essai', 'last', { captures: true });
  ok(`${nomAppareil} : monde préparé, partie créée en 4 étapes`);
  await page.getByText('Décisions en attente').waitFor();
  ok(`${nomAppareil} : prise de fonction`);
  await capture('03-tableau');

  // Avancer : une semaine, puis jusqu'à une décision (plusieurs fois).
  const dateAvant = await page.locator('.jeu-titre .muted').textContent();
  await page.getByRole('button', { name: '+1 sem.' }).click();
  await page.waitForFunction((d) => document.querySelector('.jeu-titre .muted')?.textContent !== d, dateAvant);
  ok(`${nomAppareil} : une semaine simulée`);
  // Phase 11c : le marché des sponsors de janvier a fait des offres à l'écurie du joueur (domaine commercial non délégué).
  await allerA('Finances');
  await page.getByText('Sponsors sous contrat').first().waitFor();
  const signer = page.getByRole('button', { name: 'Signer ce contrat' });
  if (await signer.count()) {
    await capture('04b-offre-sponsor');
    await signer.last().click();
    await page.getByText(/Contrat signé avec/).waitFor();
    ok(`${nomAppareil} : offre de sponsor signée (${await signer.count()} variante(s) encore proposée(s) par d'autres offres)`);
  } else ok(`${nomAppareil} : écran des sponsors (aucune offre en attente)`);
  await allerA('Accueil');
  for (let i = 0; i < 3; i++) {
    await page.getByRole('button', { name: 'Continuer ▸' }).click();
    await page.waitForFunction(() => !document.querySelector('.jeu-bandeau.calcul'), null, { timeout: 120_000 });
  }
  ok(`${nomAppareil} : avance jusqu’aux décisions (${await page.locator('.jeu-titre .muted').textContent()})`);
  await capture('04-tableau-apres');

  for (const [ecran, texte] of [['Actualités', 'À la une'], ['Archives', 'Records'], ['Équipe', 'Effectif de'], ['Marché', 'Cibles possibles'], ['Technique', 'Savoir technique'], ['Finances', 'Budget de développement'], ['Championnat', 'Constructeurs'], ['Circuits', 'Hors calendrier'], ['Direction', 'Délégations'], ['Réglages', 'Mesure des performances']]) {
    await allerA(ecran);
    await page.getByText(texte).first().waitFor();
    await capture(`05-${ecran.normalize('NFD').replace(/[^a-zA-Z]/g, '').toLowerCase()}`);
  }
  ok(`${nomAppareil} : les 10 écrans s’ouvrent`);

  // Phase 11b : fiche d'un circuit du calendrier et d'un circuit hors calendrier (blocs A à E).
  await allerA('Circuits');
  await page.locator('button.lien').first().click();
  await page.getByText('A. Présentation').waitFor();
  await page.locator('svg.carte-circuit').waitFor();
  for (const bloc of ['B. Exigences techniques', 'C. Conditions', 'D. Historique', 'Stratégie et incidents', 'E. Préparation du week-end']) await page.getByText(bloc).waitFor();
  await page.getByText('C. Conditions').click();
  await page.getByText('D. Historique').click();
  await capture('05b-fiche-circuit');
  await page.getByRole('button', { name: '← Tous les circuits' }).click();
  await page.locator('button.lien').last().click();
  await page.getByText('A. Présentation').waitFor();
  await capture('05c-fiche-circuit-hors-calendrier');
  ok(`${nomAppareil} : fiches circuits (calendrier et hors calendrier, blocs A à E)`);

  // Fiche d'un pilote de l'équipe, et une action (soutien).
  await allerA('Équipe');
  await page.locator('.liste-personnes:not(.liste-fins) li', { hasText: 'Pilote titulaire' }).first().click();
  await page.getByText('Compétences').waitFor();
  await page.getByRole('button', { name: 'Soutenir' }).click();
  await page.getByText('Soutien exprimé.').waitFor();
  await capture('06-fiche-pilote');
  ok(`${nomAppareil} : fiche pilote et action (soutien)`);

  // Délégation : reprendre la main sur le personnel, puis la rendre.
  await allerA('Direction');
  const etiquette = page.locator('label.interrupteur', { hasText: 'Recrutements, prolongations' });
  const avant = await etiquette.locator('input').isChecked();
  await etiquette.click();
  await page.waitForFunction((a) => document.querySelectorAll('label.interrupteur input')[1]?.checked !== a, avant);
  await etiquette.click();
  ok(`${nomAppareil} : délégation modifiée`);

  // Sauvegarde, rechargement, reprise.
  await allerA('Réglages');
  await page.getByRole('button', { name: 'Sauvegarder' }).click();
  await page.getByText('Partie sauvegardée').waitFor({ timeout: 30_000 });
  const date = await page.locator('.jeu-titre .muted').textContent();
  await page.reload();
  await page.getByRole('button', { name: /^Continuer \(/ }).click(); // D-214 : « Continuer » reprend la dernière partie sauvegardée
  await page.getByText('Décisions en attente').waitFor({ timeout: 30_000 });
  const dateReprise = await page.locator('.jeu-titre .muted').textContent();
  if (dateReprise !== date) throw new Error(`Reprise à une autre date : ${dateReprise} au lieu de ${date}`);
  ok(`${nomAppareil} : sauvegarde puis reprise (${date})`);

  // Mesure des performances (D-110).
  await allerA('Réglages');
  await page.getByRole('button', { name: '8 semaines' }).click();
  await page.getByText(/semaines en/).waitFor({ timeout: 60_000 });
  ok(`${nomAppareil} : mesure — ${await page.locator('p.num.petit').textContent()}`);
  await capture('07-mesure');

  // Aucun défilement horizontal de la page.
  const deborde = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  if (deborde) throw new Error(`${nomAppareil} : la page déborde horizontalement`);
  ok(`${nomAppareil} : pas de débordement horizontal`);

  // Audit de la phase 10 : import d'une sauvegarde téléchargée (vérifiée, puis confirmation).
  await allerA('Réglages');
  const [telechargement] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Télécharger la sauvegarde' }).click()]);
  await page.getByLabel('Fichier de sauvegarde').setInputFiles(await telechargement.path());
  await page.getByText('Partie trouvée').waitFor();
  await page.getByRole('button', { name: 'Remplacer la partie en cours' }).click();
  await page.getByText('Partie importée').waitFor();
  ok(`${nomAppareil} : import d’une sauvegarde téléchargée`);

  // D-214 : nouvelle partie alors que des parties existent : emplacement libre par défaut, remplacement seulement après confirmation.
  await allerA('Réglages');
  await page.getByRole('button', { name: 'Sauvegarder' }).click();
  await page.getByText('Partie sauvegardée').waitFor({ timeout: 30_000 });
  await page.getByRole('button', { name: 'Quitter vers l’accueil' }).click();
  // D-214 : un emplacement occupé n'est remplacé qu'après confirmation ; un emplacement libre est proposé par défaut.
  await creerPartie('Deuxième', 'Partie', 'first', { emplacement: 0 });
  await page.getByText('contient déjà une partie').waitFor();
  await page.getByRole('button', { name: 'Annuler' }).click();
  if (await page.getByText('contient déjà une partie').isVisible()) throw new Error('la confirmation ne s’est pas fermée');
  await page.locator('.emplacement').nth(1).getByRole('button').click();
  await page.getByRole('button', { name: 'Commencer la partie' }).click();
  await page.getByText('Décisions en attente').waitFor({ timeout: 30_000 });
  ok(`${nomAppareil} : nouvelle partie dans un autre emplacement (remplacement annulé)`);
  await allerA('Réglages');
  await page.getByRole('button', { name: 'Quitter vers l’accueil' }).click();
  await page.getByRole('button', { name: 'Charger une partie' }).click();
  if ((await page.locator('.emplacement:not(.libre)').count()) !== 2) throw new Error('deux emplacements occupés attendus');
  await page.locator('.emplacement').first().getByRole('button', { name: 'Charger' }).click();
  await page.getByText('Décisions en attente').waitFor({ timeout: 30_000 });
  ok(`${nomAppareil} : première partie rechargée depuis son emplacement`);

  // Audit de la phase 10 : sauvegarde principale corrompue → reprise par le secours ; les deux corrompues → message clair.
  const corrompre = (cles) => page.evaluate((cles) => new Promise((ok, ko) => {
    const req = indexedDB.open('f1manager', 1);
    req.onsuccess = () => { const tx = req.result.transaction('sauvegardes', 'readwrite'); for (const k of cles) tx.objectStore('sauvegardes').put(new Blob(['corrompu']), k); tx.oncomplete = () => ok(true); tx.onerror = () => ko(tx.error); };
    req.onerror = () => ko(req.error);
  }), cles);
  const chargerPremier = async () => { await page.getByRole('button', { name: 'Charger une partie' }).click(); await page.locator('.emplacement').first().getByRole('button', { name: 'Charger' }).click(); };
  await corrompre(['partie-1']);
  await page.reload();
  await chargerPremier();
  await page.getByText('Partie récupérée depuis la sauvegarde de secours').waitFor({ timeout: 30_000 });
  ok(`${nomAppareil} : principale corrompue, partie récupérée par le secours`);
  await corrompre(['partie-1', 'partie-1::secours']);
  await page.reload();
  await chargerPremier();
  await page.getByText('Sauvegardes illisibles').waitFor();
  ok(`${nomAppareil} : principale et secours corrompues, refus expliqué`);
  await page.getByRole('button', { name: 'Retour' }).click();
  await page.getByRole('button', { name: 'Nouvelle partie' }).waitFor();

  await ctx.close();
}

try {
  // D-177 : jeu exclusivement en paysage (téléphone tenu en paysage).
  await parcours('telephone', { ...devices['iPhone 13 landscape'] });
  await parcours('ordinateur', { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
} catch (e) {
  erreurs.push(String(e));
}
await navigateur.close();
if (erreurs.length) {
  console.error('ÉCHEC :\n' + erreurs.join('\n'));
  process.exit(1);
}
console.log(`Parcours réussi (${etapes.length} étapes).`);
