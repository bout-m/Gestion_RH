# 🏢 Gestion RH — Full-Stack HR Management Platform (PFA)

Full-stack **Human Resources Management System** for public administration built with a **Laravel 12 REST API** (`Gestion-RH-backend-main`) and a **React 19 SPA** (`Gestion-RH-frontend-main`), backed by **MySQL**.

---

## ✨ Key Features

- **Authentication & Role-Based Access:** Token authentication with **Laravel Sanctum** (`admin`, `rh`, `lecture` roles).
- **Executive Dashboard:** Analytics overview and data visualizations using **Recharts**.
- **Organizational Structure:** Full CRUD management for **Divisions**, **Services**, **Cadres**, and **Grades**.
- **Employee Management:** Complete employee records with search and filtering.
- **Notations & Promotions:** Annual evaluation tracking and **echelon / grade promotion** workflows following Moroccan public-service advancement scales (*Rythmes d'avancement* seeder included).
- **AI HR Assistant:** Integrated AI chat endpoint (`/api/v1/ai/chat`) powered by Groq (`llama-3.3-70b-versatile`).

---

## 🛠️ Tech Stack

- **Backend:** `Laravel 12`, `PHP 8.2+`, `Laravel Sanctum`, `MySQL`
- **Frontend:** `React 19`, `React Router 7`, `Axios`, `Recharts`

---

## 📁 Project Structure

```text
Projet_PFA_gestion_RH/
├── Gestion-RH-backend-main/     # Laravel 12 REST API, migrations, seeders & Sanctum auth
├── Gestion-RH-frontend-main/    # React 19 web client (Dashboard, Employees, Notations, Promotions, Divisions)
├── lancer-projet.bat            # Windows quick-launcher for Backend + Frontend
└── README.md
```

---

## 🚀 Getting Started

### 1. Backend Setup (Laravel)
```bash
cd Gestion-RH-backend-main
composer install
cp .env.example .env
php artisan key:generate
```
Configure your MySQL credentials in `.env` (`DB_CONNECTION=mysql`, `DB_DATABASE=gestion_rh_db`), then run migrations and seeders:
```bash
php artisan migrate
php artisan db:seed --class=RythmesAvancementSeeder
php artisan serve
```
*(API runs on `http://localhost:8000`)*

### 2. Frontend Setup (React)
```bash
cd Gestion-RH-frontend-main
npm install
npm start
```
*(Web client runs on `http://localhost:3000`)*
