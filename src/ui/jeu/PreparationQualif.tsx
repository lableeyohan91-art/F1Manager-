/**
 * D-243 (porteur, 01/12 : « pareil qu'avant la course, un écran de préparation de la qualif : nos attentes, où on se situe sur ce
 * circuit, la météo annoncée, les caractéristiques du circuit ; une vue de la voiture de chaque pilote, son équipement, l'usure des
 * pièces ») — page à onglets affichée avant le départ de la Q1. Affichage seulement : rien n'est calculé ici qui ne vienne du moteur.
 * - Attentes : rang estimé de nos deux voitures sur ce circuit (même estimation que l'écran Garage), ce qu'il faut pour passer en Q2
 *   et en Q3, objectif du sponsor titre ;
 * - Voitures : pour chaque pilote, les six pièces montées sur sa voiture (version, niveau estimé, pièce abîmée), les rechanges en
 *   réserve et la fiabilité ;
 * - Circuit et météo : la fiche du circuit et la météo attendue (climat du mois) et la piste au départ.
 * D-245 : usure du moteur, de l'électrique et de la boîte (jauges, quota, changement) dans l'onglet Voitures.
 */
import { useMemo, useState } from 'preact/hooks';
import { apercuGrandPrix, ecuriesActives, fiabiliteVoiture, indiceSurCircuit, moisDeSemaine, motHumidite, numeroVoiture, objectifsGP, piecesInstallees, table, TABLES, voitureDe, type Circuit, type GrandPrix, type PieceVoiture } from '../../engine';
import { EFFICACITE_REFERENCE, PIECES, TYPES_PIECES, type TypePiece } from '../../engine/balance/monoplaces';
import { QUALIFS } from '../../engine/balance/course';
import { Portrait } from './Portrait';
import { commander, ecurieJoueur, nomCircuit, personne, type Partie } from './partie';
import { BlocMecanique } from './Mecanique';
import { FicheCircuitCourse, ObjectifSponsor } from './CourseDirect';
import { couleurRang } from './Garage';

type OngletQualif = 'attentes' | 'voitures' | 'circuit';
/** Niveau affiché d'une pièce (efficacité × 10 : 100 = voiture de référence), comme l'écran Garage. */
const niveau = (eff: number) => Math.round((eff / EFFICACITE_REFERENCE) * 100);
const couleurNiveau = (n: number) => (n >= 100 ? 'var(--bon)' : n >= 85 ? 'var(--moyen)' : 'var(--mauvais)');
const NOTE_MAX_FIABILITE = 20;

