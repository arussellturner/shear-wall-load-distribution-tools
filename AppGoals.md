# Shear Wall Load Distribution Tool — Product Requirements Document

> **Living document.** Update this file whenever goals are clarified, equations are corrected, or new features are scoped.  
> Last updated: 2026-03-26

---

## 1. Purpose & Goal

A **web-based structural engineering calculator** that helps engineers determine the **lateral load distribution** among multiple shear wall piers in a wall line and then **optimize** the structural components (nailing, chord size, hold-down hardware) to minimize material usage.

The tool is **not** a general building analysis program. It focuses on a single wall line at a time — determining how much shear each pier carries and whether that shear is within code-allowable limits.

### Primary user goals (stated by the engineer):
1. Input a wall line with multiple piers and a lateral load.
2. See the **unit shear (`v`, plf)** and **total shear (`V`, kips)** distributed to each pier.
3. **Optimize** component selection per pier:
   - Maximize nail spacing (want 6" > 4" > 3" > 2" — use fewest nails)
   - Minimize chord post area (`A`, in²)
   - Minimize hold-down size (`Δa` model)
4. Verify the design is **code-compliant** (SDPWS / NDS).
5. See a live **plan-view visualization** of the wall line with engineering dimension callouts.

---

## 2. Governing Code & Method

**Code:** 2021 SDPWS (Special Design Provisions for Wind and Seismic) + 2018 NDS  
**Method:** Equal Deflection Calculation Approach — SDPWS Section 4.3.5.5.1  

> **Key principle:** All shear wall segments in a wall line deflect equally because they are connected by a continuous member (double top plate, rim joist, etc.). Load is distributed in proportion to each pier's stiffness `k`.

Reference article: https://www.woodworks.org/resources/calculating-the-capacity-of-multiple-shear-walls-in-a-line/

---

## 3. Core Equations

### 3.1 SDPWS Equation 4.3-1 — Three-Term Shear Wall Deflection

$$\delta_{SW} = \frac{8vh^3}{EAb} + \frac{vh}{1{,}000\,G_a} + \frac{h\Delta_a}{b}$$

| Symbol | Name | Units | Source |
|--------|------|-------|--------|
| `δ_SW` | Shear wall deflection | in | **Output** |
| `v` | Unit shear force induced by design load | plf | Computed: `V_wall / b` |
| `h` | Shear wall height | ft | Per-wall input |
| `b` | Shear wall length | ft | Per-wall input |
| `E` | Modulus of elasticity of end posts | psi | Species lookup (Table 3.1) |
| `A` | Area of end post cross section | in² | Chord size + qty lookup |
| `G_a` | Apparent shear wall shear stiffness | kips/in | SDPWS Table 4.3A |
| `Δa` | Vertical chord deformation (anchorage) | in | Hold-down mfr literature |

**Term 1** — Bending of end posts: `(8·v·h³) / (E·A·b)`  
**Term 2** — Panel shear + nail slip: `(v·h) / (1,000·G_a)`  
**Term 3** — Anchorage deformation: `(h·Δa) / b`

> Note: A four-term equation also exists (splits term 2 into panel shear and nail slip separately). Either may be used, but the **same equation must be used for all piers in a line**. This tool uses the three-term version (more common).

---

### 3.2 Stiffness (for Equal Deflection Method)

$$k_i = \frac{V_{\text{cap},i}}{\delta_{\text{cap},i}}$$

Where `V_cap,i` and `δ_cap,i` are both evaluated **at that pier's own ASD capacity** (not at an arbitrary reference load).

$$V_{\text{cap},i} = \frac{v_{\text{ASD},i} \cdot b_i}{1{,}000} \text{ (kips)}$$

$$\delta_{\text{cap},i} = \delta_{SW}\bigl(v = v_{\text{ASD},i}\bigr)$$

---

### 3.3 Load Distribution

$$V_i = V_{\text{total}} \cdot \frac{k_i}{\sum k_j}$$

(Rigid diaphragm adds a torsional component; flexible diaphragm uses tributary area / stiffness proportioning only.)

---

### 3.4 Unit Shear in Each Pier

$$v_i = \frac{V_i \cdot 1{,}000}{b_i} \text{ (plf)}$$

---

### 3.5 Aspect Ratio Reduction — SDPWS §4.3.3.2

For blocked WSP sheathing, maximum aspect ratio is **3.5:1** (h/b).  
For **2:1 < h/b ≤ 3.5:1**, nominal capacity must be reduced:

$$C_{ar} = 1.25 - 0.125 \cdot \frac{h}{b}$$

Applied to `v_ASD` before computing stiffness and capacity checks.  
If `h/b > 3.5` → wall segment is **not permitted** as a shear wall.

