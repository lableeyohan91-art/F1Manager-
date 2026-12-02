/**
 * D-253 — carte « Moteurs » de l'onglet Technique : niveau des motoristes de la grille et, pendant la préparation d'une réforme moteur,
 * le choix de l'effort de l'usine (commande commune `moteur.preparation`). Affichage et commande seulement.
 */
import { useState } from 'preact/hooks';
import { etatPreparationMoteur, motoristeDeUsine, reformeMoteurAnnoncee, table, TABLES, type Motoriste } from '../../engine';
import { REFORME_MOTEUR, type EffortMoteur } from '../../engine/balance/monoplaces';
import { commander, ecurieJoueur, type Partie } from './partie';

const EFFORTS: [EffortMoteur, string, string][] = [
  ['aucun', 'Aucun', 'Rien de dépensé ; le nouveau moteur partira de la base commune, au hasard du pari technique.'],
  ['prudent', 'Prudent', 'Peu cher, petite avance.'],
  ['soutenu', 'Soutenu', 'Le bon compromis.'],
  ['maximal', 'Maximal', `La plus grande avance, mais le programme peut mal tourner (jusqu'à ${Math.round(REFORME_MOTEUR.echecMaximal * 100)} % de risque de perdre la moitié de l'avance).`],
];

export function CarteMoteurs({ partie }: { partie: Partie }) {
  const m = partie.monde, e = ecurieJoueur(m)!;
  const [, setV] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);
  const mots = (Object.values(table(m, TABLES.motoristes)) as unknown as Motoriste[]).sort((a, b) => b.niveau - a.niveau);
  const notre = table(m, TABLES.motoristes)[e.motoriste] as unknown as Motoriste | undefined;
  const reforme = reformeMoteurAnnoncee(m);
  const prep = etatPreparationMoteur(m, e.id);
  const usine = !!motoristeDeUsine(m, e.id);
  const choisir = (x: EffortMoteur) => { const r = commander(partie, 'moteur.preparation', { ecurie: e.id, effort: x }); setMsg(r.ok ? null : `Impossible : ${(r as { motif: string }).motif}`); setV((v) => v + 1); };
  return (
    <div class="carte">
      <h3>Moteurs</h3>
      <ul class="liste-faits">
        {mots.map((x, i) => <li key={x.id} class={`ligne-rang ${x.id === e.motoriste ? 'fort' : ''}`}><span>{i + 1}. {x.nom}{x.id === e.motoriste ? (usine ? ' (notre usine)' : ' (notre fournisseur)') : ''}</span><span class="num">{x.niveau.toFixed(1).replace('.', ',')}</span></li>)}
      </ul>
      <p class="muted petit">Un point de niveau ≈ 0,6 % de puissance. Entre deux réformes, un motoriste en retard rattrape peu à peu le meilleur (ADUO, rattrapage).</p>
      {reforme && (
        <>
          <h4>Réforme moteur de {reforme.debut}</h4>
          <p class="petit">À son entrée en vigueur, les cartes sont rebattues : chaque motoriste repart d'une base commune, plus l'avance de sa préparation, plus le hasard du pari technique.</p>
          {prep ? (
            <>
              <p class="petit">Préparation de {notre?.nom} : <strong>{prep.points.toFixed(2).replace('.', ',')} point{prep.points >= 2 ? 's' : ''} d'avance</strong> accumulé{prep.points >= 2 ? 's' : ''}{prep.risqueEchec > 0 ? ` · risque d'échec du programme ${Math.round(prep.risqueEchec * 100)} %` : ''}. Payé hors plafond.</p>
              <ul class="cc-liste sans-points">
                {EFFORTS.map(([x, lib, aide]) => (
                  <li key={x} class={prep.effort === x ? 'actif' : ''} onClick={() => choisir(x)} role="button">
                    <strong>{lib}</strong>
                    <span class="eff cout">{REFORME_MOTEUR.efforts[x].coutMEUR} M€/an</span>
                    <span class="eff bon">+{REFORME_MOTEUR.efforts[x].gainParAn.toLocaleString('fr-FR')} pt/an</span>
                    <small class="muted">{aide}</small>
                  </li>
                ))}
              </ul>
              {!prep.choisi && <p class="alerte petit">Aucun effort choisi pour l'instant : sans décision, rien n'est préparé.</p>}
              {msg && <p class="alerte petit">{msg}</p>}
            </>
          ) : <p class="muted petit">Nous sommes client : notre moteur dépendra de la préparation de {notre?.nom ?? 'notre fournisseur'}.</p>}
        </>
      )}
    </div>
  );
}
