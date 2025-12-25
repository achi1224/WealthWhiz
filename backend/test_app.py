from app import app, db

with app.app_context():
    print('App context working')
    db.create_all()
    print('Database tables created')

    # Test the routes
    with app.test_client() as client:
        response = client.get('/')
        print(f'Root route status: {response.status_code}')
        print(f'Root route data: {response.get_data(as_text=True)}')

        response = client.get('/api/expenses?user_id=1')
        print(f'Expenses route status: {response.status_code}')