# Content plan (approved outline)

**Website:** *Continuum Mechanics: Foundations and Linear Elasticity*
**Source:** the owner's own book *Continuum Mechanics: Solids, Fluids and Soft Matter* (Anh Tuan Le), LaTeX in `_source/` (`_source/main.pdf` shows the figures). Only the chapters listed below are in scope.
**Reader:** engineering students (senior undergraduate / first-year graduate) who know calculus and basic strength of materials.
**Content language:** English. **Chat with the owner:** Vietnamese, technical terms in English.

This file is the single source of truth for what each chapter contains. Each chapter `.qmd` already exists as a stub with its section headings; fill it following `_example-chapter.qmd` and the rules in `CLAUDE.md`.

---

## Structure

| # | File | Title | Source (`_source/chapters/`) | Simulation (`sims/`) |
|---|---|---|---|---|
| 0 | `index.qmd` | Overview | ch00 | `overview-map` (done) |
| **A** | | **Mathematical toolkit** | | |
| 1 | `01-tensors.qmd` | Tensors and index notation | ch01 §1–5, 8–10 | `tensor-map` |
| 2 | `02-vector-calculus.qmd` | Vector calculus and integral theorems | ch01 §6–7, 11–12 | `divergence-flux` |
| 3 | `03-linear-algebra.qmd` | Linear algebra for mechanics | ch02 | `spring-stiffness` |
| 4 | `04-variational.qmd` | Variational calculus and the weak form | ch03 | `galerkin-bar` |
| **B** | | **The continuum framework** | | |
| 5 | `05-kinematics.qmd` | Kinematics: deformation and strain | ch06 | `deformation-grid` |
| 6 | `06-stress.qmd` | Stress | ch07 | `mohr-circle` |
| 7 | `07-balance-laws.qmd` | Balance laws and virtual work | ch08 | `hanging-bar` |
| 8 | `08-constitutive-principles.qmd` | Thermodynamics and constitutive principles | ch09 | `constitutive-checks` |
| **C** | | **Linear elasticity** | | |
| 9 | `09-hookes-law.qmd` | Hooke's law and isotropic elasticity | ch11 §1–2, 5 | `elastic-cube` |
| 10 | `10-elastic-bvp.qmd` | Plane problems, thermal stress and the boundary-value problem | ch11 §3–4, worked examples | `thermal-bar` |
| 11 | `11-anisotropy.qmd` | Anisotropic elasticity | ch11 §6 | `cubic-modulus` |
| 12 | `12-energy-methods.qmd` | Energy methods | ch19 | `ritz-cantilever` |
| 13 | `13-classical-solutions.qmd` | Classical elastic solutions | ch20 | `lame-kirsch` |
| 14 | `14-beams-buckling.qmd` | Beams and buckling | ch21 §1–2, 4; ch23 §1–2 | `beam-axial` |
| **D** | | **Further solid mechanics** (added 2026-12-08) | `main.pdf` (no `.tex`) | |
| 15 | `15-plates-shells.qmd` | Plates, membranes and shells | ch22 (pp. 164–166) | `laplace-aneurysm` |
| 16 | `16-waves.qmd` | Vibrations and waves | ch24 (pp. 171–173) | `pulse-wave` |
| 17 | `17-contact.qmd` | Contact, friction and cohesive zones | ch17 (pp. 140–144) | `clot-adhesion` |
| 18 | `18-fracture.qmd` | Fracture and fatigue | ch25 (pp. 174–177) | `clot-crack` |
| 19 | `19-plasticity.qmd` | Plasticity | ch15 (pp. 132–135) | `stent-plasticity` |
| 20 | `20-poroelasticity.qmd` | Poroelasticity | ch18 (pp. 145–151) | `clot-consolidation` |
| — | `references.qmd` | References (from `references.bib`) | — | — |
| App. | `authoring-guide.qmd` | Authoring guide | — | — |

Out of scope: hyperelasticity and viscoelasticity (the owner has separate notes on them), dimensional analysis (ch05), transforms (ch04), creep and damage (ch16), FEM chapters. Mention them only as "further reading" pointers, never as cross-references.

## Running example: blood, clots and vessels (added 2026-12-08)

Every simulation is staged in a blood-and-clot scene, drawn in the realistic style of the viscoelasticity notes (gradients, soft shadows, fibrin network, red cells, vessel walls), with the shared helpers in `sims/lib/bio.js`. The mathematics, controls and readouts of each spec below stay as written; only the scene changes:

| Ch | Simulation | Scene |
|---|---|---|
| 1 | `tensor-map` | a round clot sample with 12 marked fibrin fibres; $\boldsymbol A$ maps each fibre $\boldsymbol n$ to $\boldsymbol A\boldsymbol n$ |
| 2 | `divergence-flux` | velocity fields in blood, red cells advected along the field: *Poiseuille flow in a vessel* (shear), *ADP released by a platelet* (source), *plasma seeping into a porous clot* (sink + drift; a contracting clot would expel serum instead), *recirculation behind a stenosis* (vortex) |
| 3 | `spring-stiffness` | wall – fibrin – platelet – fibrin – platelet – fibrin – wall; stiff/soft contrast as "a stiff strut in a soft clot" ($k_2/k_1=100$: a stiff middle link between soft fibres is what makes $\kappa$ large) |
| 4 | `galerkin-bar` | a clot plug anchored at the upstream end of a vessel: *uniform* = drag of plasma seeping through the clot, *linear*, *tip* = pressure on the clot face |
| 5 | `deformation-grid` | a clot sample with fibrin network and red cells: tensile test (uniaxial), rheometer (simple shear), pure shear, a clot tumbling in the flow (rigid rotation) |
| 6 | `mohr-circle` | the stress element is cut from an artery wall or from a clot; extra presets *Artery wall* ($\sigma_\theta=pR/h$, $\sigma_z=pR/2h$) and *Clot under wall shear* |
| 7 | `hanging-bar` | drawn as a thrombus tail anchored at an injury site and dragged by the flow (same mathematics as self-weight); the tip load is the drag on the clot head |
| 8 | `constitutive-checks` | spring = fibrin, dashpot = plasma, Kelvin–Voigt = clot; rigid rotation = a stretched fibrin fibre carried round by a tumbling clot |
| 9 | `elastic-cube` | extra presets *Blood clot*, *Fibrin fibre*, *Artery wall*, *Cortical bone*; the face is drawn as clot or tissue for the biological presets |
| 10 | `thermal-bar` | second mode *Clot retraction between vessel walls*: platelet contraction as an eigenstrain in a clot held by the walls (same mathematics as cooling a bar between walls) |
| 11 | `cubic-modulus` | second mode *Flow-aligned fibrin network* (transversely isotropic): polar plot of $E(\theta)$ from $1/E=\cos^4\theta/E_L+\sin^4\theta/E_T+(1/G_{LT}-2\nu_{LT}/E_L)\sin^2\theta\cos^2\theta$ |
| 12 | `ritz-cantilever` | the cantilever is a thrombus attached to a stent strut, bent by the flow: *uniform q* = drag along it, *tip P* = drag on a bulbous head |
| 13 | `lame-kirsch` | the thick cylinder is an artery under blood pressure; the plate with a hole is a vessel wall with a side-branch opening, extra preset *Vessel wall 2:1* ($K_t=2.5$) |
| 14 | `beam-axial` | the beam is a fibrin fibre: tension = fibre stretched in a loaded clot (string regime), compression = fibre buckling during clot contraction |

