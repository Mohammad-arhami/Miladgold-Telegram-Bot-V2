
# 🪙 Milad Gold Telegram Bot V2

<p align="center">
  <strong>A Modular Telegram Bot for Gold Trading Limit Management</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Version-2.0.0-gold?style=for-the-badge" alt="Version">
  <img src="https://img.shields.io/badge/Node.js-Required-green?style=for-the-badge&logo=node.js" alt="Node.js">
  <img src="https://img.shields.io/badge/Database-SQLite-blue?style=for-the-badge&logo=sqlite" alt="SQLite">
  <img src="https://img.shields.io/badge/Telegram-Telegraf-26A5E4?style=for-the-badge&logo=telegram" alt="Telegram">
</p>

<p align="center">
  <a href="#-overview">Overview</a> •
  <a href="#-features">Features</a> •
  <a href="#-architecture">Architecture</a> •
  <a href="#-installation">Installation</a> •
  <a href="#-security">Security</a>
</p>

---

## 📌 Overview

**Milad Gold Telegram Bot V2** is a modular Telegram bot designed to manage gold trading limit purchase requests, payment receipt submissions, and administrative approval workflows.

The application provides a structured environment where customers can select trading limit plans, submit payment receipts, and track their account information, while authorized administrators can review requests and manage the workflow through role-based panels.

Version 2 introduces a more organized architecture, SQLite database integration, separated application layers, and a notification system designed for reliable message delivery.

## ✨ Features

### 👤 Customer Features

- Interactive inline main menu.
- View available trading limit plans.
- Submit requests to purchase additional trading volume.
- Display payment instructions and bank card information.
- Submit payment receipts as images.
- View account information and trading volume.
- Contact customer support.
- Cancel an active request when permitted.
- Receive request status notifications.

### 👑 Administration Features

- Role-based administrative access.
- Owner, Finance, and Support roles.
- Review pending customer requests.
- View request details and submitted receipts.
- Approve or reject requests.
- Send rejection reasons to customers.
- Manage administrative accounts and permissions.
- Maintain administrative action records.

### ⚙️ Technical Features

- Modular and layered application architecture.
- SQLite database integration.
- Database migrations.
- Repository pattern for database operations.
- Transaction-controlled request processing.
- Audit logging.
- Notification outbox and background worker.
- Error handling middleware.
- Rate-limiting middleware.
- Environment-based configuration.
- Optional SOCKS proxy support.

## 🧰 Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| JavaScript | Application development |
| Telegraf | Telegram Bot API framework |
| SQLite | Persistent database |
| better-sqlite3 | SQLite integration |
| dotenv | Environment configuration |
| socks-proxy-agent | Optional proxy support |

## 🏗️ Architecture

The project follows a modular architecture to keep responsibilities separated and make future development easier.

```text
Miladgold-Telegram-Bot-V2/
│
├── database/
│   └── miladgold.sqlite
│
├── src/
│   │
│   ├── bot/
│   │   ├── handlers/
│   │   │   ├── admin/
│   │   │   └── user/
│   │   │
│   │   ├── keyboards/
│   │   ├── middlewares/
│   │   └── index.js
│   │
│   ├── config/
│   │   └── index.js
│   │
│   ├── database/
│   │   ├── migrations/
│   │   ├── repositories/
│   │   ├── seeds/
│   │   ├── bootstrap-owner.js
│   │   ├── connection.js
│   │   ├── migrate.js
│   │   └── seed.js
│   │
│   ├── jobs/
│   │   └── notification.worker.js
│   │
│   ├── services/
│   │
│   └── index.js
│
├── .env.example
├── .gitignore
├── package.json
└── package-lock.json
```

### Architecture Layers

| Layer | Responsibility |
|---|---|
| Bot | Telegram bot initialization and routing |
| Handlers | Processing Telegram commands and callbacks |
| Keyboards | Creating inline keyboards |
| Middlewares | Authentication, authorization, and error handling |
| Services | Application business logic |
| Repositories | Database queries and transactions |
| Migrations | Database schema management |
| Jobs | Background notification processing |
| Config | Application configuration |

## 🔄 Customer Request Workflow

1. A customer starts the bot.
2. The bot displays the available trading limit plans.
3. The customer selects a plan.
4. The bot creates a purchase request.
5. Payment instructions are displayed.
6. The customer transfers the payment and submits a receipt image.
7. Authorized administrators receive the request for review.
8. An administrator reviews the receipt and approves or rejects the request.
9. The customer receives the result.

> **Important:** Payment verification is an administrative process. The bot does not automatically verify bank transfers.

## 🚀 Installation

### Requirements

