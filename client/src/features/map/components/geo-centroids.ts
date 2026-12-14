// Centroïdes des districts et communes d'Atsimo-Andrefana, pour recentrer la carte
// sur le district / la commune choisis dans le formulaire (étape 2).
// Source : geoBoundaries MDG ADM2 / ADM3 (CC BY 3.0 IGO), centroïdes approximatifs.
// Valeurs [latitude, longitude] indexées par le nom tel qu'il figure en base.

export const DISTRICT_CENTROIDS: Record<string, [number, number]> = {
  "Ampanihy Ouest": [-24.52304, 44.48098],
  "Ankazoabo": [-22.16948, 44.67903],
  "Benenitra": [-23.40311, 45.08667],
  "Beroroha": [-21.48537, 45.20292],
  "Betioky Sud": [-23.678, 44.49379],
  "Morombe": [-22.01649, 43.70623],
  "Sakaraha": [-22.78652, 44.44128],
  "Toliara I": [-23.34023, 43.65942],
  "Toliara II": [-23.2301, 43.79255],
};

export const COMMUNE_CENTROIDS: Record<string, [number, number]> = {
  "Ampanihy": [-24.83366, 44.59664],
  "Itampolo": [-24.50787, 44.04009],
  "Ankazoabo": [-22.31221, 44.47761],
  "Benenitra": [-23.26901, 45.13632],
  "Beroroha": [-21.42833, 45.25419],
  "Beheloka": [-23.9877, 43.8657],
  "Betioky": [-23.80297, 44.47635],
  "Basibasy": [-22.05341, 43.6206],
  "Befandefa": [-22.1464, 43.35963],
  "Morombe": [-21.76081, 43.50394],
  "Ilakaka": [-22.88523, 45.26666],
  "Mahaboboka": [-22.80983, 44.25422],
  "Sakaraha": [-22.90782, 44.61461],
  "Toliara": [-23.34023, 43.65942],
  "Anakao": [-23.72524, 43.66576],
  "Ankilimalinika": [-22.99451, 43.61476],
  "Belalanda": [-23.17614, 43.65865],
  "Maromiandra": [-23.05134, 43.78844],
  "Miary": [-23.29949, 43.74567],
  "Saint-Augustin": [-23.52985, 43.79831],
};
