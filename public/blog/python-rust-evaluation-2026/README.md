# AI Publicist Python/Rust benchmark

This download reproduces the isolated synthetic count-by-brand microbenchmark in the Tooltician article. It does not reproduce the full AI Publicist service timings because that service source is private; those aggregate results and their sample counts are in `results.json`.

## Measured environment

- Linux, Intel Core i5-12600K
- Python 3.12.3
- Rust and Cargo 1.97.0
- PyO3 0.29.0
- Rust extension built with `--release`

The isolated scenarios use 20 brands / 10,000 variants / 200 publications and 100 brands / 100,000 variants / 200 publications. All variants return equal counts. The script reports medians, p95 and sample count for each implementation.

## Run on Linux

From this directory:

```sh
cargo build --release --manifest-path rust-counts/Cargo.toml
cp rust-counts/target/release/librust_counts.so ./rust_counts.so
python3.12 benchmark_kernel.py
```

The measured full-service candidates were temporary runtime implementations. No product code or production data was changed. The full-service measurements used synthetic SQLite fixtures and are reported as medians; five samples per variant were used for full analytics and seven new samples per variant for the expanded weekly-report stress run. An earlier three-sample weekly stress run was exploratory and is not the reported estimate.

This package was tested only on Linux with CPython 3.12.3. It is an evaluation prototype, not a production-ready extension or cross-platform packaging recipe. The Python/Rust boundary, build tooling, wheels and memory use were not benchmarked separately.
