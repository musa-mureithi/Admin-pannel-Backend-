# Node Admin Authentication and RBAC API

An Express 5 REST API for user authentication and role-based access control. It uses PostgreSQL through Prisma 7, bcrypt password hashing, JWT bearer authentication, Zod request validation, and an MVC-style service/controller structure.

## Features

- Public user registration and login
- JWT-protected user profiles and logout endpoint
- Administrator-managed users, roles, and permissions
- Role inheritance of permissions
- Direct, individual user permissions
- Protected `ADMIN` and `USER` roles
- Protection against deleting the current administrator or the last administrator
- Password strength validation

## Requirements

- Node.js 18 or later
- npm
- PostgreSQL

## Installation

```bash
npm install
```

Create a `.env` file in the project root:

```dotenv
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE"
JWT_SECRET="replace-with-a-long-random-secret"
JWT_EXPIRES_IN="1d"
PORT=3000
```

`JWT_EXPIRES_IN` is optional. It defaults to `1d`.

Apply the database migration:

```bash
npx prisma migrate deploy
npx prisma generate
```

For local development, migrations can instead be applied with:

```bash
npx prisma migrate dev
npx prisma generate
```

Start the server:

```bash
node src/server.js
```

The API is available at `http://localhost:3000/api` by default.

## Create an Administrator

Run the interactive administrator script:

```bash
npm run create:admin
```

The script prompts for the administrator's name, email, and password. It creates or updates:

- The `ADMIN` role
- The `USER` role
- All permissions used by the admin routes
- The administrator account
- The `ADMIN` role assignment

The password must contain at least six characters for this script. Public registration and user creation through the API require at least eight characters and at least one uppercase letter, lowercase letter, number, and special character.

## Authentication

Most `/api/admin` routes require a JWT:

```http
Authorization: Bearer <token>
```

Log in to obtain the token. The token payload contains the user ID and email. The JWT expiration can be configured with `JWT_EXPIRES_IN`.

The logout endpoint is protected but is currently client-side/stateless: it does not maintain a server-side token blacklist or revoke the token.

## Password Policy

The registration, admin user creation, and profile update password validators require:

- 8 to 100 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character

Passwords are hashed with bcrypt. Registration and user creation use bcrypt cost 10 or 12 respectively; profile updates use cost 10.

## API Base URL

```text
http://localhost:3000/api
```

## Authentication Routes

### Register a user

```http
POST /auth/register
Content-Type: application/json
```

```json
{
  "first_name": "Jane",
  "last_name": "Doe",
  "email": "jane@example.com",
  "password": "StrongPassword1!"
}
```

Newly registered users do not receive an explicit role assignment in the auth controller.

### Log in

```http
POST /auth/login
Content-Type: application/json
```

```json
{
  "email": "jane@example.com",
  "password": "StrongPassword1!"
}
```

Response:

```json
{
  "message": " logged in successfully",
  "token": "<jwt>",
  "user": {
    "id": 1,
    "first_name": "Jane",
    "last_name": "Doe",
    "email": "jane@example.com"
  }
}
```

### Get a profile

```http
GET /auth/profile/:id
Authorization: Bearer <token>
```

### Update a profile

```http
PUT /auth/update/:id
Authorization: Bearer <token>
Content-Type: application/json
```

```json
{
  "first_name": "Jane",
  "last_name": "Doe",
  "email": "jane@example.com",
  "password": "NewStrongPassword1!"
}
```

All profile update fields are currently required by the Zod schema.

### Log out

```http
POST /auth/logout
Authorization: Bearer <token>
```

## Admin Routes

All routes in this section require authentication and the indicated permission. Authorization permissions may come from a role assignment or a direct individual-user assignment.

### Users

| Method | Endpoint | Required permission | Description |
| --- | --- | --- | --- |
| `GET` | `/admin/users` | `users.read` | List all users |
| `GET` | `/admin/users/:id` | `users.read` | Get a user |
| `POST` | `/admin/users` | `users.create` | Create a user |
| `PATCH` | `/admin/users/:id` | `users.update` | Update a user |
| `DELETE` | `/admin/users/:id` | `users.delete` | Delete a user |
| `POST` | `/admin/users/:id/roles` | `users.assign_role` | Assign a role |
| `DELETE` | `/admin/users/:id/roles/:roleId` | `users.remove_role` | Remove a role |
| `GET` | `/admin/users/:id/permissions` | `users.read` | List direct user permissions |
| `POST` | `/admin/users/:id/permissions` | `users.assign_permission` | Assign a direct permission |
| `DELETE` | `/admin/users/:id/permissions/:permissionId` | `users.remove_permission` | Remove a direct permission |

