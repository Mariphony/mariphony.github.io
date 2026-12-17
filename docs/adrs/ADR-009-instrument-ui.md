# ADR-009: Zero-Animation Dark Instrument UI vs. Python Dashboard Wrappers

- **Status:** Accepted
- **Date:** 2026-12-16

## Context
Marine acousticians need real-time 3D standing-wave tank visualization, 2D ray-trace heatmaps, 60 fps canvas spectrograms, WebAudio 3-stem mixing, and GPU-accelerated MapLibre ocean maps across 5 live microservices.

## Decision
Build `mariphony-studio` as a decoupled **React 19 + TypeScript + Vite + Three.js + ECharts + MapLibre/Deck.gl** frontend talking to 5 independent FastAPI services (`:8000`–`:8004`), styled in a strict `#09090B` obsidian scientific instrument aesthetic with zero decorative animations or glows.

## Alternatives Considered
1. **Streamlit / Gradio / Panel:** Simple to prototype, but full-script reruns break interactive 3D WebGL scenes, WebAudio playback, and responsive multi-service polling.
2. **Electron desktop app:** Heavy binary distribution compared to browser-native Docker Compose deployment.

## Consequences
- Sub-second Vite production builds (`~500 ms`), strict TypeScript typechecking against backend schemas, and explicit `LIVE API` vs `LOCAL` provenance badges.
