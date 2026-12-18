# softlyx.tr ausliefern

softlyx.tr wird aus diesem Repository gebaut (`npm run build:tr`) und bei jedem Push auf `main` vom Workflow `.github/workflows/deploy.yml` ausgeliefert: zuerst softlyx.tr per rsync über SSH auf den eigenen Server, danach softlyx.de wie bisher per SFTP zu IONOS. Scheitert der türkische Teil, wird auch softlyx.de nicht ausgeliefert. So zeigt softlyx.de nie auf türkische Seiten, die es noch nicht gibt.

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

## Vor dem ersten Deploy aus diesem Repository

1. **Secrets anlegen** (GitHub, dieses Repository, Settings, Secrets and variables, Actions): `TR_SSH_HOST`, `TR_SSH_USER`, `TR_SSH_KEY`, `TR_SSH_KNOWN_HOSTS`. Es sind dieselben Werte wie im alten Repository `softlyx-tr`. GitHub zeigt dort gespeicherte Secrets nicht an, sie müssen neu eingetragen werden.
2. **Schlüssel prüfen:** Der öffentliche Schlüssel steht in `authorized_keys` des Deploy-Nutzers mit `command="/usr/bin/rrsync /var/www/softlyx.tr",restrict`. Nur so bleibt `rsync --delete` auf dieses eine Verzeichnis beschränkt.
3. **Altes Repository stilllegen:** Im Repository `softlyx-tr` GitHub Actions abschalten, sonst spielen zwei Repositories auf denselben Server aus.
4. **Regeln einspielen** (siehe oben), damit die alten Adressen ab dem ersten Deploy weiterleiten.

## Rückweg

- Den Merge-Commit auf `main` mit `git revert` zurücknehmen: Der nächste Lauf spielt beide Seiten im alten Stand aus.
- Notfalls für softlyx.tr allein: im alten Repository `softlyx-tr` Actions wieder einschalten und dessen letzten Deploy-Lauf neu starten.
