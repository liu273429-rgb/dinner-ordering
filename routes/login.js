const express = require('express');
const router = express.Router();

const ORDER_PASSWORD = process.env.ORDER_PASSWORD || '5201314';

// 登录页面
router.get('/login', (req, res) => {
  if (req.cookies && req.cookies.order_auth === ORDER_PASSWORD) {
    return res.redirect('/');
  }
  res.render('gate', { error: null });
});

// 登录提交
router.post('/login', (req, res) => {
  if (req.body.password === ORDER_PASSWORD) {
    res.cookie('order_auth', ORDER_PASSWORD, { maxAge: 7 * 24 * 60 * 60 * 1000 });
    return res.redirect('/');
  }
  res.render('gate', { error: '密码不对哦，再想想～' });
});

module.exports = router;
