"""DataUpdateCoordinator for Vestel EVC04."""
from __future__ import annotations

import asyncio
from datetime import timedelta
import logging
from typing import Any

from pymodbus.client import AsyncModbusTcpClient
from pymodbus.exceptions import ModbusException

from homeassistant.core import HomeAssistant
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .const import DOMAIN

_LOGGER = logging.getLogger(__name__)


def _decode_string(registers: list[int]) -> str:
    """Decode big-endian ASCII registers."""
    raw = bytearray()
    for reg in registers:
        raw.extend(reg.to_bytes(2, byteorder="big"))
    return raw.decode("ascii", errors="ignore").rstrip("\x00 ").strip()


def _decode_u32(registers: list[int]) -> int:
    """Decode UInt32 (BigEndian, HighFirst)."""
    return (registers[0] << 16) | registers[1]


def _decode_hhmmss(value: int | None) -> str | None:
    """Format Vestel UInt32 hhmmss integer into HH:MM:SS string."""
    if not value:
        return None
    s = f"{value:06d}"
    if len(s) != 6:
        return None
    hours, minutes, seconds = int(s[0:2]), int(s[2:4]), int(s[4:6])
    if hours > 23 or minutes > 59 or seconds > 59:
        return None
    return f"{hours:02d}:{minutes:02d}:{seconds:02d}"


