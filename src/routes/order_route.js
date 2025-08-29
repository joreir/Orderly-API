const express = require('express');
const { db, admin } = require('./firebase');

const router = express.Router();

const validateOrder = (data) => {
  const errors = [];
  
  if (!data.producto_id || typeof data.producto_id !== 'string') {
    errors.push('producto_id es requerido y debe ser un string válido');
  }
  
  if (!data.cantidad || !Number.isInteger(data.cantidad) || data.cantidad < 1) {
    errors.push('cantidad es requerida y debe ser un entero mayor o igual a 1');
  }
  
  return errors;
};

router.post('/', async (req, res) => {
  try {
    const { producto_id, cantidad } = req.body;
    
    const errors = validateOrder({ producto_id, cantidad });
    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    const result = await db.runTransaction(async (transaction) => {

      const productRef = db.collection('productos').doc(producto_id);
      const productDoc = await transaction.get(productRef);
      
      if (!productDoc.exists) {
        throw new Error('Producto no encontrado');
      }
      
      const productData = productDoc.data();

      if (productData.stock < cantidad) {
        throw new Error(`Stock insuficiente. Disponible: ${productData.stock}, Solicitado: ${cantidad}`);
      }
      
      const total = productData.precio * cantidad;
      
      const orderData = {
        producto_id,
        cantidad: parseInt(cantidad),
        total: parseFloat(total.toFixed(2)),
        created_at: admin.firestore.FieldValue.serverTimestamp(),
        updated_at: admin.firestore.FieldValue.serverTimestamp()
      };
      
      const orderRef = db.collection('ordenes').doc();
      transaction.set(orderRef, orderData);

      const newStock = productData.stock - cantidad;
      transaction.update(productRef, {
        stock: newStock,
        updated_at: admin.firestore.FieldValue.serverTimestamp()
      });
      
      return {
        orderId: orderRef.id,
        orderData: {
          ...orderData,
          id: orderRef.id,
          producto: {
            id: producto_id,
            nombre: productData.nombre,
            precio: productData.precio
          }
        }
      };
    });
    
    res.status(201).json({
      success: true,
      data: result.orderData
    });
    
  } catch (error) {
    if (error.message.includes('Stock insuficiente') || error.message.includes('Producto no encontrado')) {
      res.status(400).json({ error: error.message });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, producto_id } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;
    
    let query = db.collection('ordenes');
    
    if (producto_id) {
      query = query.where('producto_id', '==', producto_id);
    }
    
    const totalSnapshot = await query.get();
    const total = totalSnapshot.size;
    
    const snapshot = await query
      .orderBy('created_at', 'desc')
      .offset(offset)
      .limit(limitNum)
      .get();
    
    const ordenes = [];

    for (const doc of snapshot.docs) {
      const orderData = doc.data();
      
      const productDoc = await db.collection('productos').doc(orderData.producto_id).get();
      const productData = productDoc.exists ? productDoc.data() : null;
      
      ordenes.push({
        id: doc.id,
        ...orderData,
        producto: productData ? {
          id: orderData.producto_id,
          nombre: productData.nombre,
          precio: productData.precio
        } : {
          id: orderData.producto_id,
          nombre: 'Producto no encontrado',
          precio: 0
        }
      });
    }
    
    res.json({
      data: ordenes,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum)
      }
    });
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});



module.exports = router;