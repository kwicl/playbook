// Synchronisation des données SkyAra dans une feuille Google Sheets.
// À coller dans Extensions > Apps Script de la feuille, puis déployer
// comme « Application Web » (Exécuter en tant que : moi ; Accès : tout le monde).
// Voir docs/GOOGLE-SHEETS.md pour les étapes.
//
// L'application envoie toujours une requête POST (corps JSON, type text/plain) :
//   { key, action: "get" }          renvoie { data, t }  (data = null si rien n'est enregistré)
//   { key, action: "put", data }    enregistre et renvoie { t }
// En cas d'erreur : { error: "..." } ; code incorrect : { error: "code" }.
//
// Stockage : onglet « etat ». A1 = date d'enregistrement (ms), A2 et suivantes =
// le JSON des données découpé en morceaux (une cellule Google Sheets contient
// au plus 50 000 caractères). L'état précédent est copié dans l'onglet « precedent ».

// Mets ici ton code secret : le même que celui tapé sur chaque appareil.
var CODE = "change-moi";

// Identifiant de la feuille (dans son lien, entre /d/ et /edit).
// Laisse vide si le script est ouvert depuis la feuille (Extensions > Apps Script).
var FEUILLE_ID = "";

var PART = 40000;

function sortie(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function onglet(nom) {
  var ss = FEUILLE_ID ? SpreadsheetApp.openById(FEUILLE_ID) : SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(nom) || ss.insertSheet(nom);
}

function lire(nom) {
  var sh = onglet(nom), n = sh.getLastRow();
  if (n < 2) return null;
  var v = sh.getRange(1, 1, n, 1).getValues();
  var txt = "";
  for (var i = 1; i < n; i++) txt += String(v[i][0]);
  return { t: Number(v[0][0]) || 0, txt: txt };
}

function ecrire(nom, t, txt) {
  var sh = onglet(nom), rows = [[t]];
  for (var i = 0; i < txt.length; i += PART) rows.push(["'" + txt.slice(i, i + PART)]);
  sh.clear();
  sh.getRange(1, 1, rows.length, 1).setValues(rows);
}

function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents);
    if (CODE === "change-moi" || String(body.key || "") !== CODE) return sortie({ error: "code" });
    if (body.action === "get") {
      var cur = lire("etat");
      if (!cur) return sortie({ data: null, t: 0 });
      return sortie({ data: JSON.parse(cur.txt), t: cur.t });
    }
    if (body.action === "put") {
      var d = body.data;
      if (!d || typeof d !== "object" || !Array.isArray(d.stations)) return sortie({ error: "données invalides" });
      var lock = LockService.getScriptLock();
      lock.waitLock(20000);
      try {
        var old = lire("etat");
        if (old) ecrire("precedent", old.t, old.txt);
        var t = Date.now();
        ecrire("etat", t, JSON.stringify(d));
        return sortie({ t: t });
      } finally {
        lock.releaseLock();
      }
    }
    return sortie({ error: "action inconnue" });
  } catch (err) {
    return sortie({ error: String(err.message || err) });
  }
}

// À lancer une fois depuis l'éditeur (bouton Exécuter) pour autoriser l'accès à la feuille.
function autoriser() {
  onglet("etat");
  return "ok";
}

function doGet() {
  return sortie({ ok: true, app: "SkyAra" });
}
