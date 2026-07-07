const express = require('express');
const router = express.Router();
const { getDishes } = require('../utils/db');

// 点菜主页
router.get('/', (req, res) => {
  const dishes = getDishes().filter(d => d.isAvailable);
  // 按分类分组
  const categories = {};
  const categoryOrder = ['荤菜', '素菜', '汤', '主食'];
  dishes.forEach(dish => {
    if (!categories[dish.category]) categories[dish.category] = [];
    categories[dish.category].push(dish);
  });
  // 按 categoryOrder 排序
  const sortedCategories = categoryOrder
    .filter(cat => categories[cat])
    .map(cat => ({ name: cat, dishes: categories[cat] }));

  res.render('index', { categories: sortedCategories });
});

module.exports = router;
