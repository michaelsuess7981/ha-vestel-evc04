class VestelEvc04DashboardCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._hass = null;
    this._config = {};
    this._rendered = false;
  }

  setConfig(config) {
    this._config = {
      title: "Vestel EVC04",
      prefix: "vestel_evc04",
      max_power_w: 22000,
      max_current_a: 32,
      meter_scale: 1,
      current_unit_scale: 0.001,
      show_flow: true,
      show_kpis: true,
      show_phases: true,
      show_sparkline: false,
      show_controls: true,
      show_failsafe_controls: false,
      quick_currents: "6,10,13,16",
      entities: {},
      ...config,
    };
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._rendered) {
      this._render();
    }
  }

  _emitConfig(newConfig) {
    this._config = newConfig;
    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: newConfig },
        bubbles: true,
        composed: true,
      })
    );
  }

  _updateField(key, value) {
    const next = { ...this._config, [key]: value };
    this._emitConfig(next);
  }

  _updateEntity(key, value) {
    const entities = { ...(this._config.entities || {}) };
    if (value && value.trim()) {
      entities[key] = value.trim();
    } else {
      delete entities[key];
    }
    this._emitConfig({ ...this._config, entities });
  }

  _render() {
    this._rendered = true;
    const c = this._config;
    const e = c.entities || {};
    const shadow = this.shadowRoot;

    const entityFields = [
      ["power_total", "Wirkleistung gesamt (Sensor)", "sensor.vestel_evc04_active_power_total"],
      ["meter_reading", "Z\u00e4hlerstand (Sensor)", "sensor.vestel_evc04_meter_reading"],
      ["session_energy", "Sitzungs-Energie (Sensor)", "sensor.vestel_evc04_session_energy"],
      ["session_start_time", "Sitzung Startzeit (Sensor)", "sensor.vestel_evc04_session_start_time"],
      ["session_end_time", "Sitzung Endzeit (Sensor)", "sensor.vestel_evc04_session_end_time"],
      ["charge_point_state", "Ladepunkt-Status (Sensor)", "sensor.vestel_evc04_charge_point_state"],
      ["charging_state", "Lade-Status (Sensor)", "sensor.vestel_evc04_charging_state"],
      ["cable_state", "Kabel-Status (Sensor)", "sensor.vestel_evc04_cable_state"],
      ["number_of_phases", "Phasenanzahl (Sensor)", "sensor.vestel_evc04_number_of_phases"],
      ["firmware_version", "Firmware-Version (Sensor)", "sensor.vestel_evc04_firmware_version"],
      ["fault_code", "Fehlercode (Sensor)", "sensor.vestel_evc04_fault_code"],
      ["alive", "Lebenszeichen / Watchdog (Sensor)", "sensor.vestel_evc04_alive"],
      ["evse_max_current", "Wallbox Max-Strom (Sensor)", "sensor.vestel_evc04_evse_max_current"],
      ["cable_max_current", "Kabel Max-Strom (Sensor)", "sensor.vestel_evc04_cable_max_current"],
      ["current_l1", "Strom L1 (Sensor)", "sensor.vestel_evc04_current_l1"],
      ["voltage_l1", "Spannung L1 (Sensor)", "sensor.vestel_evc04_voltage_l1"],
      ["power_l1", "Leistung L1 (Sensor)", "sensor.vestel_evc04_power_l1"],
      ["current_l2", "Strom L2 (Sensor)", "sensor.vestel_evc04_current_l2"],
      ["voltage_l2", "Spannung L2 (Sensor)", "sensor.vestel_evc04_voltage_l2"],
      ["power_l2", "Leistung L2 (Sensor)", "sensor.vestel_evc04_power_l2"],
      ["current_l3", "Strom L3 (Sensor)", "sensor.vestel_evc04_current_l3"],
      ["voltage_l3", "Spannung L3 (Sensor)", "sensor.vestel_evc04_voltage_l3"],
      ["power_l3", "Leistung L3 (Sensor)", "sensor.vestel_evc04_power_l3"],
      ["charging_current", "Ladestrom Reg. 5004 (Number)", "number.vestel_evc04_charging_current"],
      ["failsafe_current", "Ausfall-Strom Reg. 2000 (Number)", "number.vestel_evc04_failsafe_current"],
      ["failsafe_timeout", "Ausfall-Zeitlimit Reg. 2002 (Number)", "number.vestel_evc04_failsafe_timeout"],
    ];

    const checkboxes = [
      ["show_flow", "Energiefluss (Netz/PV \u2192 EVC04 \u2192 Fahrzeug) anzeigen"],
      ["show_kpis", "Kennzahlen (Sitzung, Z\u00e4hler, Grenzen) anzeigen"],
      ["show_phases", "Phasen-Karten (L1, L2, L3) anzeigen"],
      ["show_sparkline", "Live-Leistungsverlauf (Sparkline) anzeigen"],
      ["show_controls", "Steuerung (Reg. 5004 Schieberegler & Schnellwahl) anzeigen"],
      ["show_failsafe_controls", "Failsafe-Regler (Reg. 2000 & 2002) anzeigen"],
    ];

    shadow.innerHTML = `
      <style>
        :host { display: block; color: var(--primary-text-color, #e2e8f0); font-family: var(--paper-font-body1_-_font-family, Inter, system-ui, sans-serif); }
        .section { margin-bottom: 14px; padding: 12px 14px; border-radius: 12px; border: 1px solid rgba(148,163,184,0.22); background: rgba(15,23,42,0.18); }
        .sec-title { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 10px; opacity: 0.9; }
        .grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
        label { display: flex; flex-direction: column; gap: 4px; font-size: 12px; opacity: 0.92; }
        input[type="text"], input[type="number"] {
          width: 100%; box-sizing: border-box; padding: 7px 10px; border-radius: 8px;
          border: 1px solid rgba(148,163,184,0.35); background: rgba(15,23,42,0.35);
          color: var(--primary-text-color, #f8fafc); font-size: 13px;
        }
        .check-row { display: flex; flex-direction: row; align-items: center; gap: 8px; font-size: 13px; padding: 4px 0; cursor: pointer; }
        .check-row input { width: 16px; height: 16px; accent-color: #10b981; flex-shrink: 0; }
        .hint { font-size: 11px; opacity: 0.72; margin-top: 6px; }
        details summary { cursor: pointer; font-weight: 700; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; }
        details[open] summary { margin-bottom: 10px; }
        @media (max-width: 480px) { .grid-2 { grid-template-columns: 1fr; } }
      </style>

      <div class="section">
        <div class="sec-title">Allgemein &amp; Skalierung</div>
        <div class="grid-2">
          <label>Titel<input type="text" data-field="title" value="${this._esc(c.title)}" /></label>
          <label>Entit\u00e4ten-Pr\u00e4fix<input type="text" data-field="prefix" value="${this._esc(c.prefix)}" placeholder="vestel_evc04" /></label>
          <label>Max. Leistung (W)<input type="number" data-field="max_power_w" data-type="num" value="${c.max_power_w}" min="1000" step="1000" /></label>
          <label>Max. Strom (A)<input type="number" data-field="max_current_a" data-type="num" value="${c.max_current_a}" min="6" max="63" step="1" /></label>
          <label>Z\u00e4hler-Skalierung (meter_scale)<input type="number" data-field="meter_scale" data-type="num" value="${c.meter_scale}" step="0.1" /></label>
          <label>Strom-Skalierung (current_unit_scale)<input type="number" data-field="current_unit_scale" data-type="num" value="${c.current_unit_scale}" step="0.001" /></label>
          <label>Schnellwahl-Str\u00f6me (kommagetrennt)<input type="text" data-field="quick_currents" value="${this._esc(c.quick_currents)}" placeholder="6,10,13,16" /></label>
        </div>
      </div>

      <div class="section">
        <div class="sec-title">Funktionen &amp; Bereiche</div>
        ${checkboxes
          .map(
            ([key, text]) => `
          <label class="check-row">
            <input type="checkbox" data-check="${key}" />
            <span>${text}</span>
          </label>`
          )
          .join("")}
      </div>

      <details class="section">
        <summary>Entit\u00e4ten individuell \u00fcberschreiben (optional)</summary>
        <div class="hint" style="margin-bottom:10px;">
          Leer lassen, um Entit\u00e4ten automatisch \u00fcber das Pr\u00e4fix <code>${this._esc(c.prefix)}</code> zu erkennen.
        </div>
        <div class="grid-2">
          ${entityFields
            .map(
              ([key, label, placeholder]) => `
            <label>
              ${label}
              <input type="text" data-entity="${key}" value="${this._esc(e[key] || "")}" placeholder="${placeholder}" list="ha-entities-list" />
            </label>`
            )
            .join("")}
        </div>
      </details>

      <datalist id="ha-entities-list">
        ${Object.keys(this._hass?.states || {})
          .filter((k) => k.startsWith("sensor.") || k.startsWith("number."))
          .sort()
          .map((k) => `<option value="${k}"></option>`)
          .join("")}
      </datalist>
    `;

    checkboxes.forEach(([key]) => {
      const cb = shadow.querySelector(`[data-check="${key}"]`);
      if (cb) {
        cb.checked = key === "show_failsafe_controls" || key === "show_sparkline"
          ? Boolean(c[key])
          : c[key] !== false;
        cb.addEventListener("change", () => this._updateField(key, cb.checked));
      }
    });

    shadow.querySelectorAll("[data-field]").forEach((el) => {
      el.addEventListener("change", () => {
        const key = el.getAttribute("data-field");
        const val = el.getAttribute("data-type") === "num" ? Number(el.value) : el.value;
        this._updateField(key, val);
      });
    });

    shadow.querySelectorAll("[data-entity]").forEach((el) => {
      el.addEventListener("change", () => {
        const key = el.getAttribute("data-entity");
        this._updateEntity(key, el.value);
      });
    });
  }

  _esc(val) {
    return String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }
}

