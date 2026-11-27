# Inventory and Data Management System

A RESTful inventory backend built for Assignment 3 using only Node.js, Express.js, MongoDB, Mongoose and dotenv.

## Features

- Mongoose Product schema with required fields and validation
- Create, read, update and delete product APIs
- Product listing with category filtering, price filtering, text search, sorting and pagination
- Safe stock adjustment using a single MongoDB update operation
- Low-stock report (`quantity <= reorderLevel`)
- Category-wise inventory aggregation
- Centralized error handling
- Environment variables loaded with dotenv

## Requirements

- Node.js 18 or later
- npm
- MongoDB Community Server running locally, or a MongoDB connection URI
- Postman or another HTTP client for testing

## Setup

1. Extract the ZIP and open the project folder in VS Code or a terminal.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Create your local environment file by copying `.env.example` to `.env`.
4. Make sure MongoDB is running.
5. Update `MONGO_URI` in `.env` if your MongoDB connection string is different.
6. Start the server:

   ```bash
   npm start
   ```

   For development with Node's watch mode:

   ```bash
   npm run dev
   ```

The API runs at `http://localhost:5000` by default. A successful start prints the MongoDB connection message and server port.

## API endpoints

Base URL: `http://localhost:5000`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Check that the API is running |
| POST | `/api/products` | Create a product |
| GET | `/api/products` | List products |
| GET | `/api/products/:id` | Get one product |
| PUT | `/api/products/:id` | Update product details |
| DELETE | `/api/products/:id` | Delete a product |
| PATCH | `/api/products/:id/stock` | Increase or decrease stock |
| GET | `/api/products/low-stock` | Get low-stock products |
| GET | `/api/products/summary` | Get category-wise inventory summary |

## Example requests

### Create a product

`POST http://localhost:5000/api/products`

Body (JSON):

```json
{
  "name": "Gel Pen Pack of 15",
  "sku": "STNY-PN-713",
  "category": "Stationery",
  "price": 120,
  "quantity": 40,
  "reorderLevel": 20,
  "supplier": "Cello Pens"
}
```

### List, filter, sort and paginate

`GET http://localhost:5000/api/products?page=1&limit=10&category=Stationery&sortBy=price&order=asc`

Supported query parameters:
- `page`: page number (default `1`)
- `limit`: records per page (default `10`, maximum `100`)
- `category`: case-insensitive exact category filter
- `minPrice`, `maxPrice`: price range
- `search`: searches product name, SKU and supplier
- `sortBy`: `name`, `sku`, `category`, `price`, `quantity` or `createdAt`
- `order`: `asc` or `desc` (default `desc`)

### Get one product

`GET http://localhost:5000/api/products/PRODUCT_ID`

Replace `PRODUCT_ID` with the `_id` returned when creating a product.

### Update a product

`PUT http://localhost:5000/api/products/PRODUCT_ID`

Body (JSON):

```json
{
  "price": 140,
  "quantity": 60
}
```

### Adjust stock

`PATCH http://localhost:5000/api/products/PRODUCT_ID/stock`

Body (JSON):

```json
{
  "change": 10
}
```

Use a positive integer to restock and a negative integer to record a sale. The API prevents stock from becoming negative.

### Delete a product

`DELETE http://localhost:5000/api/products/PRODUCT_ID`

### Low-stock report

`GET http://localhost:5000/api/products/low-stock`

Returns products whose quantity is less than or equal to their reorder level.

### Category summary

`GET http://localhost:5000/api/products/summary`

Returns item count, total quantity, total stock value and average price grouped by category.

## Product fields

| Field | Type | Notes |
|---|---|---|
| `name` | String | Required |
| `sku` | String | Required, unique and stored uppercase |
| `category` | String | Required |
| `price` | Number | Required, minimum 0 |
| `quantity` | Number | Minimum 0, default 0 |
| `reorderLevel` | Number | Minimum 0, default 5 |
| `supplier` | String | Default `Not specified` |

The schema also adds `createdAt` and `updatedAt` timestamps and a virtual `stockValue` (`price * quantity`).

## Project structure

```text
inventory-data-management-system/
├── config/
│   └── db.js
├── middleware/
│   └── errorHandler.js
├── models/
│   └── product.js
├── routes/
│   └── productRoutes.js
├── .env.example
├── .gitignore
├── ORIGINAL-SOURCE.txt
├── package.json
├── README.md
└── server.js
```

## Important notes

- `ORIGINAL-SOURCE.txt` is included as an unchanged copy of the supplied TXT file.
- The supplied TXT repeats the Product model under its “routes - product routes -” heading rather than providing route handlers. The working API routes are therefore implemented in the separate `routes/productRoutes.js` file; the original source copy has not been edited.
- The supplied `server.js`, database connection, Product model and package dependency versions are retained in their corresponding project files.
- Do not upload your real `.env` file to GitHub. Only `.env.example` should be committed.
- This is a backend REST API; use Postman to send requests and inspect JSON responses. No frontend/admin panel is included because the assignment restricts the stack and asks for backend API functionality.

## Troubleshooting

- **MongoDB connection failed:** Check that MongoDB is running and that `MONGO_URI` is correct.
- **Port already in use:** Change `PORT` in `.env`.
- **Duplicate SKU:** Each product must have a unique SKU.
- **Validation error:** Check required fields and ensure price, quantity and reorder level are not negative.
