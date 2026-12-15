# Charte Graphique Complète — Maison d'Édition Jupiter

**Slogan principal :** *Impact. Innovative. Intellectual.*  
**Slogan d'univers :** *Chaque livre ouvre un nouvel univers.*  
**Positionnement :** Maison d'édition généraliste moderne basée à Madagascar, ouverte à tous les genres littéraires et à un public international.

---

## 1. Contenu du dossier `charte-graphique-jupiter`

| Dossier | Contenu |
| :--- | :--- |
| `01-logos/` | Monogramme transparent `jt` (PNG, WebP, favicons 64/180/192px), logos horizontal & vertical (SVG + PNG HD), planète Jupiter (SVG + PNG), bannière et favicon de référence |
| `02-gifs/` | 3 GIFs animés officiels : `jupiter-loader-orbite.gif`, `jupiter-planete-orbite.gif`, `jupiter-banniere-reveal.gif` |
| `03-couleurs/` | Tokens CSS (`palette-jupiter.css`), JSON (`palette-jupiter.json`), planche visuelle (`palette-jupiter.svg` & `.png`) |
| `04-polices/` | Fichiers `.woff2` locaux d'`Inter` et `Playfair Display` + feuille `@font-face` (`typographie.css`) |
| `05-pictos/` | Pictogrammes de marque (`jupiter-etoile-4-branches.svg`, `jupiter-orbite.svg`, `jupiter-monogram-flat.svg`) et 23 pictogrammes d'interface vectoriels SVG |
| `06-charte-graphique/` | Le présent document (`CHARTE_GRAPHIQUE_JUPITER.md`) et le livret visuel interactif hors-ligne (`charte-graphique.html`) |

---

## 2. Identité de marque & Valeurs

- **Raison d'être :** Jupiter symbolise une planète, un univers et une destination intellectuelle où chaque ouvrage ouvre la porte à de nouvelles histoires, cultures et connaissances.
- **Piliers éditoriaux :** Connaissance • Créativité • Innovation • Culture • Découverte • Excellence éditoriale.
- **Coordonnées officielles :**
  - **Email :** `maisondeditionjupiter@gmail.com`
  - **Téléphones :** `034 87 737 15` / `032 51 278 80`
  - **Adresse :** Lot VB II 1032, Malaza Tanjombato, Madagascar
  - **Facebook :** Maison d'édition Jupiter
  - **TikTok :** `jupiter.korean.re`
  - **Instagram :** `jupiter_head_art`

---

## 3. Système de Logos

### Déclinaisons officielles (`01-logos/`)
1. **Monogramme sphérique `jt`** (`jupiter-monogram-transparent.png/.webp`) : issu de `favicon.jpeg`, détouré sur fond transparent sans déformation. Utilisé pour le favicon, les icônes d'application, l'écran de chargement, la navigation et l'espace client.
2. **Logo horizontal** (`jupiter-logo-horizontal.svg/.png`) : usage prioritaire pour les en-têtes web, factures, documents administratifs et bannières larges.
3. **Logo vertical** (`jupiter-logo-vertical.svg/.png`) : usage dédié aux couvertures, affiches, réseaux sociaux (profils carrés) et écrans d'introduction.
4. **Planète Jupiter** (`jupiter-planete.svg/.png`) : élément illustratif signature en teintes claires violet/lavande/rose avec anneau incliné et livres en orbite.

### Règles d'usage & interdits
- **Zone de protection :** conserver tout autour du logo une marge minimale équivalente à la hauteur de la lettre `j` du monogramme.
- **Taille minimale :** `32 × 32 px` pour le monogramme seul ; `140 px` de large pour le verrouillage horizontal.
- **Interdits absolus :** ne jamais étirer ou écraser les proportions, ne jamais recolorer le monogramme dans une couleur sans rapport avec la palette Jupiter, ne jamais poser le logo sur un fond sombre non prévu dans le système clair sans contraste suffisant.

---

## 4. Palette Chromatique — Design Clair Obligatoire

**Règle fondamentale :** L'univers digital de Maison d'Édition Jupiter repose sur une **esthétique claire, lumineuse et éditoriale**. Les fonds sombres sont proscrits pour l'interface web et le back-office.

