# Morya Security Services
### **Digital Security & Bandobast Service Platform**

An official digital service platform developed for:
**Morya Commando Force – Maharashtra Rajya** (मोरया कमांडो फोर्स – महाराष्ट्र राज्य)

---

## 📌 Verified Organization Details

- **Organization**: Morya Commando Force – Maharashtra Rajya
- **Founder**: Prof. Ajay Kadam (📞 `8766895605`)
- **In-charge**: Onkar Vidhate (📞 `9511296374`)
- **Headquarters**: Ropale, Tal. Pandharpur, Dist. Solapur, Maharashtra
- **Core Operations**:
  - Yatra Bandobast (यात्रा बंदोबस्त / वारी सुरक्षा)
  - Election Bandobast (निवडणूक बंदोबस्त)
  - VIP Bandobast (व्ही.आय.पी. सुरक्षा व बंदोबस्त)
  - Essential Services Security (अत्यावश्यक सेवा सुरक्षा)
  - Public Gathering & Event Security

---

## 🚀 Key Features

1. **Role-Based Architecture (Strict RBAC)**:
   - Only two roles: `USER` and `ADMIN`.
   - **No public admin registration**: Public registration always forces role `USER`. Any malicious client-sent role is stripped and ignored by the backend.
   - Dedicated Administrative Authorization route (`/admin/login`).
   - Single authorized Admin account seeded securely (`admin@moryasecurity.in`).
   - Users can strictly access only their own data.
   - No guard/staff/deployment modules.

2. **Full Requisition Lifecycle**:
   - Multi-section security request form with unique sequential IDs (`MCF-1001`, `MCF-1002`).
   - Request review & status transitions with server-side validation (`PENDING` → `UNDER_REVIEW` → `APPROVED` → `QUOTATION_SENT` → `PAYMENT_PENDING` → `PAID` → `CONFIRMED` → `COMPLETED`).
   - Itemized, dynamic Service Estimates (`MCF-E1001`) with automatic charge calculations (Security + Duration + Transportation + Additional + Tax - Discount).
   - User estimate acceptance or rejection with optional reason tracking.

3. **Secure Payment & Verification**:
   - Dedicated Payment Summary page before checkout.
   - Integrated with **Razorpay** and fallback **Demo Payment Mode**.
   - **Server-side HMAC-SHA256 signature verification** before confirming any booking.
   - Real-time booking confirmation letter and payment history ledger.

4. **Real Database-Backed Notifications**:
   - In-app notification bell with live unread badge and dropdown.
   - Automated event alerts for both Users and Admin on request submission, review, estimates, acceptance/rejections, payments, and confirmations.

5. **Request Activity Timeline**:
   - Chronological audit log recorded in MongoDB on every request event.
   - Displayed with visual status markers, dates, times, and bilingual descriptions.

6. **Bilingual Support (English & मराठी)**:
   - Complete toggle switch between English and Marathi (`मराठी`).
   - Professional Devanagari typography (`Noto Sans Devanagari`).

---

## 🛠️ Technology Stack

- **Frontend**:
  - React 19 + Vite
  - Tailwind CSS
  - React Router DOM
  - Axios
  - Lucide React Icons
  - i18next & react-i18next
- **Backend**:
  - Node.js & Express.js
  - MongoDB & Mongoose
  - JWT (JSON Web Tokens)
  - bcryptjs
  - Razorpay SDK
  - Morgan logging & Express Rate Limiter

---

## 📁 Project Structure

```
Morya Security Service/
├── client/                     # Frontend React Vite Application
│   ├── public/                 # Static assets & Morya favicon
│   ├── src/
│   │   ├── components/         # Navbar, Footer, NotificationBell, ProtectedRoute
│   │   ├── context/            # AuthContext, NotificationContext
│   │   ├── layouts/            # UserLayout, AdminLayout
│   │   ├── pages/
│   │   │   ├── public/         # Home, About, Services, HowItWorks, Gallery, Contact, Login, Register, AdminLogin
│   │   │   ├── user/           # UserDashboard, RequestForm, MyRequests, RequestDetails, MyEstimates, EstimateDetails, PaymentPage, PaymentSuccess, PaymentFailure, PaymentHistory, UserProfile, UserNotifications
│   │   │   └── admin/          # AdminDashboard, AdminRequests, AdminRequestDetails, AdminPayments, AdminServices, AdminUsers, AdminReports, AdminNotifications
│   │   ├── services/           # api.js (Axios client & endpoints)
│   │   ├── i18n.js             # English & Marathi translation dictionary
│   │   ├── App.jsx             # Main router
│   │   └── main.jsx
│   ├── package.json
│   └── tailwind.config.js
│
├── server/                     # Backend Express & MongoDB Application
│   ├── config/                 # db.js (MongoDB connection)
│   ├── models/                 # User, Service, SecurityRequest, ServiceEstimate, Payment, Notification, RequestActivity, Counter
│   ├── middleware/             # auth.js (JWT authenticateUser & adminOnly RBAC)
│   ├── routes/                 # authRoutes, userRoutes, serviceRoutes, requestRoutes, estimateRoutes, paymentRoutes, adminRoutes, notificationRoutes
│   ├── utils/                  # notify.js (Database notifications & activity logger)
│   ├── scripts/                # seed.js (Admin & Services seed), testE2E.js (End-to-end test suite)
│   ├── server.js               # Express application entrypoint
│   ├── .env                    # Environment secrets
│   └── package.json
│
└── README.md
```

---

## ⚙️ Environment Variables

### Backend (`server/.env`):
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/morya_security
JWT_SECRET=morya_security_jwt_secret_production_grade_key_2026_9876543210
RAZORPAY_KEY_ID=rzp_test_MoryaSecurityMockKey
RAZORPAY_KEY_SECRET=morya_test_secret_key_8766895605
ADMIN_EMAIL=admin@moryasecurity.in
ADMIN_MOBILE=8766895605
ADMIN_PASSWORD=MoryaAdmin@2026
ADMIN_NAME=Prof. Ajay Kadam (Founder)
```

---

## 🏃 Running the Application Locally

### 1. Database & Admin Setup
Ensure MongoDB is running locally on port `27017`.
Run the database seed script to create the single authorized Admin account, default verified services, and sequential counters:
```bash
cd server
npm install
npm run seed
```

### 2. Start the Backend Server
```bash
cd server
npm run dev   # or npm start
```
The server starts on `http://localhost:5000`.

### 3. Start the Frontend Client
```bash
cd client
npm install
npm run dev
```
The client starts on `http://localhost:5173`.

---

## 🔑 Administrative Credentials

- **Admin Login Route**: `http://localhost:5173/admin/login`
- **Identifier**: `admin@moryasecurity.in` (or `8766895605`)
- **Password**: `MoryaAdmin@2026`

---

## 🧪 Automated End-to-End Test Suite

Run the automated test verifying registration, request creation, admin approval, service estimate calculation, acceptance, payment verification, and request timeline:
```bash
cd server
node scripts/testE2E.js
```

---

## ⚖️ License & Ownership

Developed for **Morya Commando Force – Maharashtra Rajya** (Ropale, Pandharpur, Solapur). All rights reserved.
