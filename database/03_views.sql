USE repair_cafe;

CREATE OR REPLACE VIEW v_competences_reparateurs AS
SELECT
    u.id_utilisateur AS id_reparateur,
    u.nom,
    u.prenom,
    c.id_competence,
    c.libelle
FROM utilisateur u
JOIN reparateur r
    ON u.id_utilisateur = r.id_utilisateur
JOIN posseder p
    ON r.id_utilisateur = p.id_reparateur
JOIN competence c
    ON p.id_competence = c.id_competence;

CREATE OR REPLACE VIEW v_dashboard_reparateur AS
SELECT
    r.id_utilisateur AS id_reparateur,
    u.nom,
    u.prenom,

    (SELECT COUNT(*)
     FROM posseder p
     WHERE p.id_reparateur = r.id_utilisateur)
     AS nombre_competences,

    (SELECT COUNT(*)
     FROM proposition p
     WHERE p.id_reparateur = r.id_utilisateur
     AND p.statut = 'EN_ATTENTE')
     AS propositions_en_attente,

    (SELECT COUNT(*)
     FROM proposition p
     WHERE p.id_reparateur = r.id_utilisateur
     AND p.statut = 'ACCEPTEE')
     AS propositions_acceptees,

    (SELECT COUNT(*)
     FROM rendez_vous rv
     JOIN proposition p
         ON rv.id_proposition = p.id_proposition
     WHERE p.id_reparateur = r.id_utilisateur
     AND rv.statut IN ('EN_ATTENTE', 'CONFIRME'))
     AS rendez_vous_actifs,

    (SELECT COUNT(*)
     FROM rendez_vous rv
     JOIN proposition p
         ON rv.id_proposition = p.id_proposition
     WHERE p.id_reparateur = r.id_utilisateur
     AND rv.statut = 'TERMINE')
     AS interventions_terminees

FROM reparateur r
JOIN utilisateur u
    ON r.id_utilisateur = u.id_utilisateur;