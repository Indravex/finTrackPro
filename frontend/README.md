# FinTrack Pro

Enterprise Finance Tracking & Corporate Ledger Management web application built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, and **Axios**, integrated with a **Java Spring Boot** REST API and **MySQL** database using **JWT Authentication**.

---

## Key Features

- **JWT Authentication & Protected Routes**
  - User registration (`ADMIN` / `USER`), sign-in, and stateless logout.
  - Automatic `Authorization: Bearer <token>` injection via centralized Axios interceptors.
  - Session expiration handling (`401` auto-redirect to `/login`), validation error extraction (`400`), permission handling (`403`), server error reporting (`500`), and deduplicated toast notifications.
- **Executive Dashboard**
  - Real-time financial summary cards: **Total Balance**, **Today's Credit**, **Today's Debit**, and **Accounts Overview**.
  - Corporate bank account cards with quick statement inspection and recent transaction activity table.
- **Company Management**
  - List active companies, view detailed company metadata, register new companies (`SAVING`, `CURRENT`, `OVERDRAFT`), update company names, and soft-deactivate entities.
  - Multi-company workspace filter in the sidebar and dashboard.
- **Bank Account Management**
  - View accounts in Cards or Table layout, create new accounts, update account details, inspect account statements, and soft-deactivate accounts.
- **Transaction Recording**
  - Record `CREDIT` and `DEBIT` transactions with validated `amount`, `paymentAmount`, party (`paidTo`), category, date, and remarks.
  - Automatically refreshes account balances and dashboard metrics after recording a transaction.
- **Financial Reports & Settings**
  - Income vs. Expense analytics charts (`Recharts`), CSV export, printable vouchers/statements, and user session details.

---

## Tech Stack

### Frontend
- **React 18** + **TypeScript** + **Vite 5**
- **Tailwind CSS 3**
- **React Router DOM v6**
- **Axios** (centralized HTTP client & interceptors)
- **Zustand** (application state management)
- **React Hook Form** + **Zod** (schema-based form validation)
- **Recharts** (financial analytics charts)
- **Lucide React** (icons)

### Backend (Integrated API)
- **Java 21** + **Spring Boot 4.1.1**
- **Spring Security** + **JWT (`jjwt`)**
- **Spring Data JPA / Hibernate**
- **MySQL 8**

---

## Project Structure

```text
src/
├── api/
│   ├── axiosInstance.ts        # Centralized Axios instance, auth header, error handling
│   ├── authApi.ts              # /api/auth/* endpoints
│   ├── companyApi.ts           # /api/companies/* endpoints
│   ├── accountApi.ts           # /api/accounts/* endpoints
│   ├── transactionApi.ts       # /api/v1/transactions endpoints
│   └── dashboardApi.ts         # /api/dashboard endpoint
├── components/
│   ├── auth/
│   │   └── ProtectedRoute.tsx  # Route guard redirecting unauthenticated users to /login
│   ├── common/                 # Reusable Modal, Dropdown, FormComponents, PageHeader
│   ├── dashboard/              # SummaryCard, BankAccountCard
│   ├── layout/                 # AppLayout, Navbar, Sidebar
│   ├── modals/                 # CompanyModal, BankAccountModal, TransactionModal, etc.
│   └── transactions/           # TransactionTable
├── constants/
│   └── categories.ts           # Default income/expense category options
├── context/
│   ├── AuthContext.tsx         # Auth state, login, register, logout
│   └── ToastContext.tsx        # Toast notifications & deduplication
├── hooks/
│   └── useAuth.ts              # AuthContext hook
├── pages/
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── DashboardPage.tsx
│   ├── CompaniesPage.tsx
│   ├── BankAccountsPage.tsx
│   ├── TransactionsPage.tsx
│   ├── CategoriesPage.tsx
│   ├── ReportsPage.tsx
│   └── SettingsPage.tsx
├── services/                   # Domain mappers & service wrappers over API modules
│   ├── authService.ts
│   ├── companyService.ts
│   ├── accountService.ts
│   ├── transactionService.ts
│   └── dashboardService.ts
├── store/
│   └── useFinanceStore.ts      # Zustand store synced with backend APIs
├── types/
│   ├── api.ts                  # Exact Spring Boot request/response DTO types
│   └── index.ts                # Frontend domain models
├── utils/
│   └── formatters.ts           # INR (₹) en-IN currency, date, and initials helpers
├── App.tsx
├── index.css
├── main.tsx
└── vite-env.d.ts
```

