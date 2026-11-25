# Node.js + Express CRUD API

A beginner-friendly REST API with two modules: **Users** and **Products**. It uses JavaScript arrays as in-memory storage—there is no database.

## Requirements
- Node.js 18 or newer
- npm

## Setup

```bash
npm install
npm run dev
```

The API runs at `http://localhost:5000`. For a normal start (without auto-reload), use `npm start`.

> **Important:** Data is stored only in memory. Any users/products you create or update are lost when the server restarts.

## Project structure

```text
node-express-crud-api/
├── src/
│   ├── controllers/
│   │   ├── userController.js
│   │   └── productController.js
│   ├── data/
│   │   └── store.js
│   ├── routes/
│   │   ├── userRoutes.js
│   │   └── productRoutes.js
│   └── server.js
├── .gitignore
├── package.json
└── README.md
```

## API endpoints

Base URL: `http://localhost:5000`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users` | Get all users |
| GET | `/api/users/:id` | Get one user |
| POST | `/api/users` | Create a user |
| PUT | `/api/users/:id` | Update a user |
| DELETE | `/api/users/:id` | Delete a user |
| GET | `/api/products` | Get all products |
| GET | `/api/products/:id` | Get one product |
| POST | `/api/products` | Create a product |
| PUT | `/api/products/:id` | Update a product |
| DELETE | `/api/products/:id` | Delete a product |

## Example request bodies

### Create user — `POST /api/users`

```json
{
  "name": "Jay Patel",
  "email": "jay@example.com",
  "age": 26
}
```

### Update user — `PUT /api/users/1`

```json
{
  "age": 27
}
```

### Create product — `POST /api/products`

```json
{
  "name": "Monitor",
  "price": 12500,
  "description": "24-inch LED monitor"
}
```

### Update product — `PUT /api/products/1`

```json
{
  "price": 1599,
  "description": "Updated product description"
}
```

## Test with curl

```bash
# Get all users
curl http://localhost:5000/api/users

# Create a user
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Jay Patel","email":"jay@example.com","age":26}'

# Get all products
curl http://localhost:5000/api/products

# Create a product
curl -X POST http://localhost:5000/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Monitor","price":12500,"description":"24-inch LED monitor"}'
```

Responses are JSON. The API includes basic request validation and returns `404` when a requested record does not exist.
