const ORDER_PASSWORD = process.env.ORDER_PASSWORD || '5201314';

// 前台页面的密码验证中间件
function requireOrderAuth(req, res, next) {
  // 放行不需要密码的路径
  const openPaths = ['/login', '/admin', '/uploads', '/api/', '/style.css', '/app.js'];
  const isOpen = openPaths.some(p => req.path === p || req.path.startsWith(p));
  if (isOpen) {
    return next();
  }
  // 验证cookie
  if (req.cookies && req.cookies.order_auth === ORDER_PASSWORD) {
    return next();
  }
  // 重定向到登录页
  res.redirect('/login');
}

module.exports = { requireOrderAuth };
