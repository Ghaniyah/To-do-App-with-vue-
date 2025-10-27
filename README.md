Vue Todo App (Vue 3 + Vite + Express + Prisma + PostgreSQL)

Setup
- Create server/.env with:
  - DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DBNAME?schema=public
  - JWT_SECRET=your-long-random-secret
  - PORT=4000

Install
- In vue-todo-app/: npm install
- In vue-todo-app/server: npm install

Database
- In vue-todo-app/server: npx prisma migrate dev

Run
- Start API: cd server && npm run dev
- Start Client: in project root (vue-todo-app) npm run dev
- App: http://localhost:5173

Features
- Register/Login with JWT auth
- CRUD Todos scoped per user
- Axios with Authorization header stored in localStorage
- Vite dev server proxies /api to http://localhost:4000

Notes
- For production: build client (npm run build) and deploy server separately; configure CORS and base URLs accordingly.
