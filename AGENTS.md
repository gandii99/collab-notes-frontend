# AGENTS.md — Collab Notes Frontend

## 1. Project overview

Frontend built with:

- React + TypeScript
- Vite
- Tailwind CSS
- React Query
- Axios
- React Hook Form
- Zod

Backend: Java Spring Boot.

## 2. Existing architecture is the source of truth

Before implementing anything, inspect the existing codebase and find similar implementations.

- Follow established project conventions.
- Extend existing components, hooks, API modules and utilities instead of creating alternatives.
- Do not introduce new architectural patterns without a clear reason.
- Do not assume functionality is missing before checking the codebase.
- Do not refactor or replace existing solutions simply because another approach seems more modern or convenient.
- Preserve established naming, file organization and implementation patterns.

## 3. Separation of responsibilities

Follow the existing architecture.

For server-side data operations, use the following flow when appropriate:

API module → React Query hook → Component

Do not create a separate React Query hook for every operation. Follow existing patterns and use hooks where they provide meaningful reuse or separation of responsibilities.

- API modules: Handle HTTP communication using the existing Axios instance.
- React Query hooks: Handle queries, mutations, cache updates and invalidation.
- Components: Handle UI and user interactions. Do not perform HTTP requests directly inside components.

Use existing query keys, hooks, providers and shared components.

## 4. State and data management

- Use React Query for server state.
- Use existing Context Providers for shared application state.
- Use useAuth() for authenticated user information. Do not fetch the same profile data independently.
- Use local state only for local UI concerns.
- Avoid duplicated state, requests and business logic.

## 5. Code quality and reuse

Before creating a component, hook, API module, utility, provider, type or validation schema, check whether an equivalent already exists.

- Prefer simple solutions over unnecessary abstractions.
- Avoid duplicate implementations, redundant wrappers and premature generalization.
- Reuse existing types, components and utilities.
- Avoid unnecessary files and dependencies.
- Do not introduce another library when existing dependencies can solve the problem.
- Do not create abstractions for hypothetical future requirements.
- Do not introduce unnecessary data transformations, intermediate models or mapping layers.
- Add a new dependency only when existing project dependencies cannot reasonably solve the problem.

## 6. Forms, validation and styling

- Use React Hook Form and Zod according to existing conventions.
- Reuse existing form components and validation schemas.
- Follow existing Tailwind CSS patterns and application design.
- Reuse shared UI components.
- Keep error handling consistent with the rest of the application.

## 7. TypeScript and backend integration

- Maintain strict TypeScript typing.
- Avoid any unless justified.
- Reuse existing types and keep API contracts consistent with backend DTOs.
- Respect existing Axios and authentication configuration.
- Do not introduce alternative authentication or token management mechanisms.
- Keep backend communication inside the API layer.

## 8. Scope and implementation workflow

For every task:

1. Inspect relevant files and existing implementations.
2. Identify reusable code and established conventions.
3. Implement the smallest necessary change.
4. Avoid refactoring unrelated functionality.
5. Check for duplicated logic and unnecessary abstractions.
6. Run available TypeScript checks, tests and production build using existing project scripts.
7. Report implemented changes and any remaining issues.
8. Verify that the implemented functionality works as expected, not only that the project compiles.
9. Check that existing functionality has not been unintentionally broken.
10. Do not report tests or checks as successful unless they were actually executed.

Do not change existing behavior or backend contracts unless required by the task.

## 9. Final principle

Optimize for consistency, simplicity, readability and maintainability.

The existing project architecture is the source of truth. Do not invent a new architecture for individual features.
