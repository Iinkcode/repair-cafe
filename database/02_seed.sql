USE repair_cafe;

SET @mot_de_passe = '$2b$10$Pu.tjTXfvLotLFYmjcmThO8CDwyr6P2NMib4TJL7Kz9c2.0NrfIZa';
SET @maintenant = UTC_TIMESTAMP();
SET @jour = UTC_DATE();

START TRANSACTION;

INSERT INTO utilisateur
(id_utilisateur,nom,prenom,email,mot_de_passe)
VALUES
(1,'Alami','Ahmed','beneficiaire@repaircafe.test',@mot_de_passe),
(2,'Bennani','Sara','sara@repaircafe.test',@mot_de_passe),
(3,'Idrissi','Youssef','youssef@repaircafe.test',@mot_de_passe),
(4,'Alaoui','Salma','salma@repaircafe.test',@mot_de_passe),
(5,'Berrada','Omar','omar@repaircafe.test',@mot_de_passe),
(6,'Amrani','Hajar','hajar@repaircafe.test',@mot_de_passe),
(7,'Fassi','Hamza','hamza@repaircafe.test',@mot_de_passe),
(8,'Naciri','Imane','imane@repaircafe.test',@mot_de_passe),
(9,'Tazi','Mehdi','mehdi@repaircafe.test',@mot_de_passe),
(10,'Rami','Nour','nour@repaircafe.test',@mot_de_passe),
(11,'Karimi','Amine','reparateur@repaircafe.test',@mot_de_passe),
(12,'El Mansouri','Khalid','khalid@repaircafe.test',@mot_de_passe),
(13,'Ziani','Rachid','rachid@repaircafe.test',@mot_de_passe),
(14,'Haddad','Fatima','fatima@repaircafe.test',@mot_de_passe),
(15,'Bouzid','Adil','adil@repaircafe.test',@mot_de_passe),
(16,'Mernissi','Anas','anas@repaircafe.test',@mot_de_passe),
(17,'Sabri','Yassine','yassine@repaircafe.test',@mot_de_passe),
(18,'Ouardi','Meryem','meryem@repaircafe.test',@mot_de_passe);

INSERT INTO beneficiaire (id_utilisateur)
VALUES (1),(2),(3),(4),(5),(6),(7),(8),(9),(10);

INSERT INTO reparateur
(id_utilisateur,biographie,experience,ville)
VALUES
(11,'Réparation de matériel informatique et téléphones.',5,'Rabat'),
(12,'Technicien spécialisé en électronique.',8,'Salé'),
(13,'Réparation des appareils électroménagers.',10,'Kénitra'),
(14,'Couture et retouches de vêtements.',7,'Rabat'),
(15,'Installation et réparation de plomberie.',6,'Salé'),
(16,'Réparation de meubles et travaux de menuiserie.',4,'Rabat'),
(17,'Entretien et réparation de vélos.',3,'Kénitra'),
(18,'Technicienne polyvalente en informatique et électronique.',5,'Rabat');

INSERT INTO competence
(id_competence,libelle,description)
VALUES
(1,'Informatique','Ordinateurs et matériel informatique'),
(2,'Électronique','Appareils et composants électroniques'),
(3,'Électroménager','Appareils électroménagers'),
(4,'Couture','Vêtements et textiles'),
(5,'Plomberie','Installations sanitaires'),
(6,'Menuiserie','Meubles et objets en bois'),
(7,'Vélo','Réparation et entretien des vélos'),
(8,'Téléphonie','Téléphones et smartphones');

INSERT INTO posseder (id_reparateur,id_competence)
VALUES
(11,1),(11,2),(11,8),
(12,2),(12,8),
(13,2),(13,3),
(14,4),
(15,5),
(16,6),
(17,7),
(18,1),(18,2),(18,3);