| Nom | Code HEX | RGB | HSL | Usage principal |
| :--- | :--- | :--- | :--- | :--- |
| **Violet Jupiter** | `#A77CC3` | `rgb(167, 124, 195)` | `hsl(276, 37%, 63%)` | Couleur de marque, liens actifs, boutons primaires, icônes clés |
| **Lavande** | `#B9A1E6` | `rgb(185, 161, 230)` | `hsl(261, 58%, 77%)` | Anneaux orbitaux, contours focus, dégradés |
| **Rose Pastel** | `#E6A6C8` | `rgb(230, 166, 200)` | `hsl(328, 56%, 78%)` | Badges promotion, halos doux, point de départ du dégradé |
| **Blanc Pur** | `#FFFFFF` | `rgb(255, 255, 255)` | `hsl(0, 0%, 100%)` | Fond principal, cartes livres, header sticky, back-office |
| **Gris Lavande Clair** | `#F5F4F8` | `rgb(245, 244, 248)` | `hsl(255, 22%, 96%)` | Sections secondaires, pied de page, badges neutres |
| **Voile Lavande** | `#FAF9FD` | `rgb(250, 249, 253)` | `hsl(255, 50%, 98%)` | Écrin d'introduction, panneaux latéraux, fonds de formulaires |
| **Encre Principale** | `#24212B` | `rgb(36, 33, 43)` | `hsl(258, 13%, 15%)` | Titres H1–H4 et texte courant (contraste > 14:1 sur `#FFFFFF`) |
| **Texte Secondaire** | `#5F596E` | `rgb(95, 89, 110)` | `hsl(257, 11%, 39%)` | Descriptions, auteurs, métadonnées, légendes |

### Dégradés officiels
- **Dégradé Signature :** `linear-gradient(135deg, #E6A6C8 0%, #B9A1E6 50%, #A77CC3 100%)`
- **Halo Planétaire Clair :** `radial-gradient(circle at 50% 35%, #FFFFFF 0%, #FAF9FD 48%, #F2ECF9 100%)`
- **Bordure discrète :** `rgba(167, 124, 195, 0.18)`
- **Ombre douce cartes :** `0 14px 40px -16px rgba(36, 33, 43, 0.08)`

---

## 5. Typographie (`04-polices/`)

| Rôle | Police | Graisses | Usage |
| :--- | :--- | :--- | :--- |
| **Titres & Éditorial** | `Playfair Display` | `600 SemiBold`, `700 Bold`, `700 Bold Italic` | Titres de pages, noms de collections, titres de livres, mot-symbole JUPITER |
| **Interface & Corps** | `Inter` | `400 Regular`, `500 Medium`, `600 SemiBold`, `700 Bold`, `400 Italic` | Navigation, boutons, prix, formulaires, descriptions longues, tableaux admin |

### Échelle recommandée
- **Hero H1 :** `48px – 54px` (`Playfair Display Bold`, interlignage `1.12`)
- **Titre de section H2 :** `30px – 36px` (`Playfair Display Bold`, interlignage `1.2`)
- **Titre de carte livre H3 :** `16px – 18px` (`Playfair Display Bold`, interlignage `1.35`)
- **Corps de texte :** `15px – 16px` (`Inter Regular`, interlignage `1.6`)
- **Étiquette / Eyebrow :** `11px – 12px` (`Inter Bold`, majuscules, `letter-spacing: 0.2em`, `#A77CC3`)

---

## 6. Iconographie & Pictogrammes (`05-pictos/`)

- **Style :** trait uniforme (`stroke-width: 2px`), extrémités et jointures arrondies (`stroke-linecap="round"`), grille `24×24 px`.
- **Couleurs :** `#A77CC3` pour les icônes d'accentuation et `#24212B` / `#5F596E` pour la navigation neutre.
- **Éléments symboliques Jupiter :** étoile à 4 branches (`jupiter-etoile-4-branches.svg`), anneau orbital (`jupiter-orbite.svg`) et monogramme plat (`jupiter-monogram-flat.svg`).

---

## 7. Animations & Motion Design (`02-gifs/`)

- **Principes :** fluidité éditoriale, jamais d'excès visuel ; respect strict de `prefers-reduced-motion: reduce`.
- **GIFs fournis :**
  1. `jupiter-loader-orbite.gif` — animation de chargement avec anneaux lavande/rose.
  2. `jupiter-planete-orbite.gif` — rotation orbitale des livres autour de Jupiter.
  3. `jupiter-banniere-reveal.gif` — révélation typographique de la marque et de la devise.
- **Mise en valeur des livres :** socle marbré clair (`linear-gradient(180deg, #FFFFFF 0%, #EFEDF5 65%, #E3DFEE 100%)`), ombres douces, élévation légère au survol (`-6px`, échelle `1.03–1.05`).
