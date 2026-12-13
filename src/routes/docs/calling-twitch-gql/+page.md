---
title: Calling Twitch GQL
description: How requests to gql.twitch.tv are shaped, what they need, and what to expect when they fail.
---

> Twitch doesn't document or support this API. Any field can change or disappear without notice, and Twitch's terms of service apply to how you use it. When the official [Helix API](https://dev.twitch.tv/docs/api/) covers what you need, use that instead.

## The request

Every operation is a `POST` to one URL, with a JSON body:

```sh
curl https://gql.twitch.tv/gql \
  -H "Client-ID: <client id>" \
  -H "Content-Type: application/json" \
  -d '{"query": "query { user(login: \"twitch\") { id displayName } }"}'
```

The body takes the usual GraphQL fields: `query`, `variables`, and `operationName`.

## Client-ID

Requests need a `Client-ID` header. Twitch's own clients each send their own ID. To find the one twitch.tv uses, open your browser's developer tools on twitch.tv, filter network requests by `gql`, and read the header from any request.

## Signing in

Fields that act as a user, such as reading your follows or sending a chat message, need a user token in an `Authorization` header:

```http
Authorization: OAuth <access token>
```

Note the `OAuth` prefix: Helix uses `Bearer`, but gql.twitch.tv expects `OAuth`. Many operations only accept a token that was issued to the same Client-ID you send, so a token from your own Twitch application often won't work with another client's ID.

## Batching

You can send an array of operations in one request. The response is an array in the same order:

```json
[
  { "query": "query { user(login: \"twitch\") { id } }" },
  { "query": "query { game(name: \"Just Chatting\") { id } }" }
]
```

## Persisted queries

Twitch's own clients usually send an operation name and a hash instead of the full query text:

```json
{
  "operationName": "ChannelShell",
  "variables": { "login": "twitch" },
  "extensions": {
    "persistedQuery": { "version": 1, "sha256Hash": "<hash>" }
  }
}
```

twinkle describes the schema, not Twitch's stored operations, so it doesn't list those hashes. Sending the full query text works for most fields. Twitch can restrict an operation to its persisted form at any time.

## Integrity checks

Some mutations, such as following a channel, also check a `Client-Integrity` token that proves the request came from a real browser session. Without one, those mutations fail with an integrity error even when everything else is right. twinkle doesn't cover how to get that token.

## When a request fails

A failed operation still returns HTTP 200 in most cases. Check the `errors` array in the body:

- `service error` or `service timeout`: Twitch's backend failed. Retry with a backoff.
- `failed integrity check`: the mutation needs a `Client-Integrity` token.
- Validation errors that name a field: the field may have changed. Check it against the [reference](/reference), and if twinkle is out of date, [fix it](/docs/contributing).

Many mutations also report problems inside their payload, in an `error` field, instead of in `errors`. Check both.

## A typed example

With [gql.tada set up](/docs/getting-started#gqltada), a small typed client looks like this:

```ts
import { graphql, type ResultOf, type VariablesOf, type TadaDocumentNode } from "gql.tada";
import { print } from "graphql";

const CLIENT_ID = "<client id>";

export async function twitchGql<T extends TadaDocumentNode<any, any>>(
  document: T,
  variables: VariablesOf<T>,
  token?: string,
): Promise<ResultOf<T>> {
  const response = await fetch("https://gql.twitch.tv/gql", {
    method: "POST",
    headers: {
      "Client-ID": CLIENT_ID,
      "Content-Type": "application/json",
      ...(token && { Authorization: `OAuth ${token}` }),
    },
    body: JSON.stringify({ query: print(document), variables }),
  });

  const body = await response.json();

  if (body.errors?.length) {
    throw new Error(body.errors[0].message);
  }

  return body.data;
}
```
