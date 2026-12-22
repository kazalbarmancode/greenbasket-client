<div align="center">

# 🥬 GreenBasket

### Smart Grocery Marketplace & Delivery System

A full-stack grocery marketplace connecting customers, grocery stores, and delivery operations through dedicated customer, store manager, and administrator dashboards.

<p>
  <img src="https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-blue?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Node.js- green?style=for-the-badge&logo=nodedotjs" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express-5-lightgrey?style=for-the-badge&logo=express" alt="Express" />
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?style=for-the-badge&logo=mongodb" alt="MongoDB" />
</p>
<p>
  <img src="https://img.shields.io/badge/Stripe-Payments-635BFF?style=for-the-badge&logo=stripe" alt="Stripe" />
  <img src="https://img.shields.io/badge/Google_Gemini-AI-8E75B2?style=for-the-badge&logo=googlegemini" alt="Google Gemini" />
  <img src="https://img.shields.io/badge/Authentication-Better_Auth-orange?style=for-the-badge" alt="Better Auth" />
</p>

**Project Status:** Core application features implemented · Production deployment pending

</div>

---

## 📌 Table of Contents

- [📖 About the Project](#-about-the-project)
- [🚀 Live Demo](#-live-demo)
- [📊 Project Overview](#-project-overview)
- [👥 User Roles](#-user-roles)
- [✨ Features](#-features)
- [🛠️ Technology Stack](#️-technology-stack)
- [📁 Project Structure](#-project-structure)
- [⚙️ Getting Started](#️-getting-started)
- [🔐 Environment Variables](#-environment-variables)
- [🔗 API Overview](#-api-overview)
- [🔒 Authentication & Authorization](#-authentication--authorization)
- [💳 Payment Workflow](#-payment-workflow)
- [🤖 AI Grocery Assistant](#-ai-grocery-assistant)
- [🛡️ Security & Data Handling](#️-security--data-handling)
- [☁️ Deployment](#️-deployment)
- [✅ Testing Checklist](#-testing-checklist)
- [📦 GitHub Repositories](#-github-repositories)
- [🔮 Future Improvements](#-future-improvements)
- [👨‍💻 Author](#-author)
- [📄 License](#-license)

---

## 📖 About the Project

**GreenBasket** is a full-stack grocery marketplace and delivery management platform. It connects customers with grocery stores and provides dedicated dashboards for customers, store managers, and administrators.

Customers can discover products, search and filter the catalogue, manage their cart, place orders, pay online or choose Cash on Delivery, and track their orders. Store managers can manage their assigned store, products, orders, and delivery operations. Administrators can manage the platform, users, stores, categories, products, orders, and payments.

The project also includes **role-aware AI Grocery Assistants** that provide useful, data-grounded assistance while respecting each role's access permissions.

---

## 🚀 Live Demo

| Resource | URL |
|---|---|
| 🌐 Live Application | `ADD_FRONTEND_LIVE_URL` |
| ⚙️ Backend API | `ADD_BACKEND_LIVE_URL` |
| 💻 Client Repository | `ADD_CLIENT_GITHUB_REPOSITORY_URL` |
| 🖥️ Server Repository | `ADD_SERVER_GITHUB_REPOSITORY_URL` |

> **Note:** Replace all placeholders with the actual deployed URLs and repository links before submission.

---

## 📊 Project Overview

| Item | Details |
|---|---|
| Project Name | GreenBasket |
| Project Type | Full-stack grocery marketplace and delivery system |
| Frontend | Next.js, React, TypeScript |
| Backend | Node.js, Express, TypeScript |
| Database | MongoDB |
| Authentication | Better Auth with JWT-based API authentication |
| Online Payment | Stripe |
| AI Integration | Google Gemini |
| Frontend Deployment Target | Vercel |
| Backend Deployment Target | Render |

---

## 👥 User Roles

GreenBasket supports three main user roles, each with dedicated permissions and dashboard functionality.

### 1. 🛒 Customer

Customers can:

- Register and log in using email and password.
- Sign in or register using Google.
- Browse available grocery products and stores.
- Search products and filter by category, price range, and stock availability.
- Sort products and navigate through paginated results.
- View product details.
- Add products to the shopping cart.
- Update product quantities and remove cart items.
- Place orders with delivery information.
- Pay using Stripe or choose Cash on Delivery (COD).
- View order history and order details.
- Track order progress.
- Cancel eligible orders.
- Manage profile information.
- Use the AI Grocery Assistant for product discovery and grocery-related questions.
- Apply to become a Store Manager and track the application status.

### 2. 🏪 Store Manager

Store Managers can:

- View their assigned store information.
- Access store-specific dashboard statistics.
- Create, update, and manage products belonging to their assigned store.
- Manage product availability and stock.
- View orders associated with their store.
- Update permitted order statuses.
- Manage delivery-related operations.
- View sales information and store performance.
- Manage their profile.
- Use a Store Manager AI Assistant for store-specific insights.

> Store Managers are restricted to their assigned store's data.

### 3. 🛡️ Administrator

Administrators can:

- View platform dashboard statistics and revenue information.
- Manage users and account status.
- Manage Store Manager access.
- Review Store Manager applications.
- Approve or reject applications and provide rejection reasons.
- Manage stores.
- Manage product categories.
- Manage products.
- Manage orders.
- Review payment and transaction information.
- Manage their profile.
- Use an Admin AI Assistant for platform-level summaries and insights.

---

## ✨ Features

### 🔐 Authentication & Authorization

- Email and password authentication.
- Google OAuth login and registration.
- Role-based access for Customer, Store Manager, and Administrator.
- Protected dashboard routes.
- JWT-based API authorization.
- Session persistence and authentication checks.
- Redirect users to their intended page after login.
- Store Manager access is granted through administrator approval.

### 🏪 Store Manager Application Workflow

1. A Customer submits a Store Manager application.
2. The application is saved with a pending status.
3. The Administrator reviews the application.
4. The Administrator approves or rejects it.
5. A rejection reason can be provided.
6. On approval, the user's role is updated and a store is created or assigned according to the backend workflow.
7. The applicant can view the application status.

### 🥦 Product Catalogue

- Dynamic product listing.
- Product search.
- Category filtering.
- Minimum and maximum price filtering.
- In-stock filtering.
- Sorting options.
- Pagination.
- Product details.
- Featured products.
- Discount and special-offer products.
- Active/inactive product management.
- Stock-aware purchasing validation.

### 🛒 Shopping Cart & Checkout

- Add products to cart.
- Increase or decrease quantities.
- Remove products from cart.
- Display item subtotal, discounts, and totals.
- Validate requested quantities against available stock.
- Prevent checkout when cart items are unavailable or exceed stock.
- Collect delivery information during checkout.
- Create customer orders.
- Clear the cart after successful order processing.

### 📦 Orders & Delivery

- Customer order history.
- Individual order details.
- Order status tracking.
- Eligible order cancellation.
- Store Manager order management.
- Store-specific order access.
- Delivery management.
- Administrator order management.

### 💳 Payments

- Stripe online payment integration.
- Cash on Delivery (COD).
- Payment success, failure, and cancellation handling.
- Stripe webhook integration.
- Transaction and payment status tracking.
- Duplicate payment/webhook protection.
- Stock and cart updates as part of the order/payment workflow.

### 📈 Role-Based Dashboards

Dedicated dashboards are available for:

- **Customers**
- **Store Managers**
- **Administrators**

The dashboards provide role-specific navigation, relevant statistics, and management tools.

### 🤖 AI Grocery Assistant

GreenBasket includes AI assistance powered by **Google Gemini**.

- Customer assistant helps with grocery-related questions and product discovery.
- Admin assistant provides platform-level summaries using permitted aggregate data.
- Store Manager assistant provides insights limited to the manager's assigned store.
- AI endpoints are protected by authentication and role-based authorization.
- The assistants are designed to avoid exposing private customer information or data outside the user's permissions.

### 🎨 User Interface & Experience

- Responsive layouts for desktop, tablet, and mobile devices.
- Role-based dashboard sidebar and mobile navigation.
- Product cards and interactive page sections.
- Framer Motion animations and subtle hover interactions.
- Loading, error, empty, and not-found states.
- Reusable UI components.
- Toast notifications for user feedback.

---

## 🛠️ Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| Next.js 16 | React framework |
| React 19 | UI library |
| TypeScript | Type-safe development |
| Tailwind CSS | Styling |
| shadcn/ui & Base UI | UI components |
| Lucide React | Icons |
| Framer Motion | Animations |
| Better Auth Client | Authentication client |
| React Hot Toast | Notifications |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express 5 | Backend framework |
| TypeScript | Type-safe development |
| MongoDB Native Driver | Database access |
| Better Auth | Authentication |
| Zod | Data validation |
| Stripe | Online payments |
| Google Gemini SDK (`@google/genai`) | AI integration |

### Services & Tools

- MongoDB database
- Google OAuth
- Stripe payments and webhooks
- Google Gemini API
- Git and GitHub
- Vercel (frontend deployment target)
- Render (backend deployment target)

> Check the respective `package.json` files for the exact installed package versions.

---

## 📁 Project Structure

The project is maintained in separate client and server repositories.

### Client

```text
greenbasket-client/
├── public/
├── src/
│   ├── app/
│   │   ├── dashboard/
│   │   │   ├── admin/
│   │   │   ├── customer/
│   │   │   └── store-manager/
│   │   ├── shop/
│   │   ├── ai-assistant/
│   │   ├── cart/
│   │   ├── login/
│   │   └── ...
│   ├── components/
│   ├── lib/
│   ├── providers/
│   ├── types/
│   └── ...
├── package.json
└── README.md
```

### Server

```text
greenbasket-server/
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── types/
│   ├── utils/
│   ├── app.ts
│   └── server.ts
├── package.json
└── README.md
```

> The exact folder and file names may vary slightly as the project evolves. Refer to the source repositories for the current implementation.

---

## ⚙️ Getting Started

### Prerequisites

Install the following before running the project:

- Node.js (use a version supported by the installed dependencies).
- npm.
- MongoDB database (local MongoDB or MongoDB Atlas).
- Google OAuth credentials if Google login is enabled.
- Stripe account and API keys for online payments.
- Google Gemini API key for AI features.

### 1. Clone the repositories

```bash
git clone ADD_CLIENT_GITHUB_REPOSITORY_URL
git clone ADD_SERVER_GITHUB_REPOSITORY_URL
```

Alternatively, download the client and server projects separately from their GitHub repositories.

### 2. Install backend dependencies

Open a terminal in the server project:

```bash
cd greenbasket-server
npm install
```

Create a `.env` file in the server root and configure the required environment variables. See [Environment Variables](#-environment-variables).

Start the backend development server using the script defined in `package.json`. For example:

```bash
npm run dev
```

The local backend is expected to run at:

```text
http://localhost:5000
```

### 3. Install frontend dependencies

Open another terminal in the client project:

```bash
cd greenbasket-client
npm install
```

Create the frontend `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open the application:

```text
http://localhost:3000
```

> Use the actual scripts listed in each repository's `package.json`. Script names can differ between project configurations.

---

## 🔐 Environment Variables

> **Important:** Never commit real secrets, access tokens, database credentials, or private API keys to GitHub.

### Backend `.env`

The following are the environment variable names used or expected by the backend configuration. Confirm the exact required set against the current server source before deployment.

```env
PORT=5000
NODE_ENV=development

CLIENT_URL=http://localhost:3000

MONGODB_URI=YOUR_MONGODB_CONNECTION_STRING
DB_NAME=greenbasket

BETTER_AUTH_SECRET=YOUR_STRONG_BETTER_AUTH_SECRET
BETTER_AUTH_URL=http://localhost:5000

GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET=YOUR_GOOGLE_CLIENT_SECRET

STRIPE_SECRET_KEY=YOUR_STRIPE_SECRET_KEY
STRIPE_WEBHOOK_SECRET=YOUR_STRIPE_WEBHOOK_SECRET

GEMINI_API_KEY=YOUR_GEMINI_API_KEY
GEMINI_MODEL=YOUR_CONFIGURED_GEMINI_MODEL
```

### Frontend `.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### Important Configuration Notes

- `NEXT_PUBLIC_API_URL` should contain the backend origin, not an additional `/api` suffix, when the frontend constructs API paths such as `/api/products`.
- `BETTER_AUTH_URL` should point to the backend origin where Better Auth is mounted.
- `CLIENT_URL` should match the frontend origin allowed by the backend.
- Configure Google OAuth authorized origins and callback URLs for both local development and production.
- Configure the Stripe webhook endpoint using the deployed backend URL.
- Use production credentials and HTTPS URLs in production.
- Keep `.env` and `.env.local` out of version control.

---

## 🔗 API Overview

The backend exposes REST API routes for the application's main resources.

| Area | Example Route | Purpose |
|---|---|---|
| Authentication | `/api/auth/*` | Better Auth authentication endpoints |
| Users | `/api/users` | User-related operations |
| Products | `/api/products` | Product catalogue and management |
| Categories | `/api/categories` | Category operations |
| Stores | `/api/stores` | Store operations |
| Cart | `/api/cart` | Customer cart operations |
| Orders | `/api/orders` | Order creation and management |
| Store Manager Applications | `/api/store-manager-applications` | Submit and review applications |
| Customer AI | `/api/ai/chat` | Customer AI assistant |
| Admin AI | `/api/admin/ai/chat` | Administrator AI assistant |
| Store Manager AI | `/api/store-manager/ai/chat` | Store Manager AI assistant |

> This is a high-level route overview, not a complete API specification. Check the server's route files and controllers for supported HTTP methods, request bodies, response formats, and authorization requirements.

---

## 🔒 Authentication & Authorization

- Better Auth handles the authentication flow.
- Google OAuth is configured through Google credentials.
- Protected API requests use the application's JWT authorization flow.
- Backend middleware validates authentication and role permissions.
- Administrator-only operations are restricted to administrators.
- Store Manager operations are restricted to the authenticated manager's assigned store.
- Customer operations are restricted to the authenticated customer where applicable.
- A user cannot become a Store Manager simply by selecting a role during registration; administrator approval is required.

---

## 💳 Payment Workflow

GreenBasket supports two payment methods.

### Stripe

1. The customer proceeds to checkout.
2. The backend validates the cart and order information.
3. The payment process is initiated through Stripe.
4. The customer completes or cancels the payment.
5. The backend handles the payment result and webhook events.
6. Payment and order records are updated according to the verified payment result.

### Cash on Delivery (COD)

1. The customer selects COD at checkout.
2. The backend validates the order.
3. The order is created with the appropriate payment method and status.
4. The customer can follow the order through the dashboard.

> Payment status and order status are separate concepts and should be updated according to the backend's business rules.

---

## 🤖 AI Grocery Assistant

The AI feature uses Google's **Gemini API**.

The assistants are designed around role-specific access:

| Role | AI Assistant Capability |
|---|---|
| Customer | Grocery questions and product discovery |
| Administrator | Permitted platform-level aggregate information |
| Store Manager | Information about the manager's assigned store |

AI responses should not be treated as a replacement for server-side validation. Product availability, stock, prices, order permissions, and payment outcomes must always be verified by the backend.

---

## 🛡️ Security & Data Handling

The project includes the following security-oriented practices:

- Environment variables for secrets and credentials.
- Authentication middleware for protected endpoints.
- Role-based authorization.
- Store-level data isolation for Store Managers.
- Server-side validation of cart quantities and stock.
- Server-side order and payment verification.
- Stripe webhook handling and duplicate-event protection.
- Restricted AI data access based on user role.

Before production release, verify CORS settings, trusted origins, HTTPS, webhook signatures, database access permissions, and production secrets.

---

## ☁️ Deployment

### Frontend — Vercel

1. Import the client repository into Vercel.
2. Configure the frontend environment variable:
   - `NEXT_PUBLIC_API_URL` = deployed backend URL.
3. Confirm the correct build settings.
4. Deploy the application.
5. Test direct navigation and page refresh on nested routes.

### Backend — Render

1. Create a Web Service using the server repository.
2. Configure the build and start commands from the server `package.json`.
3. Add backend environment variables in the Render dashboard.
4. Configure MongoDB network access for the deployed backend.
5. Update `CLIENT_URL` and Better Auth trusted origins.
6. Configure the production Google OAuth callback URL.
7. Configure the Stripe webhook endpoint and secret.
8. Deploy and verify the API health/startup logs.

### After Deployment

- Update the frontend API URL.
- Verify CORS and authentication redirects.
- Test Google login with production OAuth settings.
- Test Stripe payments and webhook delivery.
- Test customer, manager, and admin permissions.
- Confirm that no secret values are exposed in frontend code or public repositories.

---

## ✅ Testing Checklist

Before final submission, verify the following in the deployed application:

- [ ] Customer registration and login.
- [ ] Google login and registration.
- [ ] Role-based dashboard access.
- [ ] Product search, filters, sorting, and pagination.
- [ ] Product details and add-to-cart functionality.
- [ ] Cart quantity and stock validation.
- [ ] Checkout and delivery information.
- [ ] Stripe success, failure, and cancellation flows.
- [ ] Cash on Delivery order creation.
- [ ] Customer order history, details, tracking, and cancellation.
- [ ] Store Manager application submission.
- [ ] Admin application approval and rejection.
- [ ] Store Manager product and order management.
- [ ] Store-level data isolation.
- [ ] Admin user, store, category, product, order, and payment management.
- [ ] Customer, Admin, and Store Manager AI assistants.
- [ ] Responsive layout on desktop, tablet, and mobile.
- [ ] Loading, error, empty, and not-found states.
- [ ] Direct URL access and browser refresh on dashboard pages.
- [ ] No unexpected console errors or failed network requests.

---

## 📦 GitHub Repositories

Add the actual repository URLs:

- **Frontend:** `ADD_CLIENT_GITHUB_REPOSITORY_URL`
- **Backend:** `ADD_SERVER_GITHUB_REPOSITORY_URL`

The project development history includes separate client and server repositories with descriptive commits.

---

## 🔮 Future Improvements

Potential future enhancements include:

- Automated test coverage for critical API and checkout workflows.
- More detailed analytics and reporting.
- Product reviews and ratings.
- Improved inventory notifications.
- Enhanced delivery assignment and tracking.
- Additional accessibility improvements.
- More extensive production monitoring and logging.

---

## 👨‍💻 Author

<div align="center">

### Kazal Barman

**Junior Full Stack Developer**

[![GitHub](https://img.shields.io/badge/GitHub-kazalbarmancode-181717?style=for-the-badge&logo=github)](https://github.com/kazalbarmancode)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-kazal--barman11-0A66C2?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/kazal-barman11/)
[![Portfolio](https://img.shields.io/badge/Portfolio-Visit-0A7F5A?style=for-the-badge&logo=vercel)](https://portfolio-kazal.vercel.app/)

</div>

---

## 📄 License

Add the license information applicable to this project before publishing or distributing it.

---

<div align="center">

**Built with dedication for a smarter grocery shopping experience.** 🥬

</div>
