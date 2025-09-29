## Aglin Box - Realtime Chat UI (Node + MySQL + Socket.IO)

### Setup
1. Install Node 18+ and MySQL 8+.
2. Create a database:
   - `CREATE DATABASE aglin_box CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
3. Create `.env` file in project root:
```
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=Reddy@123
DB_NAME=aglin_box
```
4. Install dependencies:
```
npm install
```
5. Start the server:
```
npm run start
```
6. Open `http://localhost:3000/AglinBox.html` in your browser.

