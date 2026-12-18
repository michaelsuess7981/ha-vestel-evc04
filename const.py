"""Constants for the Vestel EVC04 integration."""

DOMAIN = "vestel_evc04"

DEFAULT_PORT = 502
DEFAULT_UNIT_ID = 255
DEFAULT_SCAN_INTERVAL = 5
DEFAULT_KEEP_ALIVE_INTERVAL = 5  # Watchdog (< failsafe_timeout / 2, min 3s)

CONF_UNIT_ID = "unit_id"
CONF_KEEP_ALIVE = "keep_alive"

# Enums laut Doku
NUMBER_OF_PHASES = {
    0: "1-phase",
    1: "3-phase",
}

CHARGE_POINT_STATE = {
    0: "Available",
    1: "Preparing",
    2: "Charging",
    3: "SuspendedEVSE",
    4: "SuspendedEV",
    5: "Finishing",
    6: "Reserved",
    7: "Unavailable",
    8: "Faulted",
}

CHARGING_STATE = {
    0: "Not charging",
    1: "Charging",
}

EQUIPMENT_STATE = {
    0: "Initializing",
    1: "Running",
    2: "Fault",
    3: "Disabled",
    4: "Updating",
}

CABLE_STATE = {
    0: "Cable not connected",
    1: "Cable connected, vehicle not connected",
    2: "Cable and vehicle connected",
    3: "Cable and vehicle connected, locked",
}
