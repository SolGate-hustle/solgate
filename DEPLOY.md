# SolGate — Instrukcja wdrożenia
## GitHub Pages + Freenom + Debian 13 API

---

## ARCHITEKTURA

```
Użytkownik
    ↓ HTTPS
twoja-domena.tk (Freenom)
    ↓ DNS CNAME
username.github.io (GitHub Pages)
    ↓ fetch() JavaScript
api.twoja-domena.tk
    ↓ nginx reverse proxy
localhost:3000 (Node.js API)
    ↓
MySQL (solgate DB)
```

---

## KROK 1 — GitHub Pages (strona frontendowa)

```bash
# Na swoim komputerze lub Kali:
git init solgate-site
cd solgate-site
git remote add origin https://github.com/TWOJ_USERNAME/solgate-site.git

# Kopiuj wszystkie pliki z solgate_github/ (BEZ folderu api-bridge/)
# do folderu solgate-site/

git add .
git commit -m "SolGate initial"
git push -u origin main
```

W GitHub → Settings → Pages:
- Source: **Deploy from branch**
- Branch: **main** / **(root)**
- Zapisz → strona działa na `https://TWOJ_USERNAME.github.io/solgate-site/`

---

## KROK 2 — Freenom (darmowa domena .tk / .ml / .ga)

1. Wejdź na **freenom.com**
2. Znajdź wolną domenę: np. `solgate.tk` lub `fenixproject.tk`
3. Zarejestruj na 12 miesięcy (GRATIS)
4. W **My Domains → Manage Domain → Manage Freenom DNS**:

Dla GitHub Pages:
```
Type: CNAME  Name: @      Target: TWOJ_USERNAME.github.io
Type: CNAME  Name: www    Target: TWOJ_USERNAME.github.io
Type: A      Name: api    Target: IP_TWOJEGO_DEBIANA
```

5. W GitHub Pages Custom Domain wpisz: `twoja-domena.tk`
6. Zaznacz **Enforce HTTPS** (działa po ~24h propagacji DNS)

---

## KROK 3 — API Bridge na Debian 13

```bash
# Na mini PC z Debian 13:
# Kopiuj folder api-bridge/ przez SCP lub USB

# Nadaj uprawnienia i uruchom
chmod +x api-bridge/setup-debian.sh
sudo bash api-bridge/setup-debian.sh

# Zapisz wydrukowane klucze (API_KEY, DB_PASS, JWT_SECRET)!
```

Po instalacji skonfiguruj nginx:
```bash
# Podmień domenę w nginx.conf
nano api-bridge/nginx.conf
# Zamień: api.twoja-domena.tk → twój rzeczywisty adres

cp api-bridge/nginx.conf /etc/nginx/sites-available/solgate-api
ln -s /etc/nginx/sites-available/solgate-api /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx

# SSL certyfikat (GRATIS z Let's Encrypt)
certbot --nginx -d api.twoja-domena.tk
```

---

## KROK 4 — Połącz stronę z API

Edytuj `assets/js/app.js` w projekcie GitHub:
```javascript
// Linia 2 — zmień na swój adres API
const API_BASE = 'https://api.twoja-domena.tk';
```

Wpisz też swój API_KEY (z setup-debian.sh):
```javascript
// Na każdej stronie dashboard dodaj w <script>:
window.SG_KEY = 'TWOJ_API_KEY';
```

Lub lepiej — wpisz go w `assets/js/app.js`:
```javascript
const API_KEY_DEFAULT = 'TWOJ_API_KEY_Z_SETUP'; // linia ~3
```

Następnie:
```bash
git add assets/js/app.js
git commit -m "Configure API endpoint"
git push
```

---

## KROK 5 — EmailJS

1. Zarejestruj się na **emailjs.com** (FREE: 200 emaili/dzień)
2. Dodaj service (Gmail / Outlook)
3. Utwórz template z polami:
   - `to_email`, `to_name`, `code`, `purpose`, `app_name`, `expiry`
4. Wpisz dane do `/opt/solgate-api/.env` na Debianie:
```bash
nano /opt/solgate-api/.env
# Wypełnij EMAILJS_SERVICE, EMAILJS_TEMPLATE, EMAILJS_KEY
pm2 restart solgate-api
```

---

## SPRAWDZENIE DZIAŁANIA

```bash
# Test API (z Debiana):
curl http://localhost:3000/api/stats

# Test przez internet:
curl https://api.twoja-domena.tk/api/stats -H "X-API-Key: TWOJ_KLUCZ"

# Logi:
pm2 logs solgate-api

# Status:
pm2 status
```

---

## STRUKTURA PLIKÓW (GitHub Pages)

```
solgate-site/                   ← to idzie na GitHub
├── index.html                  ← Landing page (3D Three.js)
├── login.html
├── register.html
├── dashboard.html
├── wallet.html
├── withdrawal.html
├── history.html
├── referral.html
├── profile.html (opcjonalne)
├── SolGate.apk                 ← tu wgraj APK!
└── assets/
    ├── css/style.css
    ├── js/
    │   ├── app.js              ← ZMIEŃ API_BASE na swój adres
    │   └── three-bg.js
    └── favicon.svg

api-bridge/                     ← to idzie na Debian
├── server.js                   ← Node.js API
├── package.json
├── nginx.conf
├── setup-debian.sh
└── .env (tworzony przez setup)
```

---

## PORTY I SECURITY

| Port | Protokół | Co | Firewall |
|------|----------|-----|---------|
| 22   | TCP | SSH | TYLKO twoje IP! |
| 80   | TCP | HTTP → redirect HTTPS | Otwórz |
| 443  | TCP | HTTPS (nginx) | Otwórz |
| 3000 | TCP | Node.js API | ZAMKNIJ (nginx proxy) |
| 3306 | TCP | MySQL | ZAMKNIJ (tylko localhost) |

```bash
# Ogranicz SSH do swojego IP (opcjonalnie ale polecane):
ufw delete allow 22/tcp
ufw allow from TWOJE_IP to any port 22
ufw reload
```

---

## DODAJ APK DO STRONY

```bash
# Zbuduj APK na Kali, potem:
cp SolGate-release.apk solgate-site/SolGate.apk
git add SolGate.apk
git commit -m "Add APK release"
git push
```

Link do pobrania: `https://twoja-domena.tk/SolGate.apk`