Illustrative material values used across the notes (mark them as illustrative in each simulation): fresh clot $E\approx10$ kPa, retracted clot $E\approx40$ kPa (as in the viscoelasticity notes), clot $\nu\approx0.45$–$0.49$; single fibrin fibre $E\approx$ a few MPa; artery wall $E\approx0.4$ MPa (young) to $1.5$ MPa (stiff, aged); blood density 1060 kg/m³, plasma viscosity 1.2 mPa·s, whole blood about 3.5 mPa·s; clot permeability $k\approx10^{-14}$–$10^{-12}$ m²; cortical bone $E\approx18$ GPa; stent steel 316L $E=193$ GPa, $\sigma_Y\approx300$ MPa; CoCr L605 $E\approx243$ GPa, $\sigma_Y\approx500$ MPa.

**Further reading.** Every chapter ends its main text with a short *Further reading* paragraph that cites `references.bib` with `@key` (textbooks first, then one or two papers on clots or vessels where they help). Only cite keys that exist in `references.bib`.

**Length target:** a chapter page is 1 500–3 000 words plus tables. Keep the book's style: short sentences, plain words first, then the equation, then the simulation. Do not copy every table of the source; choose what teaches the idea, and add the plain-words explanation the LaTeX often leaves out.

**Every chapter has, in this order:** an opening line with the key question in **bold** → sections → one combined simulation → `How to check it` (limits, balance checks, magnitudes, typical mistakes) → concept tree and summary table (compare cases side by side) → `Remember` callout (3 ideas) → `Key terms` table → `Further reading` → `Check yourself` with a collapsed answer. Worked examples from the source go in the section where they belong (see the box mapping in `CLAUDE.md`).

---

## 0. Overview (`index.qmd`) — already written

From ch00: continuum hypothesis; four questions → four ingredients (kinematics, equilibrium, constitutive law, BCs); 15 unknowns = 15 equations; boundary-condition rules; the "switches" table cut down to what this site covers; the one-line summary. Contains the map, the notation table and the source/copyright note. Possible later addition: a static figure of the "three pillars" loop redrawn from ch00 Fig. *skeleton*.

---

## Part A. Mathematical toolkit

### 1. Tensors and index notation `{#sec-tensors}`

**Key question:** *what kind of object is stress, and how do we write and manipulate it?*

Sections
1. **Rank: classifying physical quantities** — rank = number of free indices = number of directions carried; table rank 0–4 with examples (ρ, v, σ, ε_ijk, C_ijkl).
2. **Index notation and the summation convention** — rules R1–R4 (dummy, free, comma, dot vs outer); product table (outer, contraction, double contraction, traction σ_ij n_j, Hooke C_ijkl ε_kl).
3. **The Kronecker delta and the permutation symbol** — substitution rule, δ_ii = 3, ε–δ identity, det A via ε_ijk.
4. **A tensor is a linear map** — A_ij = e_i · A e_j, dyadic basis, special tensors (identity, symmetric/skew, orthogonal, positive definite); stress as "normal → traction", F as "line element before → after".
5. **Structure of a rank-2 tensor** — symmetric/skew split; spherical/deviatoric split; eigenvalues and invariants (I1, I2, I3; characteristic equation); spectral form; change of basis A' = Q A Qᵀ.
6. **Isotropic tensors and Voigt notation** — fourth-order identities, P_vol and P_dev; isotropic Hooke in one line (appbox) as a preview of Ch. 9; Voigt 6-vector and the factor 2 on shear (warn).

Simulation `tensor-map` (height ≈ 560)
- Left: unit circle with ~12 unit vectors **n** and their images **A n** (arrows); the circle maps to an ellipse.
- Controls: sliders A11, A12, A21, A22 in [−2, 2]; preset buttons *Stretch (symmetric)*, *Simple shear*, *Rotation 30°*, *Skew*; slider *basis angle φ* that rotates the drawn axes.
- Readouts: components A′ in the rotated basis; tr A, det A (unchanged by φ); eigenvalues (real or "complex"); for symmetric A, principal directions drawn as dashed lines where **A n** ∥ **n**.
- Note: "Components change with the basis; invariants and principal directions do not."

Summary table: symmetric vs skew vs orthogonal tensors (definition, eigenvalues, physical example).
Key terms: rank, free index, dummy index, Kronecker delta, permutation symbol, invariant, principal direction, deviator, Voigt notation.
Check yourself: show S_ij W_ij = 0 for symmetric S and skew W; where does this make the stress power σ:D? (ch01 Q2)

### 2. Vector calculus and integral theorems `{#sec-calculus}`

**Key question:** *how do fields change in space, and how does a balance on a finite volume become a local equation?*

Sections
1. **Gradient, divergence, curl** — rank ladder (∇ raises rank, ∇· lowers it); translation table symbolic ↔ index ↔ expanded (grad scalar/vector, div vector/tensor, curl, Laplacian, convective term, stress power).
2. **Identities used constantly** — div curl = 0, curl grad = 0, product rules, especially (σ_ij v_i),j = σ_ij,j v_i + σ_ij v_i,j.
3. **Divergence theorem and integration by parts** — boxed results; physical meaning (what goes out through the surface = what diverges inside); integration by parts moves a derivative to a test function (preview of Ch. 4 and Ch. 7).
4. **Derivatives of tensor functions** — ∂(tr A)/∂A, ∂(det A)/∂A = det A · A⁻ᵀ, Cayley–Hamilton (keybox). Keep short.
5. **Cylindrical and spherical coordinates** — grad, div of a vector and the equilibrium equations in (r, θ, z); why σ_rr can vary with r with no body force (ch01 Q6).

