[![hacs_badge](https://img.shields.io/badge/HACS-Custom-41BDF5.svg?style=for-the-badge)](https://github.com/hacs/integration)
[![GitHub Release](https://img.shields.io/github/v/release/michaelsuess7981/ha-vestel-evc04?style=for-the-badge&color=green)](https://github.com/michaelsuess7981/ha-vestel-evc04/releases)
[![License](https://img.shields.io/github/license/michaelsuess7981/ha-vestel-evc04?style=for-the-badge)](LICENSE)
[![Validate Integration](https://img.shields.io/github/actions/workflow/status/michaelsuess7981/ha-vestel-evc04/validate.yml?style=for-the-badge&label=Validation)](https://github.com/michaelsuess7981/ha-vestel-evc04/actions/workflows/validate.yml)

# Vestel EVC04 Wallbox (Home Assistant Custom Integration)

Aktuelle Version: **1.0.3**

Lokale Modbus-TCP-Integration für die **Vestel EVC04** sowie baugleiche Wallboxen (z. B. Webasto, E.ON Drive, Ampure). Die Integration arbeitet vollständig lokal ohne Cloud, nutzt einen zentralen `DataUpdateCoordinator` auf Basis von `pymodbus`, bedient das zwingende Alive-/Watchdog-Register und stellt deutsche sowie englische Übersetzungen über `translation_key` bereit.

## Funktionen im Überblick

* **UI-basierter Config Flow**: Einrichtung direkt über die Home-Assistant-Oberfläche (Host/IP, Port, Unit-ID, Abfrageintervall, Keep-Alive).
* **Versionsübergreifende Modbus-Kompatibilität**: `_call_modbus`-Wrapper unterstützt `device_id`, `slave` und `unit` sowie konsistente `address=`/`count=`-Aufrufe.
* **Watchdog / Alive-Register (`6000`)**: Schreibt bei aktiviertem Keep-Alive zyklisch `1` in Holding Register `6000` (FC06), damit die Wallbox bei aktiver Steuerung nicht auf den Failsafe-Strom zurückfällt.
* **Echtzeit-Telemetrie & Diagnose**: Blockweises Auslesen von Status, Phasenströmen, Phasenspannungen, Leistungen, Zählerstand, Stromgrenzen und Session-Daten.
* **Steuerbare `number`-Entitäten**: Direkte Anpassung von Ladestrom (`5004`), Failsafe-Strom (`2000`) und Failsafe-Timeout (`2002`).
* **Mehrsprachigkeit**: Deutsche (`de.json`) und englische (`en.json`) Übersetzungen für Config Flow und Entitäten.

## Installation

### Über HACS (empfohlen)

1. Öffne in Home Assistant **HACS** und füge `https://github.com/michaelsuess7981/ha-vestel-evc04` als benutzerdefiniertes Repository vom Typ **Integration** hinzu.
2. Suche nach **Vestel EVC04 Wallbox** und lade die Version `1.0.3` herunter.
3. Starte Home Assistant neu.
4. Gehe zu **Einstellungen → Geräte & Dienste → Integration hinzufügen** und wähle **Vestel EVC04 Wallbox**.

### Manuelle Installation

1. Kopiere den Ordner `custom_components/vestel_evc04` nach `/config/custom_components/vestel_evc04`.
2. Starte Home Assistant neu.
3. Richte die Integration über **Einstellungen → Geräte & Dienste** ein.

## Konfiguration

| Parameter | Beschreibung | Standard |
| --- | --- | --- |
| **Host** | IP-Adresse oder Hostname der Wallbox | – |
| **Port** | Modbus-TCP-Port | `502` |
| **Unit-ID** | Modbus-Slave-/Unit-ID laut Vestel-Spezifikation | `255` |
| **Scan-Intervall** | Abfrageintervall in Sekunden (empfohlen für Watchdog) | `5` |
| **Keep-Alive** | Zyklisches Schreiben von `1` in Register `6000` | Aktiviert |

## Erklärung der Entitäten & Sensoren

### Identifikation & Gerätedaten (Diagnose)

* **Seriennummer** (`serial_number`): Ausgelesene Seriennummer der Wallbox (Input Register `100`).
* **Ladepunkt-ID** (`charge_point_id`): Konfigurierte Ladepunktkennung (Input Register `130`).
* **Maximale Ladeleistung** (`charge_point_power`): Nennleistung des Ladepunkts in `W` (Input Register `400`).
* **Anzahl der Phasen** (`number_of_phases`): Hardware-Auslegung (z. B. 1-phasig oder 3-phasig).
* **Firmware-Version**: Wird in den Geräteinformationen (`sw_version`) hinterlegt.

### Status & Fehler

* **Ladepunktstatus** (`charge_point_state`): Übergeordneter Zustand des Ladepunkts (Input `1000`).
* **Ladestatus** (`charging_state`): Aktueller Ladevorgangszustand (Input `1001`).
* **Gerätestatus** (`equipment_state`): Status der Ladehardware (Input `1002`).
* **Kabelstatus** (`cable_state`): Erkennung ob Kabel gesteckt/verriegelt ist (Input `1004`).
* **EVSE-Fehlercode** (`evse_fault_code`): 32-Bit-Fehlercode der Wallbox (Input `1006`–`1007`, Diagnose).

### Elektrische Messwerte

* **Stromstärke L1 / L2 / L3** (`current_l1`–`current_l3`): Phasenströme in `mA` (Input `1008`, `1010`, `1012`).
* **Spannung L1 / L2 / L3** (`voltage_l1`–`voltage_l3`): Phasenspannungen in `V` (Input `1014`, `1016`, `1018`).
* **Wirkleistung gesamt** (`power_total`): Gesamte Ladeleistung in `W` (Input `1020`–`1021`).
* **Wirkleistung L1 / L2 / L3** (`power_l1`–`power_l3`): Einzelne Phasenleistungen in `W` (Input `1024`–`1033`).
* **Zählerstand** (`meter_reading`): Kumulierter Energiezähler in `kWh`, skaliert mit Faktor `0.1` (`TOTAL_INCREASING`, Input `1036`–`1037`).

### Stromgrenzen & Ladevorgang (Session)

* **Maximaler Session-Strom** (`session_max_current`): Für die aktuelle Session freigegebener Strom in `A` (Input `1100`).
* **EVSE Minimalstrom / Maximalstrom** (`evse_min_current`, `evse_max_current`): Hardwaregrenzen der Wallbox (Diagnose).
* **Kabel Maximalstrom** (`cable_max_current`): Codierter Maximalstrom des angeschlossenen Ladekabels (Diagnose).
* **Session-Energie** (`session_energy`): Geladene Energie der aktuellen Session in `Wh` (Input `1502`–`1503`).
* **Session-Dauer** (`session_duration`): Dauer der aktuellen/letzten Session in `s`.
* **Session-Startzeit / Session-Endzeit** (`session_start_time`, `session_end_time`): Aus `hhmmss` formatiert als `HH:MM:SS`.

### Steuerbare `number`-Entitäten

* **Ladestrom** (`charging_current`): Ziel-Ladestrom in `A` (`0`–`32 A`, Holding Register `5004`).
* **Failsafe-Strom** (`failsafe_current`): Rückfallstrom bei Kommunikationsverlust in `A` (`0`–`32 A`, Holding Register `2000`).
* **Failsafe-Timeout** (`failsafe_timeout`): Timeout bis zum Aktivieren des Failsafe-Modus in `s` (`6`–`65535 s`, Holding Register `2002`).

## Modbus-Register-Referenz (Auszug)

| Bereich | Typ | Register | Bedeutung |
| --- | --- | --- | --- |
| Identifikation | Input | `100`–`400` | Seriennummer, ID, Marke, Modell, Firmware, Leistung, Phasen |
| Status & Messwerte | Input | `1000`–`1037` | Zustände, Fehlercode, Ströme, Spannungen, Leistungen, Zähler |
| Stromgrenzen | Input | `1100`–`1106` | Session-, EVSE- und Kabelgrenzen |
| Session-Daten | Input | `1502`–`1513` | Energie, Startzeit, Dauer, Endzeit |
| Failsafe | Holding | `2000`, `2002` | Failsafe-Strom, Failsafe-Timeout |
| Ladesteuerung | Holding | `5004` | Ladestrom (FC06) |
| Watchdog / Alive | Holding | `6000` | Wert `1` zyklisch schreiben (FC06) |

## Watchdog & Failsafe-Verhalten

Die Vestel EVC04 erwartet bei aktiver Modbus-Steuerung ein regelmäßiges Lebenszeichen. Ist **Keep-Alive** aktiviert, schreibt die Integration in jedem Poll-Zyklus `1` in Register `6000`. Fällt die Kommunikation aus, greifen **Failsafe-Strom** (`2000`) und **Failsafe-Timeout** (`2002`).

## Hinweise & Troubleshooting

* **Deutsche Namen nach Update**: Nach Änderungen an `translations/de.json` oder `translation_key` Home Assistant vollständig neu starten. Bestehende Entitäten mit älterem Anzeigenamen lassen sich in der Entity Registry zurücksetzen.
* **Modbus-TCP am Gerät prüfen**: Falls keine Verbindung zustande kommt, prüfe IP/Port, Firewall sowie ob Modbus TCP in der Wallbox-Konfiguration freigegeben ist.
* **Validierung**: Das Repository nutzt `.github/workflows/validate.yml` für `hassfest` und HACS-Prüfungen.
* **Support**: Fehlerberichte und Wünsche bitte über [GitHub Issues](https://github.com/michaelsuess7981/ha-vestel-evc04/issues) melden.

## Lizenz

Dieses Projekt steht unter der im Repository hinterlegten [Lizenz](LICENSE).