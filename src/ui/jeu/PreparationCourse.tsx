/**
 * D-235 (porteur, 01/12 : « avant d'arriver à la vue course, on doit avoir cette page où on peut tout avoir, comme dans F1 Manager ») —
 * page « Préparation course », entre les qualifications et le départ. Trois onglets :
 * - Préparation : une carte par pilote (place au départ, stratégie en frise, pneus et carburant, confiance, consignes), les trains de
 *   pneus restants et la règle des deux composés, l'objectif du sponsor et la consigne d'équipe ;
 * - Stratégie : l'éditeur de plans A à D en pleine page, pilote par pilote ;
 * - Week-end : le circuit, la météo attendue, le briefing du stratège.
 * L'écran ne calcule rien : tout vient du moteur (aperçu de la course au tour 0) et les choix passent par les commandes communes.
 */
import { ordF } from './libelles';
import { useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { CONSIGNES } from '../../engine/balance/course';
import { RESSOURCES } from '../../engine/balance/course';
import { resumeTrains, tableauPilote, usureConsignePneus, type ApercuCourse, type ConsignesCourse, type Personne } from '../../engine';
import { FrisePlan } from './StrategiePlans';
import { allureDe, type OngletCommandes } from './CommandesCourse';
import { Portrait } from './Portrait';

const LIB: Record<string, string> = { tendre: 'Tendres', moyen: 'Moyens', dur: 'Durs', intermediaire: 'Intermédiaires', pluie: 'Pluie' };
const LETTRE: Record<string, string> = { tendre: 'T', moyen: 'M', dur: 'D', intermediaire: 'I', pluie: 'P' };
const SECS = ['tendre', 'moyen', 'dur'] as const;
const LIB_CARBURANT: Record<string, string> = { agressive: 'Pousser', neutre: 'Équilibrer', conservatrice: 'Économiser' };
const LIB_BATTERIE: Record<string, string> = { deploiement: 'Déploiement', neutre: 'Neutre', agressive: 'Neutre', conservatrice: 'Recharge douce', recuperation: 'Récupération' };
const LIB_ATTAQUE: Record<string, string> = { forte: 'forte', moyenne: 'moyenne', basse: 'basse' };
const LIB_DEFENSE: Record<string, string> = { toujours: 'toujours défendre', neutre: 'neutre', rythme: 'rythme' };

export type OngletPrep = 'preparation' | 'strategie' | 'weekend';

/** Résumé d'un plan en mots : « 1 arrêt · Tendres 20 t. → Moyens 36 t. ». */
export function resumePlan(p: { composes: readonly string[]; relais: readonly number[] }): string {
  const n = p.composes.length - 1;
  return `${n} arrêt${n > 1 ? 's' : ''} · ${p.composes.map((c, i) => `${LIB[c] ?? c} ${p.relais[i]} t.`).join(' → ')}`;
}

/** Niveau d'une jauge 0–100 en mots. */
const motNiveau = (x: number) => (x >= 75 ? 'Élevée' : x >= 55 ? 'Bonne' : x >= 40 ? 'Moyenne' : x >= 25 ? 'Faible' : 'Très faible');

export function PreparationCourse({ a, titre, sousTitre, nosPilotes, consignesDe, personneDe, couleur, onglet, changerOnglet, ouvrirCommandes, commencer, simuler, strategie, weekend, sponsor, consigne, children }: {
  a: ApercuCourse; titre: string; sousTitre: string; nosPilotes: string[]; consignesDe: (id: string) => ConsignesCourse | undefined; personneDe: (id: string) => Personne | undefined; couleur: string;
  onglet: OngletPrep; changerOnglet: (o: OngletPrep) => void;
  ouvrirCommandes: (id: string, o: OngletCommandes) => void; commencer: () => void;
  /** D-244 : la course est calculée d'un coup avec les choix faits sur cette page. */
  simuler?: () => void;
  /** Éditeur de stratégie du pilote (fourni par l'écran de course : mêmes commandes). */
  strategie: (id: string) => ComponentChildren;
  weekend: ComponentChildren; sponsor: ComponentChildren; consigne: ComponentChildren;
  /** Fenêtres ouvertes par-dessus la page (commandes d'un pilote). */
  children?: ComponentChildren;
}) {
  const [pilote, setPilote] = useState(nosPilotes[0] ?? '');
  const court = (id: string) => personneDe(id)?.nom ?? id;
  return (
    <div class="course-ecran prep-ecran">
      <header class="prep-haut">
        <div class="prep-titre"><small>{sousTitre}</small><strong>// Préparation course</strong><span>{titre}</span></div>
        <nav class="prep-onglets">
          {([['preparation', 'Préparation'], ['strategie', 'Éditeur de stratégie'], ['weekend', 'Circuit et week-end']] as const).map(([k, l]) => (
            <button key={k} class={`btn ${onglet === k ? 'actif' : ''}`} onClick={() => changerOnglet(k)}>{l}</button>
          ))}
        </nav>
        <div class="prep-boutons">
          {simuler && <button class="btn" onClick={simuler} title="La course est calculée d'un coup : votre stratégie prévue se déroule, sans réaction en course">Simuler la course ⏭</button>}
          <button class="btn principal prep-commencer" onClick={commencer}>Jouer la course ▸</button>
        </div>
      </header>

      {onglet === 'preparation' && (
        <div class="prep-corps">
          <div class="prep-voitures">
            {nosPilotes.map((id, k) => {
              const p = personneDe(id), pt = a.partants.find((x) => x.id === id), v = a.etat.voitures[id];
              if (!pt || !v) return null;
              const c: ConsignesCourse = consignesDe(id) ?? pt.consignes, tb = tableauPilote(a, id), al = allureDe(c);
              const plan = { composes: v.composes, relais: v.plan };
              const trains = pt.trains ? resumeTrains(pt.trains) : null, depart = v.composes[0] ?? '';
              const neuf = trains?.[depart] ? trains[depart]!.neufs > 0 : true;
              const conf = p?.etat?.confiance ?? 50;
              const batterie = Math.round((100 * v.reserve) / RESSOURCES.reserveBatterie);
              return (
                <section key={id} class="prep-voiture" style={{ '--ecurie': couleur } as Record<string, string>}>
                  <div class="prep-pilote">
                    <Portrait p={p} couleur={couleur} taille={52} />
                    <div><small>Voiture {k + 1}</small><strong>{p ? `${p.prenom} ${p.nom}` : id}</strong></div>
                    <div class="prep-place"><small>Départ</small><strong>{ordF(a.grille.indexOf(id) + 1)}</strong></div>
                  </div>
                  <button class="prep-frise" onClick={() => { setPilote(id); changerOnglet('strategie'); }} title="Ouvrir l’éditeur de stratégie">
                    <FrisePlan a={a} id={id} plan={plan} />
                    <span class="prep-frise-texte"><strong>Stratégie</strong> {resumePlan(plan)} <em>Modifier ▸</em></span>
                  </button>
                  <div class="prep-jauge-conf">
                    <span>Confiance du pilote</span><strong>{motNiveau(conf)}</strong>
                    <span class="prep-barre"><span style={{ left: `${Math.max(0, Math.min(100, conf))}%` }} /></span>
                  </div>
                  <ul class="prep-lignes">
                    <li onClick={() => { setPilote(id); changerOnglet('strategie'); }}>
                      <span>🛞 Pneus au départ</span>
                      <strong><span class={`prep-gomme g-${depart}`}>{LETTRE[depart] ?? '?'}</span> {LIB[depart] ?? depart} {neuf ? '(neufs)' : '(usés)'}</strong>
                    </li>
                    <li onClick={() => ouvrirCommandes(id, 'carburant')}>
                      <span>⛽ Carburant</span>
                      <strong>{LIB_CARBURANT[c.carburant]}{tb ? ` · marge ${tb.carburantMargeTours >= 0 ? '+' : ''}${tb.carburantMargeTours.toLocaleString('fr-FR')} t.` : ''}</strong>
                    </li>
                    <li onClick={() => ouvrirCommandes(id, 'allure')}>
                      <span>⏱ Allure</span>
                      <strong>{al?.lib ?? 'Standard'} <span class="cc-points">{'●'.repeat(al?.points ?? 3)}<span class="vide">{'●'.repeat(5 - (al?.points ?? 3))}</span></span></strong>
                    </li>
                    <li onClick={() => ouvrirCommandes(id, 'batterie')}>
                      <span>⚡ Batterie</span>
                      <strong>{LIB_BATTERIE[c.batterie] ?? c.batterie} · {batterie} %{c.duel === false ? ' · sans duels' : ''}</strong>
                    </li>
                    <li onClick={() => ouvrirCommandes(id, 'tactiques')}>
                      <span>🛡 Tactiques</span>
                      <strong>attaque {LIB_ATTAQUE[c.attaque ?? 'moyenne']} · défense {LIB_DEFENSE[c.defense ?? 'neutre']}</strong>
                    </li>
                  </ul>
                  <div class="prep-place-bas">Position au départ <strong>{ordF(a.grille.indexOf(id) + 1)}</strong></div>
                </section>
              );
            })}
          </div>
          <aside class="prep-cote">
            {nosPilotes.map((id) => {
              const pt = a.partants.find((x) => x.id === id), v = a.etat.voitures[id];
              const trains = pt?.trains ? resumeTrains(pt.trains) : null;
              const secsPrevus = new Set((v?.composes ?? []).filter((x) => (SECS as readonly string[]).includes(x)));
              return (
                <section key={id} class="prep-bloc">
                  <h4>Pneus de {court(id)}</h4>
                  {trains ? (
                    <ul class="prep-trains">
                      {(['tendre', 'moyen', 'dur', 'intermediaire', 'pluie'] as const).map((g) => {
                        const t = trains[g];
                        if (!t) return null;
                        return <li key={g}><span class={`prep-gomme g-${g}`}>{LETTRE[g]}</span> {LIB[g]}<strong>{t.neufs} neuf{t.neufs > 1 ? 's' : ''}{t.uses.length ? ` + ${t.uses.length} usé${t.uses.length > 1 ? 's' : ''}` : ''}</strong></li>;
                      })}
                    </ul>
                  ) : <p class="muted petit">Trains neufs à volonté.</p>}
                  <p class={`petit ${secsPrevus.size >= 2 ? '' : 'alerte'}`}>Règle : 2 composés secs différents dans la course — prévu : {secsPrevus.size}/2{secsPrevus.size >= 2 ? ' ✔' : ''}.</p>
                </section>
              );
            })}
            <p class="muted petit">La règle des deux composés ne s’applique pas si des pneus intermédiaires ou pluie ont servi.</p>
            {sponsor}
            {consigne}
          </aside>
        </div>
      )}

      {onglet === 'strategie' && (
        <div class="prep-corps prep-strategie">
          <div class="prep-choix-pilote">
            {nosPilotes.map((id) => {
              const v = a.etat.voitures[id];
              return (
                <button key={id} class={`prep-carte-pilote ${pilote === id ? 'actif' : ''}`} onClick={() => setPilote(id)}>
                  <Portrait p={personneDe(id)} couleur={couleur} taille={40} />
                  <span><strong>{court(id)}</strong><small>{a.grille.indexOf(id) + 1}e au départ{v ? ` · ${resumePlan({ composes: v.composes, relais: v.plan })}` : ''}</small></span>
                </button>
              );
            })}
          </div>
          <div class="prep-editeur">{pilote && strategie(pilote)}</div>
          <p class="muted petit">Effet de l’allure sur l’usure, pour mémoire : Attaque {Math.round((CONSIGNES.conduite.agressive.usure * usureConsignePneus('agressive', a.partants[0]?.chargeCircuit) - 1) * 100)} % · Conservation {Math.round((CONSIGNES.conduite.conservatrice.usure * usureConsignePneus('conservatrice', a.partants[0]?.chargeCircuit) - 1) * 100)} % sur ce circuit. Les plans en tiennent compte au moment de la course.</p>
        </div>
      )}

      {onglet === 'weekend' && <div class="prep-corps prep-weekend">{weekend}</div>}
      {children}
    </div>
  );
}