Simulation `divergence-flux` (height ≈ 540)
- Quiver plot of a 2D field on [−2, 2]²; buttons: *Source v = (x, y)*, *Vortex v = (−y, x)*, *Shear v = (y, 0)*, *Sink + drift*.
- A square control box: sliders for centre x, centre y and size.
- Readouts: outward flux ∮ v·n ds (numerical, each side), ∫ div v dA, their difference (≈ 0); circulation ∮ v·t ds vs ∫ curl v dA.
- Colour the box edges by local outflow (blue in, orange out).

Summary table: operator, input rank, output rank, index form, physical example.
Key terms: gradient, divergence, curl, Laplacian, divergence theorem, integration by parts, flux.
Check yourself: compute ∮ v·n ds for v = (x, y) over the unit square [0,1]² both ways (answer 2).

### 3. Linear algebra for mechanics `{#sec-linalg}`

**Key question:** *when does K u = f have a solution, and what do the eigenvalues of a stiffness matrix tell us?*

Sections
1. **Three questions about A x = b** — existence, uniqueness, sensitivity; Fredholm alternative (keybox); an unsupported FE model will not solve (appbox).
2. **Symmetric positive-definite matrices** — energy ½ uᵀK u, stiffness and definiteness (keybox); semi-definite = rigid-body modes.
3. **Eigenproblems** — symmetric eigenproblem (keybox), Rayleigh quotient (keybox), why a coarse mesh overestimates frequencies.
4. **Singular value decomposition** — SVD of any matrix; link to polar decomposition F = R U (forward reference to Ch. 5).
5. **Norms and conditioning** — error amplification κ(A) (keybox); stiff/soft contrast in one model (clot on a stent).
6. **Large systems in one paragraph** — Schur complement / static condensation; direct vs iterative solvers. Keep brief.
7. **Worked example** — why an unsupported model has a singular stiffness matrix (ch02 exbox).

Simulation `spring-stiffness` (height ≈ 600)
- Drawing on top: wall – k1 – m1 – k2 – m2 – k3 – wall, masses displaced by the solution (animated springs).
- Controls: sliders k2/k1 (0.01–100, log), k3/k1 (0–2); toggles *Left wall*, *Right wall*; force f2 on mass 2.
- Chart: contour lines of Π(u1, u2) = ½ uᵀK u − fᵀu, eigenvector axes, minimum marked.
- Readouts: eigenvalues λ1, λ2, condition number κ = λmax/λmin, det K, solution (u1, u2) or "singular: rigid-body mode".
- Remove both walls → the bowl becomes a valley (λmin = 0). Large k2/k1 → long thin ellipses (ill-conditioning).

Summary table: positive definite / semi-definite / indefinite — energy shape, eigenvalues, mechanical meaning.
Key terms: positive definite, rigid-body mode, eigenvalue, Rayleigh quotient, SVD, condition number, Schur complement.
Check yourself: an FE bracket solves with gravity but fails with "zero pivot" under pressure only — why? (ch02 Q1)

### 4. Variational calculus and the weak form `{#sec-variational}`

**Key question:** *how can one equation be stated as "make an energy stationary", and why does FEM prefer that form?*

Sections
1. **Functionals and their variation** — first variation (keybox), minimum of Π for a bar.
2. **The Euler–Lagrange equation** — with essential and natural boundary conditions (keybox).
3. **Constraints and Lagrange multipliers** — pressure is the multiplier of incompressibility (appbox).
4. **Second variation and stability** — stability (keybox), Euler buckling from the second variation (appbox; forward reference to Ch. 14).
5. **Strong form, weak form, Galerkin and Ritz** — derive the weak form of −(EA u′)′ = f by integration by parts; Galerkin's method (keybox).
6. **Classifying PDEs and well-posedness** — elliptic/parabolic/hyperbolic table; Hadamard (keybox). Short separation-of-variables example (diffusion out of a slab, appbox) optional.
7. **Worked example** — a cantilever: which boundary conditions and why (ch03 exbox).

Simulation `galerkin-bar` (height ≈ 600)
- Bar fixed at x = 0, free at x = L, EA = 1, distributed load: buttons *Uniform f₀* / *Linear f₀x/L* / *Tip load only*.
- Slider: number of linear elements n = 1…16.
- Chart 1: u(x) exact vs FE (nodes as dots). Chart 2 (toggle): stress σ = EA u′ exact vs FE (piecewise constant).
- Readouts: Π_h and Π_exact (Π_h ≥ Π_exact always), tip-displacement error, max stress error.
- Note: "Nodal values are exact here, but the stress converges only as n grows; Π approaches its minimum from above."

Summary table: strong form vs weak form vs energy form (what is required of u, how BCs enter, used by).
Key terms: functional, first variation, Euler–Lagrange equation, essential BC, natural BC, weak form, Galerkin method, well-posed.
Check yourself: why does a displacement-based FE model converge to the exact solution from the stiff side? (ch03 Q2)

---

## Part B. The continuum framework

### 5. Kinematics: deformation and strain `{#sec-kinematics}`

**Key question:** *how do we measure how much a piece of material has stretched, sheared and rotated?*

Sections
1. **Configurations and the displacement field** — notation box (X, x, u, v, a); Lagrangian vs Eulerian table; admissibility J > 0.
2. **Deformation gradient, volume and area** — dx = F dX (derivbox), F = F2 F1; J = det F, ρ = ρ0/J, Nanson's formula (keybox).
3. **Infinitesimal strain and rotation** — u_i,j = ε_ij + ω_ij; meaning of components; table of properties (fibre strain, volume change, principal strains, rotation vector); factor 2 in shear (warn); compatibility (2D boxed).
4. **Finite strain measures** — why ε fails under rigid rotation (warn: 90° rotation reports −100 %); C, B, E, e table; E in terms of u.
5. **Polar decomposition and stretches** — F = R U = V R (keybox), computing it, invariants of C; Seth–Hill family and log strain (Abaqus LE).
6. **Rates of deformation** — L, D, W (keybox), meaning table; Reynolds transport theorem (keybox).
7. **Homogeneous deformations** — uniaxial, equibiaxial, pure shear, simple shear, dilatation (table of F and I1).

Simulation `deformation-grid` (height ≈ 620)
- Drawing: reference square grid (dashed grey) and deformed grid (solid), a circle mapped to an ellipse, principal stretch axes.
- Controls: sliders F11, F12, F21, F22 (2D); presets *Uniaxial λ*, *Simple shear γ*, *Pure shear*, *Rigid rotation θ*; for the rigid-rotation preset a θ slider 0–90°.
- Readouts: J; small strain ε11, ε22, ε12; Green–Lagrange E11, E22, E12; principal stretches λ1, λ2; rotation angle of R.
- Point the reader to: under rigid rotation ε ≠ 0 but E = 0; for simple shear J = 1.

