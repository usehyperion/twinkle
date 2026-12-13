# twinkle

An unofficial, browsable reference for Twitch's GraphQL API, live at
[twinkle.usehyperion.app](https://twinkle.usehyperion.app).

The name: Twitch GQL → _twgql_ → drop the g → _twql_ → say the q like a k → twinkle.

## What it serves

| Path                | What it is                                                                             |
| ------------------- | -------------------------------------------------------------------------------------- |
| `/gql`              | GraphQL endpoint for introspection (gql.tada, codegen). Data fields resolve to `null`. |
| `/schema.graphql`   | The whole schema as one SDL file.                                                      |
| `/reference/<Type>` | A page for every type, enum, input, union, interface, and scalar.                      |
| `/domains/<domain>` | Each domain's queries and mutations.                                                   |
| `/playground`       | Editor with autocomplete and validation. It doesn't send queries anywhere.             |
| `/docs/*`           | Getting started, calling Twitch GQL, and contributing.                                 |

## Schema sources

The SDL lives in [`schema/`](schema/), one folder per domain and one file per kind:

```txt
schema/
  <domain>/
    operations.graphql   extend type Query / extend type Mutation
    types.graphql
    inputs.graphql
    enums.graphql
    interfaces.graphql
    unions.graphql
    scalars.graphql
```

`schema/core/operations.graphql` defines the base `Query` and `Mutation` types. Every
domain folder needs an entry in [`src/lib/domains.ts`](src/lib/domains.ts). See the
[contributing guide](src/routes/docs/contributing/+page.md) for details.

## Development

```sh
pnpm install
pnpm dev          # site with live reload of schema/ edits
pnpm build        # validates the schema and prerenders every page
pnpm preview      # runs the built Worker locally in workerd
pnpm check        # type-check
pnpm test         # component tests in jsdom
```

Styling is Tailwind CSS. The design tokens (colors for both themes, type scale, radii, spacing,
and breakpoints) live in the `@theme` block of [`src/app.css`](src/app.css), with the default
Tailwind palette and scales reset, so every class maps to a token. Interactive parts (dialogs,
the drawer, tooltips, toggles, tabs, and collapsibles) are [ui-sdk](https://ui-sdk.dev) components.

## Deploying

The site is a SvelteKit app on a Cloudflare Worker (`@sveltejs/adapter-cloudflare`),
configured in [`cloudflare.config.ts`](cloudflare.config.ts). Every page is prerendered
to static assets. Only `/gql` runs in the Worker. Deploys run through Cloudflare
Workers Builds with `pnpm build` as the build command and `npx cf deploy` as the
deploy command.
