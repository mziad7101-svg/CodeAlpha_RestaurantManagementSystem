const express = require('express');
const pool = require('./db');

const app = express();

app.use(express.json());

// ==================== HOME ====================

app.get('/', (req, res) => {
    res.send('Restaurant Management System API is running');
});

// ==================== MENU ====================

// GET ALL MENU ITEMS
app.get('/menu', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM menu_items ORDER BY id'
        );

        res.status(200).json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET MENU ITEM BY ID
app.get('/menu/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            'SELECT * FROM menu_items WHERE id = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Menu item not found' });
        }

        res.status(200).json(result.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server error' });
    }
});

// ADD MENU ITEM
app.post('/menu', async (req, res) => {
    try {
        const { name, description, price, category } = req.body;

        if (!name || price === undefined || !category) {
            return res.status(400).json({
                message: 'Name, price and category are required'
            });
        }

        if (Number(price) < 0 || isNaN(Number(price))) {
            return res.status(400).json({
                message: 'Price must be a valid non-negative number'
            });
        }

        const result = await pool.query(
            `INSERT INTO menu_items (name, description, price, category)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [name, description || null, price, category]
        );

        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server error' });
    }
});

// UPDATE MENU ITEM
app.put('/menu/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, price, category, is_available } = req.body;

        if (!name || price === undefined || !category) {
            return res.status(400).json({
                message: 'Name, price and category are required'
            });
        }

        if (Number(price) < 0 || isNaN(Number(price))) {
            return res.status(400).json({
                message: 'Price must be a valid non-negative number'
            });
        }

        const result = await pool.query(
            `UPDATE menu_items
             SET name = $1,
                 description = $2,
                 price = $3,
                 category = $4,
                 is_available = $5
             WHERE id = $6
             RETURNING *`,
            [name, description || null, price, category,
                is_available === undefined ? true : is_available, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Menu item not found' });
        }

        res.status(200).json(result.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server error' });
    }
});

// DELETE MENU ITEM
app.delete('/menu/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            'DELETE FROM menu_items WHERE id = $1 RETURNING *',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Menu item not found' });
        }

        res.status(200).json({ message: 'Menu item deleted successfully' });
    } catch (err) {
        console.error(err.message);

        if (err.code === '23503') {
            return res.status(409).json({
                message: 'Cannot delete this menu item because it is used in orders'
            });
        }

        res.status(500).json({ message: 'Server error' });
    }
});

// ==================== TABLES ====================

// GET ALL TABLES
app.get('/tables', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM restaurant_tables ORDER BY table_number'
        );

        res.status(200).json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET TABLE BY ID
app.get('/tables/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            'SELECT * FROM restaurant_tables WHERE id = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Table not found' });
        }

        res.status(200).json(result.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server error' });
    }
});

// ADD TABLE
app.post('/tables', async (req, res) => {
    try {
        const { table_number, capacity } = req.body;

        if (table_number === undefined || capacity === undefined) {
            return res.status(400).json({
                message: 'Table number and capacity are required'
            });
        }

        if (!Number.isInteger(Number(table_number)) ||
            !Number.isInteger(Number(capacity)) ||
            Number(table_number) <= 0 ||
            Number(capacity) <= 0) {
            return res.status(400).json({
                message: 'Table number and capacity must be positive integers'
            });
        }

        const result = await pool.query(
            `INSERT INTO restaurant_tables (table_number, capacity)
             VALUES ($1, $2)
             RETURNING *`,
            [table_number, capacity]
        );

        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err.message);

        if (err.code === '23505') {
            return res.status(409).json({
                message: 'Table number already exists'
            });
        }

        res.status(500).json({ message: 'Server error' });
    }
});

// UPDATE TABLE
app.put('/tables/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { table_number, capacity, is_available } = req.body;

        if (table_number === undefined || capacity === undefined) {
            return res.status(400).json({
                message: 'Table number and capacity are required'
            });
        }

        if (!Number.isInteger(Number(table_number)) ||
            !Number.isInteger(Number(capacity)) ||
            Number(table_number) <= 0 ||
            Number(capacity) <= 0) {
            return res.status(400).json({
                message: 'Table number and capacity must be positive integers'
            });
        }

        const result = await pool.query(
            `UPDATE restaurant_tables
             SET table_number = $1,
                 capacity = $2,
                 is_available = $3
             WHERE id = $4
             RETURNING *`,
            [table_number, capacity,
                is_available === undefined ? true : is_available, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Table not found' });
        }

        res.status(200).json(result.rows[0]);
    } catch (err) {
        console.error(err.message);

        if (err.code === '23505') {
            return res.status(409).json({
                message: 'Table number already exists'
            });
        }

        res.status(500).json({ message: 'Server error' });
    }
});

// DELETE TABLE
app.delete('/tables/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            'DELETE FROM restaurant_tables WHERE id = $1 RETURNING *',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Table not found' });
        }

        res.status(200).json({ message: 'Table deleted successfully' });
    } catch (err) {
        console.error(err.message);

        if (err.code === '23503') {
            return res.status(409).json({
                message: 'Cannot delete this table because it has reservations or orders'
            });
        }

        res.status(500).json({ message: 'Server error' });
    }
});

// ==================== RESERVATIONS ====================

// GET ALL RESERVATIONS
app.get('/reservations', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT r.*, t.table_number
             FROM reservations r
             LEFT JOIN restaurant_tables t ON r.table_id = t.id
             ORDER BY r.reservation_date`
        );

        res.status(200).json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET RESERVATION BY ID
app.get('/reservations/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `SELECT r.*, t.table_number
             FROM reservations r
             LEFT JOIN restaurant_tables t ON r.table_id = t.id
             WHERE r.id = $1`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Reservation not found' });
        }

        res.status(200).json(result.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server error' });
    }
});

// CREATE RESERVATION
app.post('/reservations', async (req, res) => {
    try {
        const {
            customer_name,
            customer_phone,
            reservation_date,
            number_of_guests,
            table_id
        } = req.body;

        if (!customer_name || !customer_phone || !reservation_date ||
            number_of_guests === undefined || !table_id) {
            return res.status(400).json({
                message: 'All reservation fields are required'
            });
        }

        if (!Number.isInteger(Number(number_of_guests)) ||
            Number(number_of_guests) <= 0) {
            return res.status(400).json({
                message: 'Number of guests must be a positive integer'
            });
        }

        const reservationTime = new Date(reservation_date);

        if (isNaN(reservationTime.getTime()) ||
            reservationTime <= new Date()) {
            return res.status(400).json({
                message: 'Reservation date must be a valid future date'
            });
        }

        const tableResult = await pool.query(
            'SELECT * FROM restaurant_tables WHERE id = $1',
            [table_id]
        );

        if (tableResult.rows.length === 0) {
            return res.status(404).json({ message: 'Table not found' });
        }

        const table = tableResult.rows[0];

        if (Number(number_of_guests) > table.capacity) {
            return res.status(400).json({
                message: 'Number of guests exceeds table capacity'
            });
        }

        const conflict = await pool.query(
            `SELECT id FROM reservations
             WHERE table_id = $1
             AND status = 'confirmed'
             AND reservation_date < $2::timestamp + INTERVAL '2 hours'
             AND reservation_date > $2::timestamp - INTERVAL '2 hours'`,
            [table_id, reservation_date]
        );

        if (conflict.rows.length > 0) {
            return res.status(409).json({
                message: 'Table is already reserved around this time'
            });
        }

        const result = await pool.query(
            `INSERT INTO reservations
                (customer_name, customer_phone, reservation_date,
                 number_of_guests, table_id)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
            [customer_name, customer_phone, reservation_date,
                number_of_guests, table_id]
        );

        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server error' });
    }
});

