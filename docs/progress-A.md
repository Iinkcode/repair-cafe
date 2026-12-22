# Repair Café — Suivi de l’étudiant A

## A1.1

Le serveur Express sert le contenu de public. La page temporaire et GET /api/health ont été testés localement. B prend en charge le serveur et la connexion MySQL après la fusion de feature/project-setup.

## A1.2 · Interface commune

Branche prévue `feature/homepage`. Le style B privilégie une liste compacte sur fond blanc avec des actions bleues. Le symbole de la marque représente un écrou. Aucun service de polices ni bibliothèque graphique supplémentaire.

- docs/interfaces.md propose le contrat des 35 routes métier.
- public/css/global.css définit le style des deux espaces.
- public/js/navigation.js insère l’en-tête, le menu mobile et le pied de page.
- public/index.html, public/css/marketplace.css et public/js/marketplace.js proposent déjà un premier aperçu de la séance A1.3 avec douze demandes fictives et neuf lignes par page.

### À reprendre dans les pages des deux espaces

Dans la partie head, avant les styles propres à la page, utiliser les deux lignes suivantes. Le slash initial part de la racine du site, y compris depuis un sous-dossier.

```html
<link rel="stylesheet" href="/css/global.css">
<script src="/js/navigation.js" defer></script>
```

Dans le body, garder les éléments suivants. Le script remplit automatiquement l’en-tête et le pied de page.

```html
<header id="site-header"></header>
<main class="container">
  <h1>Mon espace</h1>
</main>
<footer id="site-footer"></footer>
```

| Élément | Classe ou variable à réutiliser |
| --- | --- |
| Action principale | `.btn.btn-primary` avec `--primary` (#1548ee) et `--primary-hover` (#1036b9) |
| Action secondaire | `.btn.btn-secondary` |
| Formulaires | `.field` et `.card` |
| Texte | `--text` (#10172c), `--muted` (#536077), `--font` (Segoe UI, Arial, sans-serif) |
| Fond et bordures | `--surface`, `--background`, `--primary-soft`, `--border`, `--radius` |
| Messages | `--success`, `--danger` |
| Mise en page | `.container` (1140 px maximum), `--space-1`, `--space-2`, `--space-3`, `--space-4`, `--space-6`, `--space-8` |

Exemple de réutilisation dans un formulaire.

```html
<button class="btn btn-primary" type="submit">Enregistrer</button>
```

### Vérification locale

1. Lancer le serveur avec `npm.cmd run dev` depuis le dossier du projet. Ouvrir http://localhost:3000.
2. Vérifier la présence de douze demandes et de deux pages. Ouvrir la seconde page, puis revenir à la première.
3. Taper « ecran » pour trouver « Écran noir ». Choisir Salé pour obtenir zéro résultat. Réinitialiser les filtres.
4. Choisir Cycles et Urgente. Ouvrir « Freins de vélo » puis appuyer sur Échap.
5. Réduire la fenêtre. Vérifier l’ouverture du menu et le dépliage des filtres. Cliquer sur Haut de page dans le pied de page.
6. Vérifier http://localhost:3000/api/health si la route de test est toujours présente.

### Prochaine intégration

- A1.3 et A1.4 concernent la validation du rendu et la synchronisation avec B.
- Dans marketplace.js, retirer le bloc temporaire qui intercepte les clics sur `#site-nav a` à mesure que les pages deviennent disponibles. Ces liens affichent actuellement un message d’indisponibilité sur la page d’accueil.
- Remplacer les données locales par les réponses JSON de GET /api/demandes et GET /api/competences. Remplacer les identifiants fictifs par ceux fournis par MySQL. Les pages de détail, l’authentification et la publication restent à intégrer.
- B valide le comportement après inscription, le format des dates et la réponse en session anonyme. Aucun fichier serveur ou SQL n’est inclus dans cette étape.