class VestelEVC04Coordinator(DataUpdateCoordinator[dict[str, Any]]):
    """Manage Modbus TCP communication with the Vestel EVC04 wallbox."""

    def __init__(
        self,
        hass: HomeAssistant,
        host: str,
        port: int,
        unit_id: int,
        scan_interval: int,
        keep_alive: bool,
    ) -> None:
        super().__init__(
            hass,
            _LOGGER,
            name=DOMAIN,
            update_interval=timedelta(seconds=scan_interval),
        )
        self.host = host
        self.port = port
        self.unit_id = unit_id
        self.keep_alive = keep_alive
        self._client = AsyncModbusTcpClient(host=host, port=port, timeout=8, retries=1)
        self._lock = asyncio.Lock()
        self.device_info_data: dict[str, Any] = {}

    async def async_close(self) -> None:
        """Close the Modbus client."""
        async with self._lock:
            self._client.close()

    async def _ensure_connected(self) -> None:
        if not self._client.connected:
            connected = await self._client.connect()
            if not connected:
                raise UpdateFailed(f"Cannot connect to {self.host}:{self.port}")

    async def _call_modbus(self, method_name: str, *args: Any, **kwargs: Any) -> Any:
        """Call pymodbus client method compatible across pymodbus versions."""
        method = getattr(self._client, method_name)
        for kw in ("device_id", "slave", "unit"):
            try:
                return await method(*args, **{kw: self.unit_id}, **kwargs)
            except TypeError:
                continue
        return await method(*args, **kwargs)

    async def async_write_holding_register(self, address: int, value: int) -> None:
        """Write a single UInt16 holding register (FC06)."""
        async with self._lock:
            await self._ensure_connected()
            result = await self._call_modbus(
                "write_register", address=address, value=value
            )
            if result.isError():
                raise ModbusException(f"Failed writing {value} to register {address}")
        await self.async_request_refresh()

    async def _async_update_data(self) -> dict[str, Any]:
        """Fetch all data from the wallbox."""
        async with self._lock:
            try:
                await self._ensure_connected()
                data: dict[str, Any] = {}

                # Statische Geräteinformationen nur beim ersten Mal lesen
                if not self.device_info_data:
                    await self._read_static_info()
                data.update(self.device_info_data)

                # Block 1: Status & Messwerte (Input 1000..1037)
                r1 = await self._call_modbus(
                    "read_input_registers", address=1000, count=38
                )
                if r1.isError():
                    raise UpdateFailed(f"Modbus error reading block 1000: {r1}")
                regs = r1.registers
                data["charge_point_state"] = regs[0]
                data["charging_state"] = regs[1]
                data["equipment_state"] = regs[2]
                data["cable_state"] = regs[4]
                data["evse_fault_code"] = _decode_u32(regs[6:8])
                data["current_l1"] = regs[8]
                data["current_l2"] = regs[10]
                data["current_l3"] = regs[12]
                data["voltage_l1"] = regs[14]
                data["voltage_l2"] = regs[16]
                data["voltage_l3"] = regs[18]
                data["power_total"] = _decode_u32(regs[20:22])
                data["power_l1"] = _decode_u32(regs[24:26])
                data["power_l2"] = _decode_u32(regs[28:30])
                data["power_l3"] = _decode_u32(regs[32:34])
                data["meter_reading"] = round(_decode_u32(regs[36:38]) * 0.1, 1)

                # Block 2: Stromgrenzen (Input 1100..1106)
                r2 = await self._call_modbus(
                    "read_input_registers", address=1100, count=7
                )
                if not r2.isError():
                    data["session_max_current"] = r2.registers[0]
                    data["evse_min_current"] = r2.registers[2]
                    data["evse_max_current"] = r2.registers[4]
                    data["cable_max_current"] = r2.registers[6]

                # Block 3: Session-Daten (Input 1502..1513)
                r3 = await self._call_modbus(
                    "read_input_registers", address=1502, count=12
                )
                if not r3.isError():
                    data["session_energy"] = _decode_u32(r3.registers[0:2])
                    data["session_start_time"] = _decode_hhmmss(
                        _decode_u32(r3.registers[2:4])
                    )
                    data["session_duration"] = _decode_u32(r3.registers[6:8])
                    data["session_end_time"] = _decode_hhmmss(
                        _decode_u32(r3.registers[10:12])
                    )

                # Holding Register lesen (2000, 2002, 5004)
                h1 = await self._call_modbus(
                    "read_holding_registers", address=2000, count=3
                )
                if not h1.isError():
                    data["failsafe_current"] = h1.registers[0]
                    data["failsafe_timeout"] = h1.registers[2]

                h2 = await self._call_modbus(
                    "read_holding_registers", address=5004, count=1
                )
                if not h2.isError():
                    data["charging_current"] = h2.registers[0]

                # Watchdog / Alive-Register bedienen (6000)
                if self.keep_alive:
                    await self._call_modbus(
                        "write_register", address=6000, value=1
                    )

                return data
            except (ModbusException, OSError) as err:
                raise UpdateFailed(f"Modbus communication error: {err}") from err

    async def _read_static_info(self) -> None:
        """Read identification registers once."""
        serial_r = await self._call_modbus(
            "read_input_registers", address=100, count=25
        )
        cp_id_r = await self._call_modbus(
            "read_input_registers", address=130, count=50
        )
        brand_r = await self._call_modbus(
            "read_input_registers", address=190, count=10
        )
        model_r = await self._call_modbus(
            "read_input_registers", address=210, count=5
        )
        fw_r = await self._call_modbus(
            "read_input_registers", address=230, count=50
        )
        pwr_r = await self._call_modbus(
            "read_input_registers", address=400, count=5
        )

        self.device_info_data = {
            "serial_number": _decode_string(serial_r.registers) if not serial_r.isError() else "",
            "charge_point_id": _decode_string(cp_id_r.registers) if not cp_id_r.isError() else "",
            "brand": _decode_string(brand_r.registers) if not brand_r.isError() else "Vestel",
            "model": _decode_string(model_r.registers) if not model_r.isError() else "EVC04",
            "firmware_version": _decode_string(fw_r.registers) if not fw_r.isError() else "",
            "charge_point_power": _decode_u32(pwr_r.registers[0:2]) if not pwr_r.isError() else None,
            "number_of_phases": pwr_r.registers[4] if not pwr_r.isError() else None,
        }
