# WealthWhiz - Student Finance Management System

A comprehensive finance management application designed specifically for students, featuring expense tracking, budget management, savings goals, and group expense splitting.

## 🚀 Features

- **Dashboard**: Real-time financial overview with income, expenses, and savings tracking
- **Expense Management**: Add, edit, delete, and categorize personal expenses
- **Budget Planning**: Set and track budgets by category with progress visualization
- **Savings Goals**: Create and monitor progress towards financial goals
- **Group Expenses**: Split expenses with friends and track settlements
- **Analytics**: Detailed spending analysis and insights
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## 🏗️ Architecture

### Frontend
- **HTML5/CSS3/JavaScript**: Clean, responsive user interface
- **Static Files**: All frontend files are static and can be served by any web server
- **API Integration**: Frontend communicates with backend via REST API calls

### Backend
- **Python Flask**: Lightweight web framework for API endpoints
- **SQLite Database**: Local database for data persistence
- **Flask-CORS**: Cross-origin resource sharing for frontend-backend communication
- **SQLAlchemy**: Database ORM for easy data management

## 📁 Project Structure

```
WealthWhiz-main/
├── backend/
│   ├── app.py              # Main Flask application
│   ├── requirements.txt    # Python dependencies
│   ├── test_app.py        # Backend testing script
│   └── instance/
│       └── wealthwhiz.db  # SQLite database (auto-created)
├── index.html             # Dashboard page
├── expenses.html          # Expense tracking page
├── budget.html           # Budget management page
├── groups.html           # Group expenses page
├── analytics.html        # Analytics and insights page
├── expenses.js           # Expense management logic
├── budget.js            # Budget management logic
├── groups.js            # Group management logic
├── script.js            # Common utilities and theme management
├── styles.css           # Application styles
├── test.html            # API testing page
├── start_backend.py     # Easy backend startup script
└── README.md           # This file
```

## 🛠️ Setup Instructions

### Prerequisites
- Python 3.7 or higher
- Modern web browser (Chrome, Firefox, Safari, Edge)

### Backend Setup

1. **Navigate to the project directory:**
   ```bash
   cd WealthWhiz-main
   ```

2. **Install Python dependencies:**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

3. **Start the backend server:**
   ```bash
   # Option 1: Using the startup script (recommended)
   cd ..
   python start_backend.py
   
   # Option 2: Direct Flask app
   cd backend
   python app.py
   ```

4. **Verify backend is running:**
   - Open http://localhost:5000 in your browser
   - You should see: `{"message": "WealthWhiz API is running!"}`

### Frontend Setup

1. **Serve the frontend files:**
   ```bash
   # Option 1: Using Python's built-in server
   cd WealthWhiz-main
   python -m http.server 8000
   
   # Option 2: Using Node.js (if you have it installed)
   npx serve .
   
   # Option 3: Open files directly in browser (may have CORS issues)
   # Simply open index.html in your browser
   ```

2. **Access the application:**
   - Dashboard: http://localhost:3000/index.html
   - Expenses: http://localhost:3000/expenses.html
   - Budget: http://localhost:3000/budget.html
   - Groups: http://localhost:3000/groups.html
   - Analytics: http://localhost:3000/analytics.html
   - API Test: http://localhost:3000/test.html

## � Manual Run Guide

Follow these step-by-step commands to run WealthWhiz manually:

### Step 1: Install Dependencies
```bash
# Navigate to the project directory
cd WealthWhiz-main

# Install backend dependencies
cd backend
pip install -r requirements.txt
cd ..
```

### Step 2: Start Backend Server
Open a new terminal/command prompt and run:
```bash
# From the project root directory
python start_backend.py
```
**Expected Output:**
```
Starting WealthWhiz Backend...
==================================================
Initializing database...
[OK] Database tables created/verified
Setting up default user...
[OK] Default user ready (ID: 1)
CORS enabled for frontend communication
...
Backend ready!
Server running at: http://localhost:5000
```

### Step 3: Start Frontend Server
Open another new terminal/command prompt and run:
```bash
# From the project root directory
python -m http.server 3000
```
**Expected Output:**
```
Serving HTTP on :: port 3000 (http://[::]:3000/) ...
```

### Step 4: Access the Application
Open your web browser and navigate to:
- **Dashboard**: http://localhost:3000/index.html
- **Expenses**: http://localhost:3000/expenses.html
- **Budget & Goals**: http://localhost:3000/budget.html
- **Groups**: http://localhost:3000/groups.html
- **Analytics**: http://localhost:3000/analytics.html

### Step 5: Verify Everything is Working
1. **Test Backend API**: Visit http://localhost:5000 - should show `{"message": "WealthWhiz API is running!"}`
2. **Test Features**:
   - Add an expense on the Expenses page
   - Set a budget goal on the Budget page
   - Create a group on the Groups page

