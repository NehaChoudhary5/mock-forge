# 🚀 MockForge

> ⚡ Instant OpenAPI Mock Server + Realtime API Dashboard

MockForge turns any OpenAPI 3.0 spec into a working mock backend instantly — with realtime logs, dynamic routing, and a
built‑in API testing dashboard.

---

## 📊 Badges

![Node](https://img.shields.io/badge/Node.js-18+-green)
![React](https://img.shields.io/badge/React-Frontend-blue)
![Fastify](https://img.shields.io/badge/Fastify-Backend-black)
![License](https://img.shields.io/badge/License-MIT-yellow)

---

## 🎯 Features

- 📄 Import OpenAPI 3.0 specs
- ⚡ Auto‑generate mock APIs instantly
- 🔁 Dynamic route matching (`/accounts/{accountId}`)
- 🧠 Rule‑based responses (conditional mocking)
- 📡 Realtime request logs via WebSocket
- 🧪 Test APIs directly from UI
- 🗂 SQLite‑based logging
- ⚙️ Edge case simulation (latency, failures)

---

## 🖼️ Overview

**OpenAPI Spec → MockForge → Working Mock APIs + Dashboard + Logs**

---

## 🏗️ Project Structure

```
├── apps/ 
│   ├── server/      # Fastify mock backend
│   └── dashboard/   # React UI Code

```

---

## 🚀 Getting Started

### 1. Install dependencies

- Install Node.js (v18+)
- Run:
  ```bash
  npm install

### 2. Start backend server

- Run:
  ```bash
  cd apps/server
  npm run dev

### 3. Start frontend dashboard

- Run:
  ```bash
  cd apps/dashboard
  npm run dev

UI runs at: http://localhost:5173


---

## 📥 How to Use

### Step 1 — Import OpenAPI Spec

Paste your OpenAPI JSON in the dashboard:

```json
{
  "paths": {
    "/accounts/{accountId}": {
      "get": {}
    }
  }
}
```

Click Generate Mocks.

### Step 2 — Test APIs

- Call endpoints like:

- GET /accounts/123

- PUT /accounts/123

- GET /accounts?customerId=1

### Step 3 — View Logs

All requests are shown in realtime:

- HTTP Method
- Path
- Status Code
- Latency
- Response Body

---

### Example Rule‑Based Mock

```markdown
## 🧠 Example Rule‑Based Mock

```js
if (accountId === "123") {
  return {
    accountId: "123",
    accountName: "VIP ACCOUNT",
    balance: 999999
  };
}
```

---

## ⚙️ Tech Stack

- Fastify (Node.js backend)
- React (dashboard UI)
- WebSocket (realtime logs)
- SQLite (log storage)
- TypeScript

---

## 🔥 Roadmap

- AI‑generated mock data
- JWT/Auth simulation
- Request replay system

---

## 💡 Why MockForge?

Stop writing mock APIs manually.  
Just paste OpenAPI → Get a working backend instantly.

---

## 🌟 Next Level Upgrade

If you want to take MockForge to the next level, here’s what we can add:

- 🌐 **Landing page (Vercel‑style)** — polished marketing site for showcasing features
- 📦 **npm package version** — distribute MockForge as a CLI tool for developers  



