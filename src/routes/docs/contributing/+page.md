---
title: Contributing
description: Where each part of the schema lives, how to add a field Twitch accepts, and how to run the site locally.
---

## How the schema is organized

The schema is written by hand in the [repository](https://github.com/usehyperion/twitch-gql-schema), under `schema/`. Each folder is a domain, such as `chat` or `moderation`, and each file in it holds one kind of definition:

```
schema/
  chat/
    operations.graphql   Query and Mutation fields, as `extend type`
    types.graphql
    inputs.graphql
    enums.graphql
    interfaces.graphql
    unions.graphql
    scalars.graphql
```

A domain only has the files it needs. Definitions inside a file are sorted by name.

The base `Query` and `Mutation` types are in `schema/core/operations.graphql`. Every other domain adds its root fields with `extend type Query { … }` and `extend type Mutation { … }`, so an operation sits next to the types it returns.

## Adding to the schema

Only add what you've seen Twitch accept: a field from a real request or response, not one you expect to exist.

1. Pick the domain that matches what the field does. Search the [reference](/reference) for a similar type and use its domain.
2. Add the definition to the file for its kind, in name order.
3. For a mutation, add the field to the domain's `operations.graphql`, and put its `Input` and `Payload` types in the same domain.
4. Write a description. Wrap type names in backticks, like `` `ChatMessage` ``, and the site links them.
5. Mark fields that Twitch has retired with `@deprecated(reason: "…")` instead of deleting them, while clients still send them.

## Adding a domain

Create the folder under `schema/`, then add an entry for it in `src/lib/domains.ts` with a title and a one-line description. The build fails if a folder has no entry, so a domain never shows up without a name.

## Running the site

The site is a SvelteKit app that builds every page from `schema/`:

```sh
pnpm install
pnpm run dev
```

Edits to `schema/` show up as you save them. Before opening a pull request, run a full build:

```sh
pnpm run build
```

The build parses and validates the whole schema and renders every type's page, so an invalid definition or a broken reference fails it.
