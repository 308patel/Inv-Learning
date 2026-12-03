const express = require('express');
const userRoutes = require('./routes/userRoutes');
const productRoutes = require('./routes/productRoutes');
const cors = require('cors')
const app = express();
const PORT = process.env.PORT || 5000;

// Parse incoming JSON request bodies.
app.use(express.json());

// Simple health check.
app.get('/', (req, res) => {
  res.json({
    message: 'Node.js + Express CRUD API',
    modules: ['users', 'products'],
  });
});
app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);

// Handle unknown routes.
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Handle malformed JSON and other errors.
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ message: 'Invalid JSON request body' });
  }

  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
