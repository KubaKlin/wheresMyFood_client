# Where’s My Food — Public Order Status (Client)

Small React + TypeScript + Vite web client that displays a **public order status** page.

## Running locally

### Prerequisites

- **Node**: Vite requires **Node 20.19+** or **22.12+** (see `package.json#engines`).

1. Install deps

```bash
npm ci
```

2. Provide environment variables

- **`VITE_API_BASE_URL`**: base URL of the backend API (example: `http://localhost:3000`)

3. Start dev server

```bash
npm run start
```

## Routes

- **`/o/:orderId`**: public order status page (example: `/o/123`)

## Scripts

- **`npm run lint`**
- **`npm run test:run`**
- **`npm run build`**
