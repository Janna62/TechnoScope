# Contributing

Open an issue with the model, region, expected value and a source. Remove personal details from screenshots.

For a correction, edit the matching entry in data/phones.json or data/hardware.json. Add new complete records and individual benchmark observations in data/updates.json following the existing examples. Use the exact model name, test version, platform, score, source label and HTTPS URL. Check regional variants and reuse permissions. Avoid bulk imports of third-party results or images.

Numbered scripts in src share a classic browser scope and load in filename order. The builder selects one command parser per language. Update src/en.json alongside Russian UI strings. Run the build and checks in the README. Test both languages, search, zoom, comparison and games. Keep generated artifacts out of commits.

## Device photos

The Monday workflow and manual Pages runs include a separate photo-review job. It looks for exact model categories on Wikimedia Commons and lists missing views in the Actions summary. The scan never adds media to a deployment. To run locally, run `python3 scripts/photos.py` and open generated/photo-review.md. Some categories contain unrelated photos, diagrams or regional variants. A missing category does not mean no photos exist.

Check the original file description, device variant, view, photographer and license before adding a JPEG to public/assets. Use an exact catalog name in data/photos.json. Include the source file URL, attribution, license and view (front, rear or both). Add the same credit and any changes to THIRD_PARTY.md. Use CC0 or CC BY / BY-SA (2.0, 3.0 or 4.0) and include licenseLabel. For paired views add a matching data/exteriors.json profile. Front and rear coordinates are clockwise from the top left in fractions of image width and height. Avoid personal identifiers and screenshots of private data.

The gallery and catalog filter use the manifest automatically. A new 3D exterior requires separate measured geometry and texture alignment. Check both faces and side controls before enabling it.
