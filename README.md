# Restaurant Management System

A RESTful API for managing a restaurant using Node.js, Express, and PostgreSQL.

## Features

- **Menu Management:** Create, read, update, and delete menu items.
- **Table Management:** Manage restaurant tables and their capacity.
- **Reservations:** Create, view, update, and cancel reservations.
- **Orders:** Create orders, calculate total prices, and manage order statuses.
- **Order Items:** Store items and quantities for each order.
- **Inventory Management:** Track inventory items, quantities, and low-stock levels.
- **Database Integration:** PostgreSQL database with relational tables.
- **API Testing:** Tested using Postman.

## Technologies Used

- Node.js
- Express.js
- PostgreSQL
- pg
- dotenv
- Postman

## Database Tables

- `menu_items`
- `restaurant_tables`
- `reservations`
- `orders`
- `order_items`
- `inventory`

## Installation

1. Clone the repository:

```bash
git clone YOUR_REPOSITORY_URL
```

2. Navigate to the project directory:

```bash
cd Restaurant-Management-System
```

3. Install dependencies:

```bash
npm install
```

4. Create a `.env` file and configure your PostgreSQL database credentials:

```env
DB_USER=your_username
DB_HOST=localhost
DB_NAME=restaurant_management
DB_PASSWORD=your_password
DB_PORT=5432
```

5. Create the database in PostgreSQL and execute the SQL commands in `schema.sql`.

6. Start the server:

```bash
node index.js
```

The server will run on:

```text
http://localhost:3000
```

## API Endpoints

### Menu

| Method | Endpoint    | Description         |
| ------ | ----------- | ------------------- |
| GET    | `/menu`     | Get all menu items  |
| GET    | `/menu/:id` | Get menu item by ID |
| POST   | `/menu`     | Create menu item    |
| PUT    | `/menu/:id` | Update menu item    |
| DELETE | `/menu/:id` | Delete menu item    |

### Tables

| Method | Endpoint      | Description     |
| ------ | ------------- | --------------- |
| GET    | `/tables`     | Get all tables  |
| GET    | `/tables/:id` | Get table by ID |
| POST   | `/tables`     | Create table    |
| PUT    | `/tables/:id` | Update table    |
| DELETE | `/tables/:id` | Delete table    |

### Reservations

| Method | Endpoint            | Description           |
| ------ | ------------------- | --------------------- |
| GET    | `/reservations`     | Get all reservations  |
| GET    | `/reservations/:id` | Get reservation by ID |
| POST   | `/reservations`     | Create reservation    |
| PUT    | `/reservations/:id` | Update reservation    |
| DELETE | `/reservations/:id` | Cancel reservation    |

### Orders

| Method | Endpoint             | Description                  |
| ------ | -------------------- | ---------------------------- |
| GET    | `/orders`            | Get all orders               |
| GET    | `/orders/:id`        | Get order details with items |
| POST   | `/orders`            | Create order                 |
| PUT    | `/orders/:id/status` | Update order status          |

### Inventory

| Method | Endpoint         | Description              |
| ------ | ---------------- | ------------------------ |
| GET    | `/inventory`     | Get all inventory items  |
| GET    | `/inventory/:id` | Get inventory item by ID |
| POST   | `/inventory`     | Create inventory item    |
| PUT    | `/inventory/:id` | Update inventory item    |
| DELETE | `/inventory/:id` | Delete inventory item    |

## Testing

All main API endpoints were tested using Postman, including:

- CRUD operations
- Reservation cancellation
- Order creation
- Order status updates
- Inventory management

## Author

Created as part of the CodeAlpha Internship tasks.
