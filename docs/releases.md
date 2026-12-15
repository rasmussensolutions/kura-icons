# Releasing Kura Icons

React and SVG share one stable version. The root workspace stays private. Publishing either child package makes its files public.

## Check a candidate

Use Bun 1.3.14 and Node.js 24 with npm 11.5.1 or newer.

```sh
bun install --frozen-lockfile --ignore-scripts
bun run release:check
```

This builds both packages, type-checks usage, compares every SVG with the React output, then packs and tests the actual npm archives offline. Inspect `dist/index.html` and `dist/manifest.json`. The archives are in `dist/npm/<version>/`.

Pushes to main, pull requests and manual runs of [release.yml](../.github/workflows/release.yml) verify the build. They never publish. The verification artifact is unsigned. Only use the signed `approved-packages` artifact for publication.

## First release

1. Review the files and commit author information before pushing the intended history to the public [repository](https://github.com/rasmussensolutions/kura-icons). Wait for the main branch checks to pass.
2. Publish the v0.1.0 GitHub Release and approve the npm environment on the verified commit. Download the signed approved-packages artifact into dist/npm. Confirm your npm account can publish both public packages under `@kura-icons`. Enable 2FA. If the packages do not yet exist, bootstrap them once from the verified archives using the [scoped package instructions](https://docs.npmjs.com/creating-and-publishing-scoped-public-packages/). The commands below publish immediately. Run them only when ready to release.

   ```sh
   npm login
   npm publish ./dist/npm/0.1.0/kura-icons-react-0.1.0.tgz --access public --ignore-scripts
   npm publish ./dist/npm/0.1.0/kura-icons-svg-0.1.0.tgz --access public --ignore-scripts
   ```

3. Verify both versions on npm. The bootstrap workflow signs the archives and skips OIDC publication for v0.1.0. Use the automated GitHub Release flow below for subsequent versions.

## Trusted publishing

Create a GitHub environment named `npm` in the repository. Limit deployments to release tags and enable review when available. Protect the main branch and release tags.

In the npm settings for **each package**, add a GitHub Actions [trusted publisher](https://docs.npmjs.com/trusted-publishers/).

| Setting | Value |
| --- | --- |
| Owner | `rasmussensolutions` |
| Repository | `kura-icons` |
| Workflow filename | `release.yml` |
| Environment | `npm` |
| Allowed operation | `npm publish` |

Configure the connections close to the first automated release. npm expires new configurations that do not complete a successful publish within two days. No npm token belongs in GitHub secrets.

## Subsequent releases

1. Set the same new stable version in the root, React and SVG package manifests. Run `bun install` to refresh the lockfile, run the checks above and commit the changes including any updated specimen.
2. After the checks pass on main, publish a stable GitHub Release for the exact version tag, for example `v0.2.0`. A draft or prerelease does not publish to npm.
3. The workflow checks the tag and main branch ancestry, then passes the verified archives to an isolated publishing job. Approve the npm environment after checking the tag and commit. Only this job requests an OIDC identity. It publishes React first, then SVG, so the new manifest follows the components.
4. If only one package was published, rerun the failed job with its original artifact. The job skips a published archive only when its integrity matches. Investigate any mismatch before issuing a new version.

## Release signing

Keep the Ed25519 private key in the protected npm environment as `ICON_SIGNING_KEY`. Never commit it. Pin `scripts/release-public.pem` independently in gallery deployments. Each signed SVG archive includes `manifest.sig`, a base64 Ed25519 signature of the UTF-8 prefix `kura-icons/v1`, LF, the React npm dist.integrity (sha512), LF, then the exact bytes of manifest.json. Rotate keys in coordination with gallery deployments. The signing job checks its public key and keeps both verified packages intact except for the added signature.

## Catalog consumers

Read the shared release version from npm and pin the [SVG manifest](../packages/svg/README.md#manifest) to that version. For example, once published the first release uses `https://unpkg.com/@kura-icons/svg@0.1.0/manifest.json`. Keep the previous valid catalog until both packages have matching versions. For local development use `dist/manifest.json` directly after each build.
