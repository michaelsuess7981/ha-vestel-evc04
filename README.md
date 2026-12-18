[![hacs_badge](https://img.shields.io/badge/HACS-Custom-41BDF5.svg?style=for-the-badge)](https://github.com/hacs/integration)
[![GitHub Release](https://img.shields.io/github/v/release/michaelsuess7981/ha-vestel-evc04?style=for-the-badge&color=green)](https://github.com/michaelsuess7981/ha-vestel-evc04/releases)
[![License](https://img.shields.io/github/license/michaelsuess7981/ha-vestel-evc04?style=for-the-badge)](LICENSE)
[![Validate Integration](https://img.shields.io/github/actions/workflow/status/michaelsuess7981/ha-vestel-evc04/validate.yml?style=for-the-badge&label=Validation)](https://github.com/michaelsuess7981/ha-vestel-evc04/actions/workflows/validate.yml)

# Vestel EVC04 Wallbox (Home Assistant Custom Integration)

Aktuelle Version: **1.1.4**

Lokale Modbus-TCP-Integration für die **Vestel EVC04** (sowie baugleiche Webasto-, E.ON-Drive- und Ampure-Wallboxen) mit persistentem `DataUpdateCoordinator`, automatischem Watchdog (`6000`), konfigurierbaren Failsafe-Registern (`2000`, `2002`), Ladestromsteuerung (`5004`), vollständiger Deutsch/Englisch-Lokalisierung (Entitätsnamen und Enum-Statuswerte) sowie einem modernen **JavaScript-Custom-Card-Dashboard**.

## Funktionen

- **UI-basierter Config Flow**: Einrichtung über Host, Port, Unit-ID (Standard `255`), Abfrageintervall und Keep-Alive.
- **Kompatible `pymodbus`-Anbindung**: Unterstützt `pymodbus>=3.6.0` über Keyword-Argumente (`address=`, `count=`) und Fallback-Unit-ID-Handling.
- **Vollständige Mehrsprachigkeit (DE/EN)**: Übersetzte Entitätsnamen (`translation_key`) und übersetzte Enum-Statuswerte (`SensorDeviceClass.ENUM`, z. B. *Verfügbar*, *Kabel verbunden*, *Aktiv / Lädt*).
- **Modernes JavaScript-Dashboard**: Custom Lovelace Card (`vestel-evc04-dashboard-card`) mit Shadow DOM, SVG-Gauges, Live-Sparkline, 3-Phasen-Grid und Steuerungs-Slidern – automatisch bereitgestellt über `StaticPathConfig`.
- **HACS & Hassfest konform**: Sortiertes `manifest.json`, `hacs.json`, `issue_tracker` und GitHub-Actions-Workflow.

## Installation

### Über HACS (empfohlen)

1. In Home Assistant **HACS → Benutzerdefinierte Repositories** öffnen.
2. `https://github.com/michaelsuess7981/ha-vestel-evc04` als Kategorie **Integration** hinzufügen.
3. **Vestel EVC04 Wallbox** installieren und Home Assistant neu starten.

### Manuell

1. Den Ordner `custom_components/vestel_evc04` aus dem Release-ZIP nach `/config/custom_components/vestel_evc04` kopieren.
2. Home Assistant neu starten.

## Konfiguration

Beim Hinzufügen der Integration (**Einstellungen → Geräte & Dienste → Integration hinzufügen → Vestel EVC04 Wallbox**):

| Parameter | Beschreibung | Standard |
| :--- | :--- | :--- |
| `host` | IP-Adresse oder Hostname der Wallbox | – |
| `port` | Modbus-TCP-Port | `502` |
| `unit_id` | Modbus-Slave/Unit-ID laut Vestel-Spezifikation | `255` |
| `scan_interval` | Abfrageintervall in Sekunden (empfohlen für Watchdog) | `5` |
| `keep_alive` | Schreibt zyklisch `1` in Register `6000`, um Failsafe zu verhindern | `true` |

## Sensoren & Steuerungen

### Identifikation & Diagnose
- **Seriennummer** (`serial_number`), **Ladepunkt-ID** (`charge_point_id`), **Maximale Ladeleistung** (`charge_point_power`), **Anzahl der Phasen** (`number_of_phases`), **EVSE-Fehlercode** (`evse_fault_code`).
- **Stromgrenzen**: `evse_min_current`, `evse_max_current`, `cable_max_current`, `session_max_current`.

### Status (Enum & lokalisiert)
- **Ladepunktstatus** (`charge_point_state`): *Verfügbar*, *Wird vorbereitet*, *Lädt*, *Pausiert (Wallbox)*, *Pausiert (Fahrzeug)*, *Wird beendet*, *Reserviert*, *Nicht verfügbar*, *Störung*.
- **Ladestatus** (`charging_state`): *Bereit / Leerlauf*, *Aktiv / Lädt*, *Pausiert*, *Abgeschlossen*, *Fehler*.
- **Gerätestatus** (`equipment_state`): *Betriebsbereit*, *Außer Betrieb*, *Störung*.
- **Kabelstatus** (`cable_state`): *Getrennt*, *Kabel verbunden*, *Kabel verriegelt*.

### Messwerte & Session
- **Phasen L1 / L2 / L3**: Strom (`mA`), Spannung (`V`), Wirkleistung (`W`) sowie **Wirkleistung gesamt** (`power_total`).
- **Zählerstand** (`meter_reading` in `kWh`, skaliert mit `0.1`).
- **Session-Daten**: Energie (`Wh`), Dauer (`s`), Start- und Endzeit (`HH:MM:SS`).

### Schreibbare Holding-Register (`number`)
- **Ladestrom** (`charging_current`, Register `5004`, `0–32 A`)
- **Failsafe-Strom** (`failsafe_current`, Register `2000`, `0–32 A`)
- **Failsafe-Timeout** (`failsafe_timeout`, Register `2002`, `6–65535 s`)

## Modbus-Register-Referenz

| Bereich / Register | Typ | Zweck |
| :--- | :--- | :--- |
| `100`, `130`, `190`, `210`, `230`, `400` | Input (FC04) | Statische Geräteinformationen (Seriennummer, ID, Marke, Modell, Firmware, Leistung) |
| `1000..1037` | Input (FC04) | Status, Ströme, Spannungen, Leistungen, Zählerstand |
| `1100..1106` | Input (FC04) | Stromgrenzen (Session, EVSE, Kabel) |
| `1502..1513` | Input (FC04) | Session-Energie, Start-/Endzeit (`hhmmss`), Dauer |
| `2000`, `2002`, `5004` | Holding (FC03/FC06) | Failsafe-Strom, Failsafe-Timeout, Ladestrom |
| `6000` | Holding (FC06) | Watchdog / Alive-Register |

## JavaScript-Dashboard einbinden

```yaml
type: custom:vestel-evc04-dashboard-card
title: Vestel EVC04 Wallbox
prefix: vestel_evc04
max_power_w: 22000
max_current_a: 32
```

## Watchdog, Failsafe & Troubleshooting

- **Timeouts (`No response received after 3 retries`)**: In `coordinator.py` sind `timeout=8` und `retries=1` gesetzt. Vermeide parallele Modbus-TCP-Clients auf derselben Wallbox und teste ggf. `scan_interval: 10`.
- **Alte englische Namen nach Update**: Nach Änderungen an `translation_key` oder `translations/*.json` Home Assistant komplett neu starten und ggf. verwaiste Entitätsnamen zurücksetzen.
