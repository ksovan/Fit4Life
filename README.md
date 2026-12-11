# Fit4Life – Gym Management System

Fit4Life is a full-stack gym management application designed to centralize everyday gym operations. It provides administrators with a platform to manage members, employees, inventory, vendors, purchases, and vendor orders through an interactive dashboard.

Built with React, TypeScript, Python, FastAPI, and PostgreSQL, the application combines a responsive frontend with a relational database and RESTful backend API.

## Features

- **Dashboard:** View gym management statistics, including total members, employees, inventory items, vendors, and recently added members.
- **Member Management:** Create, view, update, and delete gym member records.
- **Employee Management:** Maintain employee information and records.
- **Inventory Management:** Track inventory items, available quantities, and reorder information.
- **Vendor Management:** Manage supplier information and contact details.
- **Purchase Management:** Record and manage purchases made by gym members.
- **Vendor Orders:** Track inventory orders placed with vendors.
- **CRUD Operations:** Add, view, edit, and delete records through reusable management interfaces.
- **Automatic Inventory Adjustments:** Update inventory quantities when purchases are created, modified, or deleted.
- **Data Validation:** Enforce business rules and prevent invalid operations.
- **Interactive API Documentation:** Explore and test backend endpoints through FastAPI's Swagger UI.

## Screenshots

### Dashboard
![Fit4Life Dashboard](screenshots/dashboard.png)

The dashboard provides an overview of gym operations, including membership, employee, inventory, and vendor statistics.

### Member Details
![Fit4Life Member Details](screenshots/member-details.png)

Administrators can view individual member records and access editing functionality.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite, Lucide React |
| Backend | Python, FastAPI, Uvicorn |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Data Validation | Pydantic |
| Database Migrations | Alembic |
| Database Driver | Psycopg |
| Development Tools | Git, GitHub, npm |

## Architecture

Fit4Life uses a three-layer application architecture:

1. **Frontend:** React and TypeScript provide the user interface and communicate with the backend through HTTP requests.
2. **Backend:** FastAPI exposes RESTful API endpoints, handles application logic, validates requests, and processes database operations.
3. **Database:** PostgreSQL stores application data in a relational schema, with SQLAlchemy managing database interactions.

The frontend sends API requests to the backend. FastAPI processes those requests, uses SQLAlchemy to interact with PostgreSQL, and returns responses that the frontend displays.

## Database Design

The application uses a relational PostgreSQL database consisting of seven tables:

| Table | Purpose |
|---|---|
| Person | Stores shared personal information, including names, addresses, phone numbers, and dates of birth. |
| Member | Stores gym member records linked to personal information. |
| Employee | Stores employee records linked to personal information. |
| Item | Stores inventory items, quantities, and reorder information. |
| Vendor | Stores supplier information and contact details. |
| Purchase | Records purchases made by gym members, including associated inventory items and quantities. |
| VendorOrder | Records inventory orders placed with vendors and associated employees. |

The database uses primary keys, foreign keys, and indexes to organize records, establish relationships, and support efficient data retrieval.

SQLAlchemy provides the object-relational mapping (ORM) between Python models and database tables. Alembic manages database schema changes through versioned migrations.

## Backend Logic

Beyond standard CRUD operations, the backend implements business rules to maintain data integrity.

### Inventory and Purchase Management

- Creating a member purchase automatically decreases the available inventory quantity.
- Updating a purchase recalculates inventory quantities to reflect the change.
- Deleting a purchase restores the associated inventory quantity.
- Purchases cannot exceed available inventory.
- Purchase quantities must be greater than zero.

### Data Integrity and Validation

- Validates references to members, employees, inventory items, and vendors.
- Prevents duplicate vendor records.
- Prevents deletion of records that are still referenced by purchases or vendor orders.
- Rejects invalid dates and negative inventory quantities.
- Handles database integrity errors and returns appropriate API responses.

## API Documentation

The backend uses FastAPI to expose RESTful endpoints for managing application resources.

API documentation is automatically generated through Swagger UI, allowing developers to inspect endpoints, review request and response schemas, and send test requests.

Once the backend is running, access:

- **Swagger UI:** http://127.0.0.1:8000/docs
- **API Root:** http://127.0.0.1:8000/
- **Health Check:** http://127.0.0.1:8000/health

## Getting Started

### Prerequisites

Install the following before running the application:

- [Git](https://git-scm.com/)
- [Python](https://www.python.org/downloads/)
- [Node.js and npm](https://nodejs.org/)
- [PostgreSQL](https://www.postgresql.org/download/)

### 1. Clone the Repository

```bash
git clone https://github.com/ksovan/Fit4Life.git
cd Fit4Life
```

### 2. Create the PostgreSQL Database

Using pgAdmin or the PostgreSQL command line:

1. Create a database named `fit4life`.
2. Ensure your PostgreSQL server is running.
3. Make sure you have the credentials for your local PostgreSQL user.

The application uses this database to store members, employees, inventory, vendors, purchases, and vendor orders.

### 3. Configure Environment Variables

Inside the `backend` directory, copy the example environment file:

**macOS / Linux:**

```bash
cp backend/.env.example backend/.env
```

**Windows PowerShell:**

```powershell
Copy-Item backend/.env.example backend/.env
```

Open `backend/.env` and configure your PostgreSQL connection string.

For a PostgreSQL installation using a username and password:

```env
DATABASE_URL=postgresql+psycopg://YOUR_USERNAME:YOUR_PASSWORD@localhost:5432/fit4life
```

For a local PostgreSQL installation using your operating system username and Unix socket authentication:

```env
DATABASE_URL=postgresql+psycopg:///fit4life
```

Choose the connection format that matches your local PostgreSQL configuration.

**Important:** The `.env` file contains database configuration and should never be committed to GitHub. It should be excluded through `.gitignore`.

### 4. Set Up the Python Backend

From the project root, create a virtual environment:

```bash
python -m venv backend/.venv
```

Activate the environment.

**Windows PowerShell:**

```powershell
backend\.venv\Scripts\Activate.ps1
```

**macOS / Linux:**

```bash
source backend/.venv/bin/activate
```

Install the backend dependencies:

```bash
pip install -r backend/requirements.txt
```

### 5. Initialize the Database

From the project root, apply the existing Alembic migrations:

```bash
alembic upgrade head
```

This creates the database schema using the project's existing migration history.

### 6. Start the Backend

From the project root, run:

```bash
uvicorn backend.main:app --reload
```

The FastAPI backend will be available at:

http://127.0.0.1:8000

You can explore and test the API through:

http://127.0.0.1:8000/docs

Keep this terminal running.

### 7. Set Up and Start the Frontend

Open a second terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install the frontend dependencies:

```bash
npm install
```

Start the Vite development server:

```bash
npm run dev
```

### 8. Access the Application

Open your browser and navigate to the local URL displayed by Vite, typically:

http://localhost:5173/

The Fit4Life application should now be running locally, with the React frontend communicating with the FastAPI backend and PostgreSQL database.

## Author

**Kyle Sovan**

Information Science Student | Computer Science & Mathematics Minors  
SUNY Oswego

[GitHub Profile](https://github.com/ksovan)