---

## Environment Variables

Create a `.env` file in the frontend project root (see `.env.example`):

```env
VITE_API_BASE_URL=http://localhost:8080
```

In development mode (`npm run dev`), Vite runs on **`http://localhost:3000`** and proxies `/api/*` requests to `VITE_API_BASE_URL` (`http://localhost:8080`) via `vite.config.ts`.

---

## Getting Started

### Prerequisites

- **Node.js** (v18+ recommended; tested on v22) & **npm**
- **Java 21 (JDK 21)**
- **MySQL** running on `localhost:3306`

### 1. Start the Backend

Configure MySQL credentials if needed in `backend/finTrackPro-main/src/main/resources/application.properties` (defaults to `jdbc:mysql://localhost:3306/fintrackpro?createDatabaseIfNotExist=true` on port `8080`), then run:

```bash
cd backend/finTrackPro-main
JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64 ./mvnw spring-boot:run
```

*(If `mvnw` lacks execute permission, run `bash ./mvnw spring-boot:run`.)*

### 2. Start the Frontend

```bash
cd "frontend/finTrack Pro"
npm install
npm run dev
```

Open **`http://localhost:3000`** in your browser.

### 3. Production Build

```bash
npm run build
```

Runs TypeScript type-checking (`tsc -b`) and bundles the production assets into `dist/` (`vite build`).

---

## Integrated Backend API Endpoints (5 Controllers, 14 APIs)

### Authentication (`/api/auth`) — *Public*
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register a new user (`ADMIN` or `USER`) |
| `POST` | `/api/auth/login` | Authenticate user and receive JWT `token` + `user` |
| `POST` | `/api/auth/logout` | Stateless logout acknowledgement |

### Companies (`/api/companies`) — *Bearer JWT*
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/companies` | List all active companies |
| `GET` | `/api/companies/{id}` | Get company details by ID |
| `POST` | `/api/companies/create` | Create a new company (`companyName`, `accountType`, `contactPerson`, `email`) |
| `PUT` | `/api/companies/update/{id}` | Update active company name |
| `DELETE` | `/api/companies/deactivate/{id}` | Soft-deactivate a company |

### Accounts (`/api/accounts`) — *Bearer JWT*
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/accounts?companyId={id}` | List accounts for a company |
| `POST` | `/api/accounts` | Create an account (`companyId`, `accountName`, `accountType`, `openingBalance`) |
| `PUT` | `/api/accounts/{id}` | Update an existing account |
| `DELETE` | `/api/accounts/{id}` | Soft-deactivate an account |

### Transactions (`/api/v1/transactions`) — *Bearer JWT*
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/v1/transactions` | Record a `CREDIT` or `DEBIT` transaction and update account balance |

### Dashboard (`/api/dashboard`) — *Bearer JWT*
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/dashboard` | Retrieve `totalBalance`, `todayCredit`, `todayDebit`, `accounts`, and `recentTransactions` (optional `?companyId=`) |

---

## Backend Integration Notes

- **Dev Proxy for CORS**: `SecurityConfig` on the backend does not enable `.cors(...)` and `CorsConfig` targets `http://localhost:3000`. Running Vite on port `3000` with `/api` proxied to `http://localhost:8080` avoids browser CORS preflight rejections during development.
- **Company Serialization Safeguard**: `Company` (`@OneToMany`) and `Account` (`@ManyToOne`) on the backend lack `@JsonIgnore` / `@JsonManagedReference`, which can trigger Jackson nesting-depth truncation once a company has accounts. `src/api/companyApi.ts` includes a fallback parser to recover top-level company metadata cleanly.
- **Transaction Scope**: The backend currently exposes `POST /api/v1/transactions` for creating transactions and `GET /api/dashboard` for up to 10 recent transactions (no full transaction list, update, or delete endpoints are exposed yet).
