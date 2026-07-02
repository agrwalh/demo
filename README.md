# Department Expense Approval System

A finance-domain mini project where employees submit expense claims and the finance manager reviews, approves, rejects, and monitors department-wise monthly budget usage.

## Tech Stack

- Backend: Java 17, Spring Boot, Spring Web, Spring Data JPA, Validation
- Database: MySQL
- Frontend: ReactJS + Vite
- Test DB: H2 for backend tests

## Implemented SRS Features

- Expense claim submission with default `PENDING` status
- Claim listing and filtering by department, month/year, status, category, and search text
- Claim approval and rejection with review remarks
- Separate Employee and Finance Manager portal flow without login, because authentication is out of scope
- Department monthly budget management
- Duplicate budget prevention for same department/month/year
- Budget control before approval
- Rejected claims do not affect budget usage
- Monthly finance summary with approved, pending, remaining budget, and claim counts
- Basic validation and error handling
- Frontend and backend integration

## Realistic Enhancements Added

- Claim reference number like `EXP-202606-0001`
- Predefined department and category dropdowns
- Month dropdowns with readable month names instead of numeric input
- Dashboard cards
- Status color badges
- Budget utilization percentage with progress bar
- Approval blocked if budget is not configured
- Rejection remark is mandatory
- Finance Manager can edit/update existing budgets
- Delete confirmation and empty-state messages in frontend
- Latest-first claim listing
- Audit fields: `createdAt`, `updatedAt`, `reviewedAt`

## Database Setup

Create MySQL database:

```sql
CREATE DATABASE department_expense_db;
```

Update credentials in:

```text
src/main/resources/application.properties
```

Default configuration:

```properties
spring.datasource.url=${DB_URL:jdbc:mysql://localhost:3306/department_expense_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=Asia/Kolkata&allowPublicKeyRetrieval=true}
spring.datasource.username=${DB_USERNAME:root}
spring.datasource.password=${DB_PASSWORD:}
spring.jpa.hibernate.ddl-auto=update
```

Optional local environment variables:

```bash
export DB_USERNAME=root
export DB_PASSWORD=your_mysql_password
```

## Run Backend

```bash
./mvnw spring-boot:run
```

Backend URL:

```text
http://localhost:8080
```

## Run Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## Main API Endpoints

### Claims

```http
POST /api/claims
GET /api/claims
GET /api/claims/{id}
PUT /api/claims/{id}/approve
PUT /api/claims/{id}/reject
```

### Budgets

```http
POST /api/budgets
GET /api/budgets
PUT /api/budgets/{id}
DELETE /api/budgets/{id}
```

### Summary

```http
GET /api/summary?department=IT&month=6&year=2026
```

### Metadata for dropdowns

```http
GET /api/meta
```

## Project Flow

The SRS says authentication is not required, so the application uses a simple portal selector instead of login.

### Employee Portal

1. Employee selects the Employee portal.
2. Employee submits an expense claim.
3. Claim is saved with `PENDING` status.
4. Employee can view/track submitted claims and review remarks.
5. Employee cannot approve, reject, manage budgets, or view finance controls.

### Finance Manager Portal

1. Finance Manager selects the Finance Manager portal.
2. Finance Manager creates monthly budget for departments.
3. Finance Manager can update existing department budgets.
4. Finance Manager reviews pending claims.
5. While approving, backend checks department monthly budget.
6. If approval exceeds budget, approval is blocked.
7. Finance Manager can reject claims with mandatory remarks.
8. Monthly summary shows financial status of each department.

## Validation Rules

- Employee name is required
- Employee name must be between 2 and 100 characters
- Employee name can contain only alphabets and spaces
- Expense amount must be greater than zero
- Department is required
- Expense category is required
- Expense date is required
- Expense date cannot be in the future
- Description is required
- Description must be between 10 and 500 characters
- Budget amount must be greater than zero
- Month must be between 1 and 12
- Duplicate department budget for same month/year is blocked
- Budget cannot be reduced below already approved expenses
- Budget cannot be deleted if approved claims exist for that department/month
- Only pending claims can be approved or rejected
- Rejection remark is required
- Rejection remark must be between 5 and 500 characters

## Submission Notes

- Postman collection is included: `Department_Expense_Approval_System.postman_collection.json`
- AI usage log is included: `AI_USAGE_LOG.md`
- Add working application screenshots in a `screenshots/` folder before final portal submission if your portal requires image proof.

## Testing

Backend tests use H2 in-memory database:

```bash
./mvnw test
```

Frontend build:

```bash
cd frontend
npm run build
```