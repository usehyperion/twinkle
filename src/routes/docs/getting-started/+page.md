---
title: Getting started
description: Point your GraphQL tooling at twinkle to get types, autocomplete, and validation for requests to Twitch.
---

## What twinkle serves

twinkle hosts Twitch's GraphQL schema in two forms. Neither one talks to Twitch.

| URL                                              | What it is                                                                                   |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| `https://twinkle.usehyperion.app/gql`            | A GraphQL endpoint that answers introspection queries. Data fields always resolve to `null`. |
| `https://twinkle.usehyperion.app/schema.graphql` | The whole schema as one SDL file.                                                            |

Use the endpoint with tools that introspect a URL, and the SDL file with tools that read a schema file. Both always describe the same schema.

## gql.tada

Add the TypeScript plugin to `tsconfig.json` and point it at the endpoint:

```json
{
  "compilerOptions": {
    "plugins": [
      {
        "name": "gql.tada/ts-plugin",
        "schema": "https://twinkle.usehyperion.app/gql",
        "tadaOutputLocation": "./src/graphql-env.d.ts"
      }
    ]
  }
}
```

Then generate the types once, and again whenever the schema changes:

```sh
npx gql-tada generate output
```

Queries written with `graphql()` are now typed against Twitch's schema:

```ts
import { graphql } from "gql.tada";

const ChannelQuery = graphql(`
  query Channel($login: String!) {
    user(login: $login) {
      id
      displayName
      stream {
        viewersCount
      }
    }
  }
`);
```

## GraphQL Code Generator

Set the schema to the endpoint in `codegen.ts`:

```ts
import type { CodegenConfig } from "@graphql-codegen/cli";

const config: CodegenConfig = {
  schema: "https://twinkle.usehyperion.app/gql",
  documents: ["src/**/*.ts"],
  generates: {
    "./src/gql/": { preset: "client" },
  },
};

export default config;
```

## Editors

The GraphQL extension for VS Code and JetBrains IDEs reads a GraphQL config file. Add `graphql.config.yml` to your project:

```yaml
schema: https://twinkle.usehyperion.app/schema.graphql
documents: src/**/*.{graphql,ts,svelte}
```

## A local copy

To pin the schema or work offline, download the SDL file and point your tools at it instead:

```sh
curl -o twitch.graphql https://twinkle.usehyperion.app/schema.graphql
```

## Next

To send a query you've written to Twitch itself, read [Calling Twitch GQL](/docs/calling-twitch-gql). To try a query against the schema first, open the [playground](/playground).
