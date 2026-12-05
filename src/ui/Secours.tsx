import { Component, type ComponentChildren } from 'preact';

/**
 * Audit du 04/12 (point 9) — écran de secours : une erreur pendant l'affichage ne laisse plus un écran blanc. Le joueur peut réessayer
 * l'écran ou recharger le jeu (retour à l'écran titre, d'où « Continuer » reprend la dernière sauvegarde). Le message technique est
 * affiché pour pouvoir le signaler.
 */
export class Secours extends Component<{ children: ComponentChildren }, { erreur: Error | null }> {
  override state = { erreur: null as Error | null };

  static override getDerivedStateFromError(erreur: unknown) {
    return { erreur: erreur instanceof Error ? erreur : new Error(String(erreur)) };
  }

  override componentDidCatch(erreur: unknown) {
    console.error('Erreur d’affichage attrapée par l’écran de secours :', erreur);
  }

  override render() {
    const e = this.state.erreur;
    if (!e) return this.props.children;
    return (
      <div class="secours">
        <div class="carte">
          <h2>Une erreur est survenue</h2>
          <p>L’écran n’a pas pu s’afficher. Votre partie n’est pas effacée : en rechargeant, vous revenez à l’écran titre, et « Continuer »
            reprend la dernière sauvegarde. Ce qui a été fait depuis cette sauvegarde peut être perdu.</p>
          <p class="muted">Pour signaler le problème, notez ce message :</p>
          <pre class="secours-message">{e.message}</pre>
          <div class="secours-boutons">
            <button class="btn" onClick={() => this.setState({ erreur: null })}>Réessayer cet écran</button>
            <button class="btn principal" onClick={() => location.reload()}>Recharger le jeu</button>
          </div>
        </div>
      </div>
    );
  }
}
