# Proxify Hackathon - Family Agent System

A multi-agent e-commerce system for managing recurring family purchases (e.g., winter gear subscriptions).

## Features

- **Parent Setup**: Configure preferences, budget, and subscription rules
- **Child Onboarding**: Kid-friendly interface for style preference training
- **Family Agent**: Conversational AI agent that manages family subscriptions
- **Brand Agents**: AI agents representing different brands, proposing outfit bundles
- **Automated Planning**: Size prediction, growth tracking, and subscription triggers
- **Kid-Centric Selection**: Curated outfit bundles for children to choose from
- **Order Management**: Automated ordering with parent approval workflows

## Tech Stack

- **Frontend**: React + Vite
- **Backend**: Node.js + Express
- **Database**: MongoDB (via Mongoose)
- **AI**: OpenAI API or Azure OpenAI for agent conversations
- **Scheduling**: node-cron for subscription triggers

## Setup

1. Install dependencies:
```bash
npm run install-all
```

2. Set up environment variables:
```bash
cd server
cp .env.example .env
# Add your OpenAI API key and MongoDB connection string
```

**For Azure OpenAI users**, see [AZURE_SETUP.md](./AZURE_SETUP.md) for detailed configuration instructions.

3. Run the development servers:
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`
The backend API will be available at `http://localhost:3000`

## Project Structure

```
├── client/          # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── App.jsx
│   └── package.json
├── server/          # Node.js backend
│   ├── models/      # Database models
│   ├── routes/      # API routes
│   ├── agents/      # Agent logic (Family, Brand)
│   ├── services/    # Business logic
│   └── index.js
└── package.json
```

## API Endpoints

- `POST /api/families` - Create family profile
- `POST /api/families/:id/children` - Add child
- `POST /api/families/:id/subscriptions` - Create subscription
- `GET /api/families/:id/subscriptions/:subId/trigger` - Trigger subscription check
- `POST /api/children/:id/preferences` - Update child style preferences
- `GET /api/brands/:id/proposals` - Get brand proposals
- `POST /api/orders` - Create order

