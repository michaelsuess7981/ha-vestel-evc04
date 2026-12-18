# Changelog

Alle wesentlichen Änderungen an diesem Projekt werden in dieser Datei dokumentiert.
Das Format orientiert sich an [Keep a Changelog](https://keepachangelog.com/de/1.1.0/) und folgt [Semantic Versioning](https://semver.org/).

## [1.0.3] - 2026-12-18

### Geändert
- `manifest.json` auf Version `1.0.3` aktualisiert.
- `README.md` und `CHANGELOG.md` auf den aktuellen Stand gebracht.
- Neues Download-Paket `ha-vestel-evc04-1.0.3.zip` bereitgestellt.

## [1.0.2] - 2026-12-18

### Geändert
- `manifest.json` auf Version `1.0.2` aktualisiert.
- `README.md` und `CHANGELOG.md` auf dem aktuellen Stand gehalten.
- Download-Paket mit allen aktuellen Projekt- und Metadaten-Dateien aktualisiert.

## [1.0.1] - 2026-12-18

### Hinzugefügt
- Deutsche und englische Entitätsnamen über `translation_key` in `sensor.py` und `number.py` sowie `entity`-Blöcke in `translations/de.json` und `translations/en.json`.

### Geändert
- `coordinator.py` um `_call_modbus` mit `address=`/`count=` für Kompatibilität mit neueren `pymodbus`-Versionen erweitert.
- `manifest.json` auf sortierte Schlüssel, `issue_tracker` und `@michaelsuess7981` angepasst.

## [1.0.0] - 2026-12-18

### Hinzugefügt
- Erstes Release der Home Assistant Integration für Vestel EVC04 Wallboxen.
- UI-basierter Config Flow für Host, Port, Unit-ID, Abfrageintervall und Keep-Alive.
- `DataUpdateCoordinator` mit persistenter Modbus-TCP-Verbindung und automatischem Watchdog (`6000`).
- Sensoren für Identifikation, Status, Ströme, Spannungen, Leistungen, Zählerstand (`0.1 kWh` Skalierung), Stromgrenzen und Session-Daten.
- Formatierung der Session-Start- und Endzeiten (`hhmmss`) als lesbares `HH:MM:SS`.
- Schreibbare `number`-Entitäten für Ladestrom (`5004`), Failsafe-Strom (`2000`) und Failsafe-Timeout (`2002`).
- Deutsche und englische Übersetzungen.
- GitHub-Actions-Workflow für `hassfest` und `hacs/action` Validierung.
