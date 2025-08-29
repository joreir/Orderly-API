const express = require('express');
const { notFoundHandler, errorHandler } = require('./middleware/error');

const productRoutes = require('./routes/product_route');
const orderRoutes = require('./routes/order_route');

const app = express();
app.use(express.json());

app.use('/api/v1/productos', productRoutes);
app.use('/api/v1/ordenes', orderRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API ejecutándose en puerto ${PORT}`));