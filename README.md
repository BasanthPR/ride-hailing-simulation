# Ride-Hailing Simulation | React, Express, and MongoDB

This San José State University course project models the request side of a ride-hailing service. A customer signs in, enters a route, and submits an unassigned ride request. The repository also includes profile management, a simulated fare endpoint, and backend billing and operations reports.

The main engineering boundary is between the browser selecting a trip and the API recording a request. The API derives the customer from the authenticated account and stores the ride in the `requested` state. A driver can be assigned later in the data model. The checkout stops at request persistence.

## How a ride request moves through the system

1. **Account and profile.** React screens submit signup and login to Express. The customer auth route hashes passwords with bcryptjs and issues a JWT. Profile reads and updates use the signed account identity. MongoDB stores user records through Mongoose.
2. **Trip input.** The home and ride pages collect pickup and drop-off, and the ride page accepts a pickup time and up to three extra stops. The Mapbox integrations provide address suggestions, maps, route drawing, and optional browser geolocation.
3. **Request creation.** Both forms send the trip fields with a bearer token to `POST /api/rides`. The API checks the customer account, requires pickup and drop-off, and creates a timestamped MongoDB document. The response includes the saved request ID. The schema supports `requested`, `in-progress`, `completed`, and `cancelled`. In-progress and completed records require a driver. Automatic dispatch and status transitions are outside the implemented request lifecycle.
4. **Billing and reporting.** Separate endpoints create and look up bills with references to the customer, driver, and ride. Search supports dates, amounts, identifiers, and pagination. Operations endpoints aggregate rides by area, driver, and customer and sum billed amounts by date. These are API endpoints. The customer activity page uses sample data.

## Fare simulation and verified behavior

The fare endpoint uses a $5 base, a $2.50 per-mile rate, a synthetic distance between 2 and 12 miles, and a 1.5 multiplier when the input contains `18:00`. It returns the rounded quote, simulated distance, and multiplier. The distance is sampled independently of the Mapbox route. This is a rule-based prototype, so repeated estimates can differ for the same trip.

The production frontend build passed. A local HTTP smoke test against disposable MongoDB verified signup, login, profile access, rejection of requests without a token, validation of missing trip fields, and unassigned ride creation. It also checked the base and surge branches against the implemented multipliers. The repo has no saved latency, concurrency, or fare accuracy benchmark. Kafka, Redis, MySQL, a trained fare model, and the earlier load-test figures were part of the project plan and are absent from this checkout.

## Stack and entry points

| Layer | Implementation |
| --- | --- |
| Web client | React 18, TypeScript, Vite, React Router, Axios and Fetch, Tailwind CSS, shadcn/ui and Radix, Mapbox GL JS |
| Service | Node.js, Express 5, ES modules, JSON REST, JWT, bcryptjs and bcrypt, CORS, dotenv |
| Storage and reports | MongoDB, Mongoose schemas and ObjectId references, aggregation pipelines |
| Development | npm lockfiles, Vite production build, ESLint |

- [Express server and configuration](backend/server.js)
- [Ride form](frontend/src/pages/RidePage.tsx), [ride route](backend/routes/ride.js), and [ride schema](backend/models/ride.js)
- [Mapbox client](frontend/src/components/Map.tsx) and [customer profile](frontend/src/pages/ProfilePage.tsx)
- [Billing operations](backend/controllers/billingController.js) and [admin reports](backend/controllers/adminController.js)

## Run locally

Use Node.js, npm, and a local MongoDB instance. In one terminal, start the API on port 3000, which the frontend expects by default.

```bash
cd backend
npm ci
export MONGO_URI=mongodb://127.0.0.1:27017/ride_simulation
export JWT_SECRET="$(openssl rand -hex 32)"
npm start
```

For live maps, set `MAPBOX_TOKEN` to a browser-safe public Mapbox token before starting the API. Signup, login, and the ride API can be exercised without Mapbox. In a separate terminal, run the client.

```bash
cd frontend
npm ci
npm run dev
```

Sign in with a disposable account, open `/ride`, and submit pickup and drop-off text. Look for the saved request reference. Use the separate billing routes to inspect the fare simulation. The project is scoped to local coursework and demonstration.
