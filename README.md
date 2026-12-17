# Vazhipadu Booking

A small app for booking vazhipadu (temple offerings), built with React, TypeScript and Vite. It has no backend: a mock API inside the app keeps orders in memory, so a page refresh brings back the original orders. About 1 in 10 calls fails on purpose, to show how errors are handled. The rate is set in `src/api/client.ts`.

## Run the app

```bash
npm install
npm run dev
```

## Check the code

```bash
npm test -- --run   # tests
npm run build       # type check and production build
npm run lint
```

## Stack

- Tailwind CSS for styling
- React Router for routes and URL state
- TanStack Query for loading data
- Vitest and React Testing Library for tests

## Pages

- `/`: choose a temple and its offerings
- `/cart`: cart and order form
- `/confirmation`: order number and total
- `/orders`: orders list for temple staff

## Pull requests

1. [P1: Offerings list](https://github.com/ek-sarath/tdb-vazhipadu-frontend/pull/2)
2. [P2: Offering cart and order form](https://github.com/ek-sarath/tdb-vazhipadu-frontend/pull/5)
3. [P3: Order confirmation](https://github.com/ek-sarath/tdb-vazhipadu-frontend/pull/7)
4. [P4: Orders list](https://github.com/ek-sarath/tdb-vazhipadu-frontend/pull/8)
5. [P5: Mobile and accessibility](https://github.com/ek-sarath/tdb-vazhipadu-frontend/pull/10)