export function PreparationQualif({ partie, gpId, nosPilotes, humiditeDepart, commencer, simuler }: {
  partie: Partie; gpId: string; nosPilotes: string[]; humiditeDepart: number; commencer: () => void;
  /** D-244 : qualifications calculées d'un coup (le stratège gère), puis grille de départ. */
  simuler: () => void;
}) {
  const m = partie.monde, e = ecurieJoueur(m)!;
  const gp = table(m, TABLES.grandsPrix)[gpId] as unknown as GrandPrix;
  const c = table(m, TABLES.circuits)[gp.circuit] as unknown as Circuit;
  const mois = moisDeSemaine(gp.semaine);
  const [onglet, setOnglet] = useState<OngletQualif>('attentes');
  const couleur = e.livree?.principale ?? '#888';
  const court = (id: string) => personne(m, id)?.nom ?? id;
  // Rang estimé de chaque voiture (deux par écurie) sur ce circuit, du plus rapide au plus lent.
  const rangs = useMemo(() => {
    const l = ecuriesActives(m).flatMap((x) => [1, 2].map((v) => ({ ecurie: x.id, voiture: v, indice: indiceSurCircuit(m, x, c, mois, v) })));
    return l.sort((a, b) => b.indice - a.indice);
  }, [gpId]);
  const nbVoitures = rangs.length;
  const rangDe = (id: string) => { const n = numeroVoiture(m, e.id, id); return rangs.findIndex((r) => r.ecurie === e.id && r.voiture === n) + 1; };
  const coupeQ1 = nbVoitures - Math.floor((nbVoitures - QUALIFS.q3) / 2); // dernière place qualifiée pour la Q2
  const phase = (r: number) => (r <= QUALIFS.q3 ? 'Q3 attendue' : r <= coupeQ1 ? 'Q2 attendue' : 'élimination en Q1 probable');
  // Fiche du circuit : tours et tour de référence (aperçu de la course au tour 0, calculé une fois).
  const a = useMemo(() => apercuGrandPrix(m, gpId, 0), [gpId]);
  const v = voitureDe(m, e.id);
  const parc = (Object.values(table(m, TABLES.pieces)) as unknown as PieceVoiture[]).filter((q) => q.ecurie === e.id);
  return (
    <div class="course-ecran prep-ecran">
      <header class="prep-haut">
        <div class="prep-titre"><small>Manche {gp.manche}</small><strong>// Préparation qualifications</strong><span>{nomCircuit(m, gp.circuit)}</span></div>
        <nav class="prep-onglets">
          {([['attentes', 'Attentes'], ['voitures', 'Voitures et pièces'], ['circuit', 'Circuit et météo']] as const).map(([k, l]) => (
            <button key={k} class={`btn ${onglet === k ? 'actif' : ''}`} onClick={() => setOnglet(k)}>{l}</button>
          ))}
        </nav>
        <div class="prep-boutons">
          <button class="btn" onClick={simuler} title="Les qualifications sont calculées d'un coup ; le stratège gère les sorties">Simuler les qualifications ⏭</button>
          <button class="btn principal prep-commencer" onClick={commencer}>Jouer les qualifications ▸</button>
        </div>
      </header>

      {onglet === 'attentes' && (
        <div class="prep-corps prep-qualif">
          <div class="prep-voitures">
            {nosPilotes.map((id) => {
              const r = rangDe(id), p = personne(m, id);
              return (
                <section key={id} class="prep-voiture" style={{ '--ecurie': couleur } as Record<string, string>}>
                  <div class="prep-pilote">
                    <Portrait p={p} couleur={couleur} taille={52} />
                    <div><small>Voiture {numeroVoiture(m, e.id, id)}</small><strong>{p ? `${p.prenom} ${p.nom}` : id}</strong></div>
                    <div class="prep-place"><small>Rang estimé</small><strong style={{ color: couleurRang(r, nbVoitures) }}>{r ? `${r}e` : '—'}</strong></div>
                  </div>
                  <p>{r ? <><strong>{phase(r)}</strong> d'après le rythme de la voiture ici.</> : '—'}</p>
                </section>
              );
            })}
          </div>
          <section class="prep-bloc">
            <h4>Où on se situe sur ce circuit</h4>
            <ol class="prep-hierarchie">
              {rangs.map((r, i) => {
                const ec = table(m, TABLES.ecuries)[r.ecurie] as unknown as { nomCourt: string } | undefined;
                return <li key={`${r.ecurie}-${r.voiture}`} class={r.ecurie === e.id ? 'nous' : ''}>{i + 1}. {ec?.nomCourt ?? r.ecurie} <span class="muted">voiture {r.voiture}</span>{i + 1 === QUALIFS.q3 ? <em> — limite Q3</em> : i + 1 === coupeQ1 ? <em> — limite Q2</em> : null}</li>;
              })}
            </ol>
            <p class="muted petit">Estimation de l'équipe à partir des temps au tour observés : la pluie, le trafic et la forme du jour peuvent tout changer. Les {nbVoitures - coupeQ1} dernières voitures sont éliminées en Q1, puis {coupeQ1 - QUALIFS.q3} en Q2.</p>
          </section>
          {objectifsGP(m, e.id).some((o) => o.gp === gpId) && <section class="prep-bloc"><ObjectifSponsor partie={partie} gpId={gpId} /></section>}
        </div>
      )}

      {onglet === 'voitures' && (
        <div class="prep-corps prep-qualif">
          <div class="prep-voitures">
            {nosPilotes.map((id) => {
              const n = numeroVoiture(m, e.id, id), p = personne(m, id);
              const montees = piecesInstallees(m, e.id, n);
              const fiab = fiabiliteVoiture(m, e, v.fiabilite, n);
              return (
                <section key={id} class="prep-voiture" style={{ '--ecurie': couleur } as Record<string, string>}>
                  <div class="prep-pilote">
                    <Portrait p={p} couleur={couleur} taille={44} />
                    <div><small>Voiture {n}</small><strong>{court(id)}</strong></div>
                    <div class="prep-place"><small>Fiabilité</small><strong>{Math.round((100 * fiab) / NOTE_MAX_FIABILITE)} %</strong></div>
                  </div>
                  <table class="prep-pieces">
                    <thead><tr><th>Pièce</th><th>Version</th><th>Niveau</th><th>Rechanges</th><th>État</th></tr></thead>
                    <tbody>
                      {(TYPES_PIECES as readonly TypePiece[]).map((t) => {
                        const x = montees.find((q) => q.type === t);
                        if (!x) return <tr key={t}><td>{PIECES[t].libelle}</td><td colSpan={4} class="muted">—</td></tr>;
                        const nv = niveau(x.estimee ?? x.efficacite);
                        const abimee = x.abimeeSur?.includes(n);
                        // Une casse n'est remplacée que par un exemplaire de la même version ; les autres versions se montent à la main.
                        const rechanges = x.stock ?? 0;
                        const autres = parc.filter((q) => q.type === t && q.id !== x.id).reduce((k, q) => k + (q.stock ?? 0), 0);
                        return (
                          <tr key={t}>
                            <td>{PIECES[t].libelle}</td><td>v{x.version}</td>
                            <td style={{ color: couleurNiveau(nv) }}>{nv}</td>
                            <td class={rechanges ? '' : 'alerte'}>{rechanges}{autres ? <span class="muted"> (+{autres} autre version)</span> : null}</td>
                            <td class={abimee ? 'alerte' : ''}>{/* Audit final : « fragile » est un défaut caché (révélé en course), jamais montré ici. */}{abimee ? 'abîmée (réparée en urgence)' : 'bon'}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  <BlocMecanique partie={partie} voiture={n} />
                </section>
              );
            })}
          </div>
          <p class="muted petit">Niveau : 100 = voiture de référence (estimation de vos ingénieurs). Rechanges : exemplaires de la version montée gardés en réserve ; à 0, une casse en course n'a pas de remplacement (la pièce est réparée en urgence, moins performante). Les exemplaires d'autres versions se montent depuis l'onglet Fabrication.</p>
        </div>
      )}

      {onglet === 'circuit' && (
        <div class="prep-corps prep-qualif">
          {a && <section class="prep-bloc"><FicheCircuitCourse partie={partie} gp={gp} a={a} /></section>}
          <section class="prep-bloc">
            <h4>Piste au départ de la Q1</h4>
            <p><strong>{motHumidite(humiditeDepart)}</strong>. La météo peut changer pendant la séance : surveillez l'eau sur la piste.</p>
          </section>
        </div>
      )}
    </div>
  );
}
