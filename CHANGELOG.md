# Changelog

Alle wesentlichen Änderungen an diesem Projekt werden in dieser Datei dokumentiert.
Das Format orientiert sich an [Keep a Changelog](https://keepachangelog.com/de/1.1.0/) und folgt [Semantic Versioning](https://semver.org/).

## [1.0.4] - 2026-12-18

### Hinzugefügt
- Übersetzung der Statuswerte (`Running`, `Available`, `Cable Connected`, Phasenanzahl, Geräte- und Ladepunktstatus) über `SensorDeviceClass.ENUM`, `options` und `entity.sensor.<key>.state` in `translations/de.json` und `translations/en.json`.

### Geändert
- `manifest.json` auf Version `1.0.4` aktualisiert.
- `CHANGELOG.md` und `README.md` auf den aktuellen Stand gebracht.

## [1.0.3] - 2026-12-18

### Geändert
- `manifest.json` auf Version `1.0.3` aktualisiert.
- `README.md` und `CHANGELOG.md` auf den aktuellen Stand gebracht.

## [1.0.2] - 2026-12-18

### Geändert
- `manifest.json` auf Version `1.0.2` aktualisiert.
- `README.md` und `CHANGELOG.md` auf dem aktuellen Stand gehalten.

## [1.0.1] - 2026-12-18

### Hinzugefügt
- Deutsche und englische Entitätsnamen über `translation_key` in `sensor.py` und `number.py` sowie `entity`-Blöcke in `translations/de.json` und `translations/en.json`.

### Geändert
- `coordinator.py` um `_call_modbus` mit `address=`/`count=` für Kompatibilität mit neueren `pymodbus`-Versionen erweitert.
- `manifest.json` auf sortierte Schlüssel, `issue_tracker` und `@michaelsuess7981` angepasst.

## [1.0.0] - 2026-12-18

### Hinzugefügt
- Erstes Release der Home Assistant Integration für Vestel EVC04 Wallboxen.
