# Expense Tracker — Spring Boot Backend

REST API backend for the Next.js expense tracker app.  
**Java 17 · Spring Boot 3.2 · MongoDB · JWT (cookie-based)**

---

## Prerequisites

| Tool | Version |
|------|---------|
| Java | 17+ |
| Maven | 3.8+ |
| MongoDB | 6+ (local or Atlas) |

---

## Quick Start

### 1. Configure environment

Edit `src/main/resources/application.properties`:

```properties
# MongoDB
spring.data.mongodb.uri=mongodb://localhost:27017/expense_tracker

# JWT secret — change this in production! (min 32 chars)
app.jwt.secret=your-super-secret-jwt-key-change-this-in-production

# CORS — your Next.js frontend URL
app.cors.allowed-origins=http://localhost:3000
```

### 2. Run the application

```bash
mvn spring-boot:run
```

Server starts on **http://localhost:8080**

### 3. Build a JAR

```bash
mvn clean package -DskipTests
java -jar target/expense-backend-1.0.0.jar
```

---

## API Reference

### Authentication

All auth responses set an `auth-token` HTTP-only cookie automatically.  
Authenticated endpoints also accept `Authorization: Bearer <token>` header as fallback.

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | `{name, email, password}` | Register new user |
| POST | `/api/auth/login` | `{email, password}` | Login |
| GET | `/api/auth/me` | — | Get current user |
| POST | `/api/auth/logout` | — | Clear auth cookie |

### Expenses

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/expenses` | Get all expenses (filters: `startDate`, `endDate`, `category`, `type`) |
| POST | `/api/expenses` | Create expense |
| PUT | `/api/expenses?id={id}` | Update expense |
| DELETE | `/api/expenses?id={id}` | Delete expense |

**Create/Update body fields:**
```json
{
  "amount": 500.00,
  "category": "Food",
  "type": "expense",
  "date": "2024-03-15T10:30:00",
  "note": "Lunch"
}
```

**Valid categories:** `Food`, `Rent`, `Travel`, `Shopping`, `Entertainment`, `Healthcare`, `Education`, `Utilities`, `Salary`, `Investment`, `Other`  
**Valid types:** `income`, `expense`

### Budget

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| GET | `/api/budget` | — | Get current month budget + spending summary |
| POST | `/api/budget` | `{monthlyLimit}` | Set/update monthly budget |

### Analytics

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analytics` | Current month summary: income, expense, balance, savings rate, category breakdown |

### Forecast

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/forecast` | Predicted next-month expense based on trend analysis |

---

## Connecting to the Next.js Frontend

In your Next.js `.env.local`, point the API base URL to this server:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080
```

Then update your Next.js `fetch` calls from `/api/...` to `${process.env.NEXT_PUBLIC_API_URL}/api/...`.

Since auth uses HTTP-only cookies, add `credentials: 'include'` to all fetch requests:

```ts
const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/expenses`, {
  credentials: 'include',   // <-- required for cookie auth
});
```

---

## Project Structure

```
src/main/java/com/expense/backend/
├── config/
│   ├── MongoConfig.java          # Enables MongoDB auditing (@CreatedDate)
│   └── SecurityConfig.java       # Spring Security + CORS config
├── controller/
│   ├── AuthController.java
│   ├── ExpenseController.java
│   ├── BudgetController.java
│   ├── AnalyticsController.java
│   └── ForecastController.java
├── dto/
│   ├── AuthDto.java               # Register/Login request + response
│   ├── ExpenseDto.java            # Create/Update request + response
│   └── BudgetDto.java             # Set budget request + response
├── exception/
│   ├── GlobalExceptionHandler.java
│   ├── ResourceNotFoundException.java
│   ├── UnauthorizedException.java
│   └── BadRequestException.java
├── model/
│   ├── User.java
│   ├── Expense.java
│   └── Budget.java
├── repository/
│   ├── UserRepository.java
│   ├── ExpenseRepository.java
│   └── BudgetRepository.java
├── security/
│   ├── JwtUtil.java               # Token generation + validation
│   ├── JwtAuthFilter.java         # Cookie/header token extraction
│   └── UserPrincipal.java         # Authenticated user holder
└── service/
    ├── AuthService.java
    ├── ExpenseService.java
    ├── BudgetService.java
    ├── AnalyticsService.java
    └── ForecastService.java
```

---

## Notes

- Passwords are hashed with **BCrypt** (strength 10)
- JWT tokens expire after **30 days**
- MongoDB indexes are created automatically on startup
- In production, uncomment `cookie.setSecure(true)` in `AuthService.java` for HTTPS
