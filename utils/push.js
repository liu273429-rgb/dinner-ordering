const axios = require('axios');

/**
 * 通过 Server酱 推送订单到微信
 * @param {object} order - 订单对象
 * @param {string} baseUrl - 当前站点地址，用于生成订单链接
 */
async function sendOrderToWechat(order, baseUrl) {
  const sendkey = process.env.SENDKEY;
  if (!sendkey) {
    console.log('[推送] 未配置 SENDKEY，跳过推送');
    return;
  }

  // 组装订单内容
  const itemsText = order.items
    .map(item => `${item.name} × ${item.qty}`)
    .join('\n');

  const title = '🍽️ 新订单！';
  const content = [
    `**${title}**`,
    '',
    itemsText,
    order.note ? `\n> 备注：${order.note}` : '',
    '',
    `---`,
    `下单时间：${new Date(order.createdAt).toLocaleString('zh-CN')}`,
    `[查看详情](${baseUrl}/order/${order.id})`,
  ].join('\n');

  try {
    const res = await axios.post(
      `https://sctapi.ftqq.com/${sendkey}.send`,
      { title, content },
      { headers: { 'Content-Type': 'application/json' } }
    );
    if (res.data.code === 0) {
      console.log('[推送] 成功发送到微信');
    } else {
      console.log('[推送] 返回异常:', res.data.message);
    }
  } catch (err) {
    console.log('[推送] 发送失败:', err.message);
  }
}

module.exports = { sendOrderToWechat };
