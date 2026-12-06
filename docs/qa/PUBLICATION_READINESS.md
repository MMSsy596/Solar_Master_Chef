# Recipe publication readiness

The public catalog is intentionally empty until trusted content is approved. Do not change safety flags, digests or manifest entries merely to populate the UI.

## First usable public catalog

Start with a small set of ordinary dishes with complete ingredient measurements, portions and cooking instructions. For each candidate, independently check and record:

- Original source URL and the right to publish the actual text and illustrations.
- Recipe schema, ingredient references and units.
- Serving and measurement policies (ADR-009 and ADR-010).
- Food safety and allergen evidence from appropriate authoritative sources.
- Genuine owner approval through the editorial workflow.

Use the local editorial studio to attach evidence, review, publish and export the manifest. Do not substitute test-only source URLs, fake reviewers or QA fixtures for real evidence. If any check cannot be completed, leave that recipe in draft.

After approval, verify API and static catalog agree, run the CI quality gates and execute the browser acceptance tests with an isolated database. Smoke-test inventory, recommendations, menu selection, shopping, scheduling and offline refresh. Record the exact revision, approved count, CI link and any limitations before deployment.

See [completeness audit](COMPLETENESS_AUDIT_REPORT.md) and [trusted publication design](../design/trusted-publication-manifest.md).
