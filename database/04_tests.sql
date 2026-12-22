USE repair_cafe;

SELECT 'utilisateur' AS nom_table,18 AS attendu,COUNT(*) AS obtenu FROM utilisateur
UNION ALL
SELECT 'beneficiaire',10,COUNT(*) FROM beneficiaire
UNION ALL
SELECT 'reparateur',8,COUNT(*) FROM reparateur
UNION ALL
SELECT 'competence',8,COUNT(*) FROM competence
UNION ALL
SELECT 'posseder',14,COUNT(*) FROM posseder
UNION ALL
SELECT 'demande',25,COUNT(*) FROM demande
UNION ALL
SELECT 'proposition',20,COUNT(*) FROM proposition
UNION ALL
SELECT 'creneau',30,COUNT(*) FROM creneau
UNION ALL
SELECT 'rendez_vous',10,COUNT(*) FROM rendez_vous
UNION ALL
SELECT 'compte_rendu',5,COUNT(*) FROM compte_rendu;
SELECT 'Role unique' AS verification,COUNT(*) AS anomalies
FROM utilisateur u
LEFT JOIN beneficiaire b ON b.id_utilisateur=u.id_utilisateur
LEFT JOIN reparateur r ON r.id_utilisateur=u.id_utilisateur
WHERE (b.id_utilisateur IS NOT NULL)+(r.id_utilisateur IS NOT NULL)<>1

UNION ALL

SELECT 'Qualification des reparateurs',COUNT(*)
FROM proposition p
JOIN demande d ON d.id_demande=p.id_demande
LEFT JOIN posseder po ON po.id_reparateur=p.id_reparateur
AND po.id_competence=d.id_competence
WHERE po.id_competence IS NULL

UNION ALL

SELECT 'Chevauchement de creneaux',COUNT(*)
FROM creneau c1
JOIN creneau c2 ON c1.id_reparateur=c2.id_reparateur
AND c1.id_creneau<c2.id_creneau
WHERE c1.date_debut<c2.date_fin
AND c2.date_debut<c1.date_fin

UNION ALL

SELECT 'Coherence des rendez-vous',COUNT(*)
FROM rendez_vous rv
JOIN proposition p ON p.id_proposition=rv.id_proposition
JOIN creneau c ON c.id_creneau=rv.id_creneau
WHERE p.id_reparateur<>c.id_reparateur
OR p.statut<>'ACCEPTEE'

UNION ALL

SELECT 'Coherence des dates',COUNT(*)
FROM demande d
JOIN utilisateur u ON u.id_utilisateur=d.id_beneficiaire
WHERE d.date_publication<u.date_inscription;