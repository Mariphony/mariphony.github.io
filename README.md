# Mariphony — Interactive Scientific Whitepaper & Architecture

Live site: **[https://mariphony.github.io](https://mariphony.github.io)**

Interactive dark-mode (`#09090B`) scientific monograph, mathematical derivation book, and Architecture Decision Records (`ADR-001`–`ADR-010`) for the 8-repository [Mariphony](https://github.com/Mariphony) marine bioacoustics ecosystem (`v0.2.0`).

Built with **Vite + React + TypeScript + pure modular CSS + KaTeX + Apache ECharts** featuring 35 verified peer-reviewed citations (including Nehorai & Paldi 1994, Knapp & Carter 1976, Spiesberger & Fristrup 1990), all 8 official Zenodo `v0.2.0` Concept DOIs (`10.5281/zenodo.25317141`–`25317163`), and 4 zero-backend client-side interactive labs:
1. **Ocean Acidification & Francois–Garrison Absorption Explorer** (`pH 7.5–8.3`, temperature, salinity, depth)
2. **Aquarium Standing-Wave & Near-Field `kr` Particle-Motion Lab** (rectangular eigenmodes, Schroeder cutoff, `1/kr` boost)
3. **NMFS (2024) v3.0 / Southall (2019) Auditory Weighting & Ross Slowdown Lab**
4. **50-Byte C11 Telemetry Packet & CRC-16-CCITT Wire Explorer**

## Local Development

```bash
npm ci
npx tsc --noEmit
npm run dev
```

## Production Build

```bash
npx tsc --noEmit
npm run build
```

## License

Apache-2.0 — see [LICENSE](LICENSE).
