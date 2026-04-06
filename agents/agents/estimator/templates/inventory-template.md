# Inventory Derivation Template

## Use Case Inventory

| # | Use Case | Complexity Tier | Base Effort (PD) | Complexity Multiplier | Adjusted Effort (PD) | Modified By |
|---|----------|----------------|-------------------|----------------------|---------------------|-------------|
| 1 | ___ | ___ | ___ | ___ | ___ | Agent |
| 2 | ___ | ___ | ___ | ___ | ___ | Agent |
| 3 | ___ | ___ | ___ | ___ | ___ | Agent |
| N | ___ | ___ | ___ | ___ | ___ | Agent |

**Subtotal (Use Cases)**: ___ PD

---

## Shared Component Discount

| Shared Component | Used By (UC #s) | Discount % | Savings (PD) | Modified By |
|-----------------|-----------------|-----------|-------------|-------------|
| Vector DB & Embeddings | ___ | ___% | ___ | Agent |
| Auth & Identity | ___ | ___% | ___ | Agent |
| Monitoring & Observability | ___ | ___% | ___ | Agent |
| LLM Gateway / Routing | ___ | ___% | ___ | Agent |
| CI/CD & MLOps Pipeline | ___ | ___% | ___ | Agent |

**Rule**: Apply 15–30% discount on subsequent use cases sharing infrastructure.

**Total Shared Savings**: ___ PD

---

## Project-Level Additions

| Item | % of Subtotal | Effort (PD) | Modified By |
|------|--------------|-------------|-------------|
| Platform Overhead | 15–20% | ___ | Agent |
| Contingency Buffer | 15–25% | ___ | Agent |

---

## Grand Total Calculation

```
Total Project Effort = Σ(Use Case Effort)
                     - Shared Component Discount
                     + Platform Overhead
                     + Contingency

                     = ___ - ___ + ___ + ___
                     = ___ Person-Days
```

---

## Duration Conversion

```
Duration (weeks) = Total Person-Days ÷ (Team Size × Focus Factor)
                 = ___ ÷ (___ × 0.75)
                 = ___ weeks

Where: 1 FTE-week = 5 productive person-days at 6 productive hours/day
       Focus Factor = 0.75 (accounts for meetings, admin, context switching)
```

---

## Sanity Check vs Quick-Reference Card

| Scope | Expected Duration | Expected PD | Expected Budget | This Project | Modified By |
|-------|------------------|-------------|-----------------|-------------|-------------|
| Single PoC | 4–8 weeks | 40–200 | $20K–$50K | ___ | Agent |
| Single MVP | 8–16 weeks | 200–600 | $50K–$150K | ___ | Agent |
| Single Production | 16–32 weeks | 400–1,200 | $100K–$500K | ___ | Agent |
| Multi-UC Platform | 6–18 months | 1,200–4,000+ | $500K–$2M+ | ___ | Agent |

**Sanity Check Result**: PASS / REVIEW NEEDED / FAIL
