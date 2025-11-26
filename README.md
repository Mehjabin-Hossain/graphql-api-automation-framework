# GraphQL API Automation Framework

![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue)
![Node.js](https://img.shields.io/badge/Node.js-20%2B-green)
![GraphQL](https://img.shields.io/badge/GraphQL-Apollo-E10098)
![Jest](https://img.shields.io/badge/Jest-ts--jest-C21325)
![Docker](https://img.shields.io/badge/Docker-ready-2496ED)
![Allure](https://img.shields.io/badge/Allure-reporting-orange)

## Project Overview

This repository is a complete GraphQL API automation testing framework for a local Apollo Server e-commerce API. It demonstrates professional SQA automation practices across queries, mutations, variables, fragments, aliases, pagination, filtering, sorting, authentication, RBAC authorization, schema introspection, contract validation, negative testing, business-rule validation, performance checks, Docker, Allure, and GitHub Actions.

The API under test is local and deterministic. Tests do not rely on a third-party public GraphQL endpoint.

## Why GraphQL Testing

GraphQL APIs need validation beyond simple status-code checks. A failed operation can return HTTP 200 with an `errors` array, schema changes can break clients without changing routes, and query shape can vary per request. This framework validates transport behavior, GraphQL execution errors, response contracts, schema metadata, and business outcomes.

## Tech Stack

- Node.js 20+
- TypeScript with strict mode
- Jest and ts-jest
- graphql-request
- Apollo Server
- GraphQL
- Zod
- Faker
- dotenv
- Allure Jest
- ESLint and Prettier
- Docker and Docker Compose
- GitHub Actions

## Architecture

- `server/` contains the local GraphQL e-commerce API.
- `src/client/` contains reusable GraphQL and authentication clients.
- `src/graphql/` contains operation documents and fragments.
- `src/helpers/` contains reusable assertions, schema helpers, and response-time checks.
- `src/schemas/` contains Zod runtime contracts.
- `src/test-data/` contains static seed references and Faker factories.
- `tests/` contains grouped API automation suites.

## GraphQL API Under Test

The local API models:

- `User`: admin and customer accounts
- `Product`: catalog items with status, price, and stock
- `Order`: customer orders with status and totals
- `OrderItem`: nested product, quantity, unit price, and subtotal

Authentication uses dynamic token generation through the `login` mutation. Tokens are intentionally simple for testability, but the client treats them like real bearer tokens and masks them in logs.

## Features

- Queries and mutations
- Variables, fragments, and aliases
- Pagination metadata validation
- Filtering and sorting validation
- Authentication and token handling
- Authorization and RBAC positive/negative scenarios
- Schema introspection checks for types, fields, enums, arguments, and nullability
- Runtime contract validation with Zod
- GraphQL error validation with message and `extensions.code`
- Negative testing for invalid queries, variables, duplicate data, invalid tokens, and business-rule failures
- End-to-end data consistency flow
- Response time assertions using `GRAPHQL_RESPONSE_TIME_LIMIT`
- Allure result generation
- Dockerized API service
- GitHub Actions CI

## Project Structure

```text
graphql-api-automation-framework/
  server/
  src/
    client/
    config/
    graphql/
    helpers/
    schemas/
    test-data/
    types/
    utils/
  tests/
    authentication/
    authorization/
    graphql-features/
    mutations/
    negative/
    performance/
    queries/
    schema/
    validation/
```

## Prerequisites

- Node.js 20 or later
- npm
- Docker Desktop, optional but recommended

## Installation

```powershell
npm install
copy .env.example .env
```

## Environment Configuration

`.env.example`:

```env
GRAPHQL_URL=http://localhost:4000/graphql
GRAPHQL_RESPONSE_TIME_LIMIT=1500
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=Admin123!
PORT=4000
```

Do not commit `.env`.

## Running GraphQL Server

Docker:

```powershell
docker compose up -d
docker compose ps
```

Non-Docker:

```powershell
npm run server
```

When using the non-Docker option, keep the server running and execute tests from another terminal.

## Running Tests

```powershell
npm test
npm run test:queries
npm run test:mutations
npm run test:schema
npm run test:auth
npm run test:negative
npm run test:performance
npm run test:allure
```

Coverage:

```powershell
npm test -- --coverage
```

API automation coverage is not the same as application code coverage. Jest coverage reports which local support/API files were executed by tests; the test coverage sections in this README describe behavioral coverage.

## GraphQL Example

```graphql
query GetProduct($id: ID!) {
  product(id: $id) {
    id
    name
    sku
    price
    stockQuantity
    status
  }
}
```

Variables:

```json
{
  "id": "1"
}
```

## Covered Test Areas

| Area | Status |
| --- | --- |
| Queries | Covered |
| Mutations | Covered |
| Variables | Covered |
| Fragments | Covered |
| Aliases | Covered |
| Pagination | Covered |
| Filtering | Covered |
| Sorting | Covered |
| Authentication | Covered |
| Authorization | Covered |
| Schema Validation | Covered |
| Contract Validation | Covered |
| Negative Testing | Covered |
| Business Rules | Covered |
| Performance | Covered |
| CI/CD | Covered |

No final passed-test count is listed here. Run `npm test` locally or in CI for the current result.

## Allure Reporting

```powershell
npm run test:allure
npm run allure:generate
npm run allure:open
```

The Jest reporter writes results to `allure-results/`; generated HTML output goes to `allure-report/`.

## Docker

```powershell
docker compose up -d
npm test
docker compose down
```

The GraphQL endpoint is exposed at:

```text
http://localhost:4000/graphql
```

## GitHub Actions

The workflow at `.github/workflows/graphql-tests.yml` runs on push and pull request:

1. Checkout code
2. Setup Node.js
3. Install dependencies with `npm ci`
4. Run typecheck
5. Run lint
6. Start the GraphQL API
7. Wait for readiness
8. Run Jest tests
9. Upload Allure results and server logs
10. Stop the service

## Best Practices Demonstrated

- Named GraphQL operations
- Reusable GraphQL documents and fragments
- Reusable client abstraction
- Dynamic test data with Faker
- Contract validation using Zod
- Explicit GraphQL error assertions
- Independent test setup for mutable flows
- Token masking in operation logs
- Strict TypeScript
- Docker and CI readiness

## Future Improvements

- Add persisted schema snapshots for stronger schema drift detection
- Add query depth or complexity controls to the local API
- Add generated TypeScript types from the GraphQL schema
- Publish Allure HTML as a CI artifact or GitHub Pages report

## Expected Windows PowerShell Workflow

```powershell
npm install
copy .env.example .env
npm run typecheck
npm run lint
docker compose up -d
docker compose ps
npm test
npm run test:schema
npm run test:negative
npm run test:performance
npm run test:allure
docker compose down
```

Non-Docker option:

```powershell
npm run server
```

Then run tests from another terminal.
