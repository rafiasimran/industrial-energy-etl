# Axenomiq — experimental calculation core

A vendor-neutral research prototype for comparing digital AI and industrial automation alternatives using energy, cost, latency and task quality. The original AWS energy ETL pipeline is retained separately.

## Implemented
- LLM API expenditure and scenario-based facility energy, normalized per successful task.
- Robot duty-cycle electricity calculations.
- Discounted ownership costs with fixed annual OPEX.
- Pareto filtering of alternatives with comparable cost, energy, latency and quality.

Run regression tests with Node.js: `node --test wattscope/core.test.mjs` from repository root.

## Boundaries
All money inputs must share a currency and all workloads must share a time period and functional unit. The LLM function calculates API fees, not complete deployment TCO. Do not add provider electricity equivalents to API fees. IT energy can be adjusted by PUE; facility energy cannot. Unknown energy remains null. Robot states must not overlap for a single device. TCO assumes constant annual OPEX and excludes residual values. Pareto comparisons require equivalent workloads and feasible solutions.

## Beta release gates (not yet implemented)
Interactive local-first workbench, source/version registry, measured-versus-estimated evidence labels, comparable functional units, feasibility and safety constraints, scenario comparisons, uncertainty and sensitivity analysis, professional exports, privacy controls and browser regression tests. No paid model calls or industrial equipment control. Independent validation and user pilots are required before making commercial performance claims.

The name Axenomiq is provisional pending domain and trademark clearance.

## Product direction

**Measure before you scale.**

Axenomiq is an independent research and engineering project exploring the cost, energy demand and practical value of AI and industrial automation. Compare models and deployment options, evaluate whether automation is worthwhile, and document the assumptions behind each decision. The goal is to identify the simplest feasible solution that meets the required quality, cost and operational constraints.