INSERT INTO demande
(id_demande,titre,nom_objet,description_panne,ville,
urgence,date_publication,statut,id_beneficiaire,id_competence)
VALUES
(1,'Ordinateur en panne','PC portable','Ne démarre plus.',
'Rabat','URGENTE',DATE_SUB(@maintenant,INTERVAL 30 DAY),'CLOTUREE',1,1),

(2,'Radio défectueuse','Radio','Aucun son ne sort.',
'Salé','NORMALE',DATE_SUB(@maintenant,INTERVAL 30 DAY),'CLOTUREE',2,2),

(3,'Mixeur en panne','Mixeur','Le moteur ne tourne plus.',
'Kénitra','NORMALE',DATE_SUB(@maintenant,INTERVAL 30 DAY),'CLOTUREE',3,3),

(4,'Veste déchirée','Veste','Couture ouverte sur la manche.',
'Rabat','FAIBLE',DATE_SUB(@maintenant,INTERVAL 30 DAY),'CLOTUREE',4,4),

(5,'Fuite de robinet','Robinet','Fuite persistante.',
'Salé','URGENTE',DATE_SUB(@maintenant,INTERVAL 30 DAY),'ATTRIBUEE',5,5),

(6,'Chaise cassée','Chaise','Un pied est endommagé.',
'Rabat','NORMALE',DATE_SUB(@maintenant,INTERVAL 15 DAY),'ATTRIBUEE',6,6),

(7,'Freins usés','Vélo','Les freins ne fonctionnent plus.',
'Kénitra','URGENTE',DATE_SUB(@maintenant,INTERVAL 15 DAY),'EN_COURS',7,7),

(8,'Problème de charge','Téléphone','Le téléphone ne charge plus.',
'Salé','URGENTE',DATE_SUB(@maintenant,INTERVAL 15 DAY),'ATTRIBUEE',8,8),

(9,'Batterie défectueuse','PC portable','Autonomie très faible.',
'Kénitra','NORMALE',DATE_SUB(@maintenant,INTERVAL 15 DAY),'ATTRIBUEE',9,1),

(10,'Microphone en panne','Smartphone','Microphone non fonctionnel.',
'Rabat','NORMALE',DATE_SUB(@maintenant,INTERVAL 15 DAY),'ATTRIBUEE',10,8),

(11,'Écran noir','Ordinateur portable','Écran noir au démarrage.',
'Rabat','URGENTE',DATE_SUB(@maintenant,INTERVAL 5 DAY),'OUVERTE',1,1),

(12,'Haut-parleur défectueux','Enceinte','Le son grésille.',
'Salé','NORMALE',DATE_SUB(@maintenant,INTERVAL 5 DAY),'OUVERTE',2,2),

(13,'Machine à café en panne','Cafetière','Ne chauffe plus.',
'Rabat','NORMALE',DATE_SUB(@maintenant,INTERVAL 5 DAY),'OUVERTE',3,3),

(14,'Fermeture cassée','Pantalon','Fermeture éclair bloquée.',
'Kénitra','FAIBLE',DATE_SUB(@maintenant,INTERVAL 5 DAY),'OUVERTE',4,4),

(15,'Évier qui fuit','Évier','Fuite sous le lavabo.',
'Rabat','URGENTE',DATE_SUB(@maintenant,INTERVAL 5 DAY),'OUVERTE',5,5),

(16,'Étagère instable','Étagère','Fixations endommagées.',
'Salé','NORMALE',@maintenant,'OUVERTE',6,6),

(17,'Chaîne de vélo cassée','Vélo','Chaîne à remplacer.',
'Kénitra','NORMALE',@maintenant,'OUVERTE',7,7),

(18,'Caméra défectueuse','Smartphone','Caméra arrière inutilisable.',
'Rabat','NORMALE',DATE_SUB(@maintenant,INTERVAL 4 DAY),'OUVERTE',8,8),

(19,'Routeur instable','Routeur','Connexion interrompue régulièrement.',
'Rabat','URGENTE',@maintenant,'OUVERTE',9,1),

