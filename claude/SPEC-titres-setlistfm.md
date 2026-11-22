# Spec — titres imposés + setlist.fm obligatoire (demande de Dorian, 2026-11-23)

## 1. Titre d'album imposé (calculé, plus saisi)

Format : `Live at <lieu> (<année>)` ; Jellyfin : `<Artiste> - Live at <lieu> (<année>)`.

Choix du `<lieu>`, premier champ rempli dans cet ordre :
1. festival (vrai festival uniquement) → `Live at Rock am Ring (2025)`
2. sinon salle → `Live at Stade de France (2026)` (pas la ville : ni Saint-Denis ni Paris)
3. sinon ville → `Live in Mexico City (2025)` (« in » pour une ville, « at » sinon — proposé, Dorian n'a pas tranché explicitement : lui reconfirmer)
4. émission / livestream (Taratata, MTV Unplugged, Livestream…) → son nom : `MTV Unplugged (2022)`

- Le titre n'est plus éditable : il se recalcule depuis les champs. Si le titre déplaît, on corrige le champ.
- **Case à cocher « titre manuel (exceptionnel) »** : débloque la saisie libre pour les cas hors règle.
- Prérequis : **séparer tournée et festival**. Aujourd'hui `album.festival` contient aussi des tournées
  (« The Clancy World Tour », « Scaled and Icy », « 2026 Tournée »…). Créer `album.tour`, migrer les
  tournées dedans ; `festival` ne garde que les vrais festivals. La tournée reste affichée sur la fiche.
- Jellyfin : le nom du clip ne vient plus du nom de fichier (figé au rendu, ex. « PLK - PLK - Concert au
  Stade de France (diffusion en direct) ») ; l'écrire via l'API comme l'année (`jellyfin.sync_video_meta`),
  **sans renommer les fichiers** (garder l'historique de lecture).
- Reprise de l'existant : produire le tableau des 38 albums (titre actuel → titre calculé) et le faire
  **valider par Dorian avant application** (données prod partagées).

## 2. setlist.fm obligatoire, source de vérité

- À chaque import : un lien setlist.fm est requis. L'IA le cherche (déjà : `setlistfm.lookup_flexible`) ;
  sinon, sur la **toute première page d'import**, un champ où coller le lien suffit.
- Coller le lien remplit automatiquement : artiste, date exacte, salle, ville, pays, festival, tournée,
  setlist, invités → et le titre est généré (règle §1).
- Existant : `setlistfm.lookup_by_url` / `parse_setlist` renvoie déjà venue, city, country (code), tour,
  morceaux + invités (`with`). **À vérifier** : setlist.fm n'a pas de champ « festival » dédié dans l'API
  (il apparaît souvent dans le nom de la salle, de la tournée ou `info`) → définir comment le détecter.
- **Mettre à jour un album existant** depuis setlist.fm (bouton dans la gestion de l'album), pas
  seulement à la création.
- **Lien cliquable vers setlist.fm sur la fiche album** (exigé aussi par les CGU setlist.fm :
  `meta.setlistfm_url`).
- **Case à cocher « saisie manuelle »**, totale ou partielle (ex. corriger seulement la date) : setlist.fm
  se trompe parfois sur les petites dates peu fréquentées. Les champs corrigés à la main ne doivent pas être
  écrasés par une mise à jour setlist.fm suivante.

## Contraintes
- Preprod d'abord, prod sur accord explicite (règles du projet). i18n FR/EN, DA (`config-ia/claude/DA.md`).
- Volume `projects/` partagé prod/preprod : la preprod n'écrit que les albums qu'elle possède
  (`covers.owns_shared_files`).
- Quota setlist.fm : 2 req/s, 1440/jour (cache déjà en place).
