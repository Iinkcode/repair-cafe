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

## A2.1 et A2.2 · Inscription et session

Branche prévue `feature/auth-ui`. Ces changements remplacent la navigation de démonstration décrite dans la section A1.2. Les données de la liste de demandes restent fictives jusqu’à A2.3 et A2.4.

### Comment les fichiers fonctionnent ensemble

- `public/inscription.html` et `public/connexion.html` contiennent les formulaires. Leurs styles noirs et rouges sont limités à `public/css/auth.css`.
- `public/js/auth.js` vérifie les valeurs, prépare les champs du contrôleur et envoie le formulaire. Le mot de passe de confirmation reste dans le navigateur. Après création du compte, la connexion est manuelle.
- `public/js/api.js` contient la fonction commune `api(url, method, data)`. Elle renvoie directement la valeur de data ou déclenche une erreur avec message et statut HTTP. `utilisateurActuel()` renvoie un utilisateur ou null. Le cookie de session est géré par le navigateur.
- `public/js/navigation.js` affiche le prénom et le rôle à partir de la session sur le serveur. Il propose également la déconnexion.
- `public/index.html` charge api.js avant navigation.js. `public/js/marketplace.js` laisse les liens de connexion et d’inscription s’ouvrir. Le dépôt d’une demande demeure réservé au jour 3.

### À transmettre à B

A2.1 et A2.2 utilisent les routes existantes POST /api/auth/register, POST /api/auth/login, GET /api/auth/me et POST /api/auth/logout. Le backend et la base n’ont pas été modifiés. Pour obtenir le menu de session sur les pages du réparateur, ajouter ces deux scripts dans cet ordre dans head avec les emplacements habituels site-header et site-footer.

```html
<script src="/js/api.js" defer></script>
<script src="/js/navigation.js" defer></script>
```

Exemple de lecture du catalogue avec la fonction commune, dans une fonction async.

```js
const data = await api("/api/competences");
```

### Vérifications à effectuer sur le serveur local

1. Ouvrir http://localhost:3000/inscription.html et créer un compte « Faire réparer » avec une nouvelle adresse de test. Vérifier la redirection vers la connexion.
2. Essayer de créer un second compte avec la même adresse. L’erreur de doublon doit rester visible.
3. Vérifier qu’une mauvaise confirmation empêche l’envoi et qu’un mot de passe erroné à la connexion affiche un message.
4. Se connecter puis actualiser l’accueil. Le prénom et le rôle Bénéficiaire doivent rester visibles. La route /api/auth/me doit renvoyer le même utilisateur.
5. Se déconnecter. Vérifier que /api/auth/me renvoie data.utilisateur à null.
6. Recommencer avec « Réparer » et une autre adresse. Le menu indique Réparateur et masque le dépôt de demande.

Le serveur utilise des sessions en mémoire. Un redémarrage peut donc demander une nouvelle connexion.

## Jour 3 · Espace bénéficiaire, A3.1 à A3.3

Branche prévue `feature/beneficiary`. Cette étape utilise le raccordement des demandes du jour 2. Aucun changement de server.js, des comptes MySQL ou du schéma.

- A3.1 ajoute le tableau de bord, les compteurs par statut, les quatre demandes les plus récentes et le profil. Le profil utilise GET et PUT /api/utilisateurs/me. Seuls les réparateurs disposent des champs ville, biographie et expérience.
- A3.2 publie une demande depuis /beneficiaire/nouvelle-demande.html. Le serveur fixe le bénéficiaire à partir de la session, la date UTC et le statut OUVERTE. Le navigateur envoie les six champs du contrat SaisieDemande.
- A3.3 liste les demandes et gère le filtre par statut. Le formulaire de création sert aussi à la modification avec le paramètre id. Le serveur vérifie le rôle, le propriétaire et l’état de la demande à chaque écriture. La catégorie reste fixe tant qu’une proposition est en attente.

| Route ajoutée | Effet | Succès |
| --- | --- | --- |
| POST /api/demandes | Création | 201 avec data.demande |
| PUT /api/demandes/:id | Mise à jour des six champs de la demande | 200 avec data.demande |
| PATCH /api/demandes/:id/annuler | Annulation après confirmation, corps JSON vide {} | 200 avec data.demande |

