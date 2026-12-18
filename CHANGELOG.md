# Changelog

Alle wesentlichen Änderungen an diesem Projekt werden in dieser Datei dokumentiert.
Das Format orientiert sich an [Keep a Changelog](https://keepachangelog.com/de/1.1.0/) und folgt [Semantic Versioning](https://semver.org/).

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
