from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, declarative_base

# Connect to the local PostgreSQL database
DATABASE_URL = "postgresql+psycopg:///fit4life"

# Create database engine
engine = create_engine(DATABASE_URL)

# Create database sessions
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

# Base class for database models
Base = declarative_base()


# Test database connection
if __name__ == "__main__":
    try:
        with engine.connect() as connection:
            result = connection.execute(text("SELECT version()"))
            print("Successfully connected to PostgreSQL!")
            print(result.scalar())

    except Exception as error:
        print("Database connection failed:")
        print(error)