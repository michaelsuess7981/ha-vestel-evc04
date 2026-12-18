"""Number platform for Vestel EVC04 holding registers."""
from __future__ import annotations

from dataclasses import dataclass

from homeassistant.components.number import (
    NumberDeviceClass,
    NumberEntity,
    NumberEntityDescription,
    NumberMode,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EntityCategory, UnitOfElectricCurrent, UnitOfTime
from homeassistant.core import HomeAssistant
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN
from .coordinator import VestelEVC04Coordinator


@dataclass(frozen=True, kw_only=True)
class VestelNumberDescription(NumberEntityDescription):
    """Describe a Vestel EVC04 writable holding register."""

    address: int


NUMBERS: tuple[VestelNumberDescription, ...] = (
    VestelNumberDescription(
        key="charging_current",
        translation_key="charging_current",
        address=5004,
        native_min_value=0,
        native_max_value=32,
        native_step=1,
        native_unit_of_measurement=UnitOfElectricCurrent.AMPERE,
        device_class=NumberDeviceClass.CURRENT,
        mode=NumberMode.BOX,
    ),
    VestelNumberDescription(
        key="failsafe_current",
        translation_key="failsafe_current",
        address=2000,
        native_min_value=0,
        native_max_value=32,
        native_step=1,
        native_unit_of_measurement=UnitOfElectricCurrent.AMPERE,
        device_class=NumberDeviceClass.CURRENT,
        entity_category=EntityCategory.CONFIG,
        mode=NumberMode.BOX,
    ),
    VestelNumberDescription(
        key="failsafe_timeout",
        translation_key="failsafe_timeout",
        address=2002,
        native_min_value=6,
        native_max_value=65535,
        native_step=1,
        native_unit_of_measurement=UnitOfTime.SECONDS,
        device_class=NumberDeviceClass.DURATION,
        entity_category=EntityCategory.CONFIG,
        mode=NumberMode.BOX,
    ),
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up Vestel EVC04 number entities."""
    coordinator: VestelEVC04Coordinator = hass.data[DOMAIN][entry.entry_id]
    async_add_entities(
        VestelEVC04Number(coordinator, entry, desc) for desc in NUMBERS
    )


class VestelEVC04Number(CoordinatorEntity[VestelEVC04Coordinator], NumberEntity):
    """Representation of a Vestel EVC04 writable register."""

    entity_description: VestelNumberDescription
    _attr_has_entity_name = True

    def __init__(
        self,
        coordinator: VestelEVC04Coordinator,
        entry: ConfigEntry,
        description: VestelNumberDescription,
    ) -> None:
        super().__init__(coordinator)
        self.entity_description = description
        self._attr_unique_id = f"{entry.entry_id}_{description.key}"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.entry_id)},
            name=f"Vestel EVC04 ({coordinator.host})",
        )

    @property
    def native_value(self) -> float | None:
        return self.coordinator.data.get(self.entity_description.key)

    async def async_set_native_value(self, value: float) -> None:
        await self.coordinator.async_write_holding_register(
            self.entity_description.address, int(value)
        )