class VestelEvc04DashboardCard extends HTMLElement {
  static getConfigElement() {
    return document.createElement("vestel-evc04-dashboard-card-editor");
  }

  static getStubConfig() {
    return {
      title: "Vestel EVC04",
      prefix: "vestel_evc04",
      max_power_w: 22000,
      max_current_a: 32,
      meter_scale: 1,
      current_unit_scale: 0.001,
      show_flow: true,
      show_kpis: true,
      show_phases: true,
      show_sparkline: false,
      show_controls: true,
      show_failsafe_controls: false,
      quick_currents: "6,10,13,16",
      entities: {},
    };
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._hass = null;
    this._config = {};
    this._rendered = false;
    this._history = [];
    this._pendingValues = {};
  }

  setConfig(config) {
    this._config = {
      ...VestelEvc04DashboardCard.getStubConfig(),
      ...config,
      entities: { ...(config?.entities || {}) },
    };
    if (this._hass) {
      this._update();
    }
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._rendered) {
      this._renderShell();
      this._rendered = true;
    }
    this._update();
  }

  _findEntity(domain, key, suffixes) {
    if (!this._hass) return null;
    const override = this._config.entities?.[key];
    if (override && this._hass.states[override]) {
      return override;
    }
    const prefix = this._config.prefix || "vestel_evc04";
    const list = Array.isArray(suffixes) ? suffixes : [suffixes];
    const keys = Object.keys(this._hass.states);

    for (const suffix of list) {
      const exact = `${domain}.${prefix}_${suffix}`;
      if (this._hass.states[exact]) return exact;
    }
    for (const suffix of list) {
      const match =
        keys.find((k) => k.startsWith(`${domain}.`) && k.includes(prefix) && k.endsWith(`_${suffix}`)) ||
        keys.find((k) => k.startsWith(`${domain}.`) && k.endsWith(`_${suffix}`));
      if (match) return match;
    }
    return null;
  }

  _state(domain, key, suffixes, fallback = "\u2014") {
    const eid = this._findEntity(domain, key, suffixes);
    if (!eid) return fallback;
    const s = this._hass.states[eid];
    return s ? s.state : fallback;
  }

  _translateState(val) {
    if (val === null || val === undefined || val === "") return "\u2014";
    const raw = String(val).trim();
    const map = {
      available: "Verf\u00fcgbar",
      preparing: "Vorbereiten",
      charging: "Ladend",
      suspended_evse: "Pausiert (Wallbox)",
      suspended_ev: "Pausiert (Fahrzeug)",
      finishing: "Beendet",
      reserved: "Reserviert",
      unavailable: "Nicht verf\u00fcgbar",
      unknown: "Unbekannt",
      faulted: "St\u00f6rung",
      running: "Bereit",
      idle: "Leerlauf",
      cable_disconnected: "Kein Kabel",
      cable_connected: "Kabel verbunden",
      cable_locked: "Kabel verriegelt",
      disconnected: "Getrennt",
      connected: "Verbunden",
      locked: "Verriegelt",
      "not connected": "Nicht verbunden",
      "cable connected": "Kabel verbunden",
      "cable connected, locked": "Kabel verriegelt",
      "no cable": "Kein Kabel",
      "1 phase": "1P",
      "3 phase": "3P",
      "3 phases": "3P",
      "1": "1P",
      "3": "3P",
    };
    const key = raw.toLowerCase();
    return map[key] || raw;
  }

  _num(domain, key, suffixes, fallback = 0, scale = 1) {
    const raw = Number(this._state(domain, key, suffixes, NaN));
    return Number.isFinite(raw) ? raw * scale : fallback;
  }

  async _setNumber(key, suffixes, value) {
    const eid = this._findEntity("number", key, suffixes);
    if (!eid || !this._hass) return;
    await this._hass.callService("number", "set_value", {
      entity_id: eid,
      value: Number(value),
    });
  }

  _fmtDe(val, decimals = 1) {
    return Number(val).toLocaleString("de-DE", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }

  _sparklineSvg() {
    if (this._history.length < 2) {
      return `<div class="muted">Sammle Live-Verlauf\u2026</div>`;
    }
    const w = 560;
    const h = 56;
    const maxV = Math.max(1000, ...this._history);
    const pts = this._history
      .map((v, i) => {
        const x = (i / (this._history.length - 1)) * w;
        const y = h - (v / maxV) * (h - 10) - 5;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
    return `
      <svg viewBox="0 0 ${w} ${h}" class="spark">
        <polyline fill="none" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${pts}" />
      </svg>
    `;
  }

  _renderShell() {
    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; container-type: inline-size; }
        .card {
          background:
            radial-gradient(circle at 38% 0%, rgba(16,185,129,0.18), transparent 46%),
            linear-gradient(160deg, #111827 0%, #0b1120 100%);
          border: 1px solid rgba(148,163,184,0.16);
          border-radius: 22px;
          padding: 16px;
          color: #f8fafc;
          font-family: var(--primary-font-family, Inter, system-ui, -apple-system, sans-serif);
          box-sizing: border-box;
        }
        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin-bottom: 14px;
          flex-wrap: nowrap;
        }
        .h-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
        .icon-box {
          width: 42px; height: 42px; border-radius: 13px; flex-shrink: 0;
          background: rgba(16,185,129,0.14); border: 1px solid rgba(16,185,129,0.45);
          display: flex; align-items: center; justify-content: center;
          color: #34d399; font-size: 20px; font-weight: 700;
        }
        .h-text { min-width: 0; }
        .title-row { display: flex; align-items: center; gap: 8px; flex-wrap: nowrap; white-space: nowrap; }
        .title { font-size: clamp(15px, 3.8cqi, 20px); font-weight: 800; letter-spacing: -0.01em; white-space: nowrap; }
        .tag {
          font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 8px;
          background: rgba(148,163,184,0.16); color: #cbd5e1; white-space: nowrap; flex-shrink: 0;
        }
        .sub { font-size: 11.5px; color: #94a3b8; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .h-right { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; flex-shrink: 0; }
        .status-pill {
          display: inline-flex; align-items: center; gap: 6px; white-space: nowrap;
          padding: 4px 11px; border-radius: 999px; font-size: 11.5px; font-weight: 700;
          background: rgba(16,185,129,0.16); color: #34d399; border: 1px solid rgba(16,185,129,0.5);
        }
        .dot { width: 7px; height: 7px; border-radius: 50%; background: #34d399; display: inline-block; flex-shrink: 0; }
        .alive { font-size: 10.5px; color: #6ee7b7; font-family: ui-monospace, monospace; white-space: nowrap; }

        .flow-box {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 18px minmax(0, 1.12fr) 18px minmax(0, 1fr);
          align-items: center;
          background: rgba(15,23,42,0.52);
          border: 1px solid rgba(148,163,184,0.14);
          border-radius: 16px;
          padding: 14px 12px;
          margin-bottom: 12px;
        }
        .flow-node {
          text-align: center; padding: 10px 6px; border-radius: 13px; min-width: 0;
          background: rgba(15,23,42,0.75); border: 1px solid rgba(148,163,184,0.22);
        }
        .flow-node.net { border-color: rgba(56,189,248,0.45); }
        .flow-node.evse { border-color: rgba(16,185,129,0.6); box-shadow: 0 0 20px rgba(16,185,129,0.12); }
        .flow-node.car { border-color: rgba(167,139,250,0.45); }
        .f-lbl { font-size: 9.5px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; margin-bottom: 3px; white-space: nowrap; }
        .flow-node.net .f-lbl { color: #38bdf8; }
        .flow-node.evse .f-lbl { color: #34d399; }
        .flow-node.car .f-lbl { color: #a78bfa; }
        .f-val { font-size: clamp(13px, 3.6cqi, 18px); font-weight: 800; font-variant-numeric: tabular-nums; white-space: nowrap; }
        .f-sub { font-size: 10.5px; color: #94a3b8; margin-top: 2px; font-family: ui-monospace, monospace; white-space: nowrap; }
        .flow-line { height: 2px; background: rgba(148,163,184,0.35); border-radius: 2px; }

        .kpis {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 10px;
          margin-bottom: 12px;
        }
        .kpi {
          background: rgba(15,23,42,0.65); border: 1px solid rgba(148,163,184,0.14);
          border-radius: 15px; padding: 11px 12px; min-width: 0;
        }
        .k-lbl { font-size: 9.5px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: #94a3b8; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .k-val { font-size: clamp(14px, 3.6cqi, 19px); font-weight: 800; margin-top: 4px; font-variant-numeric: tabular-nums; white-space: nowrap; }
        .k-val.green { color: #34d399; }
        .k-val.blue { color: #38bdf8; }
        .k-sub { font-size: 10.5px; color: #64748b; margin-top: 2px; font-family: ui-monospace, monospace; white-space: nowrap; }

        .phases {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 10px;
          margin-bottom: 12px;
        }
        .phase {
          background: rgba(15,23,42,0.65); border: 1px solid rgba(148,163,184,0.14);
          border-radius: 15px; padding: 10px 12px; min-width: 0;
        }
        .p-top { display: flex; justify-content: space-between; font-size: 11.5px; font-weight: 700; margin-bottom: 5px; white-space: nowrap; gap: 4px; }
        .p-w { color: #34d399; font-family: ui-monospace, monospace; }
        .p-mid { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 7px; white-space: nowrap; gap: 4px; }
        .p-a { font-size: clamp(13px, 3.2cqi, 16px); font-weight: 800; font-family: ui-monospace, monospace; }
        .p-v { font-size: 11px; color: #94a3b8; font-family: ui-monospace, monospace; }
        .bar-bg { height: 5px; border-radius: 999px; background: rgba(148,163,184,0.18); overflow: hidden; }
        .bar-fill { height: 100%; border-radius: 999px; background: #10b981; transition: width 0.3s ease; }

        .spark-box {
          background: rgba(15,23,42,0.65); border: 1px solid rgba(148,163,184,0.14);
          border-radius: 15px; padding: 10px 12px; margin-bottom: 12px;
        }
        .spark { width: 100%; height: 56px; display: block; }

        .ctrl-box {
          background: rgba(15,23,42,0.68); border: 1px solid rgba(148,163,184,0.16);
          border-radius: 15px; padding: 13px;
        }
        .ctrl-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 8px; flex-wrap: nowrap; }
        .ctrl-title { font-size: 13.5px; font-weight: 800; white-space: nowrap; }
        .ctrl-sub { font-size: 10.5px; color: #94a3b8; margin-top: 2px; font-family: ui-monospace, monospace; white-space: nowrap; }
        .badge {
          padding: 5px 11px; border-radius: 10px; font-size: 15px; font-weight: 800; flex-shrink: 0; white-space: nowrap;
          color: #34d399; background: rgba(16,185,129,0.14); border: 1px solid rgba(16,185,129,0.45);
          font-family: ui-monospace, monospace;
        }
        input[type="range"] { width: 100%; accent-color: #10b981; margin: 8px 0 11px; cursor: pointer; }
        .btns {
          display: grid;
          grid-template-columns: repeat(var(--btn-count, 5), minmax(0, 1fr));
          gap: 7px;
        }
        .qbtn {
          padding: 7px 4px; border-radius: 10px; border: 1px solid rgba(148,163,184,0.22);
          background: rgba(30,41,59,0.85); color: #f8fafc; font-weight: 700; font-size: 11.5px;
          cursor: pointer; white-space: nowrap;
        }
        .qbtn:hover { border-color: #10b981; }
        .qbtn.pause { background: rgba(127,29,29,0.45); border-color: rgba(248,113,113,0.45); color: #fecaca; }
        .fs-grid {
          display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px;
          margin-top: 12px; padding-top: 12px; border-top: 1px solid rgba(148,163,184,0.14);
        }
        .fs-btn {
          width: 100%; padding: 6px 10px; border-radius: 8px; border: 0; cursor: pointer;
          background: #22d3ee; color: #06101c; font-weight: 700; font-size: 12px; white-space: nowrap;
        }
        .muted { color: #94a3b8; font-size: 12px; }

        @container (max-width: 340px) {
          .header { flex-wrap: wrap; }
          .flow-box { grid-template-columns: 1fr; gap: 6px; }
          .flow-line { display: none; }
          .kpis, .phases, .fs-grid { grid-template-columns: 1fr; }
        }
      </style>
      <div class="card" id="root"></div>
    `;
  }

  _update() {
    const shadow = this.shadowRoot;
    const root = shadow?.getElementById("root");
    if (!shadow || !root || !this._hass) return;

    const c = this._config;
    const powerW = this._num("sensor", "power_total", ["active_power_total", "power_total"], 0, 1);
    this._history.push(powerW);
    if (this._history.length > 40) this._history.shift();

    const meter = this._num("sensor", "meter_reading", "meter_reading", 0, c.meter_scale);
    const sessionWh = this._num("sensor", "session_energy", "session_energy", 0, 1);
    const cpStateRaw = this._state("sensor", "charge_point_state", "charge_point_state");
    const chStateRaw = this._state("sensor", "charging_state", "charging_state");
    const cableState = this._translateState(this._state("sensor", "cable_state", "cable_state"));
    const phasesTxt = this._translateState(this._state("sensor", "number_of_phases", "number_of_phases", "3P"));
    const chState = this._translateState(chStateRaw);
    const cpState = this._translateState(cpStateRaw);
    const fw = this._state("sensor", "firmware_version", "firmware_version", "");
    const fault = this._state("sensor", "fault_code", "fault_code", "0");
    const alive = this._state("sensor", "alive", "alive", "");
    const evseMax = this._state("sensor", "evse_max_current", "evse_max_current", "16");
    const cableMax = this._state("sensor", "cable_max_current", "cable_max_current", String(c.max_current_a));

    const curA = this._pendingValues.charging_current ?? this._num("number", "charging_current", "charging_current", 0, 1);
    const safeA = this._pendingValues.failsafe_current ?? this._num("number", "failsafe_current", "failsafe_current", 6, 1);
    const safeT = this._pendingValues.failsafe_timeout ?? this._num("number", "failsafe_timeout", "failsafe_timeout", 20, 1);

    const iScale = c.current_unit_scale;
    const l1 = [
      this._num("sensor", "current_l1", "current_l1", 0, iScale),
      this._num("sensor", "voltage_l1", "voltage_l1", 0, 1),
      this._num("sensor", "power_l1", "power_l1", 0, 1),
    ];
    const l2 = [
      this._num("sensor", "current_l2", "current_l2", 0, iScale),
      this._num("sensor", "voltage_l2", "voltage_l2", 0, 1),
      this._num("sensor", "power_l2", "power_l2", 0, 1),
    ];
    const l3 = [
      this._num("sensor", "current_l3", "current_l3", 0, iScale),
      this._num("sensor", "voltage_l3", "voltage_l3", 0, 1),
      this._num("sensor", "power_l3", "power_l3", 0, 1),
    ];

    const quickList = String(c.quick_currents || "6,10,13,16")
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n) && n > 0 && n <= c.max_current_a);

    const maxPhaseA = Math.max(1, c.max_current_a);
    const btnCount = quickList.length + 1;
    const meterScaleLbl = String(c.meter_scale).replace(".", ",");
    const statusLabel = cpState !== "\u2014" && cpState !== chState ? `${chState} (${cpState})` : chState;

    root.innerHTML = `
      <div class="header">
        <div class="h-left">
          <div class="icon-box">\u26a1</div>
          <div class="h-text">
            <div class="title-row">
              <span class="title">${c.title}</span>
              <span class="tag">${phasesTxt} \u00b7 ${this._fmtDe(powerW / 1000, 0)} kW</span>
            </div>
            <div class="sub">${cableState}${fw && fw !== "\u2014" ? ` \u00b7 FW ${fw}` : ""}</div>
          </div>
        </div>
        <div class="h-right">
          <div class="status-pill"><span class="dot"></span>${statusLabel}</div>
          ${alive && alive !== "\u2014" ? `<div class="alive">\u25cf Reg. 6000 aktiv: #${alive}</div>` : ""}
        </div>
      </div>

      ${c.show_flow !== false ? `
        <div class="flow-box">
          <div class="flow-node net">
            <div class="f-lbl">Netz / PV</div>
            <div class="f-val">${l1[1].toFixed(0)} V</div>
            <div class="f-sub">Fehler: ${fault}</div>
          </div>
          <div class="flow-line"></div>
          <div class="flow-node evse">
            <div class="f-lbl">EVC04</div>
            <div class="f-val">${this._fmtDe(powerW / 1000, 2)} kW</div>
            <div class="f-sub">${powerW.toFixed(0)} W</div>
          </div>
          <div class="flow-line"></div>
          <div class="flow-node car">
            <div class="f-lbl">Fahrzeug</div>
            <div class="f-val">${this._fmtDe(sessionWh / 1000, 1)} kWh</div>
            <div class="f-sub">${this._state("sensor", "session_start_time", "session_start_time")}</div>
          </div>
        </div>` : ""}

      ${c.show_kpis !== false ? `
        <div class="kpis">
          <div class="kpi">
            <div class="k-lbl">Sitzung</div>
            <div class="k-val">${this._fmtDe(sessionWh / 1000, 2)} kWh</div>
            <div class="k-sub">${sessionWh.toFixed(0)} Wh</div>
          </div>
          <div class="kpi">
            <div class="k-lbl">Z\u00e4hler (\u00d7${meterScaleLbl})</div>
            <div class="k-val green">${this._fmtDe(meter, 1)} kWh</div>
            <div class="k-sub">Reg. 1036</div>
          </div>
          <div class="kpi">
            <div class="k-lbl">Grenzen</div>
            <div class="k-val blue">${evseMax} / ${cableMax} A</div>
            <div class="k-sub">Wallbox \u00b7 Kabel</div>
          </div>
        </div>` : ""}

      ${c.show_phases !== false ? `
        <div class="phases">
          ${[["L1", l1], ["L2", l2], ["L3", l3]].map(([lbl, [i, v, w]]) => `
            <div class="phase">
              <div class="p-top"><span>${lbl}</span><span class="p-w">${w.toFixed(0)} W</span></div>
              <div class="p-mid"><span class="p-a">${this._fmtDe(i, 1)} A</span><span class="p-v">${v.toFixed(0)} V</span></div>
              <div class="bar-bg"><div class="bar-fill" style="width:${Math.min(100, (i / maxPhaseA) * 100).toFixed(1)}%"></div></div>
            </div>`).join("")}
        </div>` : ""}

      ${c.show_sparkline ? `
        <div class="spark-box">
          <div class="k-lbl" style="margin-bottom:6px;">Live-Leistungsverlauf</div>
          ${this._sparklineSvg()}
        </div>` : ""}

      ${c.show_controls !== false ? `
        <div class="ctrl-box">
          <div class="ctrl-head">
            <div>
              <div class="ctrl-title">Ladestrom-Sollwert (Reg. 5004)</div>
              <div class="ctrl-sub">Ausfall: ${safeA} A \u00b7 Zeitlimit: ${safeT} s</div>
            </div>
            <div class="badge" id="v_cur">${curA} A</div>
          </div>
          <input type="range" min="0" max="${c.max_current_a}" step="1" value="${curA}" id="s_cur" />
          <div class="btns" style="--btn-count:${btnCount}">
            ${quickList.map((a) => `<button class="qbtn" data-amp="${a}">${a} A</button>`).join("")}
            <button class="qbtn pause" data-amp="0">Pause</button>
          </div>

          ${c.show_failsafe_controls ? `
            <div class="fs-grid">
              <div>
                <div class="ctrl-sub">Ausfall-Strom (Reg. 2000): <strong id="v_safe">${safeA} A</strong></div>
                <input type="range" min="0" max="${c.max_current_a}" step="1" value="${safeA}" id="s_safe" />
                <button class="fs-btn" id="b_safe">Strom setzen</button>
              </div>
              <div>
                <div class="ctrl-sub">Zeitlimit (Reg. 2002): <strong id="v_tout">${safeT} s</strong></div>
                <input type="range" min="6" max="600" step="1" value="${safeT}" id="s_tout" />
                <button class="fs-btn" id="b_tout">Zeitlimit setzen</button>
              </div>
            </div>` : ""}
        </div>` : ""}
    `;

    const sCur = shadow.getElementById("s_cur");
    const vCur = shadow.getElementById("v_cur");
    if (sCur && vCur) {
      sCur.addEventListener("input", () => {
        this._pendingValues.charging_current = Number(sCur.value);
        vCur.textContent = `${sCur.value} A`;
      });
      sCur.addEventListener("change", async () => {
        await this._setNumber("charging_current", "charging_current", sCur.value);
        delete this._pendingValues.charging_current;
      });
    }

    shadow.querySelectorAll(".qbtn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const amp = Number(btn.getAttribute("data-amp"));
        this._pendingValues.charging_current = amp;
        if (sCur) sCur.value = String(amp);
        if (vCur) vCur.textContent = `${amp} A`;
        await this._setNumber("charging_current", "charging_current", amp);
        delete this._pendingValues.charging_current;
      });
    });

    const bindFs = (sId, lId, bId, key, unit) => {
      const s = shadow.getElementById(sId);
      const l = shadow.getElementById(lId);
      const b = shadow.getElementById(bId);
      if (s && l) {
        s.addEventListener("input", () => {
          this._pendingValues[key] = Number(s.value);
          l.textContent = `${s.value} ${unit}`;
        });
      }
      if (b && s) {
        b.addEventListener("click", async () => {
          await this._setNumber(key, key, s.value);
          delete this._pendingValues[key];
        });
      }
    };
    bindFs("s_safe", "v_safe", "b_safe", "failsafe_current", "A");
    bindFs("s_tout", "v_tout", "b_tout", "failsafe_timeout", "s");
  }
}

if (!customElements.get("vestel-evc04-dashboard-card-editor")) {
  customElements.define("vestel-evc04-dashboard-card-editor", VestelEvc04DashboardCardEditor);
}
if (!customElements.get("vestel-evc04-dashboard-card")) {
  customElements.define("vestel-evc04-dashboard-card", VestelEvc04DashboardCard);
}
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "vestel-evc04-dashboard-card")) {
  window.customCards.push({
    type: "vestel-evc04-dashboard-card",
    name: "Vestel EVC04 Live-Dashboard",
    description: "Lovelace-Karte mit visuellem Editor, Energiefluss, Kennzahlen, Phasen und Ladestrom-Steuerung.",
  });
}
