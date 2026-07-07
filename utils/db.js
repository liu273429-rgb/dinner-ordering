const fs = require('fs');
const path = require('path');

const DB_DIR = path.join(__dirname, '..', 'db');

function readJSON(filename) {
  const filePath = path.join(DB_DIR, filename);
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function writeJSON(filename, data) {
  const filePath = path.join(DB_DIR, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

// ===== 菜品操作 =====
function getDishes() {
  return readJSON('dishes.json');
}

function getDish(id) {
  return getDishes().find(d => d.id === id) || null;
}

function saveDish(dish) {
  const dishes = getDishes();
  const idx = dishes.findIndex(d => d.id === dish.id);
  if (idx >= 0) {
    dishes[idx] = dish;
  } else {
    dish.id = dishes.length > 0 ? Math.max(...dishes.map(d => d.id)) + 1 : 1;
    dish.createdAt = new Date().toISOString();
    dishes.push(dish);
  }
  writeJSON('dishes.json', dishes);
  return dish;
}

function deleteDish(id) {
  const dishes = getDishes().filter(d => d.id !== id);
  writeJSON('dishes.json', dishes);
}

// ===== 订单操作 =====
function getOrders() {
  return readJSON('orders.json');
}

function getOrder(id) {
  return getOrders().find(o => o.id === id) || null;
}

function saveOrder(order) {
  const orders = getOrders();
  orders.unshift(order);
  writeJSON('orders.json', orders);
  return order;
}

function generateOrderId() {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
  const orders = getOrders();
  const todayOrders = orders.filter(o => o.id.startsWith(dateStr));
  const seq = String(todayOrders.length + 1).padStart(3, '0');
  return `${dateStr}-${seq}`;
}

// ===== 菜品建议操作 =====
function getSuggestions() {
  return readJSON('suggestions.json');
}

function saveSuggestion(suggestion) {
  const list = getSuggestions();
  suggestion.id = list.length > 0 ? Math.max(...list.map(s => s.id)) + 1 : 1;
  suggestion.createdAt = new Date().toISOString();
  suggestion.status = suggestion.status || 'pending';
  list.unshift(suggestion);
  writeJSON('suggestions.json', list);
  return suggestion;
}

function updateSuggestion(id, updates) {
  const list = getSuggestions();
  const idx = list.findIndex(s => s.id === id);
  if (idx >= 0) {
    list[idx] = { ...list[idx], ...updates };
    writeJSON('suggestions.json', list);
    return list[idx];
  }
  return null;
}

module.exports = { getDishes, getDish, saveDish, deleteDish, getOrders, getOrder, saveOrder, generateOrderId, getSuggestions, saveSuggestion, updateSuggestion };