(20,'Ventilateur en panne','Ventilateur','Le moteur ne démarre pas.',
'Salé','NORMALE',@maintenant,'OUVERTE',10,3),

(21,'Lampe défectueuse','Lampe LED','Clignotement permanent.',
'Rabat','FAIBLE',@maintenant,'OUVERTE',1,2),

(22,'Sac à dos abîmé','Sac à dos','Bretelle déchirée.',
'Kénitra','FAIBLE',@maintenant,'OUVERTE',2,4),

(23,'Porte endommagée','Porte en bois','Charnière détachée.',
'Salé','NORMALE',@maintenant,'OUVERTE',3,6),

(24,'Pneu crevé','Vélo','Pneu arrière crevé.',
'Rabat','URGENTE',@maintenant,'OUVERTE',4,7),

(25,'Remplacement du robinet','Robinet','Robinet ancien.',
'Salé','FAIBLE',@maintenant,'ANNULEE',5,5);

INSERT INTO proposition
(id_proposition,message,date_proposition,statut,id_reparateur,id_demande)
VALUES
(1,'Je peux réparer cet ordinateur.',DATE_SUB(@maintenant,INTERVAL 25 DAY),'ACCEPTEE',11,1),
(2,'Je peux examiner la radio.',DATE_SUB(@maintenant,INTERVAL 25 DAY),'ACCEPTEE',12,2),
(3,'Je propose un diagnostic.',DATE_SUB(@maintenant,INTERVAL 25 DAY),'ACCEPTEE',13,3),
(4,'Je peux effectuer la retouche.',DATE_SUB(@maintenant,INTERVAL 25 DAY),'ACCEPTEE',14,4),
(5,'Je peux intervenir sur la fuite.',DATE_SUB(@maintenant,INTERVAL 25 DAY),'ACCEPTEE',15,5),
(6,'Je peux réparer la chaise.',DATE_SUB(@maintenant,INTERVAL 10 DAY),'ACCEPTEE',16,6),
(7,'Je peux remplacer les freins.',DATE_SUB(@maintenant,INTERVAL 10 DAY),'ACCEPTEE',17,7),
(8,'Je peux vérifier le connecteur.',DATE_SUB(@maintenant,INTERVAL 10 DAY),'ACCEPTEE',11,8),
(9,'Je peux diagnostiquer la batterie.',DATE_SUB(@maintenant,INTERVAL 10 DAY),'ACCEPTEE',18,9),
(10,'Je peux examiner le microphone.',DATE_SUB(@maintenant,INTERVAL 10 DAY),'ACCEPTEE',12,10),
(11,'Je suis également disponible.',DATE_SUB(@maintenant,INTERVAL 25 DAY),'REFUSEE',18,1),
(12,'Je propose une réparation.',DATE_SUB(@maintenant,INTERVAL 25 DAY),'REFUSEE',11,2),
(13,'Je peux vérifier le moteur.',DATE_SUB(@maintenant,INTERVAL 25 DAY),'REFUSEE',18,3),
(14,'Je peux diagnostiquer cet écran.',@maintenant,'EN_ATTENTE',11,11),
(15,'Je suis disponible cette semaine.',@maintenant,'EN_ATTENTE',18,11),
(16,'Je peux tester les composants.',@maintenant,'EN_ATTENTE',12,12),
(17,'Je propose un diagnostic gratuit.',@maintenant,'EN_ATTENTE',13,13),
(18,'Je peux remplacer la fermeture.',@maintenant,'RETIREE',14,14),
(19,'Je suis disponible pour intervenir.',@maintenant,'EN_ATTENTE',15,15),
(20,'Je peux vérifier la caméra.',@maintenant,'EN_ATTENTE',12,18);