---

### 3.6 ASD Capacity

$$v_{\text{ASD}} = \frac{v_{\text{nominal}}}{ASD\_factor} \times C_{ar}$$

| Load Type | ASD Factor |
|-----------|-----------|
| Wind | 2.0 |
| Seismic | 2.8 |

---

### 3.7 Hold-Down Uplift (Simplified)

$$T = \frac{V_i \cdot 1{,}000 \cdot h}{b_i} \text{ (lbs)}$$

This is a simplified overturning check. A full calculation also accounts for gravity load and hold-down rod location.

---

## 4. Lookup Tables

### 4.1 SDPWS Table 4.3A — Nominal Unit Shear `v_nominal` (plf)

Blocked WSP sheathing, ASD. Divide by ASD factor for allowable.

| Sheathing | Nail | Spacing (in o.c.) | `v_nominal` (plf) |
|-----------|------|-----------|------------|
| 7/16" OSB/Ply | 8d | 6 | 480 |
| 7/16" OSB/Ply | 8d | 4 | 700 |
| 7/16" OSB/Ply | 8d | 3 | 900 |
| 7/16" OSB/Ply | 8d | 2 | 1,170 |
| 15/32" OSB/Ply | 10d | 6 | 620 |
| 15/32" OSB/Ply | 10d | 4 | 920 |
| 15/32" OSB/Ply | 10d | 3 | 1,200 |
| 15/32" OSB/Ply | 10d | 2 | 1,540 |

> **SPF / Hem-Fir adjustment (Table 4.3A footnote 3):** Multiply by `1 − (0.5 − G)` where G is specific gravity of framing species.

### 4.2 SDPWS Table 4.3A — Apparent Shear Stiffness `G_a` (kips/in)

| Sheathing | Nail | Spacing (in o.c.) | `G_a` |
|-----------|------|-----------|-------|
| 7/16" | 8d | 6 | 11.0 |
| 7/16" | 8d | 4 | 15.0 |
| 7/16" | 8d | 3 | 22.0 |
| 7/16" | 8d | 2 | 31.0 |
| 15/32" | 10d | 6 | 13.0 |
| 15/32" | 10d | 4 | 18.0 |
| 15/32" | 10d | 3 | 26.0 |
| 15/32" | 10d | 2 | 38.0 |

### 4.3 NDS Supplement Table 4A — Species Modulus of Elasticity `E` (psi)

| Species | E (psi) | Specific Gravity G |
|---------|---------|-------------------|
| Douglas Fir-Larch | 1,600,000 | 0.50 |
| Hem-Fir | 1,300,000 | 0.43 |
| Spruce-Pine-Fir (SPF) | 1,200,000 | 0.42 |

### 4.4 Hold-Down Devices — `Δa` (in) and Allowable Tension `T_ASD` (lbs)

Values from Simpson Strong-Tie HDU series (SDS2.5 screw installation):

| Model | `Δa` (in) | `T_ASD` (lbs) |
|-------|----------|-------------|
| None | 0.000 | 0 |
| HDU2-SDS2.5 | 0.055 | 3,085 |
| HDU4-SDS2.5 | 0.082 | 4,565 |
| HDU5-SDS2.5 | 0.101 | 5,645 |
| HDU8-SDS2.5 | 0.125 | 7,890 |
| HDU11-SDS2.5 | 0.140 | 11,100 |

> `Δa` = vertical elongation of anchorage at its allowable tension load. More accurately this is `ΔT` (tension end). Full `Δa` also includes `ΔC` (compression crushing of bottom plate), which is a more detailed calculation per SDPWS Commentary Figure C4.3.4B.

### 4.5 Chord Post Cross-Section Area `A` (in²)

| Member Size | Net Area `A` (in²) |
|------------|-------------------|
| 2×4 | 5.25 |
| 4×4 | 12.25 |
| 4×6 | 19.25 |
| 6×6 | 30.25 |

**Combined area** for multiple posts: `A_total = qty × A_single`

---

## 5. Inputs

### Global (applies to all piers in the wall line)
| Input | Symbol | Unit | Notes |
|-------|--------|------|-------|
| Lumber species | — | — | Sets `E` and `G` |
| Sheathing thickness | — | — | Sets `G_a` and `v_nominal` |
| Nail size | — | — | Sets `G_a` and `v_nominal` |
| Design load type | — | — | Wind (ASD 2.0) or Seismic (ASD 2.8) |
| Total lateral force | `V` | kips | Applied to wall line |
| Load application location | — | ft | For torsional distribution (rigid diaphragm) |

