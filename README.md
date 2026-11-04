
# Fit4Life – Gym Management System

## Description

Fit4Life is a full-stack gym management application designed to simplify daily gym operations through a centralized platform. The application allows gym administrators to manage members, employees, inventory, vendors, purchases, and vendor orders.

The system uses a React frontend, Python FastAPI backend, and PostgreSQL database to provide a structured and efficient management experience.

## Features

- Member management (create, view, update, and delete members)
- Employee management
- Inventory management and quantity tracking
- Vendor management
- Purchase management
- Vendor order management
- Dashboard displaying gym management statistics
- Automatic inventory adjustments when purchases are created, updated, or deleted
- Business rules and data validation to maintain data integrity
- RESTful API endpoints with interactive documentation

## Technologies

**Frontend**
- React.js
- TypeScript
- Vite
- Lucide React

**Backend**
- Python
- FastAPI
- Uvicorn
- SQLAlchemy
- Pydantic
- Alembic
- Psycopg
- Pytest

**Database**
- PostgreSQL

**Development Tools**
- Git
- GitHub
- npm

## Configuration

### Prerequisites

Before running Fit4Life, install the following:

- [Git](https://git-scm.com/)
- [Python](https://www.python.org/downloads/)
- [Node.js](https://nodejs.org/)
- [PostgreSQL](https://www.postgresql.org/download/)

### 1. Clone the Repository

Open a terminal and run:

```bash
git clone https://github.com/ksovan/Fit4Life.git
cd Fit4Life
```

### 2. Create the PostgreSQL Database

1. Open PostgreSQL using pgAdmin or the PostgreSQL command line.
2. Create a new database named `fit4life`.
3. Make sure your PostgreSQL server is running on port `5432`.

The application will connect to this database using the credentials configured in the next step.

### 3. Configure Backend Environment Variables

Inside the `backend` directory, create a file named `.env`.

Add the following connection string:

```env
DATABASE_URL=postgresql+psycopg://postgres:YOUR_PASSWORD@localhost:5432/fit4life
```

Replace `YOUR_PASSWORD` with the password for your local PostgreSQL `postgres` user.

**Note:** The `.env` file contains database credentials and should never be committed to GitHub. It is excluded through `.gitignore`.

### 4. Set Up the Python Backend

From the project root, create a virtual environment:

```bash
python -m venv backend/.venv
```

Activate the virtual environment.

Windows PowerShell:

```powershell
backend\.venv\Scripts\Activate.ps1
```

macOS / Linux:

```bash
source backend/.venv/bin/activate
```

Install the backend dependencies:

```bash
pip install -r backend/requirements.txt
```

### 5. Run Database Migrations

From the main `Fit4Life` project directory, run:

```bash
alembic upgrade head
```

This applies the existing database migrations and creates the required database tables.

### 6. Start the Backend Server

From the project root, run:

```bash
uvicorn backend.main:app --reload
```

The backend API will be available at:

http://127.0.0.1:8000

Interactive API documentation:

http://127.0.0.1:8000/docs

Keep this terminal running.

### 7. Set Up and Start the Frontend

Open a second terminal in the main `Fit4Life` directory.

Navigate to the frontend folder:

```bash
cd frontend
```

Install the frontend dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

### 8. Access Fit4Life

Open your browser and navigate to:

http://localhost:5173/

Fit4Life is now running locally!

## Author

**Kyle Sovan**

Computer Science Student – SUNY Oswego

GitHub: https://github.com/ksovan