// UPDATE RESERVATION
app.put('/reservations/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const {
            customer_name,
            customer_phone,
            reservation_date,
            number_of_guests,
            table_id,
            status
        } = req.body;

        if (!customer_name || !customer_phone || !reservation_date ||
            number_of_guests === undefined || !table_id) {
            return res.status(400).json({
                message: 'All reservation fields are required'
            });
        }

        if (!Number.isInteger(Number(number_of_guests)) ||
            Number(number_of_guests) <= 0) {
            return res.status(400).json({
                message: 'Number of guests must be a positive integer'
            });
        }

        const tableResult = await pool.query(
            'SELECT * FROM restaurant_tables WHERE id = $1',
            [table_id]
        );

        if (tableResult.rows.length === 0) {
            return res.status(404).json({ message: 'Table not found' });
        }

        if (Number(number_of_guests) > tableResult.rows[0].capacity) {
            return res.status(400).json({
                message: 'Number of guests exceeds table capacity'
            });
        }

        const conflict = await pool.query(
            `SELECT id FROM reservations
             WHERE table_id = $1
             AND status = 'confirmed'
             AND id <> $2
             AND reservation_date < $3::timestamp + INTERVAL '2 hours'
             AND reservation_date > $3::timestamp - INTERVAL '2 hours'`,
            [table_id, id, reservation_date]
        );

        if (conflict.rows.length > 0) {
            return res.status(409).json({
                message: 'Table is already reserved around this time'
            });
        }

        const result = await pool.query(
            `UPDATE reservations
             SET customer_name = $1,
                 customer_phone = $2,
                 reservation_date = $3,
                 number_of_guests = $4,
                 table_id = $5,
                 status = $6
             WHERE id = $7
             RETURNING *`,
            [customer_name, customer_phone, reservation_date,
                number_of_guests, table_id,
                status || 'confirmed', id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Reservation not found' });
        }

        res.status(200).json(result.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server error' });
    }
});