### Per Pier
| Input | Symbol | Unit | Notes |
|-------|--------|------|-------|
| Wall length | `b` | ft | Horizontal dimension |
| Wall height | `h` | ft | Vertical dimension |
| X-position | — | ft | Location along wall line |
| Nail spacing (edge) | — | in o.c. | 6, 4, 3, or 2 inches |
| Hold-down model | `Δa` | — | Selects `Δa` and `T_ASD` |
| Chord post size | `A` | — | Size × qty |

---

## 6. Outputs

### Per Pier
| Output | Symbol | Unit | Notes |
|--------|--------|------|-------|
| Total shear | `V_i` | kips | Force in this pier |
| Unit shear | `v_i` | plf | `V_i × 1000 / b_i` |
| Allowable shear | `v_ASD` | plf | From lookup × `C_ar` |
| Status | — | — | OK / Overloaded |
| Calculated deflection | `δ_SW` | in | At applied load |
| Uplift force | `T` | lbs | Simplified overturning |
| Suggested nail spacing | — | in | Minimum spacing that works |
| Suggested hold-down | — | — | Smallest HDU that works |

### Wall Line Summary
| Output | Unit | Notes |
|--------|------|-------|
| Center of Rigidity (C.R.) | ft | Weighted stiffness centroid |
| Eccentricity | ft | Distance from load to C.R. |
| Torsional moment `Mt` | k-ft | `V × eccentricity` |
| Wall line deflection | in | Equal for all piers (governing) |

---

## 7. Optimization Goals

The tool should **automatically suggest** the most efficient configuration:

1. **Nail spacing** — Find the **maximum** spacing (6" preferred) where `v_ASD ≥ v_actual`.
2. **Hold-down size** — Find the **smallest** HDU model where `T_ASD ≥ T_actual`.
3. **Chord area** — Future: find minimum `A` so bending deflection term does not control.

**Priority:** Minimize labor (nail count) → minimize hardware cost (HDU) → minimize lumber (chord size).

---

## 8. Visualization Requirements

The plan-view canvas (SVG) must show:

- Each pier as a **proportionally accurate rectangle** (h/b to scale — a 10×10 wall is a square)
- **`b` dimension** (length) shown below each pier with tick marks and dashed line
- **`h` dimension** (height) shown on the right side as a bracket with tick marks
- **`v` value** (unit shear, plf) shown under each pier in green (OK) or red (overloaded)
- **Force arrow** (`V = X.XX k`) above each pier
- **C.R. marker** (blue dashed circle) at center of rigidity
- Labels must **not overlap** regardless of wall count or container size

---

## 9. UI Requirements

- **Dark mode** glassmorphism design (premium aesthetic — not a basic form)
- All values must display **units of measure**: ft, in, kips, plf, in², psi, kips/in, lbs
- Input labels must use **SDPWS variable names** where applicable: `b`, `h`, `v`, `E`, `A`, `G_a`, `Δa`
- Single-page layout: sidebar (inputs) + main canvas (visualization + results)
- **Global settings bar**: species, sheathing, nail size, design mode (applies to all piers)
- **Lookup Table Manager**: modal where user can view and edit the engineering lookup tables
- **Add/Remove walls**: user can add or delete piers at any time
- State must persist when user changes any input (nail spacing, etc. must not reset)

---

## 10. Known Simplifications & Future Work

| Item | Current Status | Future Improvement |
|------|---------------|-------------------|
| `Δa` calculation | Single lookup value (tension elongation only) | Full `ΔT + ΔC` per SDPWS Commentary C4.3.4 |
| Species adjustment to `v_nominal` | Not applied | Apply `1 − (0.5 − G)` factor for SPF/Hem-Fir |
| Gravity load effect on chord | Not modeled | Add dead/live load inputs |
| Multi-story | Not supported | Accumulate tributary shear per story |
| PDF export | Not implemented | Generate formal calculation report |
| Compression chord crushing | Not checked | Check `fc_perp` bearing on bottom plate |
| Wind vs. seismic toggle | Implemented | Validate against ASCE 7 drift limits |
| Flexible diaphragm method | Partial | Full tributary-area proportioning |

---

## 11. Technology

- **Framework:** Vite + Vanilla JS (ES modules)
- **Styling:** Custom CSS (dark mode, glassmorphism, CSS variables)
- **Fonts:** Outfit (UI) + JetBrains Mono (values/labels)
- **Visualization:** Inline SVG (no canvas API, no D3)
- **Deployment:** GitHub Pages via `npm run deploy` (`gh-pages` branch)
- **Live URL:** https://arussellturner.github.io/shear-wall-load-distribution-tools/
- **Dev server:** `npm run dev` → http://localhost:5173/
