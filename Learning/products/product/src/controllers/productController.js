const { Op } = require('sequelize');
const Product = require('../models/Product');

// @desc    Get all products
// @route   GET /api/products
const getProducts = async (req, res) => {
    try {
        const whereCondition = {};
        const { rating, stock, minPrice } = req.query;

        console.log("rating", rating);

        // rating 4+
        if (rating === "true") {
            console.log("rating>>>");
            whereCondition.rating = { [Op.gte]: 4 };
        }

        // stock 1+
        if (stock === "true") {
            console.log("stock>>>");
            whereCondition.stock = { [Op.gte]: 1 };
        }

        // price <= 150
        if (minPrice === "true") {
            console.log("minPrice>>>");
            whereCondition.price = { [Op.lte]: 150 };
        }

        const products = await Product.findAll({
            where: whereCondition   ,
            logging: console.log 
        });
        console.log(">>>>>>", typeof products[0].rating, typeof products[0].stock, typeof products[0].price )
        return res.status(200).json({status:200, data:products});
    } catch (error) {
        res.status(500).json({ status:500, message: error.message });
    }
};

// @desc    Get single product
// @route   GET /api/products/:id
const getProduct = async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);
        if (!product) {
            return res.status(404).json({status:404, message: 'Product not found' });
        }
        return res.status(200).json({status:200, data:product});
    } catch (error) {
        res.status(500).json({ status:500, message: error.message });
    }
};

const getProductbyCat = async (req, res) => {
    try {
        const products = await Product.findAll({where: {category: req.query.category}});
        if (products.length<=0) {
            console.log(">><><>>>>>>>>>>>>{{{{")
            return res.status(404).json({ status:404, data:[], message: 'Product not found' });
        }
        return res.status(200).json({status:200, data:products});
    } catch (error) {
        res.status(500).json({ status:500, message: error.message });
    }
};

const getrProductbyName = async (req, res) => {
    try {
        console.log(">>>>>>>>>>>>>>>>",req.query.name)
        const products = await Product.findAll({where: {title: {[Op.like]: `%${req.query.name}%`}}});
        if (products.length <= 0) {
            return res.status(404).json({ status:404,data:[], message: 'Product not found' });
        }
        return res.status(200).json({status:200, data:products});
    } catch (error) {
        res.status(500).json({ status:500, message: error.message });
    }
};

// @desc    Create product
// @route   POST /api/products
const createProduct = async (req, res) => {
    try {
        const product = await Product.create(req.body);
        res.status(201).json({status:201, data:product});
    } catch (error) {
        res.status(400).json({ status:400, message: error.message });
    }
};

// @desc    Update product
// @route   PUT /api/products/:id
const updateProduct = async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);
        if (!product) {
            return res.status(404).json({ status:404, message: 'Product not found' });
        }
        
        await product.update(req.body);
        res.status(200).json({status:200, data:product});
    } catch (error) {
        res.status(400).json({ status:400, message: error.message });
    }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);
        if (!product) {
            return res.status(404).json({ status:404, message: 'Product not found' });
        }
        
        await product.destroy();
        res.status(200).json({status:200, message: 'Product deleted' });
    } catch (error) {
        res.status(500).json({ status:500, message: error.message });
    }
};

const markWished = async (req, res) => {
    try {
        const products = await Product.findOne({where: {id: req.params.id}});
        if (!products) {
            return res.status(404).json({ message: 'Product not found' });
        }
        await products.update({wished: !products.wished}, {where: {id: req.params.id}});
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};



module.exports = {
    getProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    getProductbyCat,
    getrProductbyName,
    markWished
};
