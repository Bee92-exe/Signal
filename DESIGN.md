---
version: alpha
name: Signal Obsidian Glass
description: Glossy dark-glass incident command interface for StreetSignal and CyberSignal — Carbon Slate surfaces, Mint-Teal civic signals, Violet-Cyan cyber telemetry, and Crisp White typography.
---

# Signal — DESIGN.md

## Overview

Signal is a **glossy dark-glass incident command center** inspired by modern operational telemetry consoles and spatial civic dispatch boards. Instead of flat white admin tables, every screen sits on a deep Carbon Slate canvas lit by subtle ambient radial glows, layered with translucent frosted-glass panels that catch a crisp 1px specular edge highlight at the top rim.

Two distinct products share this single glass architecture:

- **StreetSignal (`civic`)** pairs Carbon Slate glass with **Electric Mint-Teal (`#00D4B4`)** for public-space hazard reporting, glowing tactical map pins, and civic dispatch timelines.
- **CyberSignal (`security`)** pairs the same Carbon Slate glass with **Violet-Cyan (`#6366F1` / `#22D3EE`)** for digital threat triage, integrity rings, and incident trend telemetry.

## Colors

The palette uses a three-part foundation — **Carbon Slate**, **Domain Accent**, and **Crisp White** — supplemented by semantic risk colors strictly reserved for severity and lifecycle state.

```yaml
colors:
  primary: "#FFFFFF"
  canvas: "#0E1219"
  surface: "#161C26"
  surface-elevated: "#1E2634"
  surface-glass: "#1A2230"
  border-specular: "#2F3B4E"
  text-primary: "#FFFFFF"
  text-secondary: "#94A3B8"
  text-muted: "#A3B1C6"
  civic-accent: "#00D4B4"
  civic-on-accent: "#071A17"
  civic-glow: "#00A896"
  security-accent: "#22D3EE"
  security-indigo: "#4F46E5"
  security-on-accent: "#071821"
  status-new: "#38BDF8"
  status-review: "#F59E0B"
  status-progress: "#C084FC"
  status-resolved: "#10B981"
  status-rejected: "#94A3B8"
  risk-high: "#FB7185"
  risk-medium: "#F59E0B"
  risk-low: "#00D4B4"
```

- **Carbon Slate (`{colors.canvas}`, `{colors.surface}`, `{colors.surface-elevated}`):** Deep slate foundations that let glowing map markers, radial gauges, and chart bars read clearly without harsh glare.
- **Crisp White (`{colors.text-primary}`):** Used for headlines, KPI figures, and primary navigation labels against dark glass.
- **StreetSignal Mint-Teal (`{colors.civic-accent}`):** Primary action accent, active rings, and map highlights in StreetSignal. Pair bright teal fills with deep `{colors.civic-on-accent}` text for WCAG AAA readability.
- **CyberSignal Violet-Cyan (`{colors.security-accent}`, `{colors.security-indigo}`):** Electric cyan telemetry highlights paired with indigo-violet gradient action buttons and integrity arcs in CyberSignal.

## Typography

Clean geometric sans-serif headings and tabular numerals keep dense telemetry readable at a glance, paired with crisp monospace for incident reference codes (`SS-2048`, `CS-1032`) and untrusted sender strings.

```yaml
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: -0.01em
  title-sm:
    fontFamily: Inter
    fontSize: 15px
    fontWeight: 600
    lineHeight: 1.35
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.55
  label-caps:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: 0.08em
  mono-ref:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.4
```

- **KPI & Telemetry Figures:** Always render metrics, percentages, and timestamps with `tabular-nums` so live updates and tables align vertically.
- **Monospace Safety:** CyberSignal sender addresses and URLs render in `{typography.mono-ref}` inside escaped non-clickable badges.

## Layout

Desktop views organize around a **top glossy command bar + slim left domain rail** on staff/dispatch workspaces, framing asymmetric bento grids of KPI strips, interactive tactical maps, and side-by-side detail/timeline drawers.

```yaml
spacing:
  unit: 8px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  gutter: 16px
  panel-pad: 20px
```

- **8px Rhythm:** All card padding (`20px`–`24px`), grid gaps (`16px`), and stack spacing snap to the 4px/8px grid.
- **Responsive Collapse:** Three-column dispatch and split map-plus-form screens stack cleanly on tablet and mobile without horizontal overflow.

## Elevation & Depth

Depth is built with **glossy dark-glass layering** rather than opaque drop shadows:

- **Base Canvas:** `{colors.canvas}` with soft ambient radial light pools behind the upper-left and lower-right quadrants.
- **Glossy Glass Panel:** Semi-transparent `{colors.surface-glass}` (`rgba(24, 31, 44, 0.72)`) with `backdrop-filter: blur(18px)`, a top specular highlight gradient (`rgba(255, 255, 255, 0.14)` fading to `rgba(255, 255, 255, 0.04)`), an inset top shine (`inset 0 1px 0 rgba(255, 255, 255, 0.12)`), and deep ambient shadow (`0 18px 40px -16px rgba(0, 0, 0, 0.65)`).
- **Interactive Hover Lift:** Interactive cards brighten their specular rim and raise subtle accent outer glow without shifting layout geometry.

## Shapes

Controlled, modern corner radii keep dense telemetry organized while glossy gradient pills and circular progress rings soften key interactions.

