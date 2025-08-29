# Backend Technical Test –  (Node.js)

## Overview  
Build a REST API using **Node.js + Express** that implements a **CRUD** with either a relational or non-relational database, applying best practices for:  
- Architecture (layered structure).  
- Input validation.  
- Transactions.  
- Error handling.  

The domain focuses on **Products** and **Orders**.

---

## Data Models  

### Product  
- `id` (uuid / autoincrement)  
- `name` (string, required, unique)  
- `price` (decimal > 0, required)  
- `stock` (int ≥ 0, required)  
- `created_at`, `updated_at`  

### Order  
- `id` (uuid / autoincrement)  
- `product_id` (FK → Product, required)  
- `quantity` (int ≥ 1, required)  
- `total` (decimal, computed as `product.price * quantity` at purchase time)  
- `created_at`, `updated_at`  

You may use:  
- ORM (Prisma, Sequelize, TypeORM),  
- Native SQL queries,  
- Or Firebase as persistence.  

---

## Endpoints  

### Products  
- **POST** `/api/v1/products` → Create a new product.  
- **GET** `/api/v1/products` → Paginated list (`page`, `limit`) with optional search by name (`q`).  
- **GET** `/api/v1/products/:id` → Get product details.  
- **PUT** `/api/v1/products/:id` → Update product fields (validate inputs).  
- **DELETE** `/api/v1/products/:id` → Delete product (logical or physical).  

### Orders  
- **POST** `/api/v1/orders` → Create a new order in a **transaction**:  
  - Validate product stock.  
  - Deduct stock.  
  - Calculate `total` using current product price.  
- **GET** `/api/v1/orders` → Paginated list with optional filter by `product_id`.  

---

## Technical Rules  

- **Input validation** → e.g. with Joi, Zod, or a custom middleware.  
- **Transactions** in order creation:  
  - If stock is insufficient → rollback & return a consistent error.  
- **Error handling** → Unified JSON response format:  
  ```json
  {
    "message": "Error description",
    "code": "ERROR_CODE",
    "details": {}
  }

## Project Structure  
```
├── src
│   ├── controllers
│   │   ├── order_controller.js
│   │   └── product_controller.js
│   ├── middleware
│   │   ├── error.js
│   │   └── validate.js
│   ├── repositories
│   │   ├── order_repo.js
│   │   └── product_repo.js
│   ├── services
│   │   ├── order_service.js
│   │   └── product_service.js
│   ├── validators
│   │   ├── order_schema.js
│   │   └── product_schema.js
│   ├── firebase.js
│   └── index.js
├── package-lock.json
└── package.json
```