// CANCEL RESERVATION
app.delete('/reservations/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `UPDATE reservations
             SET status = 'cancelled'
             WHERE id = $1
             RETURNING *`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Reservation not found' });
        }

        res.status(200).json({
            message: 'Reservation cancelled successfully',
            reservation: result.rows[0]
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server error' });
    }
});

// ==================== ORDERS ====================

// GET ALL ORDERS
app.get('/orders', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT o.*, t.table_number
             FROM orders o
             LEFT JOIN restaurant_tables t ON o.table_id = t.id
             ORDER BY o.id DESC`
        );

        res.status(200).json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET ORDER BY ID WITH ITEMS
app.get('/orders/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const orderResult = await pool.query(
            `SELECT o.*, t.table_number
             FROM orders o
             LEFT JOIN restaurant_tables t ON o.table_id = t.id
             WHERE o.id = $1`,
            [id]
        );

        if (orderResult.rows.length === 0) {
            return res.status(404).json({ message: 'Order not found' });
        }

        const itemsResult = await pool.query(
            `SELECT oi.*, m.name AS menu_item_name
             FROM order_items oi
             JOIN menu_items m ON oi.menu_item_id = m.id
             WHERE oi.order_id = $1`,
            [id]
        );

        res.status(200).json({
            order: orderResult.rows[0],
            items: itemsResult.rows
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server error' });
    }
});

