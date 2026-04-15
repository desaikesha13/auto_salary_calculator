"""
Database initialization script for PostgreSQL
Run this once to create all tables
"""
from sqlalchemy import create_engine, text
from dotenv import load_dotenv
import os
import sys
from app.database import Base, SQLALCHEMY_DATABASE_URL
from app import models

# Add app directory to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

def create_database():
    """Create the database if it doesn't exist"""
    load_dotenv()
    
    DB_HOST = os.getenv("DB_HOST", "localhost")
    DB_PORT = os.getenv("DB_PORT", "5432")
    DB_NAME = os.getenv("DB_NAME", "autsalary_calculator")
    DB_USER = os.getenv("DB_USER", "postgres")
    DB_PASSWORD = os.getenv("DB_PASSWORD", "kesha123")
    
    # Connect to PostgreSQL server (default postgres database)
    server_url = f"postgresql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/postgres"
    
    try:
        engine = create_engine(server_url, isolation_level="AUTOCOMMIT")
        
        with engine.connect() as conn:
            # Check if database exists
            result = conn.execute(
                text(f"SELECT 1 FROM pg_database WHERE datname='{DB_NAME}'")
            )
            exists = result.fetchone()
            
            if not exists:
                # Create database
                conn.execute(text(f"CREATE DATABASE {DB_NAME}"))
                print(f" Database '{DB_NAME}' created successfully!")
            else:
                print(f"Database '{DB_NAME}' already exists.")
        
        engine.dispose()
        
    except Exception as e:
        print(f"Error creating database: {e}")
        print("\nPlease ensure:")
        print("1. PostgreSQL is running")
        print("2. Your credentials in .env are correct")
        print("3. You have permission to create databases")
        sys.exit(1)

def create_tables():
    """Create all tables in the database"""
    try:
        engine = create_engine(SQLALCHEMY_DATABASE_URL)
        
        print("\nCreating tables...")
        Base.metadata.create_all(bind=engine)
        print("All tables created successfully!")
        
        # List created tables
        with engine.connect() as conn:
            result = conn.execute(text("""
                SELECT tablename FROM pg_tables 
                WHERE schemaname = 'public'
            """))
            tables = result.fetchall()
            
            print("\nTables in database:")
            for table in tables:
                print(f"   - {table[0]}")
        
        engine.dispose()
        
    except Exception as e:
        print(f"Error creating tables: {e}")
        sys.exit(1)

def main():
    print("=" * 60)
    print("PostgreSQL Database Initialization")
    print("=" * 60)
    
    # Step 1: Create database
    print("\nStep 1: Creating database...")
    create_database()
    
    # Step 2: Create tables
    print("\nStep 2: Creating tables...")
    create_tables()
    
    print("\n" + "=" * 60)
    print("Database initialization completed!")
    print("=" * 60)
    print("\nNext steps:")
    print("1. Run the application: python app/main.py")
    print("2. Register admin: POST http://localhost:8000/register-admin")
    print("3. Start using the API!")

if __name__ == "__main__":
    main()