from __future__ import annotations

import json
import statistics
import time
from collections import defaultdict

import rust_counts


def build_data(brand_count: int, variant_count: int, publication_count: int):
    variants_by_brand: dict[str, list[dict[str, str]]] = {
        f"brand-{brand:03d}": [] for brand in range(brand_count)
    }
    variants: list[dict[str, str]] = []
    for i in range(variant_count):
        brand_id = f"brand-{i % brand_count:03d}"
        variant = {"id": f"variant-{i:07d}", "brand_id": brand_id}
        variants_by_brand[brand_id].append(variant)
        variants.append(variant)

    publications = [
        {
            "variant_id": f"variant-{i:07d}",
            "status": "PUBLISHED" if i % 4 else "PENDING",
        }
        for i in range(publication_count)
    ]
    return variants_by_brand, variants, publications


def current_python(variants_by_brand, _variants, publications):
    counts = {}
    for brand_id, variants in variants_by_brand.items():
        brand_publications = [
            publication for publication in publications
            if any(variant["id"] == publication["variant_id"] for variant in variants)
        ]
        counts[brand_id] = sum(
            publication["status"] == "PUBLISHED" for publication in brand_publications
        )
    return counts


def indexed_python(_variants_by_brand, variants, publications):
    variant_to_brand = {variant["id"]: variant["brand_id"] for variant in variants}
    counts = {variant["brand_id"]: 0 for variant in variants}
    for publication in publications:
        if publication["status"] != "PUBLISHED":
            continue
        brand_id = variant_to_brand.get(publication["variant_id"])
        if brand_id is not None:
            counts[brand_id] += 1
    return counts


def rust_indexed(variants_by_brand, _variants, publications):
    return rust_counts.count_published_by_brand(variants_by_brand, publications)


def measure(function, inputs):
    start = time.perf_counter_ns()
    result = function(*inputs)
    elapsed_ms = (time.perf_counter_ns() - start) / 1_000_000
    return result, elapsed_ms


def run(name, brand_count, variant_count, publication_count, repetitions):
    inputs = build_data(brand_count, variant_count, publication_count)
    functions = {
        "current_python_nested": current_python,
        "indexed_python": indexed_python,
        "rust_pyo3_indexed": rust_indexed,
    }
    expected = current_python(*inputs)
    for function in functions.values():
        assert function(*inputs) == expected

    samples = {key: [] for key in functions}
    order = list(functions)
    for _ in range(3):
        for key in order:
            functions[key](*inputs)
    for repetition in range(repetitions):
        trial_order = order if repetition % 2 == 0 else list(reversed(order))
        for key in trial_order:
            result, elapsed = measure(functions[key], inputs)
            assert result == expected
            samples[key].append(elapsed)

    stats = {}
    for key, values in samples.items():
        ordered = sorted(values)
        stats[key] = {
            "median_ms": round(statistics.median(values), 3),
            "p95_ms": round(ordered[min(len(ordered) - 1, int(len(ordered) * .95))], 3),
            "min_ms": round(min(values), 3),
            "samples": len(values),
        }
    return {
        "scenario": name,
        "brand_count": brand_count,
        "variant_count": variant_count,
        "publication_count": publication_count,
        "results": stats,
        "output_equal": True,
    }


print(json.dumps([
    run("medium", 20, 10_000, 200, 40),
    run("stress", 100, 100_000, 200, 12),
], indent=2))
