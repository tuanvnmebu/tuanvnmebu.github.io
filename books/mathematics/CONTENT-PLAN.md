# Content plan: Mathematics for Mechanics (not published)

Outline agreed with the owner in December 2026, after an audit of the mathematics used by every book of the library. Chapters are written in reading order so that the numbering never shifts. Each chapter: concept map, Same or different, one reel per idea, at least one **In an equation** reel (3D, a fluid and a solid scene), How to check it, Summary, Remember, Key terms, Check yourself. Formal material already in Continuum Mechanics ch. 1-4 (tensors, vector calculus, linear algebra, variational methods) and in Numerical Methods and Finite Elements is recapped and linked, not repeated.

## Part A. Vector calculus seen in motion (written)
1. `01-integrals.qmd` (`int`): ordinary, line, double, surface (flux), triple integrals; Fubini; Jacobians; flow rate as a volume.
2. `02-gradient-divergence-curl.qmd` (`nab`): gradient, divergence, curl, Laplacian, identities; In an equation: pressure gradient and strain, continuity/volume change/div sigma, vorticity at a wall and torsion, momentum diffusion and a membrane.
3. `03-integral-theorems.qmd` (`thm`): FTC, gradient theorem, Green, Stokes, Gauss, local balance laws, Reynolds transport, finite volumes, integration by parts and weak form.

## Part B. Change, motion and modes
4. `04-derivatives.qmd` (`der`): slope and rate, partial derivatives and chain rule, Taylor series, material derivative and ALE, velocity gradient L = D + W and DJ/Dt = J div u; In an equation: convective acceleration in a stenosis, deformation gradient F.
5. `05-odes.qmd` (`ode`): relaxation, forced response and convolution, damped oscillator and resonance, coupled modes, stiffness; In an equation: Windkessel, clot creep and relaxation.
6. `06-model-pdes.qmd` (`pde`): diffusion and erf, separation of variables, waves, advection and Peclet, Poisson/Laplace/biharmonic, types and boundary conditions, curvilinear Laplacian; In an equation: drug transport into a clot, pulse wave in an artery.
7. `07-fourier-laplace.qmd` (`four`): phasors, complex amplitude and E*, Fourier series, transform and spectrum, Laplace transform, step and impulse, Bessel and erf; In an equation: Womersley flow from harmonics, dynamic mechanical analysis of a clot.

## Part C. Tensors and energy
8. `08-matrices.qmd` (`mat`): a matrix moves space (circle to ellipse), determinant as volume ratio, eigenvectors, symmetric matrices and orthogonal axes, SPD and energy, SVD, null space and rigid-body modes, condition number.
9. `09-tensors.qmd` (`ten`): index notation, Kronecker delta and permutation symbol, dyadic product and double contraction, traction and the Cauchy stress (Mohr circle), sym/skew and deviatoric/volumetric splits, invariants and principal values, spectral and polar decomposition F = RU, divergence of a tensor, objectivity.
10. `10-variational.qmd` (`var`): functionals and minimum energy (spring, hanging chain, soap film), first variation and Euler-Lagrange, Lagrange multipliers (pressure as a multiplier), weak form and Ritz/Galerkin, derivatives of tensor functions dW/dF and the fourth-order tangent, inequality constraints (contact) in one section.

## Part D. Chance and scale
11. `11-probability.qmd` (`prob`): random walk to diffusion (Gaussian, central limit, MSD), Boltzmann distribution and partition function, averages, variance and error bars, correlation functions and Green-Kubo, Langevin equation and fluctuation-dissipation, Arrhenius and Bell rates.
12. `12-scaling.qmd` (`dim`): units and the Pi theorem, nondimensionalising Navier-Stokes and transport equations, the named groups each with a picture (Re, St, Wo, Pe, Da, Bi, Ma, Fr, Ra, De, Wi), orders of magnitude and asymptotics, power laws on log axes.

## Part E. Numerical methods seen in motion
13. `13-approximation.qmd` (`apx`): floating point and round-off, Taylor truncation error and order, interpolation (Lagrange, Runge, Chebyshev), finite-difference stencils, the error U-curve.
14. `14-quadrature.qmd` (`quad`): trapezoid and Simpson, Gauss points, reduced integration and hourglass modes, quadrature on a mapped element (Jacobian).
15. `15-nonlinear.qmd` (`nl`): bisection, fixed point and contraction, Newton (tangents, quadratic convergence, basins), line search, relaxation and Aitken (FSI coupling), Newton in n dimensions (Jacobian, consistent tangent).
16. `16-linear-systems.qmd` (`lin`): elimination and LU, sparsity and fill-in, Jacobi, Gauss-Seidel, steepest descent and CG as geometry, condition number and convergence, preconditioning, multigrid, saddle-point systems.
17. `17-time-stepping.qmd` (`ts`): explicit and implicit Euler, stability regions, stiffness, trapezoid/Crank-Nicolson, Newmark and generalised-alpha in brief, symplectic Verlet and energy, CFL and von Neumann for PDEs.
18. `18-discretisation.qmd` (`disc`): one problem by FD, FV and FE side by side; basis functions and assembly; convergence order; verification (manufactured solutions, Richardson).

## Part F. Synthesis
19. `19-equations.qmd` (`eqs`): the equations of mechanics read term by term (Navier-Stokes, Navier-Cauchy elasticity, heat and advection-diffusion-reaction, wave, Poisson, Langevin), "six equations at once" gallery reel.
Appendix: notation dictionary of the whole library (symbol, meaning, units, books and chapters, aliases such as u/v and Wo/alpha).

## Deviations
- None yet.
