# Changelog

Alle wesentlichen Änderungen an diesem Projekt werden in dieser Datei dokumentiert.
Das Format orientiert sich an [Keep a Changelog](https://keepachangelog.com/de/1.1.0/) und folgt [Semantic Versioning](https://semver.org/).

## [1.2.1] - 2026-12-19

### Geändert
- Vollständige Lokalisierung auf Deutsch: alle UI-Texte (`Sitzung`, `Grenzen`, `Wallbox`, `Fehler`, `Ausfall`, `Zeitlimit`), deutsches Zahlenformat mit Komma (`de-DE`) sowie automatische Übersetzung von Statuswerten (`Charging` → `Ladend`, `Available` → `Verfügbar`, `Cable Connected` → `Kabel verbunden` usw.).
- Layout-Optimierung gegen vorzeitiges Umbrechen: CSS-Container-Queries (`@container`), `white-space: nowrap`, skalierbare Schriftgrößen (`clamp()`), feste 3er-Spalten für Energiefluss, Kennzahlen und Phasen sowie eine 5er-Zeile für die Schnellwahltasten (`6 A`, `10 A`, `13 A`, `16 A`, `Pause`).
- Sparkline standardmäßig ausgeblendet (im Editor weiterhin aktivierbar), damit das Layout kompakter und näher an der Vorlage bleibt.
- `manifest.json`, `__init__.py` und `CHANGELOG.md` auf Version `1.2.1` angehoben (`WIDGET_VERSION = "1.2.1"`).

## [1.2.0] - 2026-12-19

### Hinzugefügt
- Visueller Lovelace-Karten-Editor (`VestelEvc04DashboardCardEditor` via `getConfigElement()` & `getStubConfig()`) direkt im Home-Assistant-Dashboard-Editor.
- Alle Bereiche (Energiefluss, KPI-Kacheln, Phasen L1–L3, Sparkline, Reg. 5004 Slider/Schnellwahl, optionale Failsafe-Regler Reg. 2000 & 2002) per Checkbox ein-/ausblendbar.
- Individuelle Entitäten-Überschreibung (`entities.*`) mit Autocomplete-Liste für alle Sensoren und Number-Entitäten sowie frei konfigurierbare Schnellwahl-Ströme (`quick_currents`).
- Neues Card-Layout mit Energiefluss (`Netz/PV → EVC04 → Fahrzeug`), 3er-KPI-Leiste, Phasen-Balken und Schnellwahltasten (`6 A`, `10 A`, `13 A`, `16 A`, `Pause`).

### Geändert
- `manifest.json`, `__init__.py` und `CHANGELOG.md` auf Version `1.2.0` angehoben (`WIDGET_VERSION = "1.2.0"`).

## [1.1.9] - 2026-12-19

### Hinzugefügt
- Automatisches Aktualisieren bestehender Lovelace-Ressourcen-URLs per `async_update_item` in `__init__.py`, damit Cache-Busting (`?v=1.1.9`) nach Updates automatisch greift.
- Überarbeitetes Lovelace-Widget (`vestel-evc04-dashboard-card`) im modernen Glassmorphism-Design mit SVG-Gauges, Live-Leistungsverlauf (Sparkline), 3-Phasen-Übersicht und interaktiven Reglern (Reg. 5004, 2000, 2002).

### Behoben
- `vestel-evc04-card.js`: Shadow-DOM-Zugriff auf `shadow.getElementById` korrigiert, UTF-8-Zeichenkodierung bereinigt und `_pendingValues`-Puffer ergänzt, damit Slider während Home-Assistant-Updates nicht zurückspringen.
- `customElements.get`-Schutz ergänzt, um doppelte Registrierungen zu verhindern.

### Geändert
- `manifest.json`, `__init__.py` und `CHANGELOG.md` auf Version `1.1.9` angehoben.

## [1.1.4] - 2026-12-18

### Geändert
- Widget-JS flach unter `custom_components/vestel_evc04/www/vestel-evc04-card.js` abgelegt und den verschachtelten Unterordner `www/vestel-evc04/` entfernt.
- `WIDGET_FILE_PATH` in `__init__.py` auf `www/vestel-evc04-card.js` angepasst.
- `manifest.json`, `README.md` und `CHANGELOG.md` auf Version `1.1.4` aktualisiert.

## [1.1.3] - 2026-12-18

### Hinzugefügt
- `www/vestel-evc04-card.js` direkt im Paket-Root ergänzt, um die Ablage unter `/config/www/vestel-evc04-card.js` (`/local/vestel-evc04-card.js`) ohne verschachtelten Unterordner zu unterstützen.

### Geändert
- Version auf `1.1.3` angehoben.

## [1.1.2] - 2026-12-18

### Entfernt
- Verbliebenen `dashboards/`-Ordner endgültig entfernt; die Integration liefert ausschließlich das Widget (`custom:vestel-evc04-dashboard-card`) für beliebige Dashboards.

### Geändert
- Version auf `1.1.2` angehoben.

## [1.1.1] - 2026-12-18

### Behoben
- `manifest.json`: `"after_dependencies": ["http", "lovelace"]` gesetzt, um den `hassfest`-Fehler `[DEPENDENCIES]` für `http` zu beheben.
- `__init__.py`: Kompatible Behandlung von `resources.async_items()` (sync/async) beim Registrieren des JS-Widgets.

### Geändert
- Version auf `1.1.1` angehoben.

## [1.1.0] - 2026-12-18

### Entfernt
- Statisches YAML-Dashboard (`dashboards/vestel_evc04.yaml`) aus der Integration entfernt.

### Geändert
- Fokus auf das JavaScript-Dashboard-Widget (`custom:vestel-evc04-dashboard-card`), bereitgestellt über `StaticPathConfig` unter `/vestel_evc04/vestel-evc04-card.js`.
- `manifest.json`, `__init__.py`, `README.md` und `CHANGELOG.md` auf Version `1.1.0` aktualisiert.

## [1.0.9] - 2026-12-18

### Behoben
- `const.py`: Fehlende Konstanten (`CONF_SCAN_INTERVAL`, `CONF_KEEP_ALIVE`, `CONF_UNIT_ID`, `DEFAULT_*`, `DOMAIN`) sowie Status-Mappings (`NUMBER_OF_PHASES`, `CHARGE_POINT_STATE`, `CHARGING_STATE`, `EQUIPMENT_STATE`, `CABLE_STATE`) ergänzt, um den `ImportError` beim Setup zu beheben.
- `manifest.json`: `"after_dependencies": ["lovelace"]` ergänzt, um den `hassfest`-Fehler `[DEPENDENCIES]` zu beheben.

### Geändert
- `manifest.json`, `README.md` und `CHANGELOG.md` auf Version `1.0.9` aktualisiert.

## [1.0.8] - 2026-12-18

### Hinzugefügt
- Modernes JavaScript-Custom-Card-Dashboard (`www/vestel-evc04/vestel-evc04-card.js`) mit Shadow DOM, SVG-Gauges, Live-Sparkline, 3-Phasen-Ansicht und Steuerungs-Slidern.
- Automatische Auslieferung über `StaticPathConfig` und Registrierung als Lovelace-Modul in `__init__.py`.

### Geändert
- `manifest.json` auf Version `1.0.8` aktualisiert.
- Vollständige `README.md` und `CHANGELOG.md` wiederhergestellt.

## [1.0.7] - 2026-12-18

### Hinzugefügt
- Entwurf eines eigenständigen Java/Spring-Boot-Dashboards (später durch die native JS-Custom-Card in `1.0.8` ersetzt).

## [1.0.6] - 2026-12-18

### Geändert
- `coordinator.py`: Modbus-TCP-Timeout auf `8` Sekunden erhöht und `retries=1` gesetzt, um Timeouts/Retries bei parallelen Zugriffen zu reduzieren.
- `manifest.json` auf Version `1.0.6` aktualisiert.

## [1.0.5] - 2026-12-18

### Hinzugefügt
- Integriertes Lovelace-Dashboard (`dashboards/vestel_evc04.yaml`) und Registrierungs-Hook in `__init__.py`.

## [1.0.4] - 2026-12-18

### Hinzugefügt
- Übersetzung der Statuswerte (`Running`, `Available`, `Cable Connected`, Phasenanzahl, Geräte- und Ladepunktstatus) über `SensorDeviceClass.ENUM`, `options` und `entity.sensor.<key>.state` in `translations/de.json` und `translations/en.json`.

## [1.0.3] - 2026-12-18

### Geändert
- `manifest.json` auf Version `1.0.3` aktualisiert und Metadaten synchronisiert.

## [1.0.2] - 2026-12-18

### Geändert
- `manifest.json` auf Version `1.0.2` aktualisiert und Download-Paket aktualisiert.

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
