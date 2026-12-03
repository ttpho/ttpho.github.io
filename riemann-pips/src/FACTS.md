# Facts behind the film

Every number drawn is computed in `film.js` (sieve for μ(n), running sum M(n) to 10 000) or taken from published tables.

| Claim in the film | Source / how it was produced |
|---|---|
| μ(6) = +1, μ(7) = −1, μ(4) = 0; μ(n) = (−1)^k for n squarefree with k prime factors, 0 otherwise | Definition of the Möbius function; computed by sieve in `film.js` |
| M(100) = 1; M(10 000) = −23; for n ≤ 100, −4 ≤ M(n) ≤ 2 | Computed in `film.js` (`window.FACTS`); OEIS A002321 (Mertens's function) lists the same values |
| "RH: the walk grows no faster than √x" | RH ⇔ M(x) = O(x^{1/2+ε}) for every ε > 0 (Littlewood, 1912; Titchmarsh, *The Theory of the Riemann Zeta-Function*, §14.25). The film's wording drops the ε for brevity. Note: the stronger bound \|M(x)\| < √x (Mertens's conjecture) is false (Odlyzko & te Riele, 1985); the film never claims it. Up to 10 000 the printed walk does stay inside ±√n (checked in code: max \|M(n)\|/√n = 1, at n = 1). |
| "Equivalent: every non-trivial zero of ζ lies on Re(s) = ½" | Statement of the Riemann hypothesis (Riemann, 1859) |
| First ten zeros: 14.134725, 21.022040, 25.010858, 30.424876, 32.935062, 37.586178, 40.918719, 43.327073, 48.005151, 49.773832 | A. Odlyzko, tables of zeros of the Riemann zeta function (www-users.cse.umn.edu/~odlyzko/zeta_tables/); LMFDB |
| "10 000 billion (10¹³) first zeros checked, all on the line" | X. Gourdon, *The 10¹³ first zeros of the Riemann Zeta function* (2004). Later verifications go further (Platt & Trudgian 2021: 3·10¹²-height); the film's statement is a lower bound |
| "1859" | B. Riemann, *Über die Anzahl der Primzahlen unter einer gegebenen Grösse* (1859) |
