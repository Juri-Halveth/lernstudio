# Veröffentlichung von gratis-lernen.de lesen

Der Adapter läuft bei Bedarf mit Python 3 auf einem Raspberry Pi, einem PC oder in einem MCP-Client. Er liest per HTTPS den Release-Marker und die Startseite der öffentlichen Domain. Sein JSON nennt den Zeitpunkt, den gemeldeten Quellstand und beide SHA-256-Werte der Startseite. Ein vollständiger Abgleich des veröffentlichten Dateibestands gehört zur separaten Paketprüfung.

```sh
python3 werkzeug/pi_release_status.py --check
python3 werkzeug/pi_release_status.py --check --expect-commit VOLLSTAENDIGER_GIT_COMMIT
```

Der zweite Aufruf verlangt einen sauberen Quellstand und die angegebene Commit-ID aus 40 kleinen Hexadezimalziffern. Ein passender Vergleich endet mit Status `MATCHED_PUBLIC_INDEX` und Exit 0. Bei HTTP 404 für den Marker enthält das Ergebnis `MARKER_HTTP` und `httpStatus: 404`. Der Exitcode ist dann 1.

## Betrieb über MCP

Die folgende Startdefinition eignet sich für einen MCP-Client, der direkt auf dem Pi läuft. Ersetze den Beispielpfad durch den absoluten Pfad der ausgecheckten Python-Datei.

```json
{
  "mcpServers": {
    "gratis-lernen-release": {
      "command": "python3",
      "args": ["/pfad/zum/lernstudio/werkzeug/pi_release_status.py", "--mcp"]
    }
  }
}
```

Ein Rechner mit eingerichtetem SSH-Zugang kann denselben Dienst mit `ssh -T -o BatchMode=yes -o StrictHostKeyChecking=yes -o ClearAllForwardings=yes PI_ALIAS python3 /pfad/zum/lernstudio/werkzeug/pi_release_status.py --mcp` als stdio-Kindprozess starten. Dafür muss der SSH-Schlüssel im lokalen Agenten bereits freigegeben sein. Die Python-Datei muss am angegebenen Pfad auf dem Pi liegen. Ohne laufenden Dienst lässt sich der Einmalabruf auch mit `ssh -T -o StrictHostKeyChecking=yes -o ClearAllForwardings=yes PI_ALIAS python3 - --check < werkzeug/pi_release_status.py` von einer POSIX-Shell ausführen.

Der Client ruft `gratis_lernen_release_status` mit `{}` oder `{"expectedCommit":"…"}` auf. Die Abfrage hat zwei feste öffentliche HTTPS-Ziele und folgt keinen Weiterleitungen. Anwendungen erhalten den Status über stdin/stdout. Die Befehle brauchen weder einen eingehenden Netzwerkport noch Betreiberkennwörter, Wallet-Adressen oder Lernprofile.