Create user request:

```json
{
  "first_name": "John",
  "last_name": "Smith",
  "email": "john@example.com",
  "password": "StrongPassword1!"
}
```

Admin-created users are automatically assigned the `USER` role. Updating a user may include `first_name`, `last_name`, `email`, and optional `password`.

Assign a role:

```json
{
  "roleId": 1
}
```

Assign an individual permission:

```json
{
  "permissionId": 1
}
```

The API prevents an administrator from deleting their own account and protects the final administrator account from deletion.

### Roles

| Method | Endpoint | Required permission | Description |
| --- | --- | --- | --- |
| `GET` | `/admin/roles` | `roles.read` | List all roles |
| `GET` | `/admin/roles/:id` | `roles.read` | Get a role |
| `POST` | `/admin/roles` | `roles.create` | Create a role |
| `PATCH` | `/admin/roles/:id` | `roles.update` | Update a role |
| `DELETE` | `/admin/roles/:id` | `roles.delete` | Delete a role |
| `POST` | `/admin/roles/:id/permissions` | `roles.assign_permission` | Assign a permission |
| `DELETE` | `/admin/roles/:id/permissions/:permissionId` | `roles.remove_permission` | Remove a permission |

Create or update role body:

```json
{
  "name": "MANAGER",
  "description": "Manage application users"
}
```

Role names are stored in uppercase. `ADMIN` and `USER` are system roles and are protected from deletion. The `ADMIN` role is protected from renaming.

Assign a permission to a role:

```json
{
  "permissionId": 1
}
```

### Permissions

| Method | Endpoint | Required permission | Description |
| --- | --- | --- | --- |
| `GET` | `/admin/permissions` | `permissions.read` | List all permissions |
| `GET` | `/admin/permissions/:id` | `permissions.read` | Get a permission |
| `POST` | `/admin/permissions` | `permissions.create` | Create a permission |
| `PATCH` | `/admin/permissions/:id` | `permissions.update` | Update a permission |
| `DELETE` | `/admin/permissions/:id` | `permissions.delete` | Delete a permission |

Create or update permission body:

```json
{
  "name": "reports.read",
  "description": "View reports"
}
```

Permission names are stored in lowercase.

## Built-in Permissions

The administrator setup script creates these permission names:

```text
users.create
users.read
users.update
users.delete
users.assign_role
users.remove_role
users.assign_permission
users.remove_permission

roles.create
roles.read
roles.update
roles.delete
roles.assign_permission
roles.remove_permission

permissions.create
permissions.read
permissions.update
permissions.delete
```

## Authorization Model

The API combines two sources of authorization:

1. Permissions inherited from all roles assigned to a user
2. Permissions assigned directly to a user

These are merged before route authorization. A permission granted through either source satisfies the route requirement.

Database relationships are implemented with join tables:

- `UserRole`: many-to-many relationship between users and roles
- `RolePermission`: many-to-many relationship between roles and permissions
- `UserPermission`: direct many-to-many relationship between users and permissions

Deleting a user, role, or permission cascades through the related join-table rows.

## Validation and Error Responses

Zod validation errors use HTTP 400:

```json
{
  "err": [
    {
      "field": "password",
      "message": "The password is required and must be at least 8 characters long"
    }
  ]
}
```

Common statuses:

- `400` Bad Request: malformed or invalid input
- `401` Unauthorized: missing or invalid bearer token
- `403` Forbidden: the user lacks a required permission or is blocked by a protection rule
- `404` Not Found: a requested resource or relationship does not exist
- `409` Conflict: duplicate email, role, permission, or relationship
- `500` Internal Server Error: unexpected server or database failure

## Project Structure

```text
scripts/
  createAdmin.js       Interactive administrator setup
src/
  server.js            Express server entry point
  config/db.js         Prisma PostgreSQL adapter
  controllers/         HTTP request and response handling
  middleware/          JWT auth, permission checks, and Zod validation
  routes/              Public auth and protected admin routes
  schemas/             Zod validation schemas
  services/            Database and domain operations
  utils/               JWT generation
prisma/
  schema.prisma        Database models
  migrations/          PostgreSQL migrations
prisma.config.ts       Prisma CLI configuration
package.json
```

## Database Commands

```bash
# Open Prisma Studio
npx prisma studio

# Generate the Prisma client
npx prisma generate

# Apply migrations
npx prisma migrate deploy

# Create a migration during development
npx prisma migrate dev --name <migration-name>

# Reset the local database
npx prisma migrate reset
```
