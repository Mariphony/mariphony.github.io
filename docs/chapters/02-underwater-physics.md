# Chapter 2: Underwater Acoustics Physics Engine (`mariphony-physics`)

## 1. The Gap

Bioacoustic studies frequently treat seawater as a constant-speed, lossless, plane-wave medium. That simplification breaks in four critical regimes: (1) **ocean acidification** lowers low-frequency boric-acid absorption, making the ocean acoustically more transparent (Hester et al., 2008), (2) **near-field particle motion** ($kr < 1$) exceeds plane-wave predictions by orders of magnitude—precisely where fishes and invertebrates live near piles, reefs, or speakers (Nedelec et al., 2016; Popper & Hawkins, 2018), (3) **laboratory water tanks** suffer severe standing-wave resonances below the Schroeder cutoff (Rogers et al., 2016), and (4) **range-dependent ocean waveguides** refract sound into SOFAR convergence zones and modal interference patterns that simple $20\log_{10} r$ spreading cannot capture (Jensen et al., 2011).

## 2. The Scientific & Mathematical Why

### Seawater Sound Speed & pH-Aware Absorption
Sound speed $c(T, S, D)$ follows the 9-term **Mackenzie (1981)** empirical equation (valid for $0 \le T \le 30\,^\circ\text{C}$, $30 \le S \le 40\,\text{PSU}$, $0 \le D \le 8000\,\text{m}$). Total acoustic absorption $\alpha(f, T, S, D, \text{pH})$ in $\text{dB/km}$ follows **Francois & Garrison (1982, Parts I & II)** as the sum of boric acid relaxation ($\text{B(OH)}_3$), magnesium sulfate relaxation ($\text{MgSO}_4$), and pure water viscosity:

$$
\alpha(f) = \underbrace{\frac{A_1 P_1 f_1 f^2}{f_1^2 + f^2}}_{\text{Boric acid (pH-dependent)}} + \underbrace{\frac{A_2 P_2 f_2 f^2}{f_2^2 + f^2}}_{\text{MgSO}_4} + \underbrace{A_3 P_3 f^2}_{\text{Pure water}}, \qquad A_1 = \frac{8.86}{c}\,10^{0.78\,\text{pH} - 5}
$$

Because $A_1 \propto 10^{0.78\,\text{pH}}$, an ocean acidification drop from $\text{pH} = 8.1$ to $7.7$ reduces boric-acid absorption by $\sim 51\%$ below $1\,\text{kHz}$, extending low-frequency shipping and industrial noise footprints (Hester et al., 2008).

![Francois-Garrison pH 8.1 vs pH 7.7 seawater absorption curves](../assets/acidification_absorption_curve.png)

### Near-Field Particle Motion & Pressure-Gradient Probes
For a harmonic monopole spherical wave $p(r) = \frac{A}{r} e^{i(kr - \omega t)}$ with wavenumber $k = 2\pi f / c$, Euler's linearized momentum equation $\rho_0 \frac{\partial \mathbf{u}}{\partial t} = -\nabla p$ yields radial particle velocity:

$$
u_r(r) = \frac{p(r)}{\rho_0 c} \left(1 + \frac{i}{kr}\right) \implies \frac{|u_r|}{|u_{\text{plane}}|} = \sqrt{1 + \frac{1}{(kr)^2}}
$$

In the acoustic near field ($kr \ll 1$), particle velocity and acceleration ($a_r = -i\omega u_r$) grow as $1/r^2$ rather than $1/r$. For two-hydrophone finite-difference pressure-gradient probes separated by $\Delta x$, spatial aliasing and phase-mismatch errors bound the usable frequency band to $k\Delta x \ll 1$ and phase error $\delta\phi \ll k\Delta x$.

![Near-field spherical wave particle velocity boost across kr](../assets/nearfield_particle_motion.png)

### Small-Tank Eigenmodes & Schroeder Cutoff
A rectangular water tank of dimensions $(L_x, L_y, L_z)$ with a pressure-release air–water surface ($p = 0$ at $z = L_z$) and rigid walls ($\partial p / \partial n = 0$) exhibits discrete standing-wave eigenfrequencies (Rogers et al., 2016):

$$
f_{n_x, n_y, n_z} = \frac{c}{2} \sqrt{\left(\frac{n_x}{L_x}\right)^2 + \left(\frac{n_y}{L_y}\right)^2 + \left(\frac{n_z + \tfrac{1}{2}}{L_z}\right)^2}, \qquad n_x, n_y, n_z \in \mathbb{Z}_{\ge 0}
$$

Below the **Schroeder cutoff frequency** $f_S \approx 2000 \sqrt{T_{60} / V}$, modal overlap is sparse and pressure nodes coincide with particle-motion antinodes, causing severe experimental artifacts.

