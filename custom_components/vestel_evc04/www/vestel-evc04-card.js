class VestelEvc04DashboardCard extends HTMLElement {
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
      title: config?.title || "Vestel EVC04 Wallbox",
      prefix: config?.prefix || "vestel_evc04",
      maxPowerW: config?.max_power_w || 22000,
      maxCurrentA: config?.max_current_a || 32,
      meterScale: config?.meter_scale ?? 1,
      currentUnitScale: config?.current_unit_scale ?? 0.001,
      ...config,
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

  _findEntity(domain, suffixes) {
    if (!this._hass) return null;
    const prefix = this._config.prefix;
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

  _state(domain, suffixes, fallback = "\u2014") {
    const eid = this._findEntity(domain, suffixes);
    if (!eid) return fallback;
    const s = this._hass.states[eid];
    return s ? s.state : fallback;
  }

  _num(domain, suffixes, fallback = 0, scale = 1) {
    const raw = Number(this._state(domain, suffixes, NaN));
    return Number.isFinite(raw) ? raw * scale : fallback;
  }

  async _setNumber(suffixes, value) {
    const eid = this._findEntity("number", suffixes);
    if (!eid || !this._hass) return;
    await this._hass.callService("number", "set_value", {
      entity_id: eid,
      value: Number(value),
    });
  }

  _gaugeSvg(value, max, label, unit, color) {
    const pct = Math.max(0, Math.min(1, max > 0 ? value / max : 0));
    const r = 54;
    const circ = 2 * Math.PI * r;
    const arc = circ * 0.75;
    const dash = arc * pct;
    return `
      <svg viewBox="0 0 140 120" class="gauge">
        <circle cx="70" cy="68" r="${r}" fill="none" stroke="rgba(148,163,184,0.18)"
          stroke-width="11" stroke-dasharray="${arc} ${circ}" stroke-linecap="round"
          transform="rotate(135 70 68)" />
        <circle cx="70" cy="68" r="${r}" fill="none" stroke="${color}"
          stroke-width="11" stroke-dasharray="${dash} ${circ}" stroke-linecap="round"
          transform="rotate(135 70 68)" style="transition:stroke-dasharray .35s ease" />
        <text x="70" y="64" text-anchor="middle" class="g-val">${Number.isInteger(value) ? value : value.toFixed(1)}</text>
        <text x="70" y="83" text-anchor="middle" class="g-unit">${unit}</text>
        <text x="70" y="112" text-anchor="middle" class="g-label">${label}</text>
      </svg>
    `;
  }

  _sparklineSvg() {
    if (this._history.length < 2) {
      return `<div class="muted">Sammle Live-Verlauf\u2026</div>`;
    }
    const w = 560;
    const h = 76;
    const maxV = Math.max(1000, ...this._history);
    const pts = this._history
      .map((v, i) => {
        const x = (i / (this._history.length - 1)) * w;
        const y = h - (v / maxV) * (h - 12) - 6;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
    return `
      <svg viewBox="0 0 ${w} ${h}" class="spark">
        <polyline fill="none" stroke="#22d3ee" stroke-width="2.5" points="${pts}" />
      </svg>
    `;
  }

  _renderShell() {
    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; }
        .card {
          background: linear-gradient(145deg, rgba(17,25,42,0.92), rgba(10,15,27,0.96)),
                      radial-gradient(circle at 12% 10%, rgba(34,211,238,0.16), transparent 55%);
          backdrop-filter: blur(18px);
          border: 1px solid rgba(148,163,184,0.2);
          border-radius: 24px;
          padding: 20px;
          color: #f8fafc;
          font-family: var(--primary-font-family, Inter, system-ui, -apple-system, sans-serif);
        }
        .header { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 16px; }
        .title { font-size: 20px; font-weight: 700; display: flex; align-items: center; gap: 8px; }
        .pills { display: flex; flex-wrap: wrap; gap: 8px; }
        .pill {
          padding: 5px 11px; border-radius: 999px; font-size: 12px; font-weight: 600;
          background: rgba(52,211,153,0.14); color: #34d399; border: 1px solid rgba(52,211,153,0.35);
        }
        .pill.alt { background: rgba(34,211,238,0.14); color: #22d3ee; border-color: rgba(34,211,238,0.35); }
        .grid-kpi { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px; margin-bottom: 16px; }
        .kpi { background: rgba(15,23,42,0.68); border: 1px solid rgba(148,163,184,0.14); border-radius: 16px; padding: 14px; }
        .kpi-lbl { font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: #94a3b8; }
        .kpi-val { font-size: 24px; font-weight: 700; margin-top: 4px; color: #f8fafc; font-variant-numeric: tabular-nums; }
        .gauges { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin-bottom: 16px; }
        .gauge-box { background: rgba(15,23,42,0.68); border: 1px solid rgba(148,163,184,0.14); border-radius: 16px; padding: 8px; }
        .gauge { width: 100%; height: auto; }
        .g-val { fill: #f8fafc; font-size: 20px; font-weight: 700; }
        .g-unit { fill: #94a3b8; font-size: 11px; }
        .g-label { fill: #cbd5e1; font-size: 11px; font-weight: 600; }
        .spark-box { background: rgba(15,23,42,0.68); border: 1px solid rgba(148,163,184,0.14); border-radius: 16px; padding: 12px 14px; margin-bottom: 16px; }
        .spark { width: 100%; height: 76px; }
        .phases { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 12px; margin-bottom: 16px; }
        .phase { background: rgba(15,23,42,0.68); border: 1px solid rgba(148,163,184,0.14); border-radius: 16px; padding: 12px 14px; }
        .row { display: flex; justify-content: space-between; font-size: 13px; padding: 5px 0; border-bottom: 1px solid rgba(148,163,184,0.12); }
        .row:last-child { border-bottom: 0; }
        .controls { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }
        .ctrl { background: rgba(15,23,42,0.68); border: 1px solid rgba(148,163,184,0.14); border-radius: 16px; padding: 12px 14px; }
        .ctrl input[type="range"] { width: 100%; accent-color: #10b981; margin: 8px 0; }
        .ctrl button {
          width: 100%; padding: 8px 12px; border-radius: 10px; border: 0; cursor: pointer;
          background: #22d3ee; color: #06101c; font-weight: 700;
        }
        .muted { color: #94a3b8; font-size: 13px; }
      </style>
      <div class="card" id="root"></div>
    `;
  }

  _update() {
    const shadow = this.shadowRoot;
    const root = shadow?.getElementById("root");
    if (!shadow || !root || !this._hass) return;

    const power = this._num("sensor", ["power_total", "active_power_total"], 0, 1);
    this._history.push(power);
    if (this._history.length > 40) this._history.shift();

    const meter = this._num("sensor", "meter_reading", 0, this._config.meterScale);
    const sessionEnergy = this._num("sensor", "session_energy", 0, 1);
    const cpState = this._state("sensor", "charge_point_state");
    const chState = this._state("sensor", "charging_state");
    const cableState = this._state("sensor", "cable_state");
    const phases = this._state("sensor", "number_of_phases");

    const curA = this._pendingValues.charging_current ?? this._num("number", "charging_current", 0, 1);
    const safeA = this._pendingValues.failsafe_current ?? this._num("number", "failsafe_current", 0, 1);
    const safeT = this._pendingValues.failsafe_timeout ?? this._num("number", "failsafe_timeout", 60, 1);

    const iScale = this._config.currentUnitScale;
    const l1 = [
      this._num("sensor", "current_l1", 0, iScale),
      this._num("sensor", "voltage_l1", 0, 1),
      this._num("sensor", "power_l1", 0, 1),
    ];
    const l2 = [
      this._num("sensor", "current_l2", 0, iScale),
      this._num("sensor", "voltage_l2", 0, 1),
      this._num("sensor", "power_l2", 0, 1),
    ];
    const l3 = [
      this._num("sensor", "current_l3", 0, iScale),
      this._num("sensor", "voltage_l3", 0, 1),
      this._num("sensor", "power_l3", 0, 1),
    ];

    root.innerHTML = `
      <div class="header">
        <div class="title">\u26a1 ${this._config.title}</div>
        <div class="pills">
          <span class="pill">${cpState} \u00b7 ${chState}</span>
          <span class="pill alt">${cableState} \u00b7 ${phases}</span>
        </div>
      </div>

      <div class="grid-kpi">
        <div class="kpi"><div class="kpi-lbl">Wirkleistung</div><div class="kpi-val">${(power / 1000).toFixed(2)} kW</div></div>
        <div class="kpi"><div class="kpi-lbl">Z\u00e4hlerstand</div><div class="kpi-val">${meter.toFixed(1)} kWh</div></div>
        <div class="kpi"><div class="kpi-lbl">Session-Energie</div><div class="kpi-val">${(sessionEnergy / 1000).toFixed(2)} kWh</div></div>
        <div class="kpi"><div class="kpi-lbl">Start / Ende</div><div class="kpi-val" style="font-size:17px;margin-top:8px;">${this._state("sensor", "session_start_time")} \u00b7 ${this._state("sensor", "session_end_time")}</div></div>
      </div>

      <div class="gauges">
        <div class="gauge-box">${this._gaugeSvg(power, this._config.maxPowerW, "Ladeleistung", "W", "#34d399")}</div>
        <div class="gauge-box">${this._gaugeSvg(curA, this._config.maxCurrentA, "Sollstrom", "A", "#22d3ee")}</div>
        <div class="gauge-box">${this._gaugeSvg(safeA, this._config.maxCurrentA, "Failsafe", "A", "#fbbf24")}</div>
      </div>

      <div class="spark-box">
        <div class="kpi-lbl" style="margin-bottom:6px;">Live-Leistungsverlauf</div>
        ${this._sparklineSvg()}
      </div>

      <div class="phases">
        ${[
          ["L1", l1],
          ["L2", l2],
          ["L3", l3],
        ]
          .map(
            ([label, [i, v, w]]) => `
          <div class="phase">
            <div class="kpi-lbl">Phase ${label}</div>
            <div class="row"><span>Strom</span><strong>${i.toFixed(1)} A</strong></div>
            <div class="row"><span>Spannung</span><strong>${v.toFixed(0)} V</strong></div>
            <div class="row"><span>Leistung</span><strong>${w.toFixed(0)} W</strong></div>
          </div>`
          )
          .join("")}
      </div>

      <div class="controls">
        <div class="ctrl">
          <div class="kpi-lbl">Ladestrom (Reg. 5004): <strong id="v_cur">${curA} A</strong></div>
          <input type="range" min="0" max="${this._config.maxCurrentA}" step="1" value="${curA}" id="s_cur" />
          <button id="b_cur">Ladestrom setzen</button>
        </div>
        <div class="ctrl">
          <div class="kpi-lbl">Failsafe-Strom (Reg. 2000): <strong id="v_safe">${safeA} A</strong></div>
          <input type="range" min="0" max="${this._config.maxCurrentA}" step="1" value="${safeA}" id="s_safe" />
          <button id="b_safe">Failsafe-Strom setzen</button>
        </div>
        <div class="ctrl">
          <div class="kpi-lbl">Failsafe-Timeout (Reg. 2002): <strong id="v_tout">${safeT} s</strong></div>
          <input type="range" min="6" max="600" step="1" value="${safeT}" id="s_tout" />
          <button id="b_tout">Timeout setzen</button>
        </div>
      </div>
    `;

    const bind = (sliderId, labelId, btnId, suffix, unit) => {
      const s = shadow.getElementById(sliderId);
      const l = shadow.getElementById(labelId);
      const b = shadow.getElementById(btnId);
      if (s && l) {
        s.addEventListener("input", () => {
          this._pendingValues[suffix] = Number(s.value);
          l.textContent = `${s.value} ${unit}`;
        });
      }
      if (b && s) {
        b.addEventListener("click", async () => {
          await this._setNumber(suffix, s.value);
          delete this._pendingValues[suffix];
        });
      }
    };
    bind("s_cur", "v_cur", "b_cur", "charging_current", "A");
    bind("s_safe", "v_safe", "b_safe", "failsafe_current", "A");
    bind("s_tout", "v_tout", "b_tout", "failsafe_timeout", "s");
  }
}

if (!customElements.get("vestel-evc04-dashboard-card")) {
  customElements.define("vestel-evc04-dashboard-card", VestelEvc04DashboardCard);
}
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "vestel-evc04-dashboard-card")) {
  window.customCards.push({
    type: "vestel-evc04-dashboard-card",
    name: "Vestel EVC04 Live JS Dashboard",
    description: "Glassmorphic Lovelace card with SVG gauges, sparkline and live controls.",
  });
}
