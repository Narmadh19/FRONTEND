# CrimeVision-OS — Frontend

**CrimeVision-OS: AI-Powered Crime Investigation and Case Management System**

CrimeVision-OS is a web-based platform designed to assist law enforcement agencies in managing criminal investigations efficiently. It enables officers to record, monitor, analyze, and securely access crime-related information while supporting predictive analytics and role-based access control. The system aims to improve investigation workflows, maintain secure data access, and assist in decision-making.

This repository contains the **frontend application** (React-based UI) for CrimeVision-OS.

---

## Main Features

- Crime report management (Create, Read, Update, Delete) via the backend REST API
- Officer-based role and access control
- Case linking for related crime investigations
- Predictive crime risk analysis dashboard
- Secure access request and approval workflow
- Access logging / audit trail views
- Crime statistics dashboard
- Responsive, React-based user interface

## Tech Stack

- **Library:** React.js
- **Languages:** JavaScript, HTML, CSS
- **Deployment:** Zoho Catalyst Slate

---

## Prerequisites

- Node.js (LTS recommended) and npm
- The [CrimeVision-OS Backend](https://github.com/Narmadh19/Backend) running locally or deployed, since this app consumes its REST API

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Narmadh19/FRONTEND.git
cd FRONTEND
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure the backend API URL

Create a `.env` file in the project root pointing to your backend instance:

```
REACT_APP_API_BASE_URL=http://localhost:1010
```

(Replace with your deployed backend URL, e.g. the Zoho Catalyst AppSail endpoint, when not running locally.)

### 4. Run the app in development mode

```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser. The page reloads automatically as you make changes.

### 5. Build for production

```bash
npm run build
```

This bundles the app into the `build/` folder, optimized and minified for deployment.

---

## Backend Connection

This frontend communicates with the CrimeVision-OS backend REST API for crime records, officer data, predictive analytics, and access control. Make sure the backend is running and reachable, and that its CORS configuration includes this app's origin:

```
http://localhost:5173
http://localhost:3000
https://frontend-ynudovez.onslate.in
```

## Related Repository

- Backend: [Narmadh19/Backend](https://github.com/Narmadh19/Backend)

---

## Deployment

The frontend is deployed on **Zoho Catalyst Slate**, connecting to the backend deployed on **Zoho Catalyst AppSail**, with data stored in **Neon PostgreSQL**.