Summary table: ε vs E vs ln V — definition, rotation-blind?, valid range, where used.
Key terms: reference/current configuration, deformation gradient, Jacobian J, Nanson's formula, infinitesimal strain, Green–Lagrange strain, polar decomposition, principal stretch, rate of deformation, spin.
Check yourself: a rod is rotated 90° without stretching. What do ε, E and ln V report? (ch06 Q1)

### 6. Stress `{#sec-stress}`

**Key question:** *how does the material inside a body push and pull on itself, and how do we read that state?*

Sections
1. **Traction and body force** — cutting a body; normal and shear parts of traction.
2. **The Cauchy stress tensor** — Cauchy tetrahedron (derivbox), t = σ n (keybox), index order warning.
3. **Principal stresses and Mohr's circles** — principal values, τ_max = ½(σ1 − σ3); Mohr's circles.
4. **Hydrostatic, deviatoric and von Mises stress** — table; why pressure alone does not yield a metal (intbox); stress at a free surface and free edge.
5. **Other stress measures** — Kirchhoff, 1st and 2nd Piola–Kirchhoff (table, inverse relations); naming conventions (warn); engineering vs true stress (warn).
6. **Stress states you will meet again** — table (uniaxial, equibiaxial, hydrostatic, pure shear, plane stress, thin tube); normal stress differences in shear (short paragraph).
7. **Worked example** — stress in the wall of an artery (ch07 exbox).

Simulation `mohr-circle` (height ≈ 600)
- Left: stress element (square) rotated by θ with arrows for σx′x′, σy′y′, τx′y′ (arrow length ∝ value, colour by sign).
- Right: Mohr's circle (plot.js, equal axes), the two points for the rotated faces joined by a diameter, angle 2θ shown, traced live as θ changes.
- Controls: sliders σxx, σyy, τxy (−100…100 MPa), θ (0–180°); presets *Uniaxial*, *Pure shear*, *Equibiaxial*, *Hydrostatic (2D)*.
- Readouts: σ1, σ2, principal angle θp, τmax (in-plane), von Mises σe (plane stress), σh.

Summary table: stress states (principal values, σe, τmax, where met).
Key terms: traction, Cauchy stress, principal stress, Mohr's circle, hydrostatic stress, deviatoric stress, von Mises stress, nominal (1st PK) stress, true stress.
Check yourself: rubber band stretched to λ = 3 under 30 N, initial area 2 mm²: nominal and true stress? (ch07 Q4; answer 15 MPa and 45 MPa)

### 7. Balance laws and virtual work `{#sec-balance}`

**Key question:** *what does Newton's second law say about every small piece of a continuum, and how does it become the equation FEM solves?*

Sections
1. **Mass** — integral and local forms; ρ J = ρ0.
2. **Linear momentum** — element force balance; σ_ij,j + ρ b_i = ρ a_i, reference form with P (keybox); integral → local (derivbox).
3. **Angular momentum** — symmetry of σ; when it would fail (body couples).
4. **Work done by stresses** — mechanical power balance (keybox); work-conjugate pairs table; why P and S exist (intbox).
5. **The principle of virtual work** — derivation both directions (derivbox), versions table (small-strain static boxed), why FEM uses the weak form (intbox).
6. **One template for every conservation law** — storage + advection = diffusion + source; short table (mass, momentum, energy, species).

Simulation `hanging-bar` (height ≈ 600)
- Drawing: vertical bar hanging from a ceiling, tip load P, a draggable/slider "cut" at height x; the lower piece shown as a free body with its weight and the internal force N(x) on the cut.
- Controls: cut position x/L; P (0–2 ρgAL); toggle *Uniform* / *Tapered* (area falls linearly to half at the tip).
- Chart: σ(x) = N(x)/A(x) along the bar and displacement u(x) (second y-scale or toggle).
- Readouts: N at the cut, σ at the cut, max σ, tip displacement; **virtual-work check** for the virtual field δu = x/L: internal ∫σ δε dV vs external ∫ρg δu dV + P δu(L) (equal).

Summary table: balance law — integral form, local form, unknown it governs.
Key terms: material volume, equation of motion, angular momentum balance, stress power, work-conjugate pair, virtual displacement, weak form.
Check yourself: in the weak form, why must the virtual displacement vanish where displacements are prescribed? (ch08 Q3)

### 8. Thermodynamics and constitutive principles `{#sec-constitutive}`

**Key question:** *what rules must any material law obey before we even look at experiments?*

Sections
1. **First and second laws, local form** — energy balance and Clausius–Duhem inequality (keybox); free energy ψ = e − θs.
2. **The Coleman–Noll procedure** — stress from the free energy, S = 2ρ0 ∂ψ/∂C (small strain: σ = ∂W/∂ε); dissipation ≥ 0 for internal variables.
3. **Heat equation and thermomechanical coupling** — thermoelastic heating; why a rubber band warms when stretched quickly.
4. **Objectivity** — change of observer; a law must not predict stress for a rigid rotation; objective stress rate (keybox, brief).
5. **Material symmetry** — isotropy, transverse isotropy, cubic: what symmetry does to the number of constants (preview of Ch. 9 and Ch. 11).
6. **What closes a solid mechanics problem** — Part B summary keybox.

Simulation `constitutive-checks` (height ≈ 600), two modes:
- *Energy cycle*: strain cycle 0 → ε0 → 0 at a chosen rate; models *Spring*, *Dashpot*, *Kelvin–Voigt*; σ–ε loop traced live; readouts: work in, work returned, dissipated (always ≥ 0).
- *Rigid rotation*: a bar pre-stretched by λ along x is rotated rigidly by θ (slider 0–90°). Compare fibre stress from (a) small-strain Hooke with ε = sym(F) − I and (b) Saint-Venant–Kirchhoff with E and σ = J⁻¹ F S Fᵀ. Chart: fibre stress vs θ for both. Readout: spurious change of (a) at the current θ.

Summary table: requirement (energy balance, dissipation, objectivity, symmetry) — what it forces on the law — example.
Key terms: Helmholtz free energy, Clausius–Duhem inequality, Coleman–Noll procedure, dissipation, objectivity, material symmetry, internal variable.
Check yourself: why does objectivity force a hyperelastic energy to depend on C, not on F? (ch09 Q4)

---

## Part C. Linear elasticity

### 9. Hooke's law and isotropic elasticity `{#sec-hooke}`

**Key question:** *how many numbers describe a linear elastic material, and what does each one mean?*

