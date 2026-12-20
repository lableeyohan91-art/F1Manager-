/**
 * D-253 / D-254 — carte « Moteurs » de l'onglet Technique : niveau et prix des motoristes ; prochaine génération (rumeur, annonce) ;
 * pendant la préparation, l'effort de l'usine (`moteur.preparation`) ou le choix du fournisseur d'une cliente (`moteur.fournisseur`).
 * Affichage et commandes seulement.
 */
import { useState } from 'preact/hooks';
import { conseilMoteur, etatPreparationMoteur, generationAnnoncee, motoristeDeUsine, offresMoteur, pointFort, prixMoteur, prochaineGeneration, profilMoteur, table, TABLES, type Motoriste } from '../../engine';
import { AXES_MOTEUR, GENERATIONS_MOTEUR as G, LIBELLES_AXES_MOTEUR, type AxeMoteur, type EffortMoteur } from '../../engine/balance/monoplaces';
import { commander, ecurieJoueur, type Partie } from './partie';

const EFFORTS: [EffortMoteur, string, string][] = [
  ['aucun', 'Aucun', 'Rien de dépensé ; le nouveau moteur partira de la base commune, au hasard du pari technique.'],
  ['prudent', 'Prudent', 'Peu cher, petite avance.'],
  ['soutenu', 'Soutenu', 'Le bon compromis.'],
  ['maximal', 'Maximal', `La plus grande avance, mais le programme peut mal tourner (jusqu'à ${Math.round(G.echecMaximal * 100)} % de risque de perdre la moitié de l'avance).`],
];
const v1 = (x: number) => x.toFixed(1).replace('.', ',');
const sgn = (x: number) => `${x >= 0 ? '+' : '−'}${Math.abs(x).toFixed(1).replace('.', ',')}`;
const AIDE_AXE: Record<AxeMoteur, string> = { puissance: 'vitesse de pointe (longues lignes droites)', reprise: 'sortie des virages lents (circuits sinueux)', energie: 'recharge de la batterie en course (duels)', sobriete: 'moins de carburant : voiture plus légère' };