L’annulation conserve la demande et les propositions. La demande passe à ANNULEE et les propositions EN_ATTENTE deviennent REFUSEE dans la même transaction. Les autres statuts de proposition restent intacts. Le contrôle par identifiant sur une demande existante appartenant à un autre compte renvoie 403. Une demande déjà fermée renvoie 409 en modification ou annulation.

### Vérification pour la vidéo

1. Se connecter avec son compte bénéficiaire puis ouvrir Mon profil. Enregistrer une modification et contrôler son maintien après actualisation.
2. Sur Mon espace, publier une demande de test facilement identifiable. Vérifier son apparition dans Mes demandes et sur l’accueil public.
3. Dans Mes demandes, modifier le titre et vérifier la mise à jour après actualisation.
4. Essayer de l’annuler puis cliquer sur La conserver. Vérifier que la demande reste ouverte.
5. Annuler uniquement cette demande de test. Vérifier qu’elle reste visible sous Annulées, sans les actions d’édition, et qu’elle a disparu du catalogue public.
6. Si les autres données de B sont intactes, relancer node --test tests/marketplace.test.js après cette annulation. Le test du jour 2 suppose exactement quatorze demandes ouvertes.

### Message pour B

A3.1 à A3.3 sur feature/beneficiary ajoutent les trois écritures de demandes et le profil commun. La liste publique, le détail et Mes demandes conservent leurs formats. Une annulation refuse les propositions en attente. Pour coordonner les écritures concurrentes, commencer par verrouiller la demande dans les transactions de proposition puis vérifier qu’elle est toujours ouverte. A4 gérera l’acceptation et le refus explicites. A3.4 attend la confirmation du format de GET /api/propositions/demande/:id et les données de profil public de GET /api/utilisateurs/reparateurs/:id.

## A3.4 et A4 — Parcours bénéficiaire

- Mes demandes et le tableau de bord donnent accès aux propositions reçues et au profil public du réparateur. Les propositions retirées restent masquées.
- Le bénéficiaire peut accepter ou refuser une proposition. Le serveur gère les changements de statut des autres propositions.
- La réservation utilise la proposition acceptée et les disponibilités du réparateur. Les horaires sont affichés dans le fuseau Africa/Casablanca.
- Mes rendez-vous permet d’annuler une réservation en attente ou confirmée et de replanifier une demande attribuée sans rendez-vous actif.
- L’historique affiche les comptes rendus. Une nouvelle visite est proposée pour une intervention à revoir si la demande est encore attribuée et disponible.
- Le thème commun, le logo, la navigation par rôle et les filtres de l’accueil ont été mis à jour.

### Vérifications locales à réaliser avec B

1. Ouvrir deux sessions de navigateur indépendantes. Publier une demande et recevoir deux propositions de réparateurs qualifiés.
2. Lire les profils, refuser une proposition, accepter l’autre puis réserver un créneau futur. Vérifier le statut en attente après actualisation.
3. Annuler puis réserver à nouveau. Faire confirmer le rendez-vous par le réparateur et vérifier le statut confirmé.
4. Après l’intervention, faire rédiger un compte rendu à revoir. Vérifier son diagnostic dans l’historique et réserver une seconde visite. Après clôture, vérifier que la réservation disparaît pour cette demande.

La création des propositions et les pages de gestion du réparateur restent à B. Pour une demande ouverte, le bouton « Proposer mon aide » envoie le réparateur vers /reparateur/mes-propositions.html?id_demande=ID (B4.2).

## A5 — Finalisation

- Adaptation des listes, formulaires et fenêtres de détail aux petits écrans.
- Ajout des propositions en attente et du prochain rendez-vous au tableau de bord. Une erreur de l’agenda laisse les demandes accessibles.
- Conservation de la page de résultats lors d’une nouvelle tentative et confirmation visible après réservation.
- Tests Node et vérification HTTP locale en lecture seule. Voir [Installation](installation.md).
- [Scénario de démonstration](demonstration.md) et [règles métier](business-rules.md).

La validation des deux interfaces ensemble, le contrôle visuel sur navigateur, la vidéo et la vérification du dépôt après fusion restent à effectuer.
