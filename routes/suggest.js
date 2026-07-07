const express = require('express');
const router = express.Router();
const { saveSuggestion } = require('../utils/db');

// 提交菜品建议
router.post('/api/suggest', (req, res) => {
  const { name, description } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ error: '请输入菜名' });
  }
  saveSuggestion({
    name: name.trim(),
    description: (description || '').trim(),
    status: 'pending',
  });
  res.json({ success: true });
});

module.exports = router;
