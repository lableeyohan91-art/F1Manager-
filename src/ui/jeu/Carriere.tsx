/**
 * Phase 14 (D-217) — écrans de la carrière du manager : offres de poste (en poste après la saison, ou sans poste), écran « sans poste »
 * (bilan de carrière, réputation, attendre des offres, prendre sa retraite). Toutes les actions passent par les commandes du moteur.
 */
import { ordF } from './libelles';
import { useState } from 'preact/hooks';
import { dateJeu } from './dates';
import { exigenceEcurie, reputationManager, semainesRestantes, table, TABLES, type Ecurie } from '../../engine';
import { CARRIERE_MANAGER } from '../../engine/balance/joueur';
import { BandeauEcran, FondEcran } from './Fonds';
import { commander, meur, nom, nomEcurie, personne, type Partie } from './partie';

export function CarteOffresManager({ partie, rafraichir }: { partie: Partie; rafraichir: () => void }) {
  const m = partie.monde, j = m.joueur!;
  const [msg, setMsg] = useState<string | null>(null);
  const offres = j.offres ?? [];
  if (!offres.length && !msg) return null;
  const agir = (type: string, ecurie: string, ok: string) => { const r = commander(partie, type, { ecurie }); setMsg(r.ok ? ok : `Refusé : ${(r as { motif: string }).motif}`); rafraichir(); };
  return (
    <div class="carte pleine offres-manager">
      <h3>💼 Offres de poste</h3>
      {offres.map((o) => {
        const e = table(m, TABLES.ecuries)[o.ecurie] as unknown as Ecurie;
        return (
          <div key={o.ecurie} class="offre-manager" style={{ borderLeftColor: e.livree?.principale ?? 'var(--accent)' }}>
            <div>
              <strong>{e.nom}</strong>
              <p class="petit">Pourquoi vous : {o.raison}. Contrat : {meur(o.salaireMEUR)} par an sur {o.dureeAnnees} ans. Exigence de l’écurie : {o.exigence} (votre réputation : {reputationManager(m)}).</p>
              <p class="muted petit">Offre valable encore {Math.max(0, semainesRestantes(m, o.expire))} semaine(s).{j.etat === 'actif' ? ` Accepter, c’est quitter ${nomEcurie(m, j.ecurie)} tout de suite.` : ''}</p>
            </div>
            <div class="actions">
              <button class="btn principal" onClick={() => agir('joueur.prendre_poste', o.ecurie, `Vous prenez la tête de ${e.nom}.`)}>Accepter</button>
              <button class="btn" onClick={() => agir('joueur.refuser_offre', o.ecurie, `Offre de ${e.nom} déclinée.`)}>Refuser</button>
            </div>
          </div>
        );
      })}
      {msg && <p class="retour">{msg}</p>}
    </div>
  );
}

function BilanCarriere({ partie }: { partie: Partie }) {
  const m = partie.monde, j = m.joueur!;
  const rep = reputationManager(m);
  const n = (Object.values(table(m, TABLES.ecuries)) as unknown as Ecurie[]).filter((e) => e.statut === 'active');
  const accessibles = n.filter((e) => !e.pilotee && exigenceEcurie(m, e.id) <= rep).length;
  return (
    <div class="carte">
      <h3>Votre carrière</h3>
      <p>Réputation : <strong>{rep}</strong> <span class="muted petit">(places gagnées sur ce que permettaient les moyens de vos écuries, titres, moins les renvois ; {CARRIERE_MANAGER.saisonsGardees} dernières saisons)</span></p>
      <p class="petit">Écuries qui pourraient vous confier leur poste aujourd’hui : <strong>{accessibles}</strong> sur {n.length}. Elles ne vous appellent que si elles cherchent un nouveau team principal.</p>
      <ul class="liste-faits">
        {(j.carriere ?? []).map((c, i) => <li key={i}>{nomEcurie(m, c.ecurie)} : {c.debut} – {c.fin ?? 'aujourd’hui'}{c.motif === 'renvoi' ? ' (renvoyé par le conseil)' : c.motif === 'depart' ? ' (parti)' : c.motif === 'retraite' ? ' (retraite)' : ''}</li>)}
      </ul>
      {(j.saisons ?? []).length > 0 && (
        <table class="compact">
          <thead><tr><th>Saison</th><th>Écurie</th><th>Classement</th><th>Attendu</th><th>Écart</th></tr></thead>
          <tbody>{j.saisons!.map((s) => <tr key={s.annee}><td>{s.annee}</td><td>{nomEcurie(m, s.ecurie)}</td><td>{ordF(s.rang)}{s.titre ? ' 🏆' : ''}</td><td>{ordF(s.attendu)}</td><td class={s.attendu - s.rang >= 0 ? '' : 'alerte'}>{s.attendu - s.rang >= 0 ? '+' : ''}{s.attendu - s.rang}</td></tr>)}</tbody>
        </table>
      )}
    </div>
  );
}

/** Le manager est sans poste : il attend des offres (la simulation continue sans lui), ou prend sa retraite. */
export function EcranSansPoste({ partie, rafraichir, attendre, occupe }: { partie: Partie; rafraichir: () => void; attendre: () => void; occupe: boolean }) {
  const m = partie.monde, j = m.joueur!;
  const [confirmer, setConfirmer] = useState(false);
  const fin = j.evenementFin ? m.evenements[j.evenementFin] : undefined;
  return (
    <div class="jeu">
      <FondEcran nom="conseil" />
      <header class="jeu-entete"><span class="marque" /><div class="jeu-titre"><strong>{nom(personne(m, j.personne))} — sans poste</strong><span class="muted">{dateJeu(m.date)}</span></div>
        <div class="jeu-avance"><button class="btn principal" disabled={occupe} onClick={attendre}>Attendre des offres ▸</button></div>
      </header>
      <main class="jeu-page">
        <BandeauEcran nom="paddock" titre="Sans poste" sous={fin?.texte ?? 'Vous attendez qu’une écurie vous appelle.'} />
        <CarteOffresManager partie={partie} rafraichir={rafraichir} />
        {!(j.offres ?? []).length && <div class="carte pleine"><p>Aucune offre pour l’instant. La saison continue sans vous : les écuries qui cherchent un team principal vous appelleront si votre réputation leur suffit.</p></div>}
        <BilanCarriere partie={partie} />
        <div class="carte">
          <h3>Mettre fin à sa carrière</h3>
          {!confirmer ? <button class="btn" onClick={() => setConfirmer(true)}>Prendre sa retraite…</button>
            : <button class="btn danger" onClick={() => { commander(partie, 'joueur.retraite', {}); rafraichir(); }}>Confirmer : prendre sa retraite (fin de la partie)</button>}
        </div>
      </main>
    </div>
  );
}

export { BilanCarriere };