### Troubleshooting
- **Port 5000 already in use**: Kill the process using `netstat -ano | findstr :5000` then `taskkill /PID <PID> /F`
- **Port 3000 already in use**: Kill the process using `netstat -ano | findstr :3000` then `taskkill /PID <PID> /F`
- **CORS errors**: Make sure frontend is served on port 3000 (not opened as local files)
- **Python not found**: Ensure Python 3.7+ is installed and in PATH

### Stopping the Application
- Press `Ctrl+C` in each terminal to stop the servers
- Data is saved in `backend/instance/wealthwhiz.db`

## �🔧 API Endpoints

### Core Endpoints
- `GET /` - API health check
- `GET /api/dashboard/summary` - Dashboard data
- `GET /api/expenses` - List expenses
- `POST /api/expenses` - Add new expense
- `PUT /api/expenses/{id}` - Update expense
- `DELETE /api/expenses/{id}` - Delete expense

### Budget Management
- `GET /api/budgets` - List budgets
- `POST /api/budgets` - Create budget
- `PUT /api/budgets/{id}` - Update budget
- `DELETE /api/budgets/{id}` - Delete budget

### Goals Management
- `GET /api/goals` - List savings goals
- `POST /api/goals` - Create goal
- `PUT /api/goals/{id}` - Update goal
- `DELETE /api/goals/{id}` - Delete goal

### Group Management
- `GET /api/groups` - List user's groups
- `POST /api/groups` - Create new group
- `POST /api/groups/{id}/expenses` - Add group expense
- `GET /api/groups/{id}/settlements` - Get settlements

### Analytics
- `GET /api/analytics/spending-trends` - Spending analysis
- `GET /api/analytics/budget-comparison` - Budget vs actual comparison

## 🧪 Testing

### Backend Testing
```bash
cd backend
python test_app.py
```

### Frontend Testing
1. Open http://localhost:8000/test.html
2. Click the test buttons to verify API connectivity
3. Check browser console for any errors

### Manual Testing
1. **Add Expenses**: Go to expenses page and add sample expenses
2. **Set Budgets**: Create budgets for different categories
3. **Create Goals**: Set up savings goals with target amounts
4. **Group Expenses**: Create groups and add shared expenses
5. **View Analytics**: Check the analytics page for insights

## 🎨 UI Features

- **Dark/Light Theme**: Toggle between themes using the moon/sun icon
- **Responsive Design**: Adapts to different screen sizes
- **Interactive Charts**: Visual representation of spending patterns
- **Real-time Updates**: Data updates immediately after changes
- **Smooth Animations**: Enhanced user experience with transitions

## 🔒 Data Storage

- **Local SQLite Database**: All data is stored locally in `backend/instance/wealthwhiz.db`
- **No External Dependencies**: No cloud services or external APIs required
- **Data Persistence**: Data survives application restarts
- **Default User**: System creates a default user "Vedika" for demo purposes

## 🚨 Troubleshooting

### Common Issues

1. **CORS Errors**:
   - Ensure backend is running on port 5000
   - Use a local server for frontend (not file:// protocol)
   - Check that Flask-CORS is properly configured

2. **Database Errors**:
   - Delete `backend/instance/wealthwhiz.db` and restart backend
   - Check file permissions in the instance directory

3. **API Connection Issues**:
   - Verify backend is running: http://localhost:5000
   - Check browser console for error messages
   - Use the test.html page to diagnose API issues

4. **Frontend Not Loading**:
   - Ensure you're serving files via HTTP server
   - Check browser console for JavaScript errors
   - Verify all script files are loading correctly

### Debug Mode
- Backend runs in debug mode by default
- Check terminal output for detailed error messages
- Use browser developer tools for frontend debugging

## 🔄 Development Workflow

1. **Backend Changes**: Modify `backend/app.py`, restart server
2. **Frontend Changes**: Modify HTML/CSS/JS files, refresh browser
3. **Database Changes**: Delete database file to reset schema
4. **Testing**: Use `test.html` and `backend/test_app.py` for verification

## 📊 Database Schema

### Tables
- **users**: User information
- **expenses**: Personal expenses
- **budgets**: Budget categories and limits
- **goals**: Savings goals
- **groups**: Expense sharing groups
- **group_members**: Group membership
- **group_expenses**: Shared expenses
- **settlements**: Payment settlements between users

## 🎯 Future Enhancements

- User authentication and registration
- Data export/import functionality
- Email notifications for budget alerts
- Mobile app development
- Cloud synchronization
- Advanced analytics and reporting
- Multi-currency support
- Receipt scanning and OCR

## 📝 License

This project is open source and available under the MIT License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

For issues and questions:
1. Check the troubleshooting section
2. Use the test.html page to diagnose API issues
3. Check browser console and backend terminal for error messages
4. Review the code comments for implementation details

---

**Happy budgeting! 💰📊**