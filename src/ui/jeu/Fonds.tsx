/**
 * Habillage visuel (29/11, porteur : « rendre le jeu plus joli ») — images d'ambiance fournies par le porteur, dans public/images/fonds/ :
 * fond fixe et assombri derrière chaque écran, bandeau d'en-tête avec le titre de l'écran, écran de chargement animé pendant la simulation,
 * image de podium quand un de nos pilotes y monte. Affichage seulement : rien n'est lu par le moteur.
 * Le choix de l'image dans un écran change chaque semaine de jeu (variété), mais reste stable dans la semaine.
 */
import { useEffect, useState } from 'preact/hooks';

export const imageFond = (nom: string) => `${import.meta.env.BASE_URL}images/fonds/${nom}.webp`;

/** Images d'ambiance par écran (la première est celle par défaut). */
export const FONDS: Record<string, string[]> = {
  tableau: ['bureau-casque', 'bureau-nuit', 'bureau-stand', 'salle-reunion'],
  actualites: ['presse-jour', 'presse-crepuscule'],
  archives: ['podium', 'podium-dos'],
  equipe: ['stand-face', 'stand-jour', 'stand-crepuscule', 'muret'],
  marche: ['paddock', 'bureau-jour'],
  technique: ['soufflerie-jour', 'bureau-etudes', 'soufflerie-controle', 'atelier', 'soufflerie-nuit', 'bureau-ingenieur'],
  finances: ['salle-reunion', 'bureau-jour'],
  championnat: ['depart', 'piste', 'podium'],
  circuits: ['piste', 'pluie', 'depart'],
  direction: ['conseil', 'reglement'],
  reglages: ['bureau-nuit'],
  course: ['stand-depart', 'muret', 'stand-nuit', 'stand-crepuscule'],
  qualif: ['stand-depart', 'depart', 'piste'],
  fin: ['conseil'],
};

/**
 * Décors de circuit vus de dessus (porteur, ChatGPT), peints sur les plans de docs/echanges/traces-circuits : public/images/circuits/<id>.webp.
 * Les 30 décors ont été vérifiés (tracé superposé) le 30/11 ; un circuit ajouté plus tard garde le dessin par défaut tant qu'il n'est pas listé.
 */
const DECORS = new Set(['cir_spa', 'cir_albert', 'cir_austin', 'cir_bakou', 'cir_barcelone', 'cir_hungaroring', 'cir_imola', 'cir_interlagos', 'cir_istanbul', 'cir_jeddah', 'cir_kyalami', 'cir_lasvegas', 'cir_lusail', 'cir_madrid', 'cir_mexico', 'cir_miami', 'cir_monaco', 'cir_montreal', 'cir_monza', 'cir_paulricard', 'cir_portimao', 'cir_sakhir', 'cir_sepang', 'cir_shanghai', 'cir_silverstone', 'cir_singapour', 'cir_spielberg', 'cir_suzuka', 'cir_yasmarina', 'cir_zandvoort']);
export const imageDecor = (circuit: string) => (DECORS.has(circuit) ? `${import.meta.env.BASE_URL}images/circuits/${circuit}.webp` : null);

/** Images de l'écran de chargement (action et piste). */
const CHARGEMENT = ['stand-depart', 'piste', 'stand-nuit', 'pluie', 'depart', 'stand-crepuscule', 'muret', 'atelier', 'soufflerie-nuit', 'stand-jour', 'paddock'];

const CONSEILS = [
  'Une offre sans réponse expire au bout de 8 semaines.',
  'Un pilote sous contrat ne part que si son écurie accepte l’indemnité proposée.',
  'Le conseil vous avertit toujours une saison avant de vous renvoyer.',
  'Le garage montre le niveau de vos pièces : 100, c’est la voiture de référence.',
  'Les trains de pneus sont comptés : un arrêt de trop se paie en fin de week-end.',
  'Un objectif du propriétaire manqué n’est pas un renvoi : c’est un avertissement.',
  'Déléguer un domaine, c’est laisser votre équipe décider avec les mêmes règles que l’IA.',
];

/** Image d'ambiance d'un écran pour une semaine donnée (rang de la semaine de jeu). */
export function fondPour(ecran: string, rangSemaine: number): string {
  const l = FONDS[ecran] ?? FONDS['tableau']!;
  return l[Math.abs(rangSemaine) % l.length]!;
}

/** Fond fixe et assombri derrière l'écran ; un fondu quand l'image change. */
export function FondEcran({ nom }: { nom: string }) {
  return <div key={nom} class="fond-ecran" style={{ backgroundImage: `url(${imageFond(nom)})` }} aria-hidden="true" />;
}

/** Bandeau d'en-tête d'un écran : l'image, le titre et une ligne de contexte. */
export function BandeauEcran({ nom, titre, sous }: { nom: string; titre: string; sous?: string }) {
  return (
    <div class="bandeau-ecran" style={{ backgroundImage: `linear-gradient(90deg, rgba(8,10,14,.92) 0%, rgba(8,10,14,.55) 45%, rgba(8,10,14,.1) 100%), url(${imageFond(nom)})` }}>
      <div><h2>{titre}</h2>{sous && <p>{sous}</p>}</div>
    </div>
  );
}

/**
 * Écran de chargement pendant la simulation de plusieurs semaines : images qui se succèdent en fondu (léger zoom), progression et conseil.
 * Il n'apparaît qu'après un court délai (CSS) : une avance d'une seule semaine ne clignote pas.
 */
export function Chargement({ texte }: { texte: string }) {
  const [i, setI] = useState(() => Math.floor(Math.random() * CHARGEMENT.length));
  useEffect(() => { const t = setInterval(() => setI((x) => x + 1), 3200); return () => clearInterval(t); }, []);
  const nom = CHARGEMENT[i % CHARGEMENT.length]!;
  return (
    <div class="chargement" role="status">
      <div key={nom} class="chargement-image" style={{ backgroundImage: `url(${imageFond(nom)})` }} />
      <div class="chargement-texte">
        <div class="chargement-barre"><span /></div>
        <strong>{texte}</strong>
        <p class="muted petit">{CONSEILS[i % CONSEILS.length]}</p>
      </div>
    </div>
  );
}