- Node.js
- npm
- A Telegram Bot Token from [@BotFather](https://t.me/BotFather)

### 1. Clone the Repository

```bash
git clone https://github.com/Mohammad-arhami/Miladgold-Telegram-Bot-V2.git
cd Miladgold-Telegram-Bot-V2
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create your local `.env` file using the example:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Open `.env` and configure the required values according to `.env.example`.

Never publish your real bot token or private configuration.

### 4. Initialize the Database

```bash
npm run migrate
```

This command applies database migrations and initializes the database schema.

### 5. Start the Bot

```bash
npm start
```

The bot should now initialize and connect to its SQLite database.

## 🔐 Security

Security and data integrity are important parts of this project.

- Sensitive environment variables are excluded from Git.
- The SQLite database and temporary database files are excluded from Git.
- Administrative access is controlled through role-based authorization.
- Request processing uses database transactions.
- Administrative actions are recorded for auditing.
- Middleware is used for error handling and rate limiting.

> **Never commit `.env`, private tokens, production databases, or sensitive customer information.**

## 🗺️ Roadmap

Future development will focus on improving the existing foundation.

- [ ] VPS deployment.
- [ ] Continuous bot operation using PM2.
- [ ] Enhanced customer interface.
- [ ] Improved administrative dashboard.
- [ ] Additional financial management features.
- [ ] More detailed reports and analytics.
- [ ] Expanded notification capabilities.
- [ ] Additional automated tests.
- [ ] Further database and performance improvements.

## 📦 Version Information

**Current Version:** `V2.0.0`

Version 2 is the new modular foundation of Milad Gold Telegram Bot, built to support future improvements and additional functionality.

---

# 🇮🇷 معرفی فارسی پروژه

## ربات تلگرام میلاد گلد – نسخه دوم

ربات تلگرام میلاد گلد با هدف مدیریت درخواست‌های افزایش حجم معاملاتی طلا، دریافت رسید پرداخت و مدیریت فرآیند بررسی درخواست‌ها توسعه داده شده است.

نسخه دوم با معماری ماژولار، پایگاه داده SQLite و تفکیک بخش‌های مختلف برنامه طراحی شده تا توسعه و نگهداری پروژه در آینده ساده‌تر و اصولی‌تر باشد.

### 👤 امکانات مشتریان

- مشاهده پلن‌های افزایش حجم معاملاتی
- ثبت درخواست خرید حجم معاملاتی
- مشاهده اطلاعات پرداخت
- ارسال تصویر رسید پرداخت
- مشاهده اطلاعات حساب کاربری
- ارتباط با پشتیبانی
- لغو درخواست فعال در شرایط مجاز
- دریافت اطلاع‌رسانی وضعیت درخواست

### 👑 امکانات مدیریتی

- پنل مالک
- پنل مدیریت مالی
- پنل پشتیبانی
- مشاهده درخواست‌های در انتظار بررسی
- بررسی رسیدهای پرداخت
- تأیید یا رد درخواست‌ها
- ارسال دلیل رد درخواست برای مشتری
- مدیریت مدیران و نقش‌های دسترسی
- ثبت سوابق عملیات مدیریتی

### ⚙️ ویژگی‌های فنی

- معماری ماژولار و لایه‌ای
- پایگاه داده SQLite
- سیستم Migration
- جداسازی منطق تجاری از ارتباط با دیتابیس
- پردازش تراکنشی درخواست‌ها
- سیستم ثبت سوابق و گزارش عملیات
- سیستم صف اعلان‌ها
- مدیریت خطا و محدودسازی درخواست‌ها
- تنظیمات مبتنی بر متغیرهای محیطی

### 🔄 فرآیند کار ربات

۱. مشتری وارد ربات می‌شود.

۲. پلن‌های افزایش حجم معاملاتی را مشاهده می‌کند.

۳. پلن موردنظر را انتخاب می‌کند.

۴. درخواست خرید ثبت می‌شود.

۵. اطلاعات پرداخت برای مشتری نمایش داده می‌شود.

۶. مشتری پس از واریز، تصویر رسید را ارسال می‌کند.

۷. مدیران مجاز درخواست را بررسی می‌کنند.

۸. درخواست تأیید یا رد می‌شود.

۹. نتیجه به مشتری اطلاع داده می‌شود.

### 🎯 هدف توسعه نسخه دوم

هدف از نسخه دوم، ایجاد یک زیرساخت قابل توسعه و قابل نگهداری برای سامانه میلاد گلد است؛ زیرساختی که بتوان در آینده امکانات جدید، رابط کاربری بهتر و قابلیت‌های مدیریتی بیشتری به آن اضافه کرد.

---

<p align="center">
  <strong>Milad Gold Telegram Bot V2</strong>
  <br>
  Built with Node.js, Telegraf & SQLite
  <br><br>
  <sub>Developed by Mohammad Arhami</sub>
</p>
