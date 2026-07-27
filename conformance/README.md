# OpenExecution conformance vectors

Each vector directory contains a `vectors.json` inventory and immutable input
files. A conforming implementation must:

- accept every vector marked `valid`;
- reject every vector marked `invalid`;
- emit the declared canonical SHA-256 value when one is present; and
- report a stable machine-readable reason for invalid input.

Vector IDs are permanent. Correcting a faulty vector creates a new ID and marks
the old vector withdrawn; it does not silently replace historical bytes.