// CREATE ORDER
app.post('/orders', async (req, res) => {
    const client = await pool.connect();

    try {
        const { table_id, order_type, items } = req.body;

        if (!order_type || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                message: 'Order type and at least one item are required'
            });
        }

        if (!['dine-in', 'takeaway', 'delivery'].includes(order_type)) {
            return res.status(400).json({
                message: 'Order type must be dine-in, takeaway or delivery'
            });
        }

        if (order_type === 'dine-in' && !table_id) {
            return res.status(400).json({
                message: 'Table ID is required for dine-in orders'
            });
        }

        await client.query('BEGIN');

        if (table_id) {
            const tableResult = await client.query(
                'SELECT * FROM restaurant_tables WHERE id = $1',
                [table_id]
            );

            if (tableResult.rows.length === 0) {
                await client.query('ROLLBACK');
                return res.status(404).json({ message: 'Table not found' });
            }
        }

        let totalPrice = 0;
        const processedItems = [];

        for (const item of items) {
            const { menu_item_id, quantity } = item;

            if (!Number.isInteger(Number(quantity)) || Number(quantity) <= 0) {
                await client.query('ROLLBACK');
                return res.status(400).json({
                    message: 'Each item quantity must be a positive integer'
                });
            }

            const menuResult = await client.query(
                `SELECT * FROM menu_items
                 WHERE id = $1 AND is_available = TRUE`,
                [menu_item_id]
            );

            if (menuResult.rows.length === 0) {
                await client.query('ROLLBACK');
                return res.status(404).json({
                    message: `Menu item ${menu_item_id} not found or unavailable`
                });
            }

            const menuItem = menuResult.rows[0];
            const subtotal = Number(menuItem.price) * Number(quantity);

            totalPrice += subtotal;

            processedItems.push({
                menu_item_id,
                quantity: Number(quantity),
                unit_price: menuItem.price,
                subtotal,
                menu_item_name: menuItem.name
            });
        }

        const orderResult = await client.query(
            `INSERT INTO orders (table_id, order_type, total_price)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [table_id || null, order_type, totalPrice]
        );

        const order = orderResult.rows[0];

        for (const item of processedItems) {
            await client.query(
                `INSERT INTO order_items
                    (order_id, menu_item_id, quantity, unit_price, subtotal)
                 VALUES ($1, $2, $3, $4, $5)`,
                [order.id, item.menu_item_id, item.quantity,
                    item.unit_price, item.subtotal]
            );

            // Simple inventory auto-update:
            // Inventory item name must match the menu item name.
            await client.query(
                `UPDATE inventory
                 SET quantity = quantity - $1,
                     updated_at = CURRENT_TIMESTAMP
                 WHERE item_name = $2
                 AND quantity >= $1`,
                [item.quantity, item.menu_item_name]
            );
        }

        await client.query('COMMIT');

        res.status(201).json({
            order,
            items: processedItems
        });
    } catch (err) {
        await client.query('ROLLBACK');
        console.error(err.message);
        res.status(500).json({ message: 'Server error' });
    } finally {
        client.release();
    }
});

// UPDATE ORDER STATUS
app.put('/orders/:id/status', async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const allowedStatuses = [
            'pending',
            'preparing',
            'ready',
            'completed',
            'cancelled'
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: 'Invalid order status'
            });
        }

        const result = await pool.query(
            `UPDATE orders
             SET status = $1
             WHERE id = $2
             RETURNING *`,
            [status, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Order not found' });
        }

        res.status(200).json(result.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server error' });
    }
});

// ==================== INVENTORY ====================

// GET ALL INVENTORY
app.get('/inventory', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT *,
             CASE
                 WHEN quantity <= low_stock_threshold THEN TRUE
                 ELSE FALSE
             END AS is_low_stock
             FROM inventory
             ORDER BY item_name`
        );

        res.status(200).json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET INVENTORY ITEM BY ID
app.get('/inventory/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            'SELECT * FROM inventory WHERE id = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Inventory item not found' });
        }

        res.status(200).json(result.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server error' });
    }
});

// ADD INVENTORY ITEM
app.post('/inventory', async (req, res) => {
    try {
        const { item_name, quantity, unit, low_stock_threshold } = req.body;

        if (!item_name || quantity === undefined || !unit) {
            return res.status(400).json({
                message: 'Item name, quantity and unit are required'
            });
        }

        if (Number(quantity) < 0 || isNaN(Number(quantity))) {
            return res.status(400).json({
                message: 'Quantity must be a non-negative number'
            });
        }

        const result = await pool.query(
            `INSERT INTO inventory
                (item_name, quantity, unit, low_stock_threshold)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [item_name, quantity, unit,
                low_stock_threshold === undefined ? 10 : low_stock_threshold]
        );

        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err.message);

        if (err.code === '23505') {
            return res.status(409).json({
                message: 'Inventory item already exists'
            });
        }

        res.status(500).json({ message: 'Server error' });
    }
});

// UPDATE INVENTORY ITEM
app.put('/inventory/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { item_name, quantity, unit, low_stock_threshold } = req.body;

        if (!item_name || quantity === undefined || !unit) {
            return res.status(400).json({
                message: 'Item name, quantity and unit are required'
            });
        }

        if (Number(quantity) < 0 || isNaN(Number(quantity))) {
            return res.status(400).json({
                message: 'Quantity must be a non-negative number'
            });
        }

        const result = await pool.query(
            `UPDATE inventory
             SET item_name = $1,
                 quantity = $2,
                 unit = $3,
                 low_stock_threshold = $4,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $5
             RETURNING *`,
            [item_name, quantity, unit,
                low_stock_threshold === undefined ? 10 : low_stock_threshold, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Inventory item not found' });
        }

        res.status(200).json(result.rows[0]);
    } catch (err) {
        console.error(err.message);

        if (err.code === '23505') {
            return res.status(409).json({
                message: 'Inventory item already exists'
            });
        }

        res.status(500).json({ message: 'Server error' });
    }
});

// DELETE INVENTORY ITEM
app.delete('/inventory/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            'DELETE FROM inventory WHERE id = $1 RETURNING *',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Inventory item not found' });
        }

        res.status(200).json({ message: 'Inventory item deleted successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server error' });
    }
});

// ==================== SERVER ====================

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});