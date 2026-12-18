"""Constants for the Vestel EVC04 Wallbox integration."""
from __future__ import annotations

DOMAIN = "vestel_evc04"

DEFAULT_PORT = 502
DEFAULT_UNIT_ID = 255
DEFAULT_SCAN_INTERVAL = 5
DEFAULT_KEEP_ALIVE = True

CONF_UNIT_ID = "unit_id"
CONF_SCAN_INTERVAL = "scan_interval"
CONF_KEEP_ALIVE = "keep_alive"

NUMBER_OF_PHASES: dict[int | None, str] = {
    1: "1_phase",
    3: "3_phase",
}

CHARGE_POINT_STATE: dict[int | None, str] = {
    0: "available",
    1: "preparing",
    2: "charging",
    3: "suspended_evse",
    4: "suspended_ev",
    5: "finishing",
    6: "reserved",
    7: "unavailable",
    8: "faulted",
}

CHARGING_STATE: dict[int | None, str] = {
    0: "idle",
    1: "running",
    2: "paused",
    3: "completed",
    4: "error",
}

EQUIPMENT_STATE: dict[int | None, str] = {
    0: "operational",
    1: "inoperative",
    2: "faulted",
}

CABLE_STATE: dict[int | None, str] = {
    0: "disconnected",
    1: "cable_connected",
    2: "cable_locked",
}
