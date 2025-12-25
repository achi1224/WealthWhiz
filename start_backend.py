#!/usr/bin/env python3
"""
Simple startup script for WealthWhiz backend
This script ensures the database is properly initialized and starts the Flask server
"""

import os
import sys
from datetime import datetime

# Add the backend directory to the Python path
backend_dir = os.path.join(os.path.dirname(__file__), 'backend')
sys.path.insert(0, backend_dir)

try:
    from app import app, db, create_default_user
    
    print("Starting WealthWhiz Backend...")
    print("=" * 50)
    
    # Ensure we're in the right directory
    os.chdir(backend_dir)
    
    with app.app_context():
        print("Initializing database...")
        db.create_all()
        print("[OK] Database tables created/verified")
        
        print("Setting up default user...")
        user_id = create_default_user()
        print(f"[OK] Default user ready (ID: {user_id})")
        
        print("CORS enabled for frontend communication")
        print("API endpoints available:")
        print("   - GET  /api/expenses")
        print("   - POST /api/expenses")
        print("   - GET  /api/budgets")
        print("   - POST /api/budgets")
        print("   - GET  /api/goals")
        print("   - POST /api/goals")
        print("   - GET  /api/groups")
        print("   - POST /api/groups")
        print("   - GET  /api/dashboard/summary")
        print("   - GET  /api/analytics/spending-trends")
        print("   - GET  /api/analytics/budget-comparison")
        
        print("=" * 50)
        print("Backend ready!")
        print("Server running at: http://localhost:5000")
        print("Test page available at: test.html")
        print("Frontend pages: index.html, expenses.html, budget.html, groups.html, analytics.html")
        print("=" * 50)
        
        # Start the Flask development server
        app.run(debug=True, port=5000, host='127.0.0.1', use_reloader=False)
        
except ImportError as e:
    print(f"Error importing app: {e}")
    print("Make sure you're in the WealthWhiz-main directory and have installed requirements:")
    print("   cd backend")
    print("   pip install -r requirements.txt")
    sys.exit(1)
except Exception as e:
    print(f"Error starting backend: {e}")
    sys.exit(1)