const express = require('express');
const { db, admin } = require('./firebase');

const app = express();
app.use(express.json());


const validateProduct = (data, isUpdate = false) => {
  const errors = [];
  
  if (!isUpdate || data.nombre !== undefined) {
    if (!data.nombre || typeof data.nombre !== 'string' || data.nombre.trim() === '') {
      errors.push('nombre es requerido y debe ser un string válido');
    }
  }
  
  if (!isUpdate || data.precio !== undefined) {
    if (data.precio === undefined || data.precio === null || data.precio <= 0) {
      errors.push('precio es requerido y debe ser mayor a 0');
    }
  }
  
  if (!isUpdate || data.stock !== undefined) {
    if (data.stock === undefined || data.stock === null || data.stock < 0 || !Number.isInteger(data.stock)) {
      errors.push('stock es requerido y debe ser un entero mayor o igual a 0');
    }
  }
  
  return errors;
};

app.post('/api/v1/productos', async (req, res) => {
  try {
    const { nombre, precio, stock } = req.body;
    
    const errors = validateProduct({ nombre, precio, stock });
    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }
    
    const existingProduct = await db.collection('productos')
      .where('nombre', '==', nombre.trim())
      .get();
    
    if (!existingProduct.empty) {
      return res.status(409).json({ error: 'El nombre del producto ya existe' });
    }
    
    const productData = {
      nombre: nombre.trim(),
      precio: parseFloat(precio),
      stock: parseInt(stock),
      created_at: admin.firestore.FieldValue.serverTimestamp(),
      updated_at: admin.firestore.FieldValue.serverTimestamp()
    };
    
    const doc = await db.collection('productos').add(productData);
    
    res.status(201).json({
      success: true,
      id: doc.id,
      data: { ...productData, id: doc.id }
    });
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/v1/productos', async (req, res) => {
  try {
    const { page = 1, limit = 10, q } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;
    
    let query = db.collection('productos');
    
    if (q) {
      query = query.where('nombre', '>=', q)
                   .where('nombre', '<=', q + '\uf8ff');
    }
    
    const totalSnapshot = await query.get();
    const total = totalSnapshot.size;
    
    const snapshot = await query
      .orderBy('created_at', 'desc')
      .offset(offset)
      .limit(limitNum)
      .get();
    
    const productos = [];
    snapshot.forEach(doc => {
      productos.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    res.json({
      data: productos,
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

app.get('/api/v1/productos/:id', async (req, res) => {
  try {
    const doc = await db.collection('productos').doc(req.params.id).get();
    
    if (!doc.exists) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    
    res.json({
      id: doc.id,
      ...doc.data()
    });
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


app.put('/api/v1/productos/:id', async (req, res) => {
  try {
    const { nombre, precio, stock } = req.body;
    const productId = req.params.id;
    
    const productDoc = await db.collection('productos').doc(productId).get();
    if (!productDoc.exists) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    const errors = validateProduct({ nombre, precio, stock }, true);
    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }
    
    const updateData = {
      updated_at: admin.firestore.FieldValue.serverTimestamp()
    };
    
    if (nombre !== undefined) {

      const existingProduct = await db.collection('productos')
        .where('nombre', '==', nombre.trim())
        .get();
      
      const isDuplicate = existingProduct.docs.some(doc => doc.id !== productId);
      
      if (isDuplicate) {
        return res.status(409).json({ error: 'El nombre del producto ya existe' });
      }
      
      updateData.nombre = nombre.trim();
    }
    
    if (precio !== undefined) {
      updateData.precio = parseFloat(precio);
    }
    
    if (stock !== undefined) {
      updateData.stock = parseInt(stock);
    }
    
    await db.collection('productos').doc(productId).update(updateData);
    

    const updatedDoc = await db.collection('productos').doc(productId).get();
    
    res.json({
      success: true,
      data: {
        id: updatedDoc.id,
        ...updatedDoc.data()
      }
    });
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/v1/productos/:id', async (req, res) => {
  try {
    const productId = req.params.id;
    
    const productDoc = await db.collection('productos').doc(productId).get();
    if (!productDoc.exists) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    await db.collection('productos').doc(productId).delete();
    
    res.json({ success: true, message: 'Producto eliminado exitosamente' });
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(3000, () => {
  console.log('API ejecutándose en puerto 3000');
});