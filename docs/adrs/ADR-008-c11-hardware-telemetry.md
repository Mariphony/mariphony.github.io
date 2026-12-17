# ADR-008: Portable C11 Core + 50-Byte Binary Telemetry + KiCad S-Expression Hardware

- **Status:** Accepted
- **Date:** 2026-12-16

## Context
Open-source underwater hardware repositories often ship unverified PDF schematics, vendor-locked IDE projects, and verbose JSON telemetry that drains battery over satellite links.

## Decision
Build `mariphony-hw` around: (1) a portable, zero-heap **C11 core** (`ring_buffer.c`, `telemetry_packet.c`, `edge_runner.c`, `hal/stm32u5_esp32s3_hal.c`) compiled with `-Wall -Wextra -Werror -pedantic` and tested via host CMake `ctest`, (2) a byte-exact **50-byte binary LoRa/Iridium packet** with CRC-16-CCITT verified cross-language against Python, and (3) valid **KiCad 8 S-expression** schematic/PCB files verified 1:1 against `bom.csv` in pytest.

## Alternatives Considered
1. **Arduino / MicroPython firmware:** Too high power overhead for multi-month Li-SOCl$_2$ autonomous deployments and harder to run strict lock-free DMA ring buffers.
2. **Proprietary Altium/Eagle schematics:** Excludes open-hardware contributors and cannot be parsed cleanly in CI.

## Consequences
- Every firmware commit is verified on standard Ubuntu CI runners with zero hardware-in-the-loop flakiness.
- Physical PCB fabrication and STM32U5/ESP32-S3 register binding remain clearly separated behind `firmware/hal/adc_dma_hal.h`.
