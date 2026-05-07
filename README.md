# Zoom POC Project

A proof-of-concept application integrating Zoom SDK functionality with a modern web stack. This app demonstrates a meeting room system with two distinct user roles and experiences.

## Project Structure

- **frontend/** - React + TypeScript + Vite web application with Tailwind CSS
- **backend/** - Node.js Express server with validation

## Features

### Two User Modes

1. **Host Mode**
   - Join meetings directly without providing additional information
   - Full access to host controls
   - Can manage meeting settings and participant access

2. **Participant Mode**
   - Join via waiting room flow
   - Required to provide name and email before joining
   - Participants wait for host approval before entering the meeting
   - Streamlined verification process

### Technology

- Built with **Zoom SDK** for reliable meeting functionality
- Real-time participant management
- Email verification for participant authentication

## Getting Started

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Backend

```bash
cd backend
npm install
npm start
```

## Tech Stack

**Frontend:**

- React
- TypeScript
- Vite
- Tailwind CSS
- ESLint

**Backend:**

- Node.js
- Express
- Validation middleware