Sections
1. **Generalized Hooke's law** — σ = C:ε, W = ½ ε:C:ε (keybox); symmetries 81 → 21 (table); number of constants by symmetry class (table).
2. **Isotropic elasticity** — three equivalent forms and the volume/shape split (keybox); "each constant answers one question" (intbox).
3. **Converting between constants** — conversion table (E, ν, G, K, λ).
4. **Limits of Poisson's ratio** — table (−1 < ν < ½, ν → ½ rubber, ν = 0 cork, ν < 0 auxetic); apparent ν of gels (warn).
5. **Strain energy and stiffness** — W = σh²/2K + σe²/6G; why von Mises governs yield; stiffness of a part is not the modulus of its material (appbox, fibrin fibre numbers).

Simulation `elastic-cube` (height ≈ 600)
- Controls: sliders E (log, 1 kPa–400 GPa) and ν (−0.9…0.499); presets *Steel*, *Aluminium*, *Rubber*, *Cork*, *Auxetic foam*, *Hydrogel*; load buttons *Uniaxial tension*, *Simple shear*, *Hydrostatic pressure*.
- Drawing: square (cube face) before (dashed) and after (exaggerated) for the chosen load.
- Chart: K/G vs ν (curve blows up at ν = ½), current material marked.
- Readouts: G, K, λ, E/G, volume change ΔV/V for the chosen load.

Summary table: the five constants — definition, test that measures it, typical steel / rubber values.
Key terms: stiffness tensor, major/minor symmetry, Young's modulus, Poisson's ratio, shear modulus, bulk modulus, Lamé constants, strain-energy density, auxetic.
Check yourself: a rheometer gives G = 300 Pa for a gel. What is E if incompressible? If ν = 0.25? (ch11 Q3; 900 Pa, 750 Pa)

### 10. Plane problems, thermal stress and the boundary-value problem `{#sec-bvp}`

**Key question:** *how do we pose and solve a linear elastic problem, and what simplifications are allowed?*

Sections
1. **Plane strain and plane stress** — table (assumption, valid for, out-of-plane component, in-plane law, effective modulus).
2. **Thermal strain** — σ = C:(ε − αΔθ I) (keybox); eigenstrain idea (swelling, growth, residual stress).
3. **Field equations and the Navier equation** — 15 unknowns, 15 equations (keybox); Navier equation boxed.
4. **Four theorems** — uniqueness, superposition, Saint-Venant, reciprocity (table).
5. **Worked example: a bar heated between two walls** (ch11 exbox).
6. **Worked example: a rubber pad, frictionless or bonded plates** (ch11 exbox; shape factor).

Simulation `thermal-bar` (height ≈ 600)
- Drawing: bar between two rigid walls with an initial gap g, expanding with temperature (exaggerated), gap closing.
- Controls: Δθ (0–150 K), gap g (0–1 mm), bar diameter d (5–50 mm), material presets *Steel*, *Aluminium*, *Copper* (E, α, σY).
- Chart: σ vs Δθ — zero until contact at Δθ* = g/(αL), then slope −Eα; dashed lines at −σY and at the Euler stress of a fixed–fixed bar σcr = π²E d²/(4L²) (L = 1 m).
- Readouts: σ, Δθ*, which comes first (yield or buckling).

Summary table: plane strain vs plane stress vs 3D (assumption, typical body, modulus to use).
Key terms: plane strain, plane stress, thermal strain, eigenstrain, Navier equation, uniqueness, superposition, Saint-Venant's principle.
Check yourself: copper film on silicon cooled by 200 K; estimate the film stress (ch11 Q5; ≈ 0.48 GPa tension).

### 11. Anisotropic elasticity `{#sec-anisotropy}`

**Key question:** *what changes when the stiffness depends on direction?*

Sections
1. **Voigt matrix form** — 6×6 stiffness, symmetry classes recap.
2. **Cubic symmetry** — C11, C12, C44 (keybox), Zener ratio A; table of crystals (Al, Cu, Fe, Si, W).
3. **Directional Young's modulus** — 1/E(n) = S11 − 2(S11 − S12 − S44/2)(n1²n2² + n2²n3² + n3²n1²); E⟨100⟩, E⟨110⟩, E⟨111⟩. (Add the formula; it is not in the source.)
4. **Why a polycrystal looks isotropic** — Voigt and Reuss averages (intbox).
5. **Transverse isotropy and orthotropy** — five constants; tendon, composites, wood.

Simulation `cubic-modulus` (height ≈ 580)
- Polar plot of E(n) for directions in the (001) plane and, by button, the (1−10) plane (contains ⟨100⟩, ⟨110⟩, ⟨111⟩); dashed circle = isotropic average.
- Controls: crystal presets *Al*, *Cu*, *Fe*, *Si*, *W*; sliders C11, C12, C44 (GPa) for a custom crystal.
- Readouts: Zener A, E⟨100⟩, E⟨110⟩, E⟨111⟩, ratio E⟨111⟩/E⟨100⟩, bulk modulus K.
- S from C: S11 = (C11 + C12)/[(C11 − C12)(C11 + 2C12)], S12 = −C12/[(C11 − C12)(C11 + 2C12)], S44 = 1/C44.

Summary table: symmetry class — number of constants — example materials.
Key terms: Voigt notation, compliance, cubic symmetry, Zener anisotropy ratio, transverse isotropy, orthotropy, texture.
Check yourself: for Cu (C11 = 168, C12 = 121, C44 = 75 GPa) compute A and say which direction is stiffest.

### 12. Energy methods `{#sec-energy}`

**Key question:** *how can an energy give deflections, approximate solutions and stiffness bounds with little algebra?*

Sections
1. **Minimum potential energy** — theorem (keybox); why a minimum and Clapeyron's theorem (intbox); displacement approximations are too stiff.
2. **Complementary energy and Castigliano** — keyboxes; unit-load method.
3. **Rayleigh–Ritz** — recipe (derivbox); FEM is Ritz with local functions.
4. **Reciprocity and sensitivities** — Betti and Maxwell; envelope theorem (keyboxes, intbox).
5. **Worked examples** — Ritz for a cantilever (how wrong is a one-term guess?); Castigliano deflection where no load acts (ch19 exboxes).