### 2D Gaussian Beam Ray Tracing & Pekeris Normal Modes
In range-dependent deep water, the kinematic ray equations in arc length $s$ for position $(r, z)$ and slowness $(\xi, \zeta) = (\cos\theta/c, \sin\theta/c)$ are coupled with dynamic beam-spreading variables $(q, p)$ (Jensen et al., 2011, Ch. 3):

$$
\frac{\mathrm{d}r}{\mathrm{d}s} = c\xi, \quad \frac{\mathrm{d}z}{\mathrm{d}s} = c\zeta, \quad \frac{\mathrm{d}\xi}{\mathrm{d}s} = 0, \quad \frac{\mathrm{d}\zeta}{\mathrm{d}s} = -\frac{1}{c^2}\frac{\partial c}{\partial z}
$$

$$
\frac{\mathrm{d}q}{\mathrm{d}s} = c\,p, \qquad \frac{\mathrm{d}p}{\mathrm{d}s} = -\frac{c_{nn}}{c^2}\,q
$$

Initializing complex $(q_0, p_0)$ guarantees non-zero Gaussian beam width $W(s) = \sqrt{2 / (\omega\,\text{Im}(p/q))}$ through caustics. For shallow-water waveguides of depth $H$ over a fluid half-space $(c_2, \rho_2)$, the **Pekeris dispersion relation** yields exact modal cutoffs $f_{c,m} = \frac{(m - 1/2)c_1}{2H\sqrt{1 - (c_1/c_2)^2}}$ and trapped horizontal wavenumbers $k_{rm}$ via Brent root-finding (`scipy.optimize.brentq`).

![Munk deep-water Gaussian beam ray trace and 2D Transmission Loss TL(r, z)](../assets/munk_ray_trace_tl.png)

![Pekeris waveguide normal-mode dispersion and depth eigenfunctions](../assets/pekeris_modal_dispersion.png)

## 3. The Engineering Mechanism

- `seawater.py`: Validated `sound_speed_m_s` and `sound_absorption_db_per_km` with strict domain bounds.
- `particle_motion.py`: Exact `plane_wave_particle_velocity`, `spherical_wave_particle_velocity`, `spherical_wave_particle_acceleration`, and `pressure_gradient_particle_velocity`.
- `tank_acoustics.py`: Rectangular tank eigenmodes, `schroeder_cutoff_hz`, and `RiskScore` (`SAFE` / `CAUTION` / `SEVERE_ARTIFACT`).
- `profiles.py`, `ray_tracer.py`, `pekeris.py`: Analytical `MunkProfile`, `ThermoclineProfile`, `IsovelocityProfile`, `BathymetryProfile`, `SeaIceProfile`, RK4 `trace_gaussian_beams` with Rayleigh fluid/elastic bottom loss, and `solve_pekeris_modes`.
- FastAPI service (`:8000`) exposes `/v1/seawater/absorption`, `/v1/particle-motion/field`, `/v1/tank/modes`, and `/v1/propagation/ray-trace`.

## 4. Alternatives Rejected

| Alternative | Why Rejected |
| :--- | :--- |
| External Fortran binaries (`BELLHOP`, `KRAKEN`) | Fragile cross-platform wheel compilation on Windows/Linux/macOS CI and opaque file-based I/O; see [ADR-004](../adrs/ADR-004-pure-python-solvers.md). |
| Pure $20\log_{10}r$ geometric spreading everywhere | Fails to capture SOFAR convergence zones, shallow-water modal cutoffs, and range-dependent bathymetry. |

## 5. Code Traceability

- `mariphony-physics/src/mariphony_physics/seawater.py`, `particle_motion.py`, `tank_acoustics.py`
- `mariphony-physics/src/mariphony_physics/profiles.py`, `ray_tracer.py`, `pekeris.py`
- `mariphony-physics/tests/test_benchmarks_jensen.py` — quantitative Jensen (2011) verification (Pekeris mode count, Munk convergence zone focusing, reciprocity $TL(z_s \to z_r) = TL(z_r \to z_s)$).

## 6. Assumptions & Limits

- The 2D Gaussian beam tracer assumes cylindrical symmetry ($2\text{D } (r, z)$ slices, no out-of-plane 3D horizontal refraction) and piecewise-linear bathymetry.
- The Pekeris solver treats the seabed as a fluid/attenuating half-space (compressional wave $c_2, \alpha_2$ without shear-wave conversion).
- Tank wall reflections assume idealized rigid acrylic/glass or pressure-release boundaries; compliant thin-walled tanks exhibit lower effective eigenfrequencies than rigid-wall theory predicts.
