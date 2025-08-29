const { db, admin } = require('../firebase');

const collection = () => db.collection('ordenes');

const createOrderWithTransaction = async ({ producto_id, cantidad }) => {
  return db.runTransaction(async (transaction) => {
    const productRef = db.collection('productos').doc(producto_id);
    const productDoc = await transaction.get(productRef);

    if (!productDoc.exists) {
      const error = new Error('Producto no encontrado');
      error.statusCode = 404;
      error.code = 'PRODUCT_NOT_FOUND';
      throw error;
    }

    const productData = productDoc.data();

    if (productData.stock < Number(cantidad)) {
      const error = new Error(`Stock insuficiente. Disponible: ${productData.stock}, Solicitado: ${cantidad}`);
      error.statusCode = 400;
      error.code = 'INSUFFICIENT_STOCK';
      error.details = {
        available: productData.stock,
        requested: cantidad,
        product_id: producto_id
      };
      throw error;
    }

    const total = Number(productData.precio) * Number(cantidad);

    const orderData = {
      producto_id,
      cantidad: Number(cantidad),
      total: Number(total.toFixed(2)),
      created_at: admin.firestore.FieldValue.serverTimestamp(),
      updated_at: admin.firestore.FieldValue.serverTimestamp(),
    };

    const orderRef = collection().doc();
    transaction.set(orderRef, orderData);

    const newStock = productData.stock - Number(cantidad);
    transaction.update(productRef, {
      stock: newStock,
      updated_at: admin.firestore.FieldValue.serverTimestamp(),
    });

    return { id: orderRef.id, ...orderData, producto: { id: producto_id, nombre: productData.nombre, precio: productData.precio } };
  });
};

const listOrders = async ({ page = 1, limit = 10, producto_id }) => {
  const pageNum = Number(page);
  const limitNum = Number(limit);
  const offset = (pageNum - 1) * limitNum;

  let query = collection();
  if (producto_id) {
    query = query.where('producto_id', '==', producto_id);
  }

  const totalSnapshot = await query.get();
  const total = totalSnapshot.size;

  const snapshot = await query.orderBy('created_at', 'desc').offset(offset).limit(limitNum).get();
  const ordenes = [];

  for (const doc of snapshot.docs) {
    const orderData = doc.data();
    const productDoc = await db.collection('productos').doc(orderData.producto_id).get();
    const productData = productDoc.exists ? productDoc.data() : null;

    ordenes.push({
      id: doc.id,
      ...orderData,
      producto: productData
        ? { id: orderData.producto_id, nombre: productData.nombre, precio: productData.precio }
        : { id: orderData.producto_id, nombre: 'Producto no encontrado', precio: 0 },
    });
  }

  return { data: ordenes, pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) } };
};

module.exports = { createOrderWithTransaction, listOrders };
