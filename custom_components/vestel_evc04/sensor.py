"""Sensor platform for Vestel EVC04."""
from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from typing import Any

from homeassistant.components.sensor import (
    SensorDeviceClass,
    SensorEntity,
    SensorEntityDescription,
    SensorStateClass,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import (
    EntityCategory,
    UnitOfElectricCurrent,
    UnitOfElectricPotential,
    UnitOfEnergy,
    UnitOfPower,
    UnitOfTime,
)
from homeassistant.core import HomeAssistant
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import (
    CABLE_STATE,
    CHARGE_POINT_STATE,
    CHARGING_STATE,
    DOMAIN,
    EQUIPMENT_STATE,
    NUMBER_OF_PHASES,
)
from .coordinator import VestelEVC04Coordinator


def _slugify_state(value: Any, mapping: dict[Any, str]) -> str:
    raw = mapping.get(value, "unknown")
    return (
        str(raw)
        .lower()
        .replace("-", "_")
        .replace(" ", "_")
        .replace("/", "_")
    )


@dataclass(frozen=True, kw_only=True)
class VestelSensorDescription(SensorEntityDescription):
    """Describe a Vestel EVC04 sensor."""

    value_fn: Callable[[dict[str, Any]], Any]


SENSORS: tuple[VestelSensorDescription, ...] = (
    VestelSensorDescription(
        key="serial_number",
        translation_key="serial_number",
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda d: d.get("serial_number"),
    ),
    VestelSensorDescription(
        key="charge_point_id",
        translation_key="charge_point_id",
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda d: d.get("charge_point_id"),
    ),
    VestelSensorDescription(
        key="charge_point_power",
        translation_key="charge_point_power",
        native_unit_of_measurement=UnitOfPower.WATT,
        device_class=SensorDeviceClass.POWER,
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda d: d.get("charge_point_power"),
    ),
    VestelSensorDescription(
        key="number_of_phases",
        translation_key="number_of_phases",
        device_class=SensorDeviceClass.ENUM,
        options=["1_phase", "3_phase", "unknown"],
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda d: _slugify_state(d.get("number_of_phases"), NUMBER_OF_PHASES),
    ),
    VestelSensorDescription(
        key="charge_point_state",
        translation_key="charge_point_state",
        device_class=SensorDeviceClass.ENUM,
        options=[
            "available",
            "preparing",
            "charging",
            "suspended_evse",
            "suspended_ev",
            "finishing",
            "reserved",
            "unavailable",
            "faulted",
            "unknown",
        ],
        value_fn=lambda d: _slugify_state(d.get("charge_point_state"), CHARGE_POINT_STATE),
    ),
    VestelSensorDescription(
        key="charging_state",
        translation_key="charging_state",
        device_class=SensorDeviceClass.ENUM,
        options=[
            "idle",
            "running",
            "paused",
            "completed",
            "error",
            "unknown",
        ],
        value_fn=lambda d: _slugify_state(d.get("charging_state"), CHARGING_STATE),
    ),
    VestelSensorDescription(
        key="equipment_state",
        translation_key="equipment_state",
        device_class=SensorDeviceClass.ENUM,
        options=[
            "operational",
            "inoperative",
            "faulted",
            "unknown",
        ],
        value_fn=lambda d: _slugify_state(d.get("equipment_state"), EQUIPMENT_STATE),
    ),
    VestelSensorDescription(
        key="cable_state",
        translation_key="cable_state",
        device_class=SensorDeviceClass.ENUM,
        options=[
            "disconnected",
            "cable_connected",
            "cable_locked",
            "unknown",
        ],
        value_fn=lambda d: _slugify_state(d.get("cable_state"), CABLE_STATE),
    ),
    VestelSensorDescription(
        key="evse_fault_code",
        translation_key="evse_fault_code",
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda d: d.get("evse_fault_code"),
    ),
    VestelSensorDescription(
        key="current_l1",
        translation_key="current_l1",
        native_unit_of_measurement=UnitOfElectricCurrent.MILLIAMPERE,
        device_class=SensorDeviceClass.CURRENT,
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda d: d.get("current_l1"),
    ),
    VestelSensorDescription(
        key="current_l2",
        translation_key="current_l2",
        native_unit_of_measurement=UnitOfElectricCurrent.MILLIAMPERE,
        device_class=SensorDeviceClass.CURRENT,
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda d: d.get("current_l2"),
    ),
    VestelSensorDescription(
        key="current_l3",
        translation_key="current_l3",
        native_unit_of_measurement=UnitOfElectricCurrent.MILLIAMPERE,
        device_class=SensorDeviceClass.CURRENT,
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda d: d.get("current_l3"),
    ),
    VestelSensorDescription(
        key="voltage_l1",
        translation_key="voltage_l1",
        native_unit_of_measurement=UnitOfElectricPotential.VOLT,
        device_class=SensorDeviceClass.VOLTAGE,
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda d: d.get("voltage_l1"),
    ),
    VestelSensorDescription(
        key="voltage_l2",
        translation_key="voltage_l2",
        native_unit_of_measurement=UnitOfElectricPotential.VOLT,
        device_class=SensorDeviceClass.VOLTAGE,
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda d: d.get("voltage_l2"),
    ),
    VestelSensorDescription(
        key="voltage_l3",
        translation_key="voltage_l3",
        native_unit_of_measurement=UnitOfElectricPotential.VOLT,
        device_class=SensorDeviceClass.VOLTAGE,
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda d: d.get("voltage_l3"),
    ),
    VestelSensorDescription(
        key="power_total",
        translation_key="power_total",
        native_unit_of_measurement=UnitOfPower.WATT,
        device_class=SensorDeviceClass.POWER,
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda d: d.get("power_total"),
    ),
    VestelSensorDescription(
        key="power_l1",
        translation_key="power_l1",
        native_unit_of_measurement=UnitOfPower.WATT,
        device_class=SensorDeviceClass.POWER,
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda d: d.get("power_l1"),
    ),
    VestelSensorDescription(
        key="power_l2",
        translation_key="power_l2",
        native_unit_of_measurement=UnitOfPower.WATT,
        device_class=SensorDeviceClass.POWER,
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda d: d.get("power_l2"),
    ),
    VestelSensorDescription(
        key="power_l3",
        translation_key="power_l3",
        native_unit_of_measurement=UnitOfPower.WATT,
        device_class=SensorDeviceClass.POWER,
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda d: d.get("power_l3"),
    ),
    VestelSensorDescription(
        key="meter_reading",
        translation_key="meter_reading",
        native_unit_of_measurement=UnitOfEnergy.KILO_WATT_HOUR,
        device_class=SensorDeviceClass.ENERGY,
        state_class=SensorStateClass.TOTAL_INCREASING,
        value_fn=lambda d: d.get("meter_reading"),
    ),
    VestelSensorDescription(
        key="session_max_current",
        translation_key="session_max_current",
        native_unit_of_measurement=UnitOfElectricCurrent.AMPERE,
        device_class=SensorDeviceClass.CURRENT,
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda d: d.get("session_max_current"),
    ),
    VestelSensorDescription(
        key="evse_min_current",
        translation_key="evse_min_current",
        native_unit_of_measurement=UnitOfElectricCurrent.AMPERE,
        device_class=SensorDeviceClass.CURRENT,
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda d: d.get("evse_min_current"),
    ),
    VestelSensorDescription(
        key="evse_max_current",
        translation_key="evse_max_current",
        native_unit_of_measurement=UnitOfElectricCurrent.AMPERE,
        device_class=SensorDeviceClass.CURRENT,
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda d: d.get("evse_max_current"),
    ),
    VestelSensorDescription(
        key="cable_max_current",
        translation_key="cable_max_current",
        native_unit_of_measurement=UnitOfElectricCurrent.AMPERE,
        device_class=SensorDeviceClass.CURRENT,
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda d: d.get("cable_max_current"),
    ),
    VestelSensorDescription(
        key="session_energy",
        translation_key="session_energy",
        native_unit_of_measurement=UnitOfEnergy.WATT_HOUR,
        device_class=SensorDeviceClass.ENERGY,
        state_class=SensorStateClass.TOTAL_INCREASING,
        value_fn=lambda d: d.get("session_energy"),
    ),
    VestelSensorDescription(
        key="session_duration",
        translation_key="session_duration",
        native_unit_of_measurement=UnitOfTime.SECONDS,
        device_class=SensorDeviceClass.DURATION,
        value_fn=lambda d: d.get("session_duration"),
    ),
    VestelSensorDescription(
        key="session_start_time",
        translation_key="session_start_time",
        icon="mdi:clock-start",
        value_fn=lambda d: d.get("session_start_time"),
    ),
    VestelSensorDescription(
        key="session_end_time",
        translation_key="session_end_time",
        icon="mdi:clock-end",
        value_fn=lambda d: d.get("session_end_time"),
    ),
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up Vestel EVC04 sensors."""
    coordinator: VestelEVC04Coordinator = hass.data[DOMAIN][entry.entry_id]
    async_add_entities(
        VestelEVC04Sensor(coordinator, entry, desc) for desc in SENSORS
    )


class VestelEVC04Sensor(CoordinatorEntity[VestelEVC04Coordinator], SensorEntity):
    """Representation of a Vestel EVC04 sensor."""

    entity_description: VestelSensorDescription
    _attr_has_entity_name = True

    def __init__(
        self,
        coordinator: VestelEVC04Coordinator,
        entry: ConfigEntry,
        description: VestelSensorDescription,
    ) -> None:
        super().__init__(coordinator)
        self.entity_description = description
        self._attr_unique_id = f"{entry.entry_id}_{description.key}"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.entry_id)},
            name=f"Vestel EVC04 ({coordinator.host})",
            manufacturer=coordinator.data.get("brand", "Vestel"),
            model=coordinator.data.get("model", "EVC04"),
            sw_version=coordinator.data.get("firmware_version"),
        )

    @property
    def native_value(self) -> Any:
        return self.entity_description.value_fn(self.coordinator.data)
