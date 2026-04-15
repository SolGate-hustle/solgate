# SolGate — GitHub Pages (płaska struktura)
## Wszystkie pliki w root repozytorium

---

## PLIKI W REPO (GitHub Pages)

```
/ (root repozytorium)
├── index.html          ← Strona główna
├── login.html          ← Logowanie
├── register.html       ← Rejestracja + kod email
├── dashboard.html      ← Panel użytkownika
├── wallet.html         ← Phantom Wallet
├── withdrawal.html     ← Wypłata SOL (kod email)
├── history.html        ← Historia wypłat
├── referral.html       ← Kody polecające
├── profile.html        ← Profil
├── style.css           ← Cały CSS (dark neon Web3)
├── app.js              ← Logika JS + API calls
├── three-bg.js         ← Animacja 3D (Three.js)
├── favicon.svg         ← Ikona strony
│
│   ── TYLKO NA DEBIAN (NIE WGRYWAJ NA GITHUB) ──
├── api_server.js       ← Node.js API Bridge
├── api_package.json    ← npm dependencies
├── nginx.conf          ← Reverse proxy config
├── setup_debian.sh     ← Auto-instalacja na Debian
└── schema.sql          ← Struktura bazy MySQL
```

---

## KROK 1 — Wgraj na GitHub

```bash
git init
git add index.html login.html register.html dashboard.html
git add wallet.html withdrawal.html history.html referral.html profile.html
git add style.css app.js three-bg.js favicon.svg
git commit -m "SolGate v1.0"
git remote add origin https://github.com/TWOJ_USERNAME/solgate.git
git push -u origin main
```

Włącz GitHub Pages:
- Settings → Pages → Source: main branch → Save
- Strona: `https://TWOJ_USERNAME.github.io/solgate`

---

## KROK 2 — Debian API (mini PC)

```bash
# Tylko te pliki idą na Debian:
scp api_server.js api_package.json nginx.conf setup_debian.sh schema.sql user@IP_DEBIANA:~/solgate-api/

# Na Debianie:
cd ~/solgate-api
sudo bash setup_debian.sh
```

---

## KROK 3 — Połącz stronę z API

W pliku `app.js` linia 2 — zmień:
```javascript
const API_BASE = 'https://api.twoja-domena.tk';  // twój adres
```

Po zmianie:
```bash
git add app.js
git commit -m "Set API endpoint"
git push
```

---

## FREENOM DNS

```
Typ     Nazwa   Cel
CNAME   @       TWOJ_USERNAME.github.io
CNAME   www     TWOJ_USERNAME.github.io
A       api     IP_TWOJEGO_DEBIANA
```
