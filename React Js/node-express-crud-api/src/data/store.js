// In-memory data only. Data resets whenever the server restarts.
const users = [
  { id: 1, name: 'Aarav Patel', email: 'aarav@example.com', age: 25 },
  { id: 2, name: 'Diya Shah', email: 'diya@example.com', age: 28 },
];

const products = [
  { id: 1, name: 'Keyboard', price: 1499, description: 'Wireless keyboard' },
  { id: 2, name: 'Mouse', price: 799, description: 'Optical mouse' },
];

module.exports = { users, products };