INSERT INTO creneau
(id_creneau,date_debut,date_fin,id_reparateur)
VALUES
(1,TIMESTAMP(@jour-INTERVAL 14 DAY,'09:00:00'),TIMESTAMP(@jour-INTERVAL 14 DAY,'10:00:00'),11),
(2,TIMESTAMP(@jour-INTERVAL 13 DAY,'09:00:00'),TIMESTAMP(@jour-INTERVAL 13 DAY,'10:00:00'),12),
(3,TIMESTAMP(@jour-INTERVAL 12 DAY,'09:00:00'),TIMESTAMP(@jour-INTERVAL 12 DAY,'10:00:00'),13),
(4,TIMESTAMP(@jour-INTERVAL 11 DAY,'09:00:00'),TIMESTAMP(@jour-INTERVAL 11 DAY,'10:00:00'),14),
(5,TIMESTAMP(@jour-INTERVAL 10 DAY,'09:00:00'),TIMESTAMP(@jour-INTERVAL 10 DAY,'10:00:00'),15),
(6,TIMESTAMP(@jour+INTERVAL 2 DAY,'09:00:00'),TIMESTAMP(@jour+INTERVAL 2 DAY,'10:00:00'),16),
(7,TIMESTAMP(@jour+INTERVAL 1 DAY,'09:00:00'),TIMESTAMP(@jour+INTERVAL 1 DAY,'10:00:00'),17),
(8,TIMESTAMP(@jour+INTERVAL 3 DAY,'09:00:00'),TIMESTAMP(@jour+INTERVAL 3 DAY,'10:00:00'),11),
(9,TIMESTAMP(@jour+INTERVAL 4 DAY,'09:00:00'),TIMESTAMP(@jour+INTERVAL 4 DAY,'10:00:00'),18),
(10,TIMESTAMP(@jour+INTERVAL 5 DAY,'09:00:00'),TIMESTAMP(@jour+INTERVAL 5 DAY,'10:00:00'),12),
(11,TIMESTAMP(@jour+INTERVAL 1 DAY,'10:00:00'),TIMESTAMP(@jour+INTERVAL 1 DAY,'11:00:00'),11),
(12,TIMESTAMP(@jour+INTERVAL 5 DAY,'14:00:00'),TIMESTAMP(@jour+INTERVAL 5 DAY,'15:00:00'),11),
(13,TIMESTAMP(@jour+INTERVAL 7 DAY,'10:00:00'),TIMESTAMP(@jour+INTERVAL 7 DAY,'11:00:00'),11),
(14,TIMESTAMP(@jour+INTERVAL 2 DAY,'09:00:00'),TIMESTAMP(@jour+INTERVAL 2 DAY,'10:00:00'),12),
(15,TIMESTAMP(@jour+INTERVAL 6 DAY,'10:00:00'),TIMESTAMP(@jour+INTERVAL 6 DAY,'11:00:00'),12),
(16,TIMESTAMP(@jour+INTERVAL 8 DAY,'14:00:00'),TIMESTAMP(@jour+INTERVAL 8 DAY,'15:00:00'),12),
(17,TIMESTAMP(@jour+INTERVAL 1 DAY,'09:00:00'),TIMESTAMP(@jour+INTERVAL 1 DAY,'10:00:00'),13),
(18,TIMESTAMP(@jour+INTERVAL 4 DAY,'11:00:00'),TIMESTAMP(@jour+INTERVAL 4 DAY,'12:00:00'),13),
(19,TIMESTAMP(@jour+INTERVAL 7 DAY,'14:00:00'),TIMESTAMP(@jour+INTERVAL 7 DAY,'15:00:00'),13),
(20,TIMESTAMP(@jour+INTERVAL 2 DAY,'10:00:00'),TIMESTAMP(@jour+INTERVAL 2 DAY,'11:00:00'),14),
(21,TIMESTAMP(@jour+INTERVAL 5 DAY,'14:00:00'),TIMESTAMP(@jour+INTERVAL 5 DAY,'15:00:00'),14),
(22,TIMESTAMP(@jour+INTERVAL 2 DAY,'10:00:00'),TIMESTAMP(@jour+INTERVAL 2 DAY,'11:00:00'),15),
(23,TIMESTAMP(@jour+INTERVAL 6 DAY,'09:00:00'),TIMESTAMP(@jour+INTERVAL 6 DAY,'10:00:00'),15),
(24,TIMESTAMP(@jour+INTERVAL 4 DAY,'09:00:00'),TIMESTAMP(@jour+INTERVAL 4 DAY,'10:00:00'),16),
(25,TIMESTAMP(@jour+INTERVAL 7 DAY,'14:00:00'),TIMESTAMP(@jour+INTERVAL 7 DAY,'15:00:00'),16),
(26,TIMESTAMP(@jour+INTERVAL 3 DAY,'10:00:00'),TIMESTAMP(@jour+INTERVAL 3 DAY,'11:00:00'),17),
(27,TIMESTAMP(@jour+INTERVAL 6 DAY,'14:00:00'),TIMESTAMP(@jour+INTERVAL 6 DAY,'15:00:00'),17),
(28,TIMESTAMP(@jour+INTERVAL 2 DAY,'09:00:00'),TIMESTAMP(@jour+INTERVAL 2 DAY,'10:00:00'),18),
(29,TIMESTAMP(@jour+INTERVAL 5 DAY,'11:00:00'),TIMESTAMP(@jour+INTERVAL 5 DAY,'12:00:00'),18),
(30,TIMESTAMP(@jour+INTERVAL 8 DAY,'14:00:00'),TIMESTAMP(@jour+INTERVAL 8 DAY,'15:00:00'),18);

