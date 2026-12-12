# Global Marquee

Global Marquee is a full-stack venue website designed for exploring event spaces, viewing Pakistani food menus, checking availability, and submitting booking enquiries.

## Features

- Explore event venues and event spaces.
- Browse Pakistani food menus.
- Check event availability.
- Submit booking enquiries.
- User registration and login.
- Manage booking information.
- Responsive and user-friendly interface.

## Technologies Used

- Frontend: React and Vite
- Backend: Node.js and Express
- Database: MongoDB
- Testing: Node.js Test Runner
- Version Control: Git and GitHub
- Automation: GitHub Actions

## Installation and Setup

1. Install Node.js (LTS).
2. Download or clone this repository.
3. Open the project folder in VS Code.
4. Open the terminal in the root project folder.

Install dependencies:

```bash
npm run install:all
```

Start the application:

```bash
npm run dev
```

Open the website:

http://localhost:5173

The application supports local data fallback when MongoDB is unavailable. To configure MongoDB, use the example environment file at `server/.env.example`.

## Production Build

```bash
npm run build
```

## Automated Tests

```bash
npm test
```

The project includes server-side unit and integration tests and client-side logic tests.

## GitHub Actions

GitHub Actions is configured to run automated tests and build checks.

## Project Repository

https://github.com/70208591-cloud/Full-Stack-Project
