"""The Vestel EVC04 Wallbox integration."""
from __future__ import annotations

import logging
from pathlib import Path
from typing import Any

from homeassistant.components import frontend, lovelace
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import CONF_HOST, CONF_PORT, Platform
from homeassistant.core import HomeAssistant

from .const import (
    CONF_KEEP_ALIVE,
    CONF_SCAN_INTERVAL,
    CONF_UNIT_ID,
    DEFAULT_KEEP_ALIVE,
    DEFAULT_PORT,
    DEFAULT_SCAN_INTERVAL,
    DEFAULT_UNIT_ID,
    DOMAIN,
)
from .coordinator import VestelEVC04Coordinator

_LOGGER = logging.getLogger(__name__)

PLATFORMS: list[Platform] = [Platform.SENSOR, Platform.NUMBER]
DASHBOARD_URL_PATH = "vestel-evc04"
DASHBOARD_FILENAME = Path(__file__).parent / "dashboards" / "vestel_evc04.yaml"


async def _async_register_dashboard(hass: HomeAssistant) -> None:
    """Register the bundled Lovelace dashboard once if Lovelace is available."""
    if not DASHBOARD_FILENAME.exists():
        return

    dashboards = hass.data.get("lovelace")
    if dashboards is None:
        return

    # Avoid duplicate registration across reloads or multiple entries
    domain_data = hass.data.setdefault(DOMAIN, {})
    if domain_data.get("dashboard_registered"):
        return

    try:
        config: dict[str, Any] = {
            "mode": "yaml",
            "title": "Vestel EVC04",
            "icon": "mdi:ev-station",
            "show_in_sidebar": True,
            "require_admin": False,
            "filename": str(DASHBOARD_FILENAME),
        }
        if hasattr(lovelace, "dashboard"):
            store = lovelace.dashboard.LovelaceYAML(
                hass, url_path=DASHBOARD_URL_PATH, config=config
            )
            if isinstance(getattr(dashboards, "dashboards", None), dict):
                dashboards.dashboards[DASHBOARD_URL_PATH] = store
        frontend.async_register_built_in_panel(
            hass,
            component_name="lovelace",
            sidebar_title="Vestel EVC04",
            sidebar_icon="mdi:ev-station",
            frontend_url_path=DASHBOARD_URL_PATH,
            config={"mode": "yaml"},
            require_admin=False,
            update=True,
        )
        domain_data["dashboard_registered"] = True
        _LOGGER.debug("Registered Vestel EVC04 dashboard at /%s", DASHBOARD_URL_PATH)
    except Exception as err:  # pragma: no cover - defensive guard for HA versions
        _LOGGER.warning("Could not auto-register Vestel EVC04 dashboard: %s", err)


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Set up Vestel EVC04 Wallbox from a config entry."""
    host: str = entry.data[CONF_HOST]
    port: int = entry.data.get(CONF_PORT, DEFAULT_PORT)
    unit_id: int = entry.data.get(CONF_UNIT_ID, DEFAULT_UNIT_ID)
    scan_interval: int = entry.options.get(
        CONF_SCAN_INTERVAL, entry.data.get(CONF_SCAN_INTERVAL, DEFAULT_SCAN_INTERVAL)
    )
    keep_alive: bool = entry.options.get(
        CONF_KEEP_ALIVE, entry.data.get(CONF_KEEP_ALIVE, DEFAULT_KEEP_ALIVE)
    )

    coordinator = VestelEVC04Coordinator(
        hass=hass,
        host=host,
        port=port,
        unit_id=unit_id,
        scan_interval=scan_interval,
        keep_alive=keep_alive,
    )
    await coordinator.async_config_entry_first_refresh()

    hass.data.setdefault(DOMAIN, {})[entry.entry_id] = coordinator
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    await _async_register_dashboard(hass)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload a config entry."""
    unload_ok = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unload_ok:
        coordinator: VestelEVC04Coordinator = hass.data[DOMAIN].pop(entry.entry_id)
        await coordinator.async_close()
    return unload_ok
