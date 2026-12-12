/* ==========================================================================
   ALTO — BIBLIOTHÈQUE D'IMAGES
   --------------------------------------------------------------------------
   TOUTES les images des pages (hors projets) sont rassemblées ici.
   Les photos des projets sont dans js/data/projets-data.js.

   Pour remplacer une image provisoire par une vraie photo du studio :
   remplacez simplement l'URL, par exemple :
       hero: "assets/images/accueil-hero.jpg",

   Dans le HTML, une image est reliée à cette liste par son attribut
   data-img :  <img data-img="accueil.hero" alt="...">
   Le script main.js remplit automatiquement son adresse.

   Images provisoires : photographies libres de droits Unsplash
   (licence Unsplash, usage commercial autorisé, sans attribution requise).
   ========================================================================== */

/* Petite fonction utilitaire : construit l'URL d'une photo Unsplash
   à partir de son identifiant. La taille est ajustée par main.js.      */
function unsplash(id) {
  return "https://images.unsplash.com/photo-" + id + "?auto=format&fit=crop&q=80&w=1600";
}

const IMAGES = {
  commun: {
    // Bloc final « Parlons de votre prochain lieu » : salon clair, canapé et tableau
    cta: unsplash("1600210491369-e753d80a41f3"),
  },

  accueil: {
    // Villa contemporaine et piscine à l'heure dorée
    hero: unsplash("1544984243-ec57ea16fe25"),
    // Architecte dessinant un plan au crayon et à la règle
    studio: unsplash("1503387762-592deb58ef4e"),
    // Témoignage : portrait du client + intérieur livré
    temoignagePortrait: unsplash("1583264277168-58ceba4b84e7"),
    temoignageProjet: unsplash("1724582586529-62622e50c0b3"),
    // « Ce qui nous distingue » : architecte travaillant sur une maquette
    distingue: unsplash("1772442198907-765685249ea4"),
  },

  services: {
    architecture: unsplash("1523217582562-09d0def993a6"),   // maison blanche en béton
    interieur: unsplash("1691036561573-4b76998b60de"),      // salon meublé, tableau
    visualisation: unsplash("1603901622056-0a5bee231395"),  // plans, crayons, règle
    materiaux: unsplash("1749212387838-c4c4e6e58348"),      // échantillons de marbre et de pierre
  },

  apropos: {
    intro: unsplash("1542621334-a254cf47733d"),             // crayon posé sur un plan
    fondateur: unsplash("1601993957728-1e56ab70c5a8"),      // escalier minimaliste
    associee: unsplash("1763485956023-49c4a03283fd"),       // salle de bain, vasque béton
    approcheEcoute: unsplash("1667400104764-a5fd01a919b0"), // nuancier sur des plans
    approcheDetail: unsplash("1763076470404-23554ef26747"), // échantillons de matériaux
    approcheMatiere: unsplash("1752321531399-1e2b66043b52"),// textures et matières
  },

  contact: {
    visuel: unsplash("1698846296220-e44d9d4b9100"),         // plan dessiné à la main
  },

  // Page « Professionnels » : photos provisoires reprises des autres pages,
  // à remplacer par des images du studio (matériauthèque, atelier, chantier…)
  professionnels: {
    hero: unsplash("1749212387838-c4c4e6e58348"),           // échantillons de marbre et de pierre
    collaboration: unsplash("1603901622056-0a5bee231395"),  // plans, crayons, règle
    appel: unsplash("1523217582562-09d0def993a6"),          // maison blanche en béton
  },
};