INSERT INTO rendez_vous
(id_rdv,date_reservation,statut,id_proposition,id_creneau)
VALUES
(1,DATE_SUB(@maintenant,INTERVAL 20 DAY),'TERMINE',1,1),
(2,DATE_SUB(@maintenant,INTERVAL 20 DAY),'TERMINE',2,2),
(3,DATE_SUB(@maintenant,INTERVAL 20 DAY),'TERMINE',3,3),
(4,DATE_SUB(@maintenant,INTERVAL 20 DAY),'TERMINE',4,4),
(5,DATE_SUB(@maintenant,INTERVAL 20 DAY),'TERMINE',5,5),
(6,DATE_SUB(@maintenant,INTERVAL 7 DAY),'EN_ATTENTE',6,6),
(7,DATE_SUB(@maintenant,INTERVAL 7 DAY),'CONFIRME',7,7),
(8,DATE_SUB(@maintenant,INTERVAL 7 DAY),'REFUSE',8,8),
(9,DATE_SUB(@maintenant,INTERVAL 7 DAY),'ANNULE',9,9),
(10,DATE_SUB(@maintenant,INTERVAL 7 DAY),'EN_ATTENTE',10,10);

INSERT INTO compte_rendu
(id_compte_rendu,diagnostic,resultat,date_redaction,id_rdv)
VALUES
(1,'Connecteur d’alimentation remplacé.','REPARE',DATE_SUB(@maintenant,INTERVAL 13 DAY),1),
(2,'Composant audio remplacé.','REPARE',DATE_SUB(@maintenant,INTERVAL 12 DAY),2),
(3,'Moteur définitivement endommagé.','IRREPARABLE',DATE_SUB(@maintenant,INTERVAL 11 DAY),3),
(4,'Couture réparée et renforcée.','REPARE',DATE_SUB(@maintenant,INTERVAL 10 DAY),4),
(5,'Joint remplacé, une seconde intervention est nécessaire.','A_REVOIR',DATE_SUB(@maintenant,INTERVAL 9 DAY),5);

UPDATE utilisateur
SET date_inscription=DATE_SUB(UTC_TIMESTAMP(),INTERVAL 60 DAY)
WHERE id_utilisateur BETWEEN 1 AND 18
AND email LIKE '%@repaircafe.test';
COMMIT;