Simulation `ritz-cantilever` (height ≈ 620)
- Cantilever, length L, EI = 1; load buttons *Tip load P* / *Uniform q*.
- Trial functions w = Σ a_k ξ^(k+1), ξ = x/L, k = 1…n (ξ², ξ³, ξ⁴); slider n = 1…3; extra button *one-term cosine* w = a(1 − cos(πξ/2)).
- Solve K a = f with K_ij = ∫EI φi″φj″ dx, f_i = ∫q φi dx + P φi(L) (Simpson's rule is fine).
- Chart 1: deflection exact vs Ritz; chart 2: bending moment exact vs Ritz.
- Readouts: tip deflection Ritz/exact, Π_Ritz vs Π_exact (Ritz is always higher), max moment error.

Summary table: potential vs complementary energy (admissible fields, bound on stiffness, typical use).
Key terms: potential energy, complementary energy, Clapeyron's theorem, Castigliano's theorem, unit-load method, Rayleigh–Ritz, reciprocity, envelope theorem.
Check yourself: show Clapeyron's theorem: at equilibrium U = ½ × work of the loads (ch19 Q2).

### 13. Classical elastic solutions `{#sec-classical}`

**Key question:** *which exact solutions should every engineer know, and what do they teach about where stress concentrates?*

Sections
1. **Thick-walled cylinder and sphere (Lamé)** — keybox; when the thin-wall formula is enough (intbox).
2. **Stress concentrations** — Kt table (Kirsch 3, ellipse 1 + 2a/b, equibiaxial 2, pure shear 4); a crack is an ellipse with ρ → 0 (warn).
3. **Airy stress functions** — definitions, ∇⁴φ = 0; what they are still used for.
4. **Point loads and inclusions** — Kelvin, Boussinesq, Eshelby (table, intbox).
5. **Thin films: the Stoney equation** — keybox.
6. **Worked examples** — thin-wall formula for an artery; film stress from wafer curvature (ch20 exboxes).

Simulation `lame-kirsch` (height ≈ 600), two modes:
- *Thick cylinder*: slider b/a (1.05–4); chart σθθ/p and σrr/p across the wall r ∈ [a, b] with the thin-wall value pa/h dashed; readouts: peak σθθ/p, thin-wall estimate, error %.
- *Plate with a hole*: remote stress buttons *Uniaxial*, *Equibiaxial*, *Pure shear*; chart σθθ/σ around the hole vs angle, σθθ = (σ1 + σ2) − 2(σ1 − σ2) cos 2θ; second chart σxx/σ along the ligament vs r/a for uniaxial, σxx = σ/2 (2 + a²/r² + 3a⁴/r⁴), showing decay to 1 within ~3a (Saint-Venant). Readout: Kt.

Summary table: solution — geometry and load — key result — where used.
Key terms: Lamé solution, hoop stress, stress concentration factor, Kirsch solution, Airy stress function, Eshelby inclusion, Stoney equation.
Check yourself: why is the peak stress at a circular hole independent of the hole's size? (ch20 Q1)

### 14. Beams and buckling `{#sec-beams}`

**Key question:** *how does a slender member carry load in tension, bending and compression, and when does it buckle?*

Sections
1. **Bars and shafts** — axial stiffness EA/L, torsion GJ/L (short).
2. **Euler–Bernoulli beams** — assumptions and equations (keybox); boundary-condition pairs; why a hollow tube is stiffer for its mass.
3. **When to use Timoshenko** — one paragraph, shear deformation for short/deep beams.
4. **Beams under axial force** — EI w″″ − T w″ = q, bending length ℓb = √(EI/T) (keybox); string vs beam regimes.
5. **Euler buckling** — critical load with effective length factor K (keybox, table of K); geometric stiffness in words (tension stiffens, compression softens).
6. **Worked examples** — fibre under tension: bending or string? (ch21); which column buckles first? (ch23).

Simulation `beam-axial` (height ≈ 620)
- Simply supported beam, uniform load q, axial force N with slider in units of P_cr = π²EI/L² from −0.98 (compression) to +50 (tension, log scale for tension side or two sliders).
- Exact series solution: w(x) = Σ_{n odd} q_n sin(nπx/L) / [(nπ/L)² (EI (nπ/L)² + N)], q_n = 4q/(nπ). Use ~15 terms.
- Drawing: beam shape (exaggerated) with arrows for q and N. Chart 1: w(x)/w₀ with w₀ = 5qL⁴/384EI. Chart 2: amplification w_mid/w₀ vs N/P_cr with current point (≈ 1/(1 − P/P_cr) in compression).
- Readouts: w_mid/w₀, regime (*near buckling* / *beam* / *string*), ℓb/L when in tension.

Summary table: member type — governing equation — stiffness — failure mode.
Key terms: Euler–Bernoulli beam, bending stiffness EI, Timoshenko beam, bending length, Euler buckling load, effective length factor, geometric stiffness.
Check yourself: why does fixing both ends quadruple the Euler load? (ch23 Q1)

---

## Part D. Further solid mechanics (added 2026-12-08)

Source: `_source/main.pdf` only (these chapters have no `.tex` in `_source/chapters/`); extract the text with `pdftotext -layout -f <first> -l <last> _source/main.pdf out.txt` and look at the page images for the figures. The source chapters are short (800–2 000 words), so add the plain-words explanations and the clot/vessel applications; keep the same length target and chapter structure as Parts A–C. Hyperelasticity and viscoelasticity are not covered here (separate notes).

### 15. Plates, membranes and shells `{#sec-plates}`

**Key question:** *how do thin bodies carry load by bending and by stretching, and why does a bulging vessel get more dangerous as it grows?*

Sections
1. **Plates** — Kirchhoff assumptions; flexural rigidity $D=Eh^3/12(1-\nu^2)$; $D\nabla^4w=p$ (keybox); circular plate under uniform pressure, clamped and simply supported (table: $w_{max}$, $\sigma_{max}$); bending stress $6M/h^2$.
2. **Membranes** — carry load by tension only; Laplace law $p=T(1/R_1+1/R_2)$ (keybox); thin cylinder $\sigma_\theta=pR/h$, $\sigma_z=pR/2h$; sphere $\sigma=pR/2h$.
3. **Shells** — membrane action plus bending near edges and loads; bending boundary layer of length $\sim\sqrt{Rh}$; why curved shells are so efficient (intbox).
4. **Application: vessels and aneurysms** — wall stress in an artery; an aneurysm grows, its radius rises and its wall thins, so the wall stress rises: Laplace's law explains why large aneurysms rupture (appbox).
5. **Worked example** — from ch22.

Simulation `laplace-aneurysm` (height ≈ 640), two modes:
- *Vessel and aneurysm*: an artery of radius $R$ and wall $h$ with a bulge of radius $R_a$; blood flowing (red cells); wall coloured by stress. Controls: blood pressure $p$ (80–200 mmHg), bulge size $R_a/R$ (1–3), toggle *wall thins as it bulges* ($h_a=hR/R_a$, constant wall area per length). Chart: wall stress vs $R_a/R$ (sphere $pR_a/2h_a$; cylinder hoop $pR/h$ as reference). Readouts: $\sigma_\theta$ and $\sigma_z$ of the vessel, stress in the bulge, ratio bulge/vessel.
- *Circular plate*: clamped vs simply supported circular plate (radius $a$, thickness $h$, $\nu$) under uniform $p$. Chart: $w(r)$ for both supports, $w=\frac{p}{64D}(a^2-r^2)^2$ (clamped) and $w=\frac{p}{64D}(a^2-r^2)\big(\frac{5+\nu}{1+\nu}a^2-r^2\big)$ (simply supported). Readouts: $w_{max}$, $w_{max}/h$, maximum bending stress; note "when $w_{max}$ approaches $h$, stretching takes over and plate theory alone is not enough".
- Check: $R=3$ mm, $h=0.6$ mm, $p=120$ mmHg $=16.0$ kPa gives $\sigma_\theta=80$ kPa.

Summary table: plate vs membrane vs shell (carries load by, stiffness scaling, governing equation, example).
Key terms: flexural rigidity, Kirchhoff plate, membrane, Laplace law, hoop stress, shell, bending boundary layer.
Check yourself: an aneurysm doubles its radius while its wall area per unit length stays fixed. By what factor does the wall stress grow compared with the original sphere? (factor 4: $R$ doubles and $h$ halves.)

### 16. Vibrations and waves `{#sec-waves}`

**Key question:** *what changes when inertia matters, and how fast does a disturbance travel through a solid or along an artery?*

Sections
1. **Modal analysis** — $\mathbf M\ddot{\mathbf u}+\mathbf K\mathbf u=\mathbf 0$, $(\mathbf K-\omega^2\mathbf M)\boldsymbol\phi=\mathbf 0$ (keybox); orthogonality of modes; link to the Rayleigh quotient (@sec-linalg).
2. **Continuous systems** — table: string, bar, beam natural frequencies.
3. **Damping and resonance** — damping ratio $\zeta$, peak amplification $\approx1/2\zeta$.
4. **Elastic waves** — $c_P=\sqrt{(\lambda+2\mu)/\rho}$, $c_S=\sqrt{\mu/\rho}$, bar $c=\sqrt{E/\rho}$ (keybox); impedance $Z=\rho c$ and reflection coefficient $\Gamma=(Z_2-Z_1)/(Z_2+Z_1)$.
5. **Application: the pulse wave** — Moens–Korteweg $c=\sqrt{Eh/2\rho R}$ (keybox); pulse wave velocity as a clinical measure of arterial stiffness; reflections at bifurcations and at an occluding clot; shear-wave elastography measures clot stiffness through $c_S=\sqrt{G/\rho}$ (appbox).
6. **Worked examples** — from ch24.

Simulation `pulse-wave` (height ≈ 640)
- Drawing: an artery segment (0.5 m, drawn compressed) with a pressure pulse travelling from the heart side (left); the wall bulges where the pulse passes; red cells flow. Termination at the right: *Matched (no reflection)*, *Bifurcation* ($\Gamma\approx0.2$), *Occluding clot* ($\Gamma\approx1$, closed end); the reflected pulse travels back and adds to the incoming one.
- Controls: wall modulus $E$ (0.2–2 MPa) with presets *Young artery* 0.4 MPa and *Stiff artery* 1.5 MPa, $h/R$ (0.05–0.2), play/pause.
- Chart: pressure vs time at a proximal and a distal probe, transit time marked.
- Readouts: $c$, transit time over the segment, wavelength at 1.2 Hz, $\Gamma$.
- Check: $E=0.4$ MPa, $h/R=0.1$, $\rho=1060$ kg/m³ gives $c=4.3$ m/s; $E=1.6$ MPa gives $8.7$ m/s.

Summary table: wave or vibration type, speed or frequency formula, example.
Key terms: natural frequency, mode shape, damping ratio, resonance, P-wave, S-wave, impedance, reflection coefficient, pulse wave velocity.
Check yourself: pulse wave velocity rises from 6 to 12 m/s with age. By what factor has $Eh/R$ grown? (4.)

### 17. Contact, friction and cohesive zones `{#sec-contact}`

**Key question:** *how do loads pass between two bodies that touch, and what holds a clot on a vessel wall?*

Sections
1. **Contact conditions** — gap $g\ge0$, pressure $p\ge0$, $g\,p=0$ (keybox).
2. **Hertz contact** — sphere on a flat: $a=(3FR/4E^*)^{1/3}$, $\delta=a^2/R$, $p_0=3F/2\pi a^2$, $F=\tfrac43E^*\sqrt R\,\delta^{3/2}$, $1/E^*=(1-\nu_1^2)/E_1+(1-\nu_2^2)/E_2$ (keybox); indentation measures the modulus of a clot or a cell (appbox).
3. **Friction** — Coulomb's law, stick and slip.
4. **Enforcing contact in finite elements** — penalty vs Lagrange multipliers (short).
5. **Cohesive zone models** — traction–separation law, peak traction, fracture energy $G_c$ = area under the curve (keybox); a clot detaching from the wall becomes an embolus (appbox).
6. **Worked example** — from ch17.

Simulation `clot-adhesion` (height ≈ 660), two modes:
- *Indenting a clot (Hertz)*: a rigid spherical tip (radius $R$) pressed into a clot block (fibrin network, red cells); contact radius and the pressure $p(r)=p_0\sqrt{1-r^2/a^2}$ drawn as arrows. Controls: depth $\delta$, tip radius $R$, clot preset (fresh / retracted). Chart: $F$ vs $\delta$ with the current point. Readouts: $a$, $F$, $p_0$, $E^*$.
- *Peeling a clot off the wall (cohesive zone)*: an elastic clot strip bonded to the wall by a bilinear cohesive layer, pulled along the wall at its free end (lap shear). 1D shear-lag model solved incrementally (about 80 elements, displacement control). Drawing: strip with interface springs coloured intact / softening / broken; Chart: pull force vs end displacement (rise, peak, debond). Readouts: peak force, debonded length, $G_c$. Check: steady debond force per unit width $P_c=\sqrt{2E t\,G_c}$.

Summary table: Hertz contact / Coulomb friction / cohesive zone: law, parameters, where used.
Key terms: gap, contact conditions, Hertz contact, effective modulus, Coulomb friction, stick–slip, penalty method, cohesive zone, traction–separation law, fracture energy.
Check yourself: double the indentation depth. By what factor does the force grow, and why not 2? ($2^{3/2}\approx2.83$: the contact area grows too.)

### 18. Fracture and fatigue `{#sec-fracture}`

**Key question:** *when does a crack grow, and how many load cycles does it take?*

Sections
1. **Energy: Griffith and the energy release rate** — $G=-\partial\Pi/\partial A$, $G=\pi\sigma^2a/E'$ for a central crack, growth when $G=G_c$, $\sigma_f=\sqrt{E'G_c/\pi a}$ (keybox).
2. **Stress intensity factors** — $\sigma_{ij}=K/\sqrt{2\pi r}\,f_{ij}(\theta)$; $K_I=Y\sigma\sqrt{\pi a}$; $G=K^2/E'$ (keybox); small-scale yielding and the process zone size $\sim(K/\sigma_Y)^2/\pi$; table of $K_{Ic}$ or $G_c$ (glass, bone, steel, clot).
3. **Fatigue** — S–N curve, endurance limit; Paris law $\mathrm da/\mathrm dN=C\,\Delta K^m$ and the cycles to failure by integration (derivbox); a heart beats about $4\times10^7$ times a year, so stents and valves are designed for $4\times10^8$ cycles.
4. **Application: clot rupture and embolization** (appbox).
5. **Worked examples** — from ch25.