```yaml
rounded:
  xs: 6px
  sm: 10px
  md: 14px
  lg: 18px
  xl: 24px
  full: 9999px
```

- **Cards & Map Frames:** `{rounded.lg}` (`18px`) outer containers, `{rounded.md}` (`14px`) nested sub-cards and list rows.
- **Controls & Pills:** `{rounded.sm}` (`10px`) inputs/buttons and `{rounded.full}` status badges and category chips.

## Motion & Micro-interaction

Interactions feel crisp, optical, and restrained — quick specular highlights, smooth gauge sweeps, and gentle pulsing beacons on active high-risk markers:

- **Hover sheen:** `160ms cubic-bezier(0.2, 0, 0, 1)` on glass card rims and glossy buttons.
- **Panel & drawer enter:** `240ms cubic-bezier(0.16, 1, 0.3, 1)` for popovers, modals, and triage drawers.
- **Gauge sweep:** `500ms cubic-bezier(0.22, 1, 0.36, 1)` for circular KPI progress rings.
- **Reduced motion:** Honor `prefers-reduced-motion` by collapsing beacon pulses and gauge sweeps to instant states.

## Voice & Content Strategy

- **Tone:** Calm, operational, and trustworthy — clear without alarmist hype.
- **Honest Labeling:** Explicitly mark demo datasets and simulated tactical maps as **Demo Data** or **Tactical Demo Map**. Never imply live municipal dispatch or automated malware verification.
- **Safety Guardrails:** CyberSignal submission flows prominently warn reporters never to upload passwords, OTPs, recovery codes, or private keys, and never turn submitted URLs into clickable links.

## Components

Core primitives shared across StreetSignal and CyberSignal:

```yaml
components:
  page-shell:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.text-primary}"
  glass-card:
    backgroundColor: "{colors.surface-glass}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
  surface-panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-secondary}"
    rounded: "{rounded.md}"
    padding: "{spacing.md}"
  surface-muted:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-muted}"
    rounded: "{rounded.sm}"
    padding: "{spacing.xs}"
  border-rim:
    backgroundColor: "{colors.border-specular}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.sm}"
    padding: "{spacing.xs}"
  cta-civic:
    backgroundColor: "{colors.civic-accent}"
    textColor: "{colors.civic-on-accent}"
    rounded: "{rounded.sm}"
    padding: "{spacing.md}"
  cta-civic-glow:
    backgroundColor: "{colors.civic-glow}"
    textColor: "{colors.civic-on-accent}"
    rounded: "{rounded.sm}"
    padding: "{spacing.md}"
  cta-security:
    backgroundColor: "{colors.security-accent}"
    textColor: "{colors.security-on-accent}"
    rounded: "{rounded.sm}"
    padding: "{spacing.md}"
  cta-security-indigo:
    backgroundColor: "{colors.security-indigo}"
    textColor: "{colors.primary}"
    rounded: "{rounded.sm}"
    padding: "{spacing.md}"
  btn-secondary:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.sm}"
    padding: "{spacing.md}"
  badge-status-new:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.status-new}"
    rounded: "{rounded.full}"
    padding: "{spacing.xs}"
  badge-status-review:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.status-review}"
    rounded: "{rounded.full}"
    padding: "{spacing.xs}"
  badge-status-progress:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.status-progress}"
    rounded: "{rounded.full}"
    padding: "{spacing.xs}"
  badge-status-resolved:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.status-resolved}"
    rounded: "{rounded.full}"
    padding: "{spacing.xs}"
  badge-status-rejected:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.status-rejected}"
    rounded: "{rounded.full}"
    padding: "{spacing.xs}"
  badge-risk-high:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.risk-high}"
    rounded: "{rounded.full}"
    padding: "{spacing.xs}"
  badge-risk-medium:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.risk-medium}"
    rounded: "{rounded.full}"
    padding: "{spacing.xs}"
  badge-risk-low:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.risk-low}"
    rounded: "{rounded.full}"
    padding: "{spacing.xs}"
```

- **Glossy KPI & Ring Gauge Cards:** Top-row stat cards with subtle icon badges and circular SVG progress rings matching the command dashboard language.
- **Tactical Dark-Glass Map:** Custom interactive vector map with street/grid contours, pan/zoom controls, layer toggles (`Incidents`, `Heatmap`, `Safety Zones` / `Threat Nodes`), glowing pulsing pins, and floating popover cards.
- **Split Triage & Response Timeline:** Left scrollable incident list with severity rail, center interactive detail/map canvas, and right-hand vertical audit timeline + safe evidence panel.

## Do's and Don'ts

- **Do** keep translucent glass panels crisp with 1px top specular highlights and high-contrast `{colors.text-primary}` text.
- **Do** keep StreetSignal Mint-Teal (`#00D4B4`) and CyberSignal Violet-Cyan (`#6366F1` / `#22D3EE`) clearly distinct across both products while reusing the exact same glass primitives.
- **Do** pair every status color with a readable text label and icon — never rely on color alone.
- **Don't** fall back to flat white SaaS cards or muddy gray borders.
- **Don't** use neon "hacker matrix" clichés or clickable external links for reported cyber URLs.
- **Don't** leak internal staff notes or private reporter emails on public or reporter views.
