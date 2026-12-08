# landlord-dashboard-core

Shared code for Landlord Dashboard, published as private npm packages to GitHub Packages.

| Package | What it holds |
| --- | --- |
| `@croonster/landlord-core` | UK property tax engine, tax rules per tax year, HMRC property categories, Zod schemas, pence helpers |
| `@croonster/landlord-store` | Redux Toolkit store, UI slice and RTK Query API used by the web and mobile apps |
| `@croonster/landlord-config` | Shared TypeScript settings |

## Develop

```sh
pnpm install
pnpm build
pnpm test
```

## Tax rules

Rules live in `packages/core/src/rules/*.json`, one file per tax year and region, with sources.
A Budget change is a pull request to these files plus a test. Scotland is not supported yet.

The 2027-28 file uses the property rates announced at Budget 2026 (24/44/49%) and assumes
finance cost relief at the 24% property basic rate until the Finance Bill confirms it.

The engine gives an estimate, not tax advice.

## Release

1. `pnpm changeset` and describe the change.
2. Merge to `main`. The Release workflow opens a "Version packages" PR; merging it publishes.

## Using the packages in another repo

Add an `.npmrc`:

```
@croonster:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

`NODE_AUTH_TOKEN` is a GitHub token with `read:packages` (in CI, the workflow's `GITHUB_TOKEN`
once the consuming repo is granted access in the package settings).
