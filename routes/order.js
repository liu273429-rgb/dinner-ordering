const express = require('express');
const router = express.Router();
const { getDish, saveOrder, generateOrderId, getOrder } = require('../utils/db');
const { sendOrderToWechat } = require('../utils/push');

// 提交订单
router.post('/api/order', async (req, res) => {
  const { items, note } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: '请至少选一道菜' });
  }

  // 验证菜品都存在
  for (const item of items) {
    const dish = getDish(item.dishId);
    if (!dish) {
      return res.status(400).json({ error: `菜品 ID ${item.dishId} 不存在` });
    }
  }

  const order = {
    id: generateOrderId(),
    items: items.map(item => {
      const dish = getDish(item.dishId);
      return { dishId: dish.id, name: dish.name, qty: item.qty || 1 };
    }),
    note: note || '',
    createdAt: new Date().toISOString(),
  };

  saveOrder(order);

  // 异步推送微信通知
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  sendOrderToWechat(order, baseUrl);

  res.json({ success: true, orderId: order.id });
});

// 订单详情/成功页
router.get('/order/:id', (req, res) => {
  const order = getOrder(req.params.id);
  if (!order) return res.status(404).send('订单不存在');
  res.render('order-confirm', { order });
});

// 历史订单页
router.get('/history', (req, res) => {
  const orders = require('../utils/db').getOrders();
  res.render('history', { orders });
});

module.exports = router;
