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
  nginx/softlyx-tr-redirects.conf   Weiterleitungen, auf dem VPS eingebunden
  caddy/softlyx.tr.Caddyfile        dieselben Regeln als Reserve, falls der VPS je auf Caddy wechselt
```

Die Weiterleitungen (301):
- `/en` und `/en/...` zu `https://softlyx.de/en/...` (Englisch gibt es nur noch auf softlyx.de)
- `/blog` und `/hizmet-bolgeleri` zur Startseite
- die zwei alten Blogartikel zu den passenden Leistungsseiten
- dazu `index.csr.html` mit 404, sie trägt den deutschen Kopf

`scripts/deploy-config.test.mjs` prüft, dass jede der 20 alten Adressen entweder weiter existiert oder in beiden Regelwerken weitergeleitet wird.

## nginx auf dem VPS

Der VPS liefert softlyx.tr mit nginx aus. Seine Konfiguration (Header, Cache, 404 für `.php`, versteckte Dateien und `/404`) wird im Infra-Repo gepflegt und bleibt, wie sie ist. Die Caddy-Datei hier ist nur Reserve und kann davon abweichen. Dieses Repo liefert nur die Datei mit den Weiterleitungen. Sie liegt als `/etc/nginx/softlyx/snippets/softlyx-tr-redirects.conf` auf dem VPS und ist im HTTPS-Block von softlyx.tr direkt unter `include /etc/nginx/softlyx/snippets/security-headers.conf;` eingebunden.

`npm run deploy:tr` prüft nach jedem Upload, dass `/blog`, `/en/` und `/index.csr.html` richtig antworten. Fehlt das Include auf dem VPS, bricht es mit einer Meldung ab.

Ändern sich die Weiterleitungen, die Datei auf dem VPS ersetzen, vorher die alte sichern, dann

```bash
sudo nginx -t && sudo systemctl reload nginx
```

`nginx -t` prüft die Konfiguration, bevor sie aktiv wird. Bei einem Fehler bleibt die alte Konfiguration in Kraft.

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
3. **Secrets aufräumen:** Die GitHub-Secrets `FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD` braucht nichts mehr. Sie können gelöscht werden.

## Alte Dateien auf softlyx.de aufräumen

`npm run deploy:de` lädt ohne Löschen hoch, damit Seiten, die gerade im Browser offen sind, ihre Dateien behalten. Dadurch sammeln sich alte `main-`, `chunk-` und `styles-`Dateien auf dem Server. Ab und zu, nach einem Deploy, im eigenen SSH-Fenster:

```bash
npm run sweep:de
```

Das Skript fragt einmal nach dem SFTP-Passwort, baut den aktuellen Stand und löscht erst nach drei Prüfungen: Der Server liefert genau diesen Bau aus, alle Dateien dieses Baus liegen dort, und keine Seite auf dem Server verweist auf eine Datei der Löschliste. Dabei werden auch alte Seiten geholt, die der Bau nicht mehr kennt; sie werden angezeigt, und braucht eine davon noch eine alte Datei, bricht das Skript ab. Mitgelöscht wird die stillgelegte `api/ip.php`. Dann zeigt es die Liste und löscht nur, wenn man `alte-bundles-loeschen` eintippt. Direkt vor dem Löschen prüft es noch einmal, dass kein anderer Stand live gegangen ist, danach, dass nichts fehlt und nichts von der Liste übrig ist. Ging doch etwas schief: `npm run deploy:de` lädt alles wieder hoch.

## Rückweg

- Fehler im neuen Stand: auf `main` mit `git revert` zurücknehmen, pushen, `npm run deploy`. Einen alten Commit direkt ausspielen verhindert die Prüfung auf `origin/main` mit Absicht.
- Notfalls für softlyx.tr allein: im alten Repository `softlyx-tr` Actions wieder einschalten und dessen letzten Deploy-Lauf neu starten.
