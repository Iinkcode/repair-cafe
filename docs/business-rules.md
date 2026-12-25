# Cycle d’une réparation

## Demande et proposition

Le catalogue public affiche les demandes ouvertes. Le bénéficiaire gère ses propres demandes. Il peut corriger une demande ouverte, mais sa catégorie reste fixe tant qu’une proposition est en attente. Annuler la demande refuse ses propositions en attente.

Un réparateur propose son aide depuis le détail d’une demande ouverte. Le serveur contrôle les compétences et les doublons. Le bénéficiaire peut consulter le profil du réparateur avant de décider. Accepter une proposition attribue la demande et refuse les autres propositions en attente.

## Rendez-vous

| Événement | Rendez-vous | Demande |
| --- | --- | --- |
| Acceptation d’une proposition | Aucun | ATTRIBUEE |
| Réservation d’un créneau futur libre | EN_ATTENTE | ATTRIBUEE |
| Confirmation du réparateur | CONFIRME | EN_COURS |
| Refus du réparateur | REFUSE | ATTRIBUEE |
| Annulation du bénéficiaire | ANNULE | ATTRIBUEE |
| Compte rendu à revoir | TERMINE | ATTRIBUEE |
| Objet réparé ou irréparable | TERMINE | CLOTUREE |

Une proposition acceptée ne peut avoir qu’un rendez-vous actif à la fois. Deux réservations actives ne peuvent pas utiliser le même créneau. Les heures sont présentées dans le fuseau Africa/Casablanca.

## Indicateurs du bénéficiaire

Les dossiers suivis regroupent les demandes attribuées et en cours. Le compteur des propositions à examiner additionne les propositions en attente sur les demandes ouvertes. Le prochain rendez-vous est le premier créneau à venir en attente ou confirmé. L’historique conserve les diagnostics des visites terminées, même après une nouvelle réservation.
