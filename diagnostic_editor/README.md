# HISE Diagnostic Editor

A local web app for editing and validating `enrichment/resources/constraints_normalized.json`.

The app uses `enrichment/output/api_reference.json` as a read-only API index. It validates class, method, and parameter names, allows the special `this` argument, and performs basic normalized check syntax validation.

## Usage

From the repository root, use:

```bash
just edit_diagnostics
```

This starts the server and opens <http://localhost:4173> in the default browser.

You can also start the server without opening a browser:

```bash
npm start
```

To validate the constraints file without starting the web app:

```bash
npm run validate
```

The save action creates `constraints_normalized.json.bak` before replacing the source file.

## Current scope

The first version provides:

- Class, method, and argument navigation
- Existing check inspection
- Guided forms for all documented check families
- Raw normalized syntax editing for advanced cases
- API reference name validation
- Basic check syntax validation
- The constraints markdown guide in a help dialog
- Atomic save with a backup

The check forms are intentionally backed by the normalized string format so the JSON remains the source of truth.
