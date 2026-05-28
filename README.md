# ExpenseAI — Full Stack Expense Tracker

**Next.js 14 frontend + Spring Boot 3.2 backend + MongoDB**

---

## Project Structure

```
expense-fullstack/
├── expense-frontend/   ← Next.js 14 (TypeScript + Tailwind)
└── expense-backend/    ← Spring Boot 3.2 (Java 17 + MongoDB)
```

---

## Prerequisites

| Tool       | Version  |
|------------|----------|
| Node.js    | 18+      |
| Java       | 17+      |
| Maven      | 3.8+     |
| MongoDB    | 6+       |

---

## Quick Start

### 1 — Start MongoDB

```bash
# Local install
mongod --dbpath /data/db

# Or with Docker
docker run -d -p 27017:27017 --name mongo mongo:6
```

---

### 2 — Start the Backend

```bash
cd expense-backend

# Edit src/main/resources/application.properties if needed:
#   spring.data.mongodb.uri=mongodb://localhost:27017/expense_tracker
#   app.jwt.secret=change-this-to-a-long-random-string

mvn spring-boot:run
# → Runs on http://localhost:8080
```

---

### 3 — Start the Frontend

```bash
cd expense-frontend
npm install
npm run dev
# → Runs on http://localhost:3000
```

Open **http://localhost:3000** in your browser.

---

## How It Works

The frontend uses Next.js `rewrites` in `next.config.js` to proxy all
`/api/*` calls transparently to `http://localhost:8080/api/*`:

```js
// next.config.js
async rewrites() {
  return [{ source: '/api/:path*', destination: 'http://localhost:8080/api/:path*' }]
}
```

This means:
- The frontend code calls `/api/expenses` as if it were a local route
- No CORS issues in development — the Next.js dev server handles it
- Cookie-based auth works seamlessly

---

## Pages

| Route        | Description                          |
|--------------|--------------------------------------|
| `/login`     | Sign in                              |
| `/register`  | Create account                       |
| `/dashboard` | Overview: income, expense, pie chart |
| `/expenses`  | Full CRUD transaction list           |
| `/analytics` | Charts: category, income vs expense  |
| `/forecast`  | ML-style spending prediction         |
| `/budget`    | Monthly budget with progress bar     |

---

## API Endpoints (Spring Boot — port 8080)

### Auth
| Method | Endpoint              | Description          |
|--------|-----------------------|----------------------|
| POST   | `/api/auth/register`  | Register user        |
| POST   | `/api/auth/login`     | Login (sets cookie)  |
| GET    | `/api/auth/me`        | Current user         |
| POST   | `/api/auth/logout`    | Clear cookie         |

### Expenses
| Method | Endpoint                  | Description     |
|--------|---------------------------|-----------------|
| GET    | `/api/expenses`           | List (filterable by `startDate`, `endDate`, `category`, `type`) |
| POST   | `/api/expenses`           | Create          |
| PUT    | `/api/expenses?id={id}`   | Update          |
| DELETE | `/api/expenses?id={id}`   | Delete          |

### Budget
| Method | Endpoint      | Description             |
|--------|---------------|-------------------------|
| GET    | `/api/budget` | Get budget + spending   |
| POST   | `/api/budget` | Set / update budget     |

### Analytics & Forecast
| Method | Endpoint         | Description                        |
|--------|------------------|------------------------------------|
| GET    | `/api/analytics` | Monthly summary + category totals  |
| GET    | `/api/forecast`  | Predicted next-month expense       |

---

## Production Deployment

1. In `expense-backend/src/main/resources/application.properties`:
   - Set a strong `app.jwt.secret` (32+ characters)
   - Update `spring.data.mongodb.uri` to your production MongoDB URI
   - Update `app.cors.allowed-origins` to your frontend domain

2. Uncomment `cookie.setSecure(true)` in `AuthService.java` for HTTPS

3. Build the backend JAR:
   ```bash
   cd expense-backend
   mvn clean package -DskipTests
   java -jar target/expense-backend-1.0.0.jar
   ```

4. Build the frontend:
   ```bash
   cd expense-frontend
   # Update next.config.js rewrite destination to your backend URL
   npm run build
   npm start
   ```
"# Expense-Manager-with-Forecasting-" 
