"""The Vestel EVC04 Wallbox integration."""
from __future__ import annotations

import inspect
import logging
from pathlib import Path

from homeassistant.components.http import StaticPathConfig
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
WIDGET_VERSION = "1.2.1"
WIDGET_URL_PATH = f"/{DOMAIN}/vestel-evc04-card.js"
WIDGET_FILE_PATH = Path(__file__).parent / "www" / "vestel-evc04-card.js"


async def _async_register_widget(hass: HomeAssistant) -> None:
    """Expose the JavaScript widget and register it as a Lovelace module resource."""
    if not WIDGET_FILE_PATH.exists():
        _LOGGER.warning("Widget JS file missing at %s", WIDGET_FILE_PATH)
        return

    domain_data = hass.data.setdefault(DOMAIN, {})
    if not domain_data.get("static_path_registered"):
        await hass.http.async_register_static_paths(
            [
                StaticPathConfig(
                    url_path=WIDGET_URL_PATH,
                    path=str(WIDGET_FILE_PATH),
                    cache_headers=False,
                )
            ]
        )
        domain_data["static_path_registered"] = True

    lovelace_data = hass.data.get("lovelace")
    resources = getattr(lovelace_data, "resources", None)
    if resources is None:
        return

    try:
        if hasattr(resources, "async_load") and not getattr(resources, "loaded", True):
            await resources.async_load()

        items = resources.async_items()
        if inspect.isawaitable(items):
            items = await items

        existing = [
            item.get("url", "")
            for item in items
            if isinstance(item, dict)
        ]
        target_url = f"{WIDGET_URL_PATH}?v={WIDGET_VERSION}"
        matched_item = next(
            (
                item
                for item in items
                if isinstance(item, dict) and WIDGET_URL_PATH in item.get("url", "")
            ),
            None,
        )
        if matched_item is None:
            if hasattr(resources, "async_create_item"):
                await resources.async_create_item(
                    {"res_type": "module", "url": target_url}
                )
        elif matched_item.get("url") != target_url and hasattr(resources, "async_update_item"):
            item_id = matched_item.get("id")
            if item_id is not None:
                await resources.async_update_item(
                    item_id, {"res_type": "module", "url": target_url}
                )
    except Exception as err:  # pragma: no cover - defensive guard across HA versions
        _LOGGER.debug("Could not auto-register Lovelace widget resource: %s", err)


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
    await _async_register_widget(hass)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload a config entry."""
    unload_ok = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unload_ok:
        coordinator: VestelEVC04Coordinator = hass.data[DOMAIN].pop(entry.entry_id)
        await coordinator.async_close()
    return unload_ok