export function CarteMoteurs({ partie }: { partie: Partie }) {
  const m = partie.monde, e = ecurieJoueur(m)!;
  const [, setV] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);
  const mots = (Object.values(table(m, TABLES.motoristes)) as unknown as Motoriste[]).sort((a, b) => b.niveau - a.niveau);
  const usine = !!motoristeDeUsine(m, e.id);
  const proch = prochaineGeneration(m), gen = generationAnnoncee(m);
  const prep = etatPreparationMoteur(m, e.id);
  const offres = !usine ? offresMoteur(m, e.id) : [];
  const conseil = conseilMoteur(m, e.id); // D-344 : ce que choisirait votre directeur technique
  const signe = gen && e.motoristeFutur?.generation === gen.id ? (table(m, TABLES.motoristes)[e.motoristeFutur.motoriste] as unknown as Motoriste | undefined) : undefined;
  const faire = (type: string, p: Record<string, unknown>) => { const r = commander(partie, type, { ecurie: e.id, ...p }); setMsg(r.ok ? null : `Impossible : ${(r as { motif: string }).motif}`); setV((x) => x + 1); };
  return (
    <div class="carte">
      <h3>Moteurs</h3>
      <ul class="liste-faits">
        {mots.map((x, i) => { const pr = profilMoteur(m, x); return <li key={x.id} class={`ligne-rang ${x.id === e.motoriste ? 'fort' : ''}`} title={AXES_MOTEUR.map((a) => `${LIBELLES_AXES_MOTEUR[a]} ${sgn(pr[a])}`).join(' · ')}><span>{i + 1}. {x.nom}{x.id === e.motoriste ? (usine ? ' (notre usine)' : ' (notre fournisseur)') : ''} <small class="muted">· point fort : {LIBELLES_AXES_MOTEUR[pointFort(pr)].toLowerCase()}</small></span><span class="num">{v1(x.niveau)} · {v1(prixMoteur(x))} M€</span></li>; })}
      </ul>
      <p class="muted petit">Profil de notre moteur : {AXES_MOTEUR.map((a) => `${LIBELLES_AXES_MOTEUR[a]} ${sgn(profilMoteur(m, table(m, TABLES.motoristes)[e.motoriste] as unknown as Motoriste)[a])}`).join(' · ')} (points autour du niveau ; chaque circuit les pèse différemment).</p>
      <p class="muted petit">Niveau (1 point ≈ 0,6 % de puissance) · prix du moteur pour une cliente, par saison (hors plafond). Entre deux générations, un motoriste en retard rattrape peu à peu le meilleur.</p>
      {proch && proch.statut === 'rumeur' && <p class="petit">Rumeur : une nouvelle génération de moteurs se prépare pour {proch.annee - 1}–{proch.annee}.</p>}
      {gen && (
        <>
          <h4>Nouvelle génération de moteurs en {gen.annee}</h4>
          <p class="petit">À son arrivée, les cartes sont rebattues : chaque moteur neuf part d'une base commune, plus l'avance de sa préparation, plus le hasard du pari technique.</p>
          {prep && (
            <>
              <p class="petit">Préparation de {prep.motoriste.nom} : <strong>{prep.points.toFixed(2).replace('.', ',')} point{prep.points >= 2 ? 's' : ''} d'avance</strong>{prep.risqueEchec > 0 ? ` · risque d'échec ${Math.round(prep.risqueEchec * 100)} %` : ''}. Payé sur la trésorerie, hors plafond budgétaire (les motoristes ont leur propre budget) : la voiture n'y perd rien, mais la caisse si.</p>
              <ul class="cc-liste sans-points">
                {EFFORTS.map(([x, lib, aide]) => (
                  <li key={x} class={prep.effort === x ? 'actif' : ''} onClick={() => faire('moteur.preparation', { effort: x, ...(prep.orientation ? { orientation: prep.orientation } : {}) })} role="button">
                    <strong>{lib}</strong>{conseil.effort === x ? <small class="badge">conseillé</small> : null}
                    <span class="eff cout">{G.efforts[x].coutMEUR} M€/an</span>
                    <span class="eff bon">+{G.efforts[x].gainParAn.toLocaleString('fr-FR')} pt/an</span>
                    <small class="muted">{aide}</small>
                  </li>
                ))}
              </ul>
              <p class="petit">Point fort visé pour le nouveau moteur :</p>
              <div class="actions">{AXES_MOTEUR.map((a) => <button key={a} class={`btn petit ${prep.orientation === a ? 'actif' : ''}`} title={AIDE_AXE[a]} onClick={() => faire('moteur.preparation', { effort: prep.effort, orientation: a })}>{LIBELLES_AXES_MOTEUR[a]}</button>)}</div>
              {!prep.choisi && <p class="alerte petit">Aucun effort choisi : {G.delaiConseilJoueur} semaines après l'annonce, votre directeur technique choisira lui-même (conseil : {EFFORTS.find((x) => x[0] === conseil.effort)?.[1].toLowerCase() ?? 'prudent'}).</p>}
            </>
          )}
          {!usine && (signe ? <p class="petit">Contrat signé : moteurs <strong>{signe.nom}</strong> à partir de {gen.annee}{e.motoristeFutur?.obligatoire ? ' (fourniture obligatoire)' : ''}.</p> : (
            <>
              <p class="petit">Choisissez notre motoriste pour {gen.annee}. Sans décision {G.delaiConseilJoueur} semaines après l'ouverture des signatures (mi-mai {gen.annee - G.choixIAAvant}), votre directeur technique signera avec celui qu'il conseille. Les préparations sont secrètes : ce sont des rumeurs, parfois fausses.</p>
              <ul class="cc-liste sans-points">
                {offres.map((o) => (
                  <li key={o.motoriste.id} class={o.places <= 0 ? 'inactif' : ''} onClick={() => o.places > 0 && faire('moteur.fournisseur', { motoriste: o.motoriste.id })} role="button">
                    <strong>{o.motoriste.nom}{o.actuel ? ' (actuel)' : ''}</strong>{conseil.motoriste === o.motoriste.id ? <small class="badge">conseillé</small> : null}
                    <span class="eff">niveau {v1(o.motoriste.niveau)}</span>
                    <span class="eff bon">préparation ≈ {v1(o.rumeur)}</span>
                    <span class="eff cout">{v1(o.prixMEUR)} M€/an</span>
                    <small class="muted">{o.places > 0 ? `${o.places} place${o.places > 1 ? 's' : ''}` : 'complet'}</small>
                  </li>
                ))}
              </ul>
            </>
          ))}
          {msg && <p class="alerte petit">{msg}</p>}
        </>
      )}
    </div>
  );
}
