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


@dataclass(frozen=True, kw_only=True)
class VestelSensorDescription(SensorEntityDescription):
    """Describe a Vestel EVC04 sensor."""

    value_fn: Callable[[dict[str, Any]], Any]


SENSORS: tuple[VestelSensorDescription, ...] = (
    VestelSensorDescription(
        key="serial_number",
        name="Serial number",
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda d: d.get("serial_number"),
    ),
    VestelSensorDescription(
        key="charge_point_id",
        name="Charge point ID",
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda d: d.get("charge_point_id"),
    ),
    VestelSensorDescription(
        key="charge_point_power",
        name="Max charge point power",
        native_unit_of_measurement=UnitOfPower.WATT,
        device_class=SensorDeviceClass.POWER,
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda d: d.get("charge_point_power"),
    ),
    VestelSensorDescription(
        key="number_of_phases",
        name="Number of phases",
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda d: NUMBER_OF_PHASES.get(d.get("number_of_phases"), "Unknown"),
    ),
    VestelSensorDescription(
        key="charge_point_state",
        name="Charge point state",
        value_fn=lambda d: CHARGE_POINT_STATE.get(d.get("charge_point_state"), "Unknown"),
    ),
    VestelSensorDescription(
        key="charging_state",
        name="Charging state",
        value_fn=lambda d: CHARGING_STATE.get(d.get("charging_state"), "Unknown"),
    ),
    VestelSensorDescription(
        key="equipment_state",
        name="Equipment state",
        value_fn=lambda d: EQUIPMENT_STATE.get(d.get("equipment_state"), "Unknown"),
    ),
    VestelSensorDescription(
        key="cable_state",
        name="Cable state",
        value_fn=lambda d: CABLE_STATE.get(d.get("cable_state"), "Unknown"),
    ),
    VestelSensorDescription(
        key="evse_fault_code",
        name="EVSE fault code",
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda d: d.get("evse_fault_code"),
    ),
    VestelSensorDescription(
        key="current_l1",
        name="Current L1",
        native_unit_of_measurement=UnitOfElectricCurrent.MILLIAMPERE,
        device_class=SensorDeviceClass.CURRENT,
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda d: d.get("current_l1"),
    ),
    VestelSensorDescription(
        key="current_l2",
        name="Current L2",
        native_unit_of_measurement=UnitOfElectricCurrent.MILLIAMPERE,
        device_class=SensorDeviceClass.CURRENT,
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda d: d.get("current_l2"),
    ),
    VestelSensorDescription(
        key="current_l3",
        name="Current L3",
        native_unit_of_measurement=UnitOfElectricCurrent.MILLIAMPERE,
        device_class=SensorDeviceClass.CURRENT,
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda d: d.get("current_l3"),
    ),
    VestelSensorDescription(
        key="voltage_l1",
        name="Voltage L1",
        native_unit_of_measurement=UnitOfElectricPotential.VOLT,
        device_class=SensorDeviceClass.VOLTAGE,
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda d: d.get("voltage_l1"),
    ),
    VestelSensorDescription(
        key="voltage_l2",
        name="Voltage L2",
        native_unit_of_measurement=UnitOfElectricPotential.VOLT,
        device_class=SensorDeviceClass.VOLTAGE,
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda d: d.get("voltage_l2"),
    ),
    VestelSensorDescription(
        key="voltage_l3",
        name="Voltage L3",
        native_unit_of_measurement=UnitOfElectricPotential.VOLT,
        device_class=SensorDeviceClass.VOLTAGE,
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda d: d.get("voltage_l3"),
    ),
    VestelSensorDescription(
        key="power_total",
        name="Active power total",
        native_unit_of_measurement=UnitOfPower.WATT,
        device_class=SensorDeviceClass.POWER,
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda d: d.get("power_total"),
    ),
    VestelSensorDescription(
        key="power_l1",
        name="Active power L1",
        native_unit_of_measurement=UnitOfPower.WATT,
        device_class=SensorDeviceClass.POWER,
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda d: d.get("power_l1"),
    ),
    VestelSensorDescription(
        key="power_l2",
        name="Active power L2",
        native_unit_of_measurement=UnitOfPower.WATT,
        device_class=SensorDeviceClass.POWER,
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda d: d.get("power_l2"),
    ),
    VestelSensorDescription(
        key="power_l3",
        name="Active power L3",
        native_unit_of_measurement=UnitOfPower.WATT,
        device_class=SensorDeviceClass.POWER,
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda d: d.get("power_l3"),
    ),
    VestelSensorDescription(
        key="meter_reading",
        name="Meter reading",
        native_unit_of_measurement=UnitOfEnergy.KILO_WATT_HOUR,
        device_class=SensorDeviceClass.ENERGY,
        state_class=SensorStateClass.TOTAL_INCREASING,
        value_fn=lambda d: d.get("meter_reading"),
    ),
    VestelSensorDescription(
        key="session_max_current",
        name="Session max current",
        native_unit_of_measurement=UnitOfElectricCurrent.AMPERE,
        device_class=SensorDeviceClass.CURRENT,
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda d: d.get("session_max_current"),
    ),
    VestelSensorDescription(
        key="evse_min_current",
        name="EVSE min current",
        native_unit_of_measurement=UnitOfElectricCurrent.AMPERE,
        device_class=SensorDeviceClass.CURRENT,
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda d: d.get("evse_min_current"),
    ),
    VestelSensorDescription(
        key="evse_max_current",
        name="EVSE max current",
        native_unit_of_measurement=UnitOfElectricCurrent.AMPERE,
        device_class=SensorDeviceClass.CURRENT,
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda d: d.get("evse_max_current"),
    ),
    VestelSensorDescription(
        key="cable_max_current",
        name="Cable max current",
        native_unit_of_measurement=UnitOfElectricCurrent.AMPERE,
        device_class=SensorDeviceClass.CURRENT,
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda d: d.get("cable_max_current"),
    ),
    VestelSensorDescription(
        key="session_energy",
        name="Session energy",
        native_unit_of_measurement=UnitOfEnergy.WATT_HOUR,
        device_class=SensorDeviceClass.ENERGY,
        state_class=SensorStateClass.TOTAL_INCREASING,
        value_fn=lambda d: d.get("session_energy"),
    ),
    VestelSensorDescription(
        key="session_duration",
        name="Session duration",
        native_unit_of_measurement=UnitOfTime.SECONDS,
        device_class=SensorDeviceClass.DURATION,
        value_fn=lambda d: d.get("session_duration"),
    ),
    VestelSensorDescription(
        key="session_start_time",
        name="Session start time",
        icon="mdi:clock-start",
        value_fn=lambda d: d.get("session_start_time"),
    ),
    VestelSensorDescription(
        key="session_end_time",
        name="Session end time",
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
