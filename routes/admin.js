const express = require('express');
const router = express.Router();
const { getDishes, getDish, saveDish, deleteDish, getOrders, getSuggestions, updateSuggestion } = require('../utils/db');
const upload = require('../utils/upload');

// 简单密码验证中间件
const authMiddleware = (req, res, next) => {
  const password = process.env.ADMIN_PASSWORD || '123456';
  const token = req.query.token || '';

  if (token === password) return next();

  if (req.method === 'POST' && req.body.password === password) {
    return res.redirect(`/admin?token=${password}`);
  }

  if (req.method === 'GET' && !token) {
    return res.render('admin/login');
  }

  res.status(401).send('密码错误');
};

router.use(authMiddleware);

// 管理首页 - 菜品列表
router.get('/', (req, res) => {
  const dishes = getDishes();
  const suggestions = getSuggestions().filter(s => s.status === 'pending');
  const password = process.env.ADMIN_PASSWORD || '123456';
  res.render('admin/dishes', { dishes, suggestions, token: password });
});

// 新增菜品表单
router.get('/dish/new', (req, res) => {
  const password = process.env.ADMIN_PASSWORD || '123456';
  res.render('admin/dish-form', {
    dish: null,
    token: password,
    prefillName: req.query.name || '',
    prefillDesc: req.query.desc || '',
  });
});

// 保存新菜品（含图片上传）
router.post('/dish', (req, res) => {
  upload.single('image')(req, res, (err) => {
    const { name, category, description, isRecommended } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : (req.body.image || '');
    saveDish({
      id: null,
      name,
      category,
      image,
      description: description || '',
      isAvailable: true,
      isRecommended: isRecommended === 'on' || isRecommended === 'true',
    });
    const password = process.env.ADMIN_PASSWORD || '123456';
    res.redirect(`/admin?token=${password}`);
  });
});

// 编辑菜品表单
router.get('/dish/:id/edit', (req, res) => {
  const dish = getDish(parseInt(req.params.id));
  if (!dish) return res.status(404).send('菜品不存在');
  const password = process.env.ADMIN_PASSWORD || '123456';
  res.render('admin/dish-form', { dish, token: password });
});

// 更新菜品（含图片上传）
router.post('/dish/:id', (req, res) => {
  upload.single('image')(req, res, (err) => {
    const id = parseInt(req.params.id);
    const old = getDish(id);
    if (!old) return res.status(404).send('菜品不存在');

    const { name, category, description, isRecommended } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : (req.body.image || old.image || '');
    saveDish({
      ...old,
      name,
      category,
      image,
      description: description || '',
      isRecommended: isRecommended === 'on' || isRecommended === 'true',
    });
    const password = process.env.ADMIN_PASSWORD || '123456';
    res.redirect(`/admin?token=${password}`);
  });
});

// 切换上架/下架
router.post('/dish/:id/toggle', (req, res) => {
  const id = parseInt(req.params.id);
  const dish = getDish(id);
  if (!dish) return res.status(404).send('菜品不存在');
  saveDish({ ...dish, isAvailable: !dish.isAvailable });
  const password = process.env.ADMIN_PASSWORD || '123456';
  res.redirect(`/admin?token=${password}`);
});

// 删除菜品
router.post('/dish/:id/delete', (req, res) => {
  deleteDish(parseInt(req.params.id));
  const password = process.env.ADMIN_PASSWORD || '123456';
  res.redirect(`/admin?token=${password}`);
});

// ===== 菜品建议管理 =====
router.get('/suggestions', (req, res) => {
  const suggestions = getSuggestions();
  const password = process.env.ADMIN_PASSWORD || '123456';
  res.render('admin/suggestions', { suggestions, token: password });
});

// 采纳建议 → 跳转到新增菜品页面并预填
router.get('/suggestions/:id/accept', (req, res) => {
  const id = parseInt(req.params.id);
  const suggestion = getSuggestions().find(s => s.id === id);
  if (!suggestion) return res.status(404).send('建议不存在');
  updateSuggestion(id, { status: 'added' });
  // 预填到新增菜品表单（通过查询参数）
  const password = process.env.ADMIN_PASSWORD || '123456';
  res.redirect(`/admin/dish/new?token=${password}&name=${encodeURIComponent(suggestion.name)}&desc=${encodeURIComponent(suggestion.description || '')}`);
});

// 忽略建议
router.post('/suggestions/:id/dismiss', (req, res) => {
  updateSuggestion(parseInt(req.params.id), { status: 'dismissed' });
  const password = process.env.ADMIN_PASSWORD || '123456';
  res.redirect(`/admin/suggestions?token=${password}`);
});

// 订单管理
router.get('/orders', (req, res) => {
  const orders = getOrders();
  const password = process.env.ADMIN_PASSWORD || '123456';
  res.render('admin/orders', { orders, token: password });
});

module.exports = router;
