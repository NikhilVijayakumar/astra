# Astra skills

Existing Astra skills remain at the top level. Reusable lifecycle and QA skills are in `shared/` and `qa/`; selected React and TypeScript skills are in `frontend/`. These are adapted from Prati and may describe optional tools or workflows; Astra's actual code, scope and user instructions take precedence. Select skills by relevance.

Use [Astra documentation audit](shared/astra-documentation-audit/SKILL.md) to assess raw documentation, trace claims and identify drift. It adapts the useful audit approach from the raw prompt data without treating that data as product requirements.

Use [Graphify](shared/graphify/SKILL.md) as an optional discovery aid; the `graphifyy` Python package is a separate tool. Select a corpus deliberately, exclude sensitive material, and treat generated graph relationships as derived evidence rather than authoritative requirements. Graph outputs are local and ignored by Git.

Run `python scripts/sync_skills.py --dry-run` to inspect proposed agent links and `python scripts/sync_skills.py --help` for installation and verification options. Existing top-level skills are not managed by this script. Review conflicts before syncing; Windows links may require additional privileges.
