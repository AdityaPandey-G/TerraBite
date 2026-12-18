# Campus Circles

A student-built MERN prototype for shared hostel food orders. The frontend uses React + Vite. The backend uses Node.js, Express and MongoDB.

## Features
- Create a group and generate an invite code
- Join an existing group using its code
- Load menu items from MongoDB
- Shared group cart saved in MongoDB
- Place a prototype order and save its order summary
- Basic order confirmation screen

## Requirements
- Node.js 18 or newer
- MongoDB running locally, or a MongoDB Atlas connection string
- VS Code (recommended)

## 1. Set up MongoDB
**Local MongoDB:** install and start MongoDB Community Server. The default connection string in the example file works for a local installation.

**MongoDB Atlas:** create a free cluster and copy its connection string. Replace the value of `MONGODB_URI` below with your Atlas URI.

## 2. Configure and start the backend
Open a terminal in the project folder:

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and keep the default local URI, or paste your Atlas URI:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/campus-circles
CLIENT_URL=http://localhost:5173
```

Start the API:

```bash
npm run dev
```

Check `http://localhost:5000/api/health`. You should see a small JSON message confirming the API is running. The menu is inserted into MongoDB automatically the first time it is requested.

## 3. Start the frontend
Open a **second terminal** in the project root (not inside `backend`):

```bash
npm install
npm run dev
```

Open the Vite URL shown in the terminal, usually `http://localhost:5173`.

## Demo flow
1. Create a group with a name and hostel.
2. Copy the invite code.
3. Open the app in another browser/incognito window and join using the code.
4. Add food to the group cart.
5. Review the bill and place a prototype order.

For a simple classroom demo, both browser windows currently use the same demo user ID. Change `userId` in `src/App.jsx` if you want to simulate different members. This is a prototype, not a production authentication system.

## API routes
| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | Check API status |
| GET | `/api/menu` | Get menu (seeded on first request) |
| GET | `/api/groups` | List recent groups |
| POST | `/api/groups` | Create a group |
| POST | `/api/groups/join` | Join by invite code |
| GET | `/api/groups/:id/cart` | Get shared cart |
| PATCH | `/api/groups/:id/cart` | Add or remove one item |
| POST | `/api/orders/group/:id` | Place a prototype order |
| GET | `/api/orders/:orderCode` | Get order details |

## Current limitations
- No real login, OTP, or verified campus identity yet.
- The app uses a demo user ID; it is not secure multi-user authentication.
- Cart updates are saved in MongoDB and can be shared by group, but the page does not push live updates to already-open browsers. Refreshing/rejoining fetches the latest cart. Socket.IO can be added as a next step.
- No payment gateway, restaurant integration, or real delivery partner tracking.
- Prices and restaurants are sample data for the challenge prototype.

Use this as a working student prototype and clearly label the demo limitations during your presentation.
