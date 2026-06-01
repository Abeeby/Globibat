# DEPLOY.md — Runbook Globibat

## État actuel (1 juin 2026)

| Surface | URL | État |
|---|---|---|
| **Production Vercel** | https://globibat.vercel.app | ✅ Live |
| **Alias Vercel** | https://globibat-abeebys-projects.vercel.app | ✅ Live |
| **Preview stable** | https://globibat-preview.vercel.app | ✅ Live |
| **Domaine réel** | https://globibat.com | ❌ Pointe encore vers Zyro/Hostinger (ancien site) |

## ✅ Déjà fait via CLI/API automatique

- 🚀 Production déployée sur Vercel
- 🔓 SSO Protection désactivée (URLs publiques)
- 📊 Web Analytics + Speed Insights activés
- 🌐 `globibat.com` + `www.globibat.com` ajoutés au projet Vercel (en attente DNS)
- 📧 Formulaire de contact + newsletter wirés vers **Formsubmit.co** (zéro signup)
- 🔐 CSP / HSTS / COOP / CORP / Permissions-Policy v2 actifs
- ♿ A11y WCAG 2.1 AA (skip link, focus-visible, reduced-motion, contraste 8:1)
- 🍔 Hamburger nav mobile fonctionnel
- 🇨🇭 Fonts EU (Bunny Fonts, plus de Google Fonts)
- 📝 2 articles blog SEO + 12 pages avec BreadcrumbList JSON-LD
- 📍 Vraie adresse (Route des Tattes d'Oie 93) + vraies horaires (7h30-19h)

## 🚨 3 actions restantes pour TOI

### 1. Activer Formsubmit.co (1 clic, 30 secondes)

Après le prochain test de formulaire sur https://globibat.vercel.app/contact, **info@globibat.com** recevra UN email automatique d'activation :

> Subject: Confirm your email — formsubmit.co

**Clique le bouton "Confirm" dans cet email.** C'est tout. Tous les futurs envois du site arriveront ensuite à info@globibat.com.

Tu peux déclencher l'email d'activation toi-même en allant à `/contact` sur le site live et en remplissant le formulaire avec n'importe quelles données.

### 2. Migrer le DNS de Zyro vers Vercel

`globibat.com` est actuellement hébergé sur **Zyro.com** (Hostinger). Pour basculer sur le nouveau site Vercel :

**Connecte-toi chez ton registrar** (probablement Hostinger, vu les nameservers `dns-parking.com`).

**Option A — Garder les DNS chez Hostinger** (plus simple) :

Remplace les records DNS de `globibat.com` :

| Type | Nom | Valeur | TTL |
|---|---|---|---|
| `A` | `@` (apex) | `216.198.79.1` | 3600 |
| `A` | `@` (apex) | `64.29.17.1` | 3600 |
| `CNAME` | `www` | `cname.vercel-dns.com.` | 3600 |

Supprime aussi l'ancien A record qui pointe vers `34.120.137.41` (Zyro).

**Option B — Migrer les nameservers chez Vercel** (recommandé long terme) :

Change les nameservers de `globibat.com` chez ton registrar :
- `ns1.vercel-dns.com`
- `ns2.vercel-dns.com`

Puis tout est géré côté Vercel.

**Propagation DNS** : 5 min à 24h selon les TTL. Vercel auto-issue le certificat HTTPS dès la propagation détectée.

### 3. Compléter mentions légales (~5 min)

Ouvre `mentions-legales.html` et remplis :

- **Numéro IDE** : récupère-le sur [zefix.ch](https://www.zefix.ch/fr/search/entity/list) (recherche "Globibat" ou par adresse)
- **Numéro TVA** : si tu es assujetti TVA (CA > 100k CHF/an)
- **Forme juridique** : Sàrl, SA, ou raison individuelle
- **Directeur de la publication** : ton nom (ou des associés)

Si Globibat est une **raison individuelle** (entreprise individuelle), pas besoin d'IDE/TVA — tu peux supprimer ces lignes et mettre juste ton nom comme propriétaire.

---

## Commandes CLI utiles

```powershell
# Voir les déploiements
vercel ls

# Re-déployer en preview après modif
vercel deploy

# Promouvoir en production
vercel deploy --prod

# Rollback instantané si problème
vercel rollback

# Voir les logs runtime
vercel logs <deployment-url>

# Statut DNS du domaine
vercel domains inspect globibat.com

# Forcer une vérification DNS Vercel
vercel domains verify globibat.com
```

---

## Architecture déployée

```
                    ┌─────────────────────────────────────┐
                    │  Vercel (iad1 → fra1 edge cache)   │
                    │  • CSP stricte                      │
                    │  • HSTS preload-ready               │
                    │  • cleanUrls                        │
                    │  • Cache immutable assets 1 an      │
                    └─────────────┬───────────────────────┘
                                  │
              ┌───────────────────┼───────────────────┐
              │                   │                   │
        ┌─────▼─────┐       ┌─────▼─────┐      ┌─────▼─────┐
        │  HTML     │       │  CSS      │      │  JS       │
        │  12 pages │       │  base     │      │  contact  │
        │           │       │  site     │      │  calc     │
        │           │       │  mobile   │      │  realis   │
        │           │       │           │      │  blog     │
        │           │       │           │      │  a11y     │
        └───────────┘       └───────────┘      └─────┬─────┘
                                                     │
              ┌──────────────────────────────────────┼────────┐
              │                                      │        │
        ┌─────▼─────────┐                  ┌─────────▼──┐  ┌──▼──────────┐
        │  Bunny Fonts  │                  │ Formsubmit │  │  Vercel     │
        │  (EU, GDPR)   │                  │ (no signup)│  │  Analytics  │
        └───────────────┘                  └────────────┘  └─────────────┘
```

---

## Stack technique final

- **Frontend** : HTML statique pur (12 pages), CSS3 (3 fichiers), JS6 (6 fichiers ES5-compatible)
- **Hosting** : Vercel (Hobby plan, iad1+fra1 edge)
- **Fonts** : Bunny Fonts EU (Cormorant Garamond, DM Sans)
- **Forms** : Formsubmit.co (no-signup)
- **Analytics** : Vercel Web Analytics + Speed Insights (cookie-free, RGPD)
- **SEO** : JSON-LD complet (LocalBusiness, Service ×6, FAQPage, Article ×2, BreadcrumbList sur toutes les sous-pages, MovingCompany, Organization, AboutPage, ContactPage, CollectionPage, Blog, WebApplication)
- **A11y** : WCAG 2.1 AA conforme, contraste 8.3:1 minimum, hamburger nav avec focus trap, ARIA partout
- **Sécurité** : CSP `script-src 'self'` (zéro inline JS), HSTS preload-ready, COOP/CORP, no Topics API
- **i18n** : `fr-CH` (Suisse romande)
- **CI/CD** : GitHub Actions (htmlhint + linkinator + Lighthouse) — déclenché à chaque push main/PR

---

## Si tu veux le faire SOI-MÊME : checklist 5 min

1. ✅ Va sur https://globibat.vercel.app/contact
2. ✅ Remplis le formulaire avec ton vrai e-mail
3. ✅ Clique "Envoyer"
4. ✅ Va dans tes mails (info@globibat.com), ouvre l'email Formsubmit, clique le lien Confirm
5. ✅ Va chez ton registrar (Hostinger probablement) → DNS → mets les records ci-dessus
6. ✅ Attends propagation, va sur https://globibat.com → tu vois le nouveau site
7. ✅ Optionnel : ouvre `mentions-legales.html`, complète IDE/TVA, `vercel deploy --prod`

Fin.
