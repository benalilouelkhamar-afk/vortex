# VORTEX MA — Gaming Store

Site boutique pour [@vortex___ma](https://instagram.com/vortex___ma) : gaming gear, setup, performance. Livraison partout au Maroc.

## Concept
- **Hero « Vortex »** : tourbillon de 22 000 particules en WebGL (Three.js), qui suit la souris et s'aspire au scroll.
- **Exploded view** : un clavier 65 % en 3D (CSS) qui se démonte couche par couche au scroll (keycaps, switches Hall Effect, plate, PCB, boîtier).
- **Setup Builder** : choisir souris + clavier + casque, total auto, ajout au panier en 1 clic.
- Boutique avec filtres / recherche / tri, fiche produit avec tilt 3D, panier persistant.
- **Commande** : le panier génère un message WhatsApp (nom, téléphone, ville, adresse) ou copie la commande pour un DM Instagram.

## À modifier
Tout est dans `js/data.js` :
- `STORE.whatsapp` → mettre le vrai numéro (ex. `212612345678`).
- **Prix** : prix indicatifs, à confirmer par la boutique.
- Specs produits : à vérifier avec les fiches officielles.
- Photos : `assets/img/products/` (issues du feed Instagram).

## Lancer
Site statique, aucune build. En local : `python3 -m http.server` puis ouvrir http://localhost:8000.
Déploiement : Vercel / Netlify / GitHub Pages (dossier racine).

## Pages
`index.html` (accueil) · `boutique.html` · `produit.html?id=…`

Captures : `screenshots/`.
