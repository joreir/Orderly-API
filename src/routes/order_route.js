const express = require('express');
const orderController = require('../controllers/order_controller');

const router = express.Router();

router.post('/', orderController.create);
router.get('/', orderController.list);

module.exports = router;