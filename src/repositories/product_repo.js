const { db, admin } = require('../firebase');

const collection = () => db.collection('productos');

const createProduct = async ({ nombre, precio, stock }) => {
  const now = admin.firestore.FieldValue.serverTimestamp();
  const productData = {
    nombre: nombre.trim(),
    precio: Number(precio),
    stock: Number(stock),
    created_at: now,
    updated_at: now,
  };
  const docRef = await collection().add(productData);
  return { id: docRef.id, ...productData };
};

const findByName = async (nombre) => {
  const snapshot = await collection().where('nombre', '==', nombre.trim()).get();
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
};

const findById = async (id) => {
  const doc = await collection().doc(id).get();
  return doc.exists ? { id: doc.id, ...doc.data() } : null;
};

const updateById = async (id, update) => {
  const payload = { ...update, updated_at: admin.firestore.FieldValue.serverTimestamp() };
  await collection().doc(id).update(payload);
  const updated = await collection().doc(id).get();
  return { id: updated.id, ...updated.data() };
};

const deleteById = async (id) => {
  await collection().doc(id).delete();
};

const listProducts = async ({ page = 1, limit = 10, q }) => {
  const pageNum = Number(page);
  const limitNum = Number(limit);
  const offset = (pageNum - 1) * limitNum;

  let query = collection();
  if (q) {
    query = query.where('nombre', '>=', q).where('nombre', '<=', q + '\uf8ff');
  }

  const totalSnapshot = await query.get();
  const total = totalSnapshot.size;

  const snapshot = await query.orderBy('created_at', 'desc').offset(offset).limit(limitNum).get();
  const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  return { data, pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) } };
};

module.exports = {
  createProduct,
  findByName,
  findById,
  updateById,
  deleteById,
  listProducts,
};
