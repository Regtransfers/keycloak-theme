# Releasing

A merge to `master` releases the theme. Nobody edits a version in the flux repo.

The Azure DevOps pipeline (`deploy/pipelines/azure-pipelines.yml`) builds one container image that
holds the three jars Keycloak loads: the theme, `regtransfers-keycloak-provider` and
`keycloak-magic-link`. Keycloak's init container runs the image, which copies the jars into place.

| Stage                 | Image tag           | Starts                                          |
| --------------------- | ------------------- | ----------------------------------------------- |
| Build and test        | `yyyyMMdd.rr-alpha` | On a merge to `master`. Development deploys it. |
| Release to staging    | `yyyyMMdd.rr-beta`  | By itself, after the build. Staging deploys it. |
| Release to production | `yyyyMMdd.rr`       | **After a person approves it** in Azure DevOps. |

Flux watches the registry, commits the new tag to the flux repo and Keycloak restarts one pod at a
time. The later stages copy the tag and never rebuild, so production runs what staging ran.

Changes to documents, `e2e/`, `.github/` or `.storybook/` alone do not start a release.

## Before you merge

Bump `version` in `package.json` when the theme changes. The page reports it.

## What is tested

The build runs the unit tests and `check-build`. `scripts/verify-image.sh` then runs the image as the
init container does, starts a real Keycloak on the jars it copied and runs the Keycloak browser tests.
Pull requests run the same script, and the slower browser tests against the edge simulator.

To run it locally:

```bash
docker build --target release -t keycloak-theme:local .
docker build --target e2e -t keycloak-theme-e2e:local .
scripts/verify-image.sh keycloak-theme:local keycloak-theme-e2e:local
```

`KEYCLOAK_IMAGE` in that script and in `.github/workflows/verify.yml` must match the version the
environments run. Change both with the server.

## Approving production

No automated test signs in on staging, so the approval is the check. Before you approve:

1. Wait until both staging Keycloak pods have restarted.
2. Sign in on staging: password, email link or code, and Google. Open an email the theme sends.
3. Approve in the 21:30 to 02:00 window. The restart starts a few minutes after the approval.

[asset-loading.md](asset-loading.md#releasing) says what to expect, and what not to do, while the
production pods restart.

An approval that waits 30 days expires. If newer runs are also waiting, approve only the newest and
reject the others.

## Undoing a release

Revert the change on `master` and let it release again. Flux always picks the highest tag, so approving
an older run does nothing. Never go back to 2.0.10 or earlier: see `asset-loading.md`.

If production cannot wait for a build, suspend the `keycloak-theme` image automation in the production
cluster, then set the previous tag in the flux repo. Resume the automation once a fixed release exists.

## Not released from here

The Keycloak server and operator versions stay a reviewed change in the flux repo: a server upgrade can
migrate the database, and a revert does not undo that.

Tags (`v*`) still publish jars as a GitHub release. No environment deploys from them.
