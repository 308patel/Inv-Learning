const { products } = require('../data/store');

const getProducts = (req, res) => {
  res.status(200).json({ success: true, count: products.length, data: products });
};

const getProductById = (req, res) => {
  const product = products.find((item) => item.id === Number(req.params.id));
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  res.status(200).json({ success: true, data: product });
};

const createProduct = (req, res) => {
  const { name, price, description = '' } = req.body;

  if (!name || price === undefined) {
    return res.status(400).json({ success: false, message: 'name and price are required' });
  }
  if (typeof name !== 'string' || !name.trim() || !Number.isFinite(Number(price)) || Number(price) < 0) {
    return res.status(400).json({ success: false, message: 'Provide a valid name and non-negative price' });
  }
  if (typeof description !== 'string') {
    return res.status(400).json({ success: false, message: 'description must be a string' });
  }

  const newProduct = {
    id: products.length ? Math.max(...products.map((item) => item.id)) + 1 : 1,
    name: name.trim(),
    price: Number(price),
    description: description.trim(),
  };

  products.push(newProduct);
  res.status(201).json({ success: true, message: 'Product created successfully', data: newProduct });
};

const updateProduct = (req, res) => {
  const product = products.find((item) => item.id === Number(req.params.id));
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

  const { name, price, description } = req.body;
  if (name === undefined && price === undefined && description === undefined) {
    return res.status(400).json({ success: false, message: 'Provide at least one field to update' });
  }
  if (name !== undefined && (typeof name !== 'string' || !name.trim())) {
    return res.status(400).json({ success: false, message: 'name must be a non-empty string' });
  }
  if (price !== undefined && (!Number.isFinite(Number(price)) || Number(price) < 0)) {
    return res.status(400).json({ success: false, message: 'price must be a non-negative number' });
  }
  if (description !== undefined && typeof description !== 'string') {
    return res.status(400).json({ success: false, message: 'description must be a string' });
  }

  if (name !== undefined) product.name = name.trim();
  if (price !== undefined) product.price = Number(price);
  if (description !== undefined) product.description = description.trim();

  res.status(200).json({ success: true, message: 'Product updated successfully', data: product });
};

const deleteProduct = (req, res) => {
  const index = products.findIndex((item) => item.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ success: false, message: 'Product not found' });

  const [deletedProduct] = products.splice(index, 1);
  res.status(200).json({ success: true, message: 'Product deleted successfully', data: deletedProduct });
};

module.exports = { getProducts, getProductById, createProduct, updateProduct, deleteProduct };
