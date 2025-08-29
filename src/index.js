const express = require('express');
const { db, admin } = require('./firebase');

const app = express();
app.use(express.json());

app.post('/test', async (req, res) => {
  try {
    const doc = await db.collection('test').add({
      timestamp: admin.firestore.FieldValue.serverTimestamp()
    });
    res.json({ success: true, id: doc.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(3000);