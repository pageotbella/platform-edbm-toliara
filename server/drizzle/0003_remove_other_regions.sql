-- Restreint la plateforme à la seule région Atsimo-Andrefana.
-- Supprime les opportunités et projets PTF hors région, puis les régions elles-mêmes
-- (les districts et communes correspondants sont supprimés en cascade).

DELETE FROM opportunities
WHERE region_id IN (SELECT id FROM regions WHERE code <> 'ATSIMO-ANDREFANA');

DELETE FROM partner_projects
WHERE region_id IN (SELECT id FROM regions WHERE code <> 'ATSIMO-ANDREFANA');

DELETE FROM regions
WHERE code <> 'ATSIMO-ANDREFANA';
