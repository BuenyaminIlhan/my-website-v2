# Beide Seiten ausliefern

Beide Seiten werden von deinem Rechner aus ausgeliefert, nicht mehr von GitHub. GitHub prüft nur noch Tests und Build (`.github/workflows/ci.yml`) und kennt keine Zugangsdaten der Server.

```bash
npm run deploy      # erst softlyx.tr, dann softlyx.de
npm run deploy:tr   # nur softlyx.tr
npm run deploy:de   # nur softlyx.de
```

`npm run deploy` spielt softlyx.de nur aus, wenn softlyx.tr geklappt hat. So zeigt softlyx.de nie auf türkische Seiten, die es noch nicht gibt.

Jedes Skript (`scripts/deploy/`) läuft nur auf `main`, ohne offene Änderungen und genau auf dem Stand von `origin/main`. Es installiert die Pakete frisch nach `package-lock.json` (`npm ci`), baut, prüft, lädt hoch und vergleicht danach die Live-Seite mit dem Bau. softlyx.tr wird zusätzlich vor dem Upload auf „Siegburg“ und Euro-Beträge geprüft. Vorher prüft das Skript, dass der Deploy-Schlüssel wirklich auf rrsync beschränkt ist und das Ziel das Verzeichnis der Seite ist. Sonst bricht es ab, bevor etwas gelöscht wird. Zwei Deploys gleichzeitig verhindert eine Sperre.

Nach jedem Merge auf `main`: `git switch main && git pull`, dann `npm run deploy`. Ohne diesen Schritt bleibt live der alte Stand.

```
deploy/
  caddy/softlyx.tr.Caddyfile        Regeln, falls Caddy die Seite ausliefert
  nginx/softlyx.tr.conf             dieselben Regeln, falls nginx sie ausliefert
  nginx/softlyx-tr-headers.conf     Sicherheits-Kopfzeilen, von softlyx.tr.conf eingebunden
```

Beide Regelwerke leiten die alten Adressen weiter (301):
- `/en` und `/en/...` zu `https://softlyx.de/en/...` (Englisch gibt es nur noch auf softlyx.de)
- `/blog` und `/hizmet-bolgeleri` zur Startseite
- die zwei alten Blogartikel zu den passenden Leistungsseiten

`scripts/deploy-config.test.mjs` prüft, dass jede der 20 alten Adressen entweder weiter existiert oder in beiden Regelwerken weitergeleitet wird.

## Welcher Server läuft?

Die Unterlagen des alten TR-Repos beschreiben Caddy, die Live-Seite meldete sich am 2026-12-18 mit `server: nginx`. Auf dem Server nachsehen:

```bash
sudo ss -ltnp | grep -E ':(80|443) '
```

Die Zeile nennt das Programm, das die Ports 80 und 443 hält (`caddy` oder `nginx`). Laufen beide, steht meist nginx vorne und reicht an Caddy weiter. Dann gehören die Weiterleitungen in nginx.

## Regeln einspielen

**Caddy:** `deploy/caddy/softlyx.tr.Caddyfile` nach `/etc/caddy/sites/softlyx.tr.Caddyfile` kopieren, dann

```bash
sudo caddy validate --config /etc/caddy/Caddyfile && sudo systemctl reload caddy
```

**nginx:** `deploy/nginx/softlyx-tr-headers.conf` nach `/etc/nginx/snippets/` kopieren. In `deploy/nginx/softlyx.tr.conf` die Zeilen `ssl_certificate` und `ssl_certificate_key` aus dem heutigen softlyx.tr-Block übernehmen, dann die Datei an die Stelle des heutigen Blocks legen (vorher eine Kopie des alten Blocks sichern) und

```bash
sudo nginx -t && sudo systemctl reload nginx
```

`nginx -t` bzw. `caddy validate` prüft die Konfiguration, bevor sie aktiv wird. Bei einem Fehler bleibt die alte Konfiguration in Kraft.

## Einmalig einrichten

**Programme:** Node 22.18 oder neuer, `rsync`, `ssh`, `curl`, `flock` und `lftp` (`sudo apt install lftp`).

**softlyx.tr (rsync über SSH):**
1. Eigenen Schlüssel nur für den Deploy erzeugen: `ssh-keygen -t ed25519 -f ~/.ssh/softlyx_tr_deploy -C deploy-softlyx-tr`
2. Den öffentlichen Schlüssel auf dem Server in `authorized_keys` des Deploy-Nutzers eintragen, als eine Zeile:
   `command="/usr/bin/rrsync /var/www/softlyx.tr",restrict ssh-ed25519 AAAA...`
   Den Pfad von rrsync vorher mit `which rrsync` prüfen. Nur mit dieser Beschränkung bleibt `rsync --delete` auf dieses eine Verzeichnis begrenzt. Deshalb ein eigener Schlüssel: Mit ihm geht kein normaler Login mehr.
3. Das Skript nimmt nur den Schlüssel aus `TR_SSH_KEY_FILE`, nie andere Schlüssel aus dem SSH-Agent. Klappt ein normaler Befehl mit diesem Schlüssel, ist er nicht beschränkt, und das Skript bricht ab.
4. Den Server einmal in `known_hosts` aufnehmen und den Fingerabdruck prüfen: `ssh-keyscan -t ed25519 DEIN-SERVER >> ~/.ssh/known_hosts`. Das Skript verbindet sich nur mit bekannten Servern.

**softlyx.de (SFTP zu IONOS):** Host und Benutzer stehen im IONOS-Kundenbereich unter SFTP-Zugänge. Den Host einmal mit `ssh-keyscan DEIN-IONOS-HOST >> ~/.ssh/known_hosts` aufnehmen und den Fingerabdruck mit dem vergleichen, den IONOS für deinen Zugang nennt (Kundenbereich oder IONOS-Hilfe zu SFTP). Unbekannte Server lehnt das Skript ab, damit das Passwort nie an einen falschen Server geht. Das Passwort fragt lftp beim Hochladen ab. Wer es nicht tippen will, setzt `LFTP_PASSWORD` nur für die Sitzung, nie in einer Datei im Repo.

**Umgebungsvariablen** (zum Beispiel in `~/.bashrc`):
```bash
export TR_SSH_HOST=DEIN-SERVER
export TR_SSH_USER=DEPLOY-NUTZER
export TR_SSH_KEY_FILE=$HOME/.ssh/softlyx_tr_deploy
export DE_SFTP_HOST=accessXXXX.webspace-data.io
export DE_SFTP_USER=DEIN-SFTP-NUTZER
```

## Vor dem ersten Deploy aus diesem Repository

1. **Altes Repository stilllegen:** Im Repository `softlyx-tr` GitHub Actions abschalten, sonst spielen zwei Stellen auf denselben Server aus.
2. **Regeln einspielen** (siehe oben), damit die alten Adressen ab dem ersten Deploy weiterleiten.
3. **Secrets aufräumen:** Die GitHub-Secrets `FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD` braucht nur noch der manuelle Aufräum-Workflow `server-cleanup.yml`. Wer den nicht mehr nutzt, löscht sie. Diesen Workflow nie starten, während `npm run deploy:de` läuft.

## Rückweg

- Fehler im neuen Stand: auf `main` mit `git revert` zurücknehmen, pushen, `npm run deploy`. Einen alten Commit direkt ausspielen verhindert die Prüfung auf `origin/main` mit Absicht.
- Notfalls für softlyx.tr allein: im alten Repository `softlyx-tr` Actions wieder einschalten und dessen letzten Deploy-Lauf neu starten.
