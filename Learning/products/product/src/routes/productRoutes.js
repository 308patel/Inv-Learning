const express = require('express');
const router = express.Router();
const {
    getProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    getProductbyCat,
    getrProductbyName,
    markWished
} = require('../controllers/productController');

router.route('/name')
    .get(getrProductbyName);

router.route('/category')
    .get(getProductbyCat);

router.route('/')
    .get(getProducts)
    .post(createProduct);

router.route('/:id')
    .get(getProduct)
    .put(updateProduct)
    .delete(deleteProduct);

router.route('/wished/:id')
    .patch(markWished);




module.exports = router;
