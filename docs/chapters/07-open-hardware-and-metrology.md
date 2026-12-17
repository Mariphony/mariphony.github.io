# Chapter 7: Open-Source Hardware, C11 Firmware & GUM Metrology (`mariphony-hw`)

## 1. The Gap

Commercial autonomous underwater acoustic recorders cost \$5,000–\$25,000 per unit, rarely include synchronized 3-axis particle-motion vector sensors, lack on-board Edge-AI alerting for satellite/LoRa telemetry, and ship closed calibration sheets without formal uncertainty budgets. `mariphony-hw` solves this with a `< $250` open-hardware 4-channel node (`CERN-OHL-S v2` + `Apache-2.0`) whose CAD, KiCad 8 schematic/PCB, SPICE AFE, C11 firmware, and JCGM 100:2008 calibration tools are all verified in CI.

## 2. The Scientific & Mathematical Why

### Pressure Vessel Mechanics (Lamé Yield + Elastic Buckling)
`tools/src/mariphony_hw_tools/pressure_vessel.py` validates both coastal (`POM/Delrin`, `Aluminum 6061-T6`) and abyssal (`Titanium Grade 5`) cylindrical housings of inner radius $r_i$ and outer radius $r_o$ under external hydrostatic pressure $P = \rho g D$. By **Lamé's thick-walled cylinder equations**, maximum compressive hoop stress occurs at the inner wall:

$$
\sigma_{\theta,\max} = -\frac{2 P r_o^2}{r_o^2 - r_i^2}, \qquad \sigma_z = -\frac{P r_o^2}{r_o^2 - r_i^2}
$$

Combined with von Mises yield $\sigma_{\text{vm}} \le \sigma_y / \text{SF}$ and thin/thick-wall **elastic buckling critical pressure** $P_{\text{cr}} = \frac{E}{4(1 - \nu^2)}(t / R_m)^3$, the tool computes exact safe operating depth and governing failure mode (yield vs. buckling).

![Pressure vessel safe operating depth vs wall thickness across Titanium, Aluminum, and Delrin](../assets/pressure_vessel_safety.png)

### Sampling-Rate vs. Autonomous Endurance Trade-Off
`tools/src/mariphony_hw_tools/power_budget.py` models exact battery endurance (days) from a 2S2P Li-SOCl$_2$ pack (`273.6 Wh`), explicitly capturing the non-linear trade-off between ADC sampling rate, active channel count, duty cycle, TinyML Edge-AI wake cadence, and LoRa/Iridium satellite transmission power.

![Autonomous battery endurance vs sampling rate across continuous and Edge-AI modes](../assets/endurance_vs_samplerate.png)

### Compact 50-Byte Binary Telemetry Packet & Lock-Free C11 Core
Satellite SBD (Iridium 9603N / Swarm) and coastal LoRa links cannot stream raw audio. `firmware/src/telemetry_packet.c` and `tools/src/mariphony_hw_tools/telemetry.py` enforce byte-for-byte parity on a **50-byte binary alert packet** carrying node ID, UTC ms timestamp, WGS84 coordinates, `mariphony-spec` ontology code, confidence, SPL/particle-acceleration level, battery voltage, and a **CRC-16-CCITT** checksum (`0x1021`).

![Mariphony 50-Byte Binary Satellite/LoRa Telemetry Packet Layout](../assets/telemetry-packet-50b.svg)

### JCGM 100:2008 (GUM) Metrological Calibration Uncertainty
To elevate low-cost open hardware to scientific metrology grade, `calibration_bench.py` implements the **JCGM 100:2008 (GUM / ISO/IEC Guide 98-3)** law of propagation of uncertainty, combining hydrophone calibration standard uncertainty $u_{\text{hyd}}$ with Type B rectangular bounds ($a/\sqrt{3}$) for 0.1% thin-film preamp gain resistors ($u_G$), 50 ppm ADC reference drift ($u_V$), and deployment thermal drift ($u_T$):

$$
u_c = \sqrt{u_{\text{hyd}}^2 + u_G^2 + u_V^2 + u_T^2}, \qquad U = k \, u_c \quad (k = 2,\; \approx 95.45\%\text{ coverage})
$$

and embeds both $u_c$ and $U$ directly into exported `mariphony-spec` `CalibrationCurve` JSON metadata.

![HIL hydrophone calibration curve with JCGM 100:2008 GUM k=1 and k=2 expanded uncertainty bands](../assets/gum_calibration_uncertainty.png)

## 3. The Engineering Mechanism

- `cad/`: Parametric `coastal_node.scad` (copper anti-biofouling shroud + AS568-232 O-ring glands) and `deep_pressure_vessel.scad`.
- `electronics/`: `< $250` 4-channel `bom.csv`, SPICE `preamp_afe.cir` (LSK170A JFET + OPA2140 Sallen-Key Butterworth LPF, $f_c = 23.74\,\text{kHz}$), and valid KiCad 8 S-expression `kicad/mariphony_node.kicad_sch` & `.kicad_pcb` verified 1:1 against `bom.csv` in pytest.
- `firmware/`: Portable `no_std`/MCU C11 core (`ring_buffer.c`, `telemetry_packet.c`, `edge_runner.c`) plus `hal/adc_dma_hal.h` & `hal/stm32u5_esp32s3_hal.c` bridging 24-bit 4-channel SPI/I2S DMA and 1PPS GPIO interrupts, compiled with `-Wall -Wextra -Werror -pedantic` and verified via 4/4 CTest suites.

## 4. Alternatives Rejected

| Alternative | Why Rejected |
| :--- | :--- |
| JSON/UTF-8 satellite telemetry | 4–6× larger payload size increases satellite airtime cost and battery drain; packed 50-byte binary + CRC-16 fits in a single SBD/LoRa frame ([ADR-008](../adrs/ADR-008-c11-hardware-telemetry.md)). |
| Single-channel pressure-only recorder | Cannot measure particle acceleration ($\mathbf{a}$) required for fish/invertebrate ecological monitoring (Nedelec et al., 2016). |

## 5. Code Traceability

- `mariphony-hw/electronics/bom.csv`, `preamp_afe.cir`, `kicad/mariphony_node.kicad_sch`, `kicad/mariphony_node.kicad_pcb`
- `mariphony-hw/firmware/src/ring_buffer.c`, `telemetry_packet.c`, `edge_runner.c`, `hal/stm32u5_esp32s3_hal.c`
- `mariphony-hw/tools/src/mariphony_hw_tools/pressure_vessel.py`, `power_budget.py`, `telemetry.py`, `calibration_bench.py`
- Verified by 19 Python tests (`test_kicad_consistency.py` included) + 4/4 C11 CTest suites.

## 6. Assumptions & Limits

- `firmware/hal/stm32u5_esp32s3_hal.c` provides host-testable ISR hooks and compile-time STM32U5/ESP32-S3 stubs; physical board bring-up requires binding vendor SPI/DMA register peripherals and wet-tank calibration against a traceable reference hydrophone.
- Buckling formulas assume circular cylindrical shells without machining ovality defects; prototype housings must undergo hydrostatic pressure-chamber proof testing prior to abyssal deployment.
