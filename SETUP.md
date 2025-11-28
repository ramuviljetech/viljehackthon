# Setup Instructions

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas)
- OpenAI API key

## Installation

1. Install root dependencies:
```bash
npm install
```

2. Install backend dependencies:
```bash
cd server
npm install
```

3. Install frontend dependencies:
```bash
cd ../client
npm install
```

## Configuration

1. Create environment file for backend:
```bash
cd server
cp .env.example .env
```

2. Edit `server/.env` and add:
```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/proxify
OPENAI_API_KEY=your_openai_api_key_here
NODE_ENV=development
```

3. (Optional) Create environment file for frontend:
```bash
cd client
echo "VITE_API_URL=http://localhost:3000/api" > .env
```

## Database Setup

1. Start MongoDB (if running locally):
```bash
mongod
```

Or use MongoDB Atlas and update the `MONGODB_URI` in `.env`.

2. Seed sample products (optional):
```bash
# Start the server first, then:
curl -X POST http://localhost:3000/api/brands/seed
```

## Running the Application

### Development Mode (both servers)

From the root directory:
```bash
npm run dev
```

This will start:
- Backend server on `http://localhost:3000`
- Frontend dev server on `http://localhost:5173`

### Run servers separately

Backend only:
```bash
cd server
npm run dev
```

Frontend only:
```bash
cd client
npm start
```

## Usage Flow

1. **Parent Setup**: Navigate to `/setup` and create a family profile
2. **Add Children**: Add children through the subscription management page
3. **Child Onboarding**: Train child preferences via `/child-onboarding/:childId`
4. **Create Subscription**: Set up a winter gear subscription with target date
5. **Trigger Subscription**: Manually trigger or wait for automatic trigger (4 weeks before target date)
6. **Kid Selection**: Child selects their favorite bundle from proposals
7. **Parent Approval**: Parent reviews and approves the order

## API Testing

You can test the API endpoints using curl or Postman:

```bash
# Create family
curl -X POST http://localhost:3000/api/families \
  -H "Content-Type: application/json" \
  -d '{
    "parentId": "parent1",
    "parentName": "John Doe",
    "email": "john@example.com",
    "preferences": {
      "budget": 2500,
      "colorPreferences": ["red", "blue"],
      "materialPreferences": ["sustainable"],
      "qualityTolerance": "balanced"
    }
  }'

# Trigger subscription
curl -X POST http://localhost:3000/api/subscriptions/{subscriptionId}/trigger
```

## Troubleshooting

- **MongoDB connection error**: Ensure MongoDB is running and the connection string is correct
- **OpenAI API errors**: Verify your API key is valid and has credits
- **CORS errors**: The backend is configured to allow requests from `localhost:5173`
- **Port already in use**: Change the PORT in `.env` or kill the process using the port

## Project Structure

```
├── client/              # React frontend
│   ├── src/
│   │   ├── pages/      # Page components
│   │   ├── services/   # API service layer
│   │   └── App.jsx
│   └── package.json
├── server/              # Node.js backend
│   ├── models/         # MongoDB models
│   ├── routes/         # API routes
│   ├── agents/         # AI agents (Family, Brand)
│   ├── services/       # Business logic
│   └── index.js
└── package.json
```

