# Vestel EVC04 Wallbox – Home Assistant Integration

[![hacs_badge](https://img.shields.io/badge/HACS-Custom-41BDF5.svg?style=for-the-badge)](https://github.com/hacs/integration)
[![GitHub Release](https://img.shields.io/github/v/release/michaelsuess7981/ha-vestel-evc04?style=for-the-badge&color=green)](https://github.com/michaelsuess7981/ha-vestel-evc04/releases)
[![License](https://img.shields.io/github/license/michaelsuess7981/ha-vestel-evc04?style=for-the-badge)](LICENSE)
[![Validate Integration](https://img.shields.io/github/actions/workflow/status/michaelsuess7981/ha-vestel-evc04/validate.yml?style=for-the-badge&label=Validation)](https://github.com/michaelsuess7981/ha-vestel-evc04/actions/workflows/validate.yml)

Eine native Home Assistant Custom Integration zur vollständigen Anbindung der **Vestel EVC04** AC-Wallbox über **Modbus TCP**.

Die gleiche Firmware wird auch unter anderen Markennamen vertrieben (z. B. **Webasto Unite**, **Ampure Unite**, **E.ON Drive vBox**), sodass diese Integration in der Regel ebenfalls kompatibel ist.

---

## Features

- **Kein YAML nötig:** Vollständige Einrichtung und Konfiguration über die Home-Assistant-UI (Config Flow).
- **Stabile Einzelverbindung:** Da die Wallbox nur *einen* aktiven Modbus-TCP-Master gleichzeitig erlaubt, bündelt der `DataUpdateCoordinator` alle Lese- und Schreibzugriffe über eine persistente Verbindung.
- **Watchdog / Keep-Alive:** Optionales automatisches Beschreiben des Alive-Registers (`6000`), damit die Wallbox bei dynamischer Ladestromsteuerung nicht in den Failsafe-Modus zurückfällt.
- **Energie-Dashboard-kompatibel:** Der Gesamtzähler (`kWh`, Skalierung `0.1`) und die Session-Energie (`Wh`) besitzen die korrekten `device_class`- und `state_class`-Attribute.
- **Lesbare Status- & Zeitwerte:** Alle Enum-Statuscodes werden in Klartext übersetzt, Session-Start-/Endzeiten (`hhmmss`) als `HH:MM:SS` formatiert.
- **Steuerbare Holding-Register:** Dynamische Vorgabe von Ladestrom (`5004`), Failsafe-Strom (`2000`) und Failsafe-Timeout (`2002`).

---

## Voraussetzungen

1. Modbus TCP muss im Webinterface / in der Konfiguration der Wallbox aktiviert sein.
2. Standardport: `502`, Standard-Unit-ID: `255`.
3. Es darf **keine zweite Modbus-Master-Instanz** (z. B. parallele YAML-Modbus-Sensoren oder evcc) gleichzeitig auf die Wallbox zugreifen, da die EVC04 nur eine TCP-Verbindung akzeptiert.

---

## Installation

### Über HACS (empfohlen)
1. Öffne **HACS** in Home Assistant.
2. Klicke oben rechts auf das Drei-Punkte-Menü und wähle **Benutzerdefinierte Repositories**.
3. Füge die URL dieses Repositories hinzu und wähle als Kategorie **Integration**.
4. Suche nach **Vestel EVC04 Wallbox** und klicke auf **Herunterladen**.
5. Starte Home Assistant neu.

### Manuell
1. Kopiere den Ordner `custom_components/vestel_evc04` in dein Home-Assistant-Verzeichnis `<config>/custom_components/`.
2. Starte Home Assistant neu.

---

## Einrichtung

1. Gehe zu **Einstellungen → Geräte & Dienste → Integration hinzufügen**.
2. Suche nach **Vestel EVC04 Wallbox**.
3. Gib folgende Parameter ein:
   - **IP-Adresse / Hostname:** Lokale IP deiner Wallbox.
   - **Modbus TCP Port:** Standard `502`.
   - **Unit-ID (Slave):** Standard `255`.
   - **Abfrageintervall (Sekunden):** Empfohlen `5` (erlaubt: `2–60`).
   - **Alive-Register (Watchdog) aktivieren:** Standardmäßig aktiv (empfohlen bei dynamischer Ladestromsteuerung).

---

## Verfügbare Entitäten

### Sensoren (Input-Register, Function Code 04)

#### Identifikation & Geräte-Informationen
| Entität | Register | Einheit / Typ | Erläuterung |
| :--- | :---: | :---: | :--- |
| **Serial number** | `100` | Text (ASCII) | Seriennummer der Wallbox (16 Ziffern, kodiert als `yymmddhhmmss` mit Padding). |
| **Charge point ID** | `130` | Text (ASCII) | Eindeutige Ladepunkt-ID (z. B. für OCPP/Backend-Identifikation). |
| **Max charge point power** | `400` | `W` (UInt32) | Maximal mögliche Ladeleistung der Wallbox laut Hardware-Konfiguration. |
| **Number of phases** | `404` | Text (Enum) | Anzahl der angeschlossenen/unterstützten Phasen (`0` = `1-phase`, `1` = `3-phase`). |

*(Hinweis: **Brand** (`190`), **Model** (`210`) und **Firmware version** (`230`) werden automatisch als Geräteeigenschaften in der Home-Assistant-Geräteinfo hinterlegt.)*

#### Status & Diagnose
| Entität | Register | Einheit / Typ | Erläuterung |
| :--- | :---: | :---: | :--- |
| **Charge point state** | `1000` | Text (Enum) | Aktueller OCPP-Ladepunktstatus: `Available`, `Preparing`, `Charging`, `SuspendedEVSE`, `SuspendedEV`, `Finishing`, `Reserved`, `Unavailable`, `Faulted`. |
| **Charging state** | `1001` | Text (Enum) | Ladezustand nach IEC 61851-1: `Not charging` (Status Ax, Bx, Dx, C1) oder `Charging` (Status C2). |
| **Equipment state** | `1002` | Text (Enum) | Allgemeiner Betriebszustand der Wallbox: `Initializing`, `Running`, `Fault`, `Disabled`, `Updating`. |
| **Cable state** | `1004` | Text (Enum) | Kabel-/Verriegelungsstatus: `Cable not connected`, `Cable connected, vehicle not connected`, `Cable and vehicle connected`, `Cable and vehicle connected, locked`. |
| **EVSE fault code** | `1006` | UInt32 | Fehlercode der Wallbox (`0` = kein Fehler; andere Werte kennzeichnen spezifische EVSE-Störungen). |

#### Aktuelle Messwerte (Strom, Spannung, Leistung & Zähler)
| Entität | Register | Einheit / Typ | Erläuterung |
| :--- | :---: | :---: | :--- |
| **Current L1** | `1008` | `mA` (UInt16) | Aktueller Ladestrom auf Phase L1. |
| **Current L2** | `1010` | `mA` (UInt16) | Aktueller Ladestrom auf Phase L2. |
| **Current L3** | `1012` | `mA` (UInt16) | Aktueller Ladestrom auf Phase L3. |
| **Voltage L1** | `1014` | `V` (UInt16) | Aktuelle Netzspannung auf Phase L1. |
| **Voltage L2** | `1016` | `V` (UInt16) | Aktuelle Netzspannung auf Phase L2. |
| **Voltage L3** | `1018` | `V` (UInt16) | Aktuelle Netzspannung auf Phase L3. |
| **Active power total** | `1020` | `W` (UInt32) | Aktuelle Gesamtwirkleistung über alle Phasen. |
| **Active power L1** | `1024` | `W` (UInt32) | Aktuelle Wirkleistung auf Phase L1. |
| **Active power L2** | `1028` | `W` (UInt32) | Aktuelle Wirkleistung auf Phase L2. |
| **Active power L3** | `1032` | `W` (UInt32) | Aktuelle Wirkleistung auf Phase L3. |
| **Meter reading** | `1036` | `kWh` (UInt32, × `0.1`) | Lebenslanger Gesamt-Energiezähler der Wallbox (`state_class: total_increasing`, direkt für das Home-Assistant-Energie-Dashboard nutzbar). |

#### Stromgrenzen (Limits)
| Entität | Register | Einheit / Typ | Erläuterung |
| :--- | :---: | :---: | :--- |
| **Session max current** | `1100` | `A` (UInt16) | Maximal möglicher Ladestrom für die aktuell laufende Ladesession. |
| **EVSE min current** | `1102` | `A` (UInt16) | Technischer Mindestladestrom, den die Wallbox bereitstellen kann. |
| **EVSE max current** | `1104` | `A` (UInt16) | Technischer Maximalladestrom der Wallbox. |
| **Cable max current** | `1106` | `A` (UInt16) | Maximal zulässiger Strom laut Codierung des angeschlossenen Ladekabels. |

#### Aktuelle Ladesession
| Entität | Register | Einheit / Typ | Erläuterung |
| :--- | :---: | :---: | :--- |
| **Session energy** | `1502` | `Wh` (UInt32) | In der aktuellen Ladesession übertragene Energiemenge. |
| **Session start time** | `1504` | `HH:MM:SS` | Startzeit der aktuellen bzw. letzten Ladesession (aus dem UInt32-Format `hhmmss` formatiert). |
| **Session duration** | `1508` | `s` (UInt32) | Dauer der aktuellen Ladesession in Sekunden. |
| **Session end time** | `1512` | `HH:MM:SS` | Endzeit der letzten Ladesession (aus dem UInt32-Format `hhmmss` formatiert). |

---

### Steuerbare Parameter (Holding-Register, Function Code 03 / 06)

| Entität | Register | Einheit / Typ | Erläuterung |
| :--- | :---: | :---: | :--- |
| **Charging current** | `5004` | `A` (UInt16) | Dynamische Ladestromvorgabe vom Energiemanagementsystem (z. B. für PV-Überschussladen). Muss innerhalb des Failsafe-Timeouts aktiv gehalten werden. |
| **Failsafe current** | `2000` | `A` (UInt16) | Fallback-Ladestrom, den die Wallbox automatisch anwendet, wenn die Modbus-Verbindung zum Master abreißt. |
| **Failsafe timeout** | `2002` | `s` (UInt16) | Zeitspanne bis zum Auslösen des Failsafe-Stroms bei Kommunikationsabbruch (Standard: `20 s`). |

*(Hinweis: Das **Alive-Register (`6000`)** wird nicht als eigene Entität angelegt, sondern automatisch im Hintergrund durch den Watchdog der Integration bedient.)*

---

## Wichtige Hinweise zur Steuerung (Watchdog)

Die Vestel EVC04 erwartet bei aktiver Modbus-Steuerung eine regelmäßige Lebenszeichen-Meldung im **Alive-Register (`6000`)**:
- Der Master schreibt `1` mindestens alle `failsafe_timeout / 2` Sekunden (Minimum: `3 s`).
- Die Wallbox liest die `1` und setzt das Register selbstständig wieder auf `0` zurück.
- Bleibt das Signal aus, fällt die Wallbox auf den konfigurierten **Failsafe current** zurück.

Stelle daher sicher, dass das **Abfrageintervall** der Integration kleiner als die Hälfte des eingestellten **Failsafe timeouts** ist (z. B. `scan_interval: 5 s` bei `failsafe_timeout: 20 s`).

---

## Fehlerbehebung

- **Verbindung schlägt fehl / `Cannot connect`:** Prüfe, ob Port `502` erreichbar ist und keine andere Integration (z. B. alte `modbus:`-Einträge in der `configuration.yaml` oder evcc) die einzige Modbus-TCP-Verbindung blockiert.
- **Unplausible Werte:** Kontrolliere, ob die Unit-ID auf `255` steht.

---

## Lizenz

Dieses Projekt steht unter der [MIT-Lizenz](LICENSE).
