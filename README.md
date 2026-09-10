# WorkHub

WorkHub is a role-based employee, project and task management platform built as a full-stack product application.

## Features

- JWT authentication
- Role-based access control
- Employee management
- Project management
- Project membership
- Task management
- Task assignment and status tracking
- PostgreSQL database
- REST APIs
- FastAPI reporting microservice
- Swagger/OpenAPI documentation
- Redux-based authentication state
- Protected React routes
- GitHub Actions CI

## Tech Stack

### Frontend

- React
- React Router
- Redux Toolkit
- Axios
- Bootstrap

### Backend

- Node.js
- Express.js
- PostgreSQL
- JWT
- bcrypt

### Microservice

- Python
- FastAPI
- PostgreSQL

### DevOps

- Git
- GitHub
- GitHub Actions

## Architecture

React communicates with the Node.js API through REST endpoints.

The Node.js API handles the core business functionality and authentication.

Reporting functionality is isolated into a FastAPI service.

## Roles

### ADMIN

Full workspace administration.

### MANAGER

Project and task management.

### EMPLOYEE

Access to assigned work and project information.

## Local Setup

### Backend

```bash
cd backend
npm install
npm run dev