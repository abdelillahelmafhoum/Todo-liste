# Todo List Backend API

Backend API for React Native Todo List application using Node.js, Express, and SQL Server.

## 🗄️ Database Configuration

### SQL Server Instance
- **Server**: `DESKTOP-8I3B17N\SQLEXPRESS02`
- **Database**: `TodoDB`
- **Authentication**: Windows Authentication (Trusted Connection)
- **Encryption**: Configurable (default: false)

### Database Tables

#### Users Table
```sql
- id (int, primary key, identity)
- email (nvarchar, unique)
- role (nvarchar) -- 'root' or 'user'
- name (nvarchar)
- createdAt (datetime)
- updatedAt (datetime)
```

#### Tasks Table
```sql
- id (int, primary key, identity)
- title (nvarchar)
- description (nvarchar)
- category (nvarchar)
- priority (nvarchar) -- 'haute', 'moyenne', 'basse'
- completed (bit)
- createdBy (nvarchar) -- email of user who created task
- createdAt (datetime)
- updatedAt (datetime)
```

## 🚀 Installation

### 1. Setup Database

Run the SQL setup script to create database and tables:

```bash
# Option 1: Using SQL Server Management Studio (SSMS)
# - Open database/schema.sql
# - Execute the script

# Option 2: Using sqlcmd
sqlcmd -S DESKTOP-8I3B17N\SQLEXPRESS02 -E -i database/schema.sql
```

### 2. Install Dependencies

```bash
cd backend
npm install
```

### 3. Configure Environment

Edit `.env` file if needed:

```env
PORT=3000
DB_SERVER=DESKTOP-8I3B17N\SQLEXPRESS02
DB_DATABASE=TodoDB
DB_ENCRYPT=false
DB_TRUST_SERVER_CERTIFICATE=true
```

### 4. Start Server

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

Server will start at: `http://localhost:3000`

## 📡 API Endpoints

### Authentication

#### POST /api/auth/login
Login with email and password.

**Logic:**
- If `email = "root"` AND `password = "123456"` → Returns `role = "root"`
- Otherwise → Returns `role = "user"` (accepts any credentials)

**Request:**
```json
{
  "email": "root",
  "password": "123456"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Connexion réussie - Administrateur",
  "user": {
    "id": 1,
    "email": "root",
    "role": "root",
    "name": "Administrateur"
  }
}
```

#### POST /api/auth/logout
Logout user.

**Response:**
```json
{
  "success": true,
  "message": "Déconnexion réussie"
}
```

### Tasks

All task endpoints require authentication headers:
- `x-user-email`: User's email
- `x-user-role`: User's role ('root' or 'user')

#### GET /api/tasks
Get all tasks.

**Permissions:** All authenticated users

**Response:**
```json
{
  "success": true,
  "tasks": [...],
  "count": 3
}
```

#### GET /api/tasks/:id
Get a single task by ID.

**Permissions:** All authenticated users

#### POST /api/tasks
Create a new task.

**Permissions:** All authenticated users (ROOT and NORMAL)

**Request:**
```json
{
  "title": "New Task",
  "description": "Task description",
  "category": "Travail",
  "priority": "haute"
}
```

#### PUT /api/tasks/:id
Update a task.

**Permissions:** ONLY ROOT users ⚠️

**Request:**
```json
{
  "title": "Updated Title",
  "description": "Updated description",
  "category": "Perso",
  "priority": "moyenne",
  "completed": true
}
```

#### DELETE /api/tasks/:id
Delete a task.

**Permissions:** ONLY ROOT users ⚠️

**Response:**
```json
{
  "success": true,
  "message": "Tâche supprimée avec succès",
  "deletedTask": {...}
}
```

## 🔐 Role-Based Access Control (RBAC)

### ROOT User (Administrator)
- **Credentials:** `root` / `123456`
- **Permissions:**
  - ✅ View all tasks
  - ✅ Add tasks
  - ✅ Edit any task
  - ✅ Delete any task

### NORMAL User
- **Credentials:** Any other email/password
- **Permissions:**
  - ✅ View all tasks
  - ✅ Add tasks
  - ❌ Cannot edit tasks
  - ❌ Cannot delete tasks

### How It Works

1. **Login:** User provides email/password
2. **Role Assignment:**
   - `root` + `123456` → ROOT role
   - Any other → USER role
3. **Middleware Checks:**
   - `isAuthenticated`: Checks if user is logged in
   - `isRoot`: Checks if user has ROOT role
4. **Permission Enforcement:**
   - Edit/Delete routes protected by `isRoot` middleware
   - Unauthorized access returns 403 Forbidden

## 🧪 Testing

### Test ROOT User

```bash
# Login as ROOT
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"root","password":"123456"}'

# Create task (as ROOT)
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -H "x-user-email: root" \
  -H "x-user-role: root" \
  -d '{"title":"Test Task","category":"Travail","priority":"haute"}'

# Delete task (as ROOT)
curl -X DELETE http://localhost:3000/api/tasks/1 \
  -H "x-user-email: root" \
  -H "x-user-role: root"
```

### Test NORMAL User

```bash
# Login as normal user
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@emsi.ma","password":"test123"}'

# Try to delete task (should fail - 403 Forbidden)
curl -X DELETE http://localhost:3000/api/tasks/1 \
  -H "x-user-email: user@emsi.ma" \
  -H "x-user-role: user"
```

## 📁 Project Structure

```
backend/
├── config/
│   └── database.js          # SQL Server connection config
├── middleware/
│   └── auth.js              # Authentication & RBAC middleware
├── routes/
│   ├── auth.js              # Login/logout routes
│   └── tasks.js             # Task CRUD routes
├── database/
│   └── schema.sql           # Database setup script
├── .env                     # Environment variables
├── server.js                # Main server file
├── package.json             # Dependencies
└── README.md                # Documentation
```

## 🔧 Troubleshooting

### Connection Failed

If you see "Database connection failed":

1. **Check SQL Server is running:**
   ```bash
   # Open Services (services.msc)
   # Find "SQL Server (SQLEXPRESS02)"
   # Ensure it's running
   ```

2. **Verify instance name:**
   - Server name: `DESKTOP-8I3B17N\SQLEXPRESS02`
   - Check in SSMS or SQL Server Configuration Manager

3. **Check Windows Authentication:**
   - Ensure Windows Authentication is enabled
   - Your Windows user must have access to SQL Server

4. **Firewall:**
   - SQL Server port should be open (default: 1433)
   - Local connections usually don't need this

### Database Not Found

Run the schema.sql script to create the database:

```bash
sqlcmd -S DESKTOP-8I3B17N\SQLEXPRESS02 -E -i database/schema.sql
```

### Permission Denied

If API returns 403 Forbidden for edit/delete operations:
- Verify you're logged in as ROOT user
- Check `x-user-role` header is set to `root`
- NORMAL users cannot edit/delete tasks

## 🚀 Next Steps

To connect React Native app to this backend:

1. Update `src/services/api.js` to use HTTP requests
2. Replace AsyncStorage calls with API calls
3. Add authentication headers to all requests
4. Update AuthContext to store user info from API

See the React Native integration guide in the main project README.

## 📝 Notes

⚠️ **Security Notice:**
- This is a demo implementation
- No JWT tokens (using simple headers)
- No password encryption
- Not production-ready
- For learning purposes only

For production:
- Implement JWT authentication
- Add password hashing (bcrypt)
- Use HTTPS
- Add input validation
- Implement rate limiting
- Add logging and monitoring
