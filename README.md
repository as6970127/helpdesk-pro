# HelpDesk Pro

A full-stack helpdesk ticket management system designed to manage customer support requests, ticket assignments, priorities, statuses, comments, and role-based access.

## Features

- User authentication and authorization
- Role-based access control
- Ticket creation and management
- Ticket assignment between support agents
- Ticket priority management
- Ticket status management
- Ticket comments
- User management
- Search and filtering
- Pagination
- Protected routes
- Reusable UI components
- RESTful API architecture

## Tech Stack

### Frontend

- React.js
- Redux Toolkit
- React Router
- Axios
- Tailwind CSS
- Lucide React

### Backend

- Node.js
- Express.js
- MySQL
- JWT Authentication
- REST APIs

## Project Structure

```text
HelpDesk-Pro/
│
├── Backend/
│   ├── config/
│   ├── middleware/
│   ├── services/
│   ├── routes/
│   ├── controllers/
│   ├── utils/
│   └── app.js
│
├── Frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── hooks/
│   │   ├── redux/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   └── ...
│
├── README.md
└── .gitignore
```

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/as6970127/helpdesk-pro.git
cd helpdesk-pro
```

### 2. Backend Setup

```bash
cd Backend
npm install
```

Create a `.env` file in the Backend directory:

```env
PORT=5000
DB_HOST=localhost
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_NAME=helpdesk_pro
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=2d
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd Frontend
npm install
npm run dev
```

## Environment Variables

Sensitive environment variables such as database credentials and JWT secrets are not included in this repository.

Create your own `.env` file using the required configuration.

## Authentication

The application uses JWT-based authentication and role-based authorization to protect resources and restrict access to role-specific functionality.

## API

The backend provides RESTful APIs for:

- Authentication
- Users
- Tickets
- Ticket assignments
- Comments
- Priorities
- Status management

## Future Improvements

- Email notifications
- File attachments
- Advanced reporting
- Real-time ticket updates
- Production deployment
- Automated testing

## Author

Adarsh Kumar Singh

## License

This project is created for learning and portfolio purposes.