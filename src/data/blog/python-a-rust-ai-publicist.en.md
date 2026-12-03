Rust is increasingly presented as the answer to slow Python: rewrite the hot path and the performance problem disappears. We wanted evidence from our own application before choosing a language migration.

At Tooltician, we measured one analytical task in AI Publicist, compared the current Python implementation, a better Python algorithm, and a Rust extension called through PyO3. We timed the function in isolation and inside the complete service and weekly-report flow.

## The project, briefly

AI Publicist is a multi-brand editorial Studio. It manages content and channel variants, review, calendar, approvals, analytics and community events. The application uses Python services, a durable SQLite ledger and explicit provider and channel adapters.

We focused on one question: what does it cost to count completed publications by brand? We did not measure model inference, social-network requests or provider latency.

## We profiled Python first

A profile of weekly-report generation found that the analytics function repeatedly walked each brand's variants to find matching publications. In a medium synthetic run under Python 3.13.12, cProfile recorded 3.88 million calls; about 1.9 million came from a generator expression inside that loop.

The algorithm repeated searches that could be done with an index: map each variant to its brand, then walk the publications once. We compared three versions:

1. **Current Python:** the nested loop in the service.
2. **Indexed Python:** a `variant_id → brand_id` dictionary and one publication pass.
3. **Rust with PyO3:** the same indexed strategy compiled in Rust and called from Python.

The distinction matters. The new versions change the algorithm, and Rust changes the language. A faster result cannot automatically be credited to Rust.

## How we ran the experiment

We used an Intel Core i5-12600K running Linux, Python 3.12.3, SQLite 3.45.1, Rust 1.97.0, Cargo 1.97.0 and PyO3 0.29.0. Fixtures contained synthetic brands, variants, publications and community events. We built the Rust extension in release mode. All three candidates returned the same normalized outputs.

We measured the isolated calculation, full `analytics()` and complete `generate_weekly_reports()` flow. The tables show medians and sample counts. The full-flow samples are small, so differences of a few percent are not proof of a stable win.

## Result 1: the algorithm won the isolated comparison

The isolated test generated 200 publications in each scenario: 20 brands and 10,000 variants for medium, then 100 brands and 100,000 variants for stress.

| Scenario | Current Python | Indexed Python | Rust with PyO3 | Samples per variant |
|---|---:|---:|---:|---:|
| Medium | 52.216 ms | **0.784 ms** | 1.387 ms | 40 |
| Stress | 641.028 ms | **13.269 ms** | 25.526 ms | 12 |

Indexed Python was about 67 times faster than the current loop in the medium case and 48 times faster under stress. Rust also beat the current implementation, but took 1.8 to 1.9 times as long as indexed Python.

The main gain came from replacing repeated searches with a lookup table and one pass. Rust used the same algorithm, but converting Python objects into Rust values and returning Python objects added measurable work in this small function.

## Result 2: the advantage shrank in the full service

Here we measured `analytics()` with the whole synthetic fixture loaded into SQLite. The function intentionally reads at most 200 publication rows in each scenario.

| Scenario | Current Python | Indexed Python | Rust with PyO3 | Samples per variant |
|---|---:|---:|---:|---:|
| Medium: 20 brands, 10,000 publication rows, 50,000 events | 330.50 ms | **281.95 ms** | 284.63 ms | 15 |
| Stress: 100 brands, 100,000 publication rows, 500,000 events | 3,462.93 ms | **3,135.25 ms** | 3,189.44 ms | 5 |

Indexed Python reduced median analytics time by 14.7% in the medium case and 9.5% under stress. Rust improved on the current loop, but was about 1% and 2% slower than indexed Python. The changed calculation is only part of the service work, so a large isolated difference became small in the application.

## Result 3: the complete report is less conclusive

We also timed `generate_weekly_reports()`, which includes analytics plus other reads and transformations. For medium load (20 brands, 10,000 publication rows and 50,000 events), the medians were 631.82 ms for current Python, 585.71 ms for indexed Python and 606.58 ms for Rust (five samples per variant). Indexed Python had the lowest median; Rust was about 4% slower. The observed ranges overlapped: 582.21–667.32 ms for Python and 595.11–683.51 ms for Rust. That small difference does not show a stable winner.

Our first exploratory stress run had only three samples per variant and suggested a larger Rust advantage, but times varied substantially. We repeated it with seven new samples per variant. The medians were 8,339.64 ms for current Python, 7,983.89 ms for indexed Python and 7,946.09 ms for Rust. Their ranges overlapped widely: 8,230.72–8,450.96 ms for current Python, 7,767.93–8,413.72 ms for indexed Python, and 7,805.37–8,045.83 ms for Rust. Rust's median was only 0.5% lower than indexed Python. This is no evidence of a stable practical advantage.

## What Rust and Python each bring

Rust gives low-level control and compile-time memory-safety guarantees through its ownership and borrowing rules. A Rust extension can live inside a Python application; the whole system does not need to move languages. The [official Rust book explains ownership](https://doc.rust-lang.org/book/ch04-00-understanding-ownership.html), and [PyO3 documents the Rust/Python bridge](https://pyo3.rs/).

That bridge also costs something. The prototype iterated Python objects, extracted their fields, built native Rust maps, then returned a Python dictionary. A real extension also needs a build and packaging path for each supported Python/runtime combination and maintenance across two toolchains. This benchmark compiled one Linux build; it did not test wheels or cross-platform packaging.

Python had a simple improvement left: avoid repeated work. The results support a practical rule: compare Rust with the best reasonable Python algorithm, not with a deliberately slow baseline.

## Would we migrate AI Publicist to Rust?

With these results, **we would not migrate the Studio or this calculation to Rust**. The fastest measured version used a better data structure in Python. The Rust prototype did not show a repeatable end-to-end win, and a native extension would add packaging and maintenance work.

We would reconsider Rust for a bounded component if later measurements show a CPU or memory bottleneck that matters to real users and Rust beats optimized Python enough to pay for integration. The interface, review flows, SQLite ledger and provider or channel adapters do not become better simply by changing language. A language should answer an observed need.

## Data and reproduction

The results file includes medians, ranges and sample counts for all three measurement levels. We also publish the synthetic isolated Python/Rust calculation so readers can reproduce that part. The complete Studio benchmark uses AI Publicist's internal code; we publish its aggregate measurements, not that code.

- [Full results JSON](/blog/python-rust-evaluation-2026/results.json)
- [Microbenchmark instructions and limitations](/blog/python-rust-evaluation-2026/README.md)
- [Python benchmark script](/blog/python-rust-evaluation-2026/benchmark_kernel.py)
- [Rust source (`lib.rs`)](/blog/python-rust-evaluation-2026/rust-counts/src/lib.rs)
- [Cargo manifest](/blog/python-rust-evaluation-2026/rust-counts/Cargo.toml)

## Limits of this evaluation

All data was generated locally. We did not measure memory use or energy. We did not use the production ledger, publishing credentials, inference providers or private customer data, and did not test on the production NUC. The Rust prototype is not ready to deploy. These figures do not predict latency in a real installation, and the full-report sample counts are small.

The useful conclusion is more modest than “Rust is faster”: for the case we measured, changing the algorithm in Python was the better first move. If real workloads change or another bottleneck appears, we should measure representative data again and require correct output, a meaningful application-level gain and a maintenance cost we can justify.
