# Structure des données (document `vision/state`, version 5)

```
{
  v: 5,
  axes:     [{ id, n (nom), k (couleur), def (objectif final) }],
  stations: [{ id, t (titre), d ("AAAA-MM"), a (id du bandeau), s (done|doing|plan|fore),
               k (st|sub|fin), g (chiffre visé), n (notes), o (id d'un objectif lié),
               j ("1" ou "15" : jour du mois, absent = 15) }],
  links:    [{ id, from, to, d ("AAAA-MM"), t (fusion|corr), n (raison) }],
  obj:      [{ id, a (id du bandeau), t, u (unité), s0 (départ), v (valeur actuelle), g (cible),
               from, dl ("AAAA-MM"), r (résultat concret), det (détail des moyens),
               m: [{ id, t, d, x (fait) }], log: [{ d, v, n }] }],
  real:     [{ id, t (ce qui s'est passé), d ("AAAA-MM"), a (id du bandeau),
               st (id de la station prévue correspondante, ou ""), n (détails), j ("1" ou "15") }],
  xl:       [{ id, from, to (id d'une station ou d'un fait réel), n (raison) }],
  im:       null | { cap (capital de départ en DH), d ("AAAA-MM" début), lv: [6 × { m (durée en mois), r (rendement %) }],
               nd: { "<chemin>": { t (nom du bien), m, r } } }
}
```

Hors claude.ai, le même objet est stocké dans une feuille Google Sheets par le script `google/Code.gs` : onglet `etat`, A1 = date d'enregistrement en ms, A2 et suivantes = le JSON découpé en morceaux de 40 000 caractères. L'état précédent est gardé dans l'onglet `precedent`. Sur chaque appareil, localStorage garde le lien du script (clé `skyara_sheet`) et le code secret (clé `skyara_key`).

Avant le 2026-12-19, ces données étaient dans Upstash Redis (clé `skyara:state`). Elles y restent ; la copie locale de chaque appareil remplit la feuille au premier branchement.

Couleurs de bandeau (`k`) : bleu, rouge, violet, turquoise, magenta, indigo, ardoise, noir.

Migrations : un état sans `axes`, `links` ou `k` reçoit les valeurs par défaut. Un état ancien avec `ind` (indicateurs) est converti en `obj`.

Version 5 : ajout de `real` (volet Réel) et `xl` (liaisons entre points). Un état v4 reçoit `real: []` et `xl: []`, rien n'est effacé. Supprimer un point retire ses liaisons `xl` et vide le `st` des faits réels qui le visaient.
Champ `j` (facultatif) : un point sans `j` reste placé au 15 du mois, comme avant.
Champ `c` (facultatif) sur `stations` et `obj` : coût `{ t: "acq" (acquisition) | "rev" (revient futur estimé), e: montant estimé en DH, r: dépensé à ce jour en DH, n: détail du calcul }`. Absent = aucun coût saisi.
Champ `im` (facultatif, 2026-12-19) : arbre immobilier. Chemin d'étape : `"1"` = départ, `"11"` et `"12"` = ses deux suites, et ainsi de suite sur 6 niveaux (63 étapes). `lv` donne la durée et le rendement par année ; `nd` ne garde que les valeurs saisies pour une étape précise (absentes = valeur de l'année). Calcul : gain = investissement × r / 100, capital = investissement + gain, partagé en deux pour les deux étapes suivantes. Un état sans `im` reste valide (`im: null`), rien n'est effacé.
