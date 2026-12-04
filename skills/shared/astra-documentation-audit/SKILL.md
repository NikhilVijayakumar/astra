---
name: astra-documentation-audit
description: Review Astra architecture, feature and technical documentation for missing knowledge, traceability and conflicts with implementation. Use when auditing documentation drift or preparing requirements from Astra's raw source documents.
metadata:
  scope: shared
---

# Astra documentation audit

Start with the user's scope and exclusions. Inventory relevant sources, revisions and existing knowledge and requirements. Compare related architecture, feature and technical claims, then inspect the implementation and tests for consequential contracts and discrepancies. Treat raw documents as historical evidence, not automatic authority over current code or user instructions.

Record source-to-topic coverage, atomic requirement IDs, evidence, conflicts and open decisions. Distinguish documented intent, code observations and executed tests. Do not infer that listing a source proves every claim was verified. Preserve unknowns rather than inventing requirements. Use the knowledge-first workflow and validate the bundle when it changes. If OpenSpec is requested, link requirements and knowledge in the change and follow its applicable lifecycle.

Review API exports, state transitions and concurrency, repository and runtime boundaries, error handling, peer dependencies and build reproducibility when relevant. Inspect only affected areas for small changes. Do not rotate or overwrite reports, modify code, or run destructive fixes as part of a documentation audit without authorization.
