use pyo3::exceptions::PyKeyError;
use pyo3::prelude::*;
use pyo3::types::{PyDict, PyList, PyModule};
use std::collections::HashMap;

#[pyfunction]
fn count_published_by_brand(
    py: Python<'_>,
    variants_by_brand: &Bound<'_, PyDict>,
    publications: &Bound<'_, PyList>,
) -> PyResult<Py<PyDict>> {
    let mut variant_to_brand = HashMap::<String, String>::new();
    let mut counts = HashMap::<String, u64>::new();

    for (brand_value, variants_value) in variants_by_brand.iter() {
        let brand_id: String = brand_value.extract()?;
        let variants = variants_value.cast::<PyList>()?;
        counts.entry(brand_id.clone()).or_insert(0);
        for variant_value in variants.iter() {
            let variant = variant_value.cast::<PyDict>()?;
            let id_value = variant
                .get_item("id")?
                .ok_or_else(|| PyKeyError::new_err("id"))?;
            let variant_id: String = id_value.extract()?;
            variant_to_brand.insert(variant_id, brand_id.clone());
        }
    }

    for publication_value in publications.iter() {
        let publication = publication_value.cast::<PyDict>()?;
        let status_value = publication
            .get_item("status")?
            .ok_or_else(|| PyKeyError::new_err("status"))?;
        let status: String = status_value.extract()?;
        if status != "PUBLISHED" {
            continue;
        }
        let variant_value = publication
            .get_item("variant_id")?
            .ok_or_else(|| PyKeyError::new_err("variant_id"))?;
        let variant_id: String = variant_value.extract()?;
        if let Some(brand_id) = variant_to_brand.get(&variant_id) {
            *counts.entry(brand_id.clone()).or_insert(0) += 1;
        }
    }

    let result = PyDict::new(py);
    for (brand_id, count) in counts {
        result.set_item(brand_id, count)?;
    }
    Ok(result.unbind())
}

#[pymodule]
fn rust_counts(module: &Bound<'_, PyModule>) -> PyResult<()> {
    module.add_function(wrap_pyfunction!(count_published_by_brand, module)?)?;
    Ok(())
}
