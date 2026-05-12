## Setup Backend
- composer install
- cp .env.example .env
- php artisan key:generate
- php artisan migrate
- php artisan serve

## Setup Frontend
- npm install
- npm run build
- npm run dev

# Todo List App (Laravel + React)

A simple yet powerful Todo List application built using Laravel for the Backend API and React for the Frontend UI.

## Features
- **CRUD Tasks**: Create, Read, Update, and Delete tasks.
- **Search**: Real-time search functionality.
- **Filters**: Filter tasks by status (All, Active, Completed).
- **Validation**: Frontend and Backend validation for task titles.
- **Responsive UI**: Clean and modern design.

## Tech Stack
- **Backend**: Laravel 11
- **Frontend**: React (Vite)
- **Styling**: CSS
- **Database**: MySQL (XAMPP)
- **HTTP Client**: Axios

## Prerequisites
- PHP >= 8.2
- Composer
- Node.js & npm
- XAMPP / MySQL

## Installation & Setup

1. **Clone the repository**
   git clone https://github.com/raichan07/Todo-API.git
   cd todo-api

2. **Install PHP dependencies**
   composer install

3. **Install JavaScript dependencies**
   npm install

4. **Setup Environment**
   - Copy `.env.example` to `.env`
   - Setup your database in `.env` (DB_CONNECTION(mysql), DB_DATABASE(todo_api))
   cp .env.example .env
   php artisan key:generate

5. **Run Migrations**
   php artisan migrate

6. **Build Frontend Assets**
   npm run build

## Running the Application

You need to run two separate commands in different terminals (if using dev mode):

**Terminal 1 (Backend):**
php artisan serve

**Terminal 2 (Frontend Watcher - Optional):**
npm run dev

The app will be available at `http://localhost:8000`.

## API Endpoints
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | Get all tasks (supports `?search=`) |
| POST | `/api/tasks` | Create a new task |
| PUT | `/api/tasks/{id}` | Update a task |
| PATCH | `/api/tasks/{id}/complete` | Mark task as completed |
| DELETE | `/api/tasks/{id}` | Delete a task |
