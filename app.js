require('dotenv').config();
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// 模板引擎
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// 点菜页密码验证（仅保护前台页面路由）
const { requireOrderAuth } = require('./utils/auth');
const ORDER_PASSWORD = process.env.ORDER_PASSWORD || '5201314';

// 路由
const loginRouter = require('./routes/login');
const menuRouter = require('./routes/menu');
const orderRouter = require('./routes/order');
const suggestRouter = require('./routes/suggest');
const adminRouter = require('./routes/admin');

app.use('/', loginRouter);               // /login 不需要密码（登录页本身）
app.use('/', requireOrderAuth, menuRouter);    // 点菜页需要密码
app.use('/', requireOrderAuth, orderRouter);   // 订单页需要密码
app.use('/', requireOrderAuth, suggestRouter);  // 建议API需要密码
app.use('/admin', adminRouter);           // 管理后台独立密码

// 启动
app.listen(PORT, () => {
  console.log(`🍳 点菜系统已启动：http://localhost:${PORT}`);
  console.log(`📋 管理后台：http://localhost:${PORT}/admin`);
  console.log(`🔑 点菜页密码：${ORDER_PASSWORD}（可在 ORDER_PASSWORD 环境变量中修改）`);
});
