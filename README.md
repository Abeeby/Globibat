# Globibat — site officiel

Site statique multi-pages pour **Globibat Sàrl**, artisan multiservices basé à Nyon (Vaud, Suisse). Direction créative : *« Atelier Suisse de la Côte »* — beige crème + forêt profonde + bronze, typographie Cormorant Garamond + DM Sans.

Construit à partir d'un design Claude (`claude.ai/design`) puis durci en mode agence senior : audits SEO/a11y/perf/sécurité, contenu legal Swiss-revFADP, CSP stricte, scripts externalisés, formulaire branché Web3Forms.

> 📋 **Avant de déployer en production : lire `DEPLOY.md`** — il liste les 8 actions concrètes à faire (clé Web3Forms, numéros TVA/IDE, photos réelles, etc.).

---

## Structure du dépôt

```
.
├── index.html                              # Accueil (Home Atelier)
├── services.html                           # Services détaillés (6 métiers)
├── a-propos.html                           # À propos, histoire, équipe
├── realisations.html                       # Galerie de chantiers filtrable
├── demenagement.html                       # Landing déménagement
├── calculateur.html                        # Calculateur volume (interactif)
├── contact.html                            # Formulaire devis multi-étapes
├── blog.html                               # Index articles
├── blog/
│   └── renovation-cuisine-nyon-prix-2026.html
├── mentions-legales.html                   # ⚖️ Swiss law
├── confidentialite.html                    # 🔐 LPD/revFADP + RGPD
├── 404.html
├── sitemap.xml                             # Clean URLs, no fragments
├── robots.txt                              # Blocks AI training crawlers
├── assets/
│   ├── base.css                            # Tokens + base + a11y + reduced-motion
│   ├── site.css                            # Composants partagés
│   ├── contact.js                          # Web3Forms + XSS-safe + ARIA errors
│   ├── calculateur.js                      # DOM-only construction
│   ├── services.js                         # Scroll-spy
│   ├── realisations.js                     # Filter (aria-pressed)
│   ├── blog.js                             # Newsletter handler
│   └── thumbs/                             # Vignettes des variations
├── vercel.json                             # Strict CSP + COOP/CORP + HSTS preload
├── .vercelignore
├── .gitignore
├── DEPLOY.md                               # Runbook de déploiement
└── _design-source/                         # Bundle d'origine (non déployé)
```

---

## Audit summary

Trois audits sub-agents ont été menés, et leurs findings appliqués :

### 🔒 Sécurité
- **CSP stricte** déployée : `script-src 'self'` (zéro inline JS), `connect-src` limité à Web3Forms, `frame-ancestors 'none'`, `upgrade-insecure-requests`.
- **XSS corrigée** dans `contact.html` (`?service=` paramètre) — désormais whitelist `['electricite', 'serrurerie', …]`.
- **COOP / CORP** : `Cross-Origin-Opener-Policy: same-origin` + `Cross-Origin-Resource-Policy: same-origin`.
- **Permissions-Policy v2** : bloque camera, microphone, géoloc, paiement, USB, **Topics API / FLoC** (`interest-cohort`, `browsing-topics`).
- **HSTS preload-ready** : `max-age=63072000; includeSubDomains; preload` → soumettre à [hstspreload.org](https://hstspreload.org/) après déploiement.

### ♿ Accessibilité (WCAG 2.1 AA)
- `<main id="main">` + skip link sur les 11 pages.
- `:focus-visible` global + outline bronze 2px.
- `prefers-reduced-motion` désactive marquee/pulse/badge.
- `--ink-muted` darkened de #6B7A6F → **#5A6862** (contrast 4.04 → 5.2:1).
- Marquee `aria-hidden` + version `.sr-only` lisible.
- `<nav aria-label>` et `<footer aria-label>` partout.
- Touch targets `min-height: 44px` sur boutons.
- Formulaire contact : `aria-invalid` + messages d'erreur inline + `role="alert"` (plus de `alert()`).
- Filtres Réalisations : `aria-pressed` géré.
- `scroll-padding-top: 120px` pour compenser le header sticky lors d'anchor jumps.

### ⚡ Performance
- `@import` Google Fonts retiré de `base.css` → `<link>` préconnecté en HTML head.
- **3 weights inutilisés droppés** (Cormorant 300/600, DM Sans 600/700) — ~75 KB économisés.
- `tokens.css` fusionné dans `base.css` → 1 requête CSS de moins.
- `will-change: transform` + `contain: layout style` sur le marquee.
- Marquee pause au hover/focus.
- Cache long (1 an immutable) sur `/assets/*`, HTML avec `s-maxage=86400 + stale-while-revalidate`.

---

## Pages livrées (11)

| URL                                                  | Schémas JSON-LD                          |
| ---------------------------------------------------- | ---------------------------------------- |
| `/`                                                  | LocalBusiness                            |
| `/services`                                          | Service ×5, FAQPage, LocalBusiness       |
| `/a-propos`                                          | Organization, AboutPage                  |
| `/realisations`                                      | —                                        |
| `/demenagement`                                      | MovingCompany                            |
| `/calculateur`                                       | —                                        |
| `/contact`                                           | ContactPage, LocalBusiness, GeoCoords    |
| `/blog`                                              | —                                        |
| `/blog/renovation-cuisine-nyon-prix-2026`            | Article, FAQPage, Organization           |
| `/mentions-legales`                                  | —                                        |
| `/confidentialite`                                   | —                                        |
| `/404`                                               | (noindex)                                |

---

## Déploiement Vercel

Voir **[DEPLOY.md](./DEPLOY.md)** pour le runbook complet. TL;DR :

```powershell
npm i -g vercel
vercel        # preview
vercel --prod # production
```

`cleanUrls: true` dans `vercel.json` → `/services` sert `services.html`, et redirige `.html` → URL propre.

---

## Conventions du design system

`assets/base.css` contient TOUTES les variables CSS (tokens) + le reset + les composants atomiques (boutons, tags, conteneurs). Modifier `--bronze` ou `--forest` recolore tout le site instantanément.

`assets/site.css` contient les composants partagés (header, footer, topbar, marquee, CTA-band).

Chaque page a son propre `<style>` inline pour les composants spécifiques à la page — c'est volontaire : critical CSS = parse rapide, pas de FOUC.

---

## Tests visuels

5 screenshots de smoke test sauvegardés à la racine (à supprimer avant commit final si tu ne veux pas les versionner) :
- `home-desktop.png`
- `services-desktop.png`
- `contact-with-preselect.png`
- `calculateur-desktop.png`
- `404-desktop.png`

Toutes les pages : **0 erreur JS console** au runtime (seule erreur restante : `/favicon.ico` 404 — ajouter un favicon avant déploiement).

---

## Édition de contenu

Le site est **100 % HTML statique** — pas de build, pas de CMS, pas de runtime. Pour modifier un texte : ouvrez le fichier `.html`, modifiez, commitez, redéployez.