Simulation `clot-crack` (height ≈ 660), two modes:
- *Griffith*: a clot sheet with a central crack $2a$ under remote tension $\sigma$ (grips); crack opening drawn (exaggerated), stress concentrated at the tips (colour), fibrin fibres bridging behind the tips; the crack runs when $G\ge G_c$. Controls: $a$, $\sigma$, presets (fresh clot, retracted clot, glass, bone). Chart: $\sigma_f$ vs $a$ (log–log, slope $-1/2$) with the current point. Readouts: $K$, $G$, $G_c$, $\sigma_f$ at this $a$, critical length $a_c$ at this $\sigma$.
- *Fatigue*: Paris-law growth $a(N)$ under cyclic $\Delta\sigma$ (presets: stent strut steel, bone); chart $a$ vs $N$ (log $N$); readouts: cycles to failure and the equivalent years at 70 beats per minute.

Summary table: energy ($G$, $G_c$) vs stress intensity ($K$, $K_c$) vs fatigue ($\Delta K$, Paris law).
Key terms: energy release rate, fracture energy, Griffith criterion, stress intensity factor, fracture toughness, small-scale yielding, process zone, fatigue, Paris law, endurance limit.
Check yourself: a crack grows to four times its length. What happens to the failure stress? (halves: $\sigma_f\propto a^{-1/2}$.)

