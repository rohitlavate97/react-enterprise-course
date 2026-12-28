# React Scratch-to-Enterprise – Companion Repository

Runnable code for the 20-phase course. Each project is a separate folder.

| Folder        | Project                                    | Phases |
| ------------- | ------------------------------------------ | ------ |
| `peopledesk/` | PeopleDesk – Employee Management System    | 01–07  |
| `opsconsole/` | OpsConsole – Enterprise Admin Dashboard    | 08–12  |
| `neobank/`    | NeoBank – Banking / FinTech Portal         | 13–16  |
| `mui-lab/`    | Phase 14 comparison: NeoBank screen in MUI | 14     |
| `my-ekart/`   | My-Ekart – Full-stack E-Commerce           | 17–20  |

My-Ekart has several apps: `my-ekart/storefront/` (Next.js, Phase 17), `my-ekart/e2e/` (Playwright, Phase 18), `my-ekart/admin/` (Vite back office with RBAC, Phase 19) and, in Phase 20, the backend.

Folders appear as the course reaches them. `phase-notes/` holds the handoff block for each phase.

## Tags

Each phase ends with a tag, for example `phase-01-end`. To see the code exactly as a phase left it:

```bash
git checkout phase-01-end
```

## Putting this on GitHub

```bash
git init
git add .
git commit -m "chore: phase 01 – project scaffold"
git tag phase-01-end
git branch -M main
git remote add origin https://github.com/<your-username>/react-enterprise-course.git
git push -u origin main --tags
```