### 19. Plasticity `{#sec-plasticity}`

**Key question:** *when does deformation become permanent, and how do we model it?*

Sections
1. **One dimension first** — $\varepsilon=\varepsilon^e+\varepsilon^p$, yield stress, hardening modulus, loading and unloading, isotropic vs kinematic hardening, Bauschinger effect (keybox).
2. **Yield criteria in 3D** — von Mises and Tresca; independence of pressure (intbox); plane-stress yield loci.
3. **Flow rule and hardening** — associated flow (normality), plastic incompressibility, loading/unloading (KKT) conditions (keybox).
4. **Finite-strain plasticity** — $\boldsymbol F=\boldsymbol F^e\boldsymbol F^p$ in one paragraph.
5. **Plasticity in a finite element code** — radial return (keybox, steps).
6. **Application: expanding a stent** — the struts yield so the stent stays open; elastic recoil on deflation (appbox).
7. **Worked example** — from ch15.

Simulation `stent-plasticity` (height ≈ 660)
- Drawing: cross-section of an artery (wall, plaque or clot) with a stent ring of zig-zag struts on a balloon; buttons *Expand* (balloon inflates, ring opens), *Release* (balloon deflates, ring recoils elastically), *Reset*; strut hinges coloured by plastic strain.
- Chart 1: $\sigma$–$\varepsilon$ traced live for the strut material (1D, with isotropic or kinematic hardening, optional reverse loading to show the Bauschinger effect).
- Chart 2: plane-stress yield loci in $(\sigma_1,\sigma_2)$: von Mises ellipse and Tresca hexagon, load path for a ratio $\sigma_2/\sigma_1$ (slider $-1$ to 1) with the first-yield points.
- Controls: material (316L, CoCr L605), maximum strain, hardening type.
- Readouts: current yield stress, plastic strain, elastic recoil, energy dissipated.

Summary table: elastic, perfectly plastic, isotropic hardening, kinematic hardening (law, unloading, reverse loading).
Key terms: yield stress, hardening, Bauschinger effect, von Mises criterion, Tresca criterion, flow rule, normality, consistency condition, return mapping, springback.
Check yourself: why does a hydrostatic pressure not make a metal yield?

### 20. Poroelasticity `{#sec-poro}`

**Key question:** *how does a solid skeleton filled with fluid deform, and why does it take time?*

Sections
1. **Two phases, one point** — porosity, effective stress $\boldsymbol\sigma'=\boldsymbol\sigma+\alpha p\boldsymbol I$ (keybox).
2. **Biot's linear poroelasticity** — constitutive equations, Darcy's law $\boldsymbol q=-(k/\mu)\nabla p$ (keybox), storage.
3. **Drained and undrained limits** — fast loading: fluid trapped, nearly incompressible; slow loading: fluid escapes (table).
4. **Consolidation and the poroelastic time** — diffusion of pore pressure, $c=kM/\mu$, $\tau=H^2/c$ (keybox); Terzaghi's solution.
5. **Large deformation and swelling gels** — one paragraph and a pointer to further reading.
6. **Finite elements for poroelasticity** — $\boldsymbol u$–$p$ formulation, short.
7. **Application: a clot is a poroelastic sponge** — compression and contraction expel serum; permeability controls how fast drugs reach the fibrin (appbox).
8. **Worked example** — from ch18.

Simulation `clot-consolidation` (height ≈ 660)
- Drawing: confined compression; a clot cylinder in a rigid cup under a porous piston; plasma droplets leave through the piston; the clot shortens with the settlement $s(t)$; pore pressure as colour.
- Controls: load $\sigma_0$, height $H$ (1–10 mm), permeability $k$ ($10^{-15}$–$10^{-12}$ m², log), constrained modulus $M$, play/pause.
- Chart 1: isochrones $p(z,t)/\sigma_0$ with the current one bold (Terzaghi series, drained top, sealed bottom). Chart 2: $s(t)/s_\infty$ vs $\log t$ with $\tau$ marked.
- Readouts: $c$, $\tau=H^2/c$, $t_{50}\approx0.197\,H^2/c$, final strain $\sigma_0/M$, current degree of consolidation $U$.
- Check: $H=5$ mm, $k=10^{-13}$ m², $\mu=1.2$ mPa·s, $M=10$ kPa gives $c=8.3\times10^{-7}$ m²/s and $\tau=30$ s.

Summary table: drained vs undrained vs transient (who carries the load, apparent $\nu$, time scale).
Key terms: porosity, effective stress, Biot coefficient, Darcy's law, permeability, drained, undrained, consolidation, poroelastic time.
Check yourself: double the clot thickness. How does the consolidation time change? (×4.)
