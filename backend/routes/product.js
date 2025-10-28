// routes/product.js
const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const { check, validationResult } = require('express-validator');

// Validation array for product creation/update
const productValidation = [
    check('name', 'Name is required').not().isEmpty(),
    check('description', 'Description is required').not().isEmpty(),
    check('price', 'Price must be a number').isNumeric(),
];

// @route   POST /api/v1/products
// @desc    Create a new product (Admin Only)
// @access  Private/Admin
router.post('/', protect, authorize('admin'), productValidation, async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    try {
        const newProduct = new Product({
            name: req.body.name,
            description: req.body.description,
            price: req.body.price,
            user: req.user.id, // Assign the product to the creating admin
        });

        const product = await newProduct.save();
        res.status(201).json(product);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/v1/products
// @desc    Get all products (All Users)
// @access  Private (Requires login)
router.get('/', protect, async (req, res) => {
    try {
        // Find all products and populate the user field to show who created it (optional)
        const products = await Product.find().populate('user', 'username email'); 
        res.json(products);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT /api/v1/products/:id
// @desc    Update a product by ID (Admin Only)
// @access  Private/Admin
router.put('/:id', protect, authorize('admin'), productValidation, async (req, res) => {
    // ... validation check here ... (same as POST)
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    try {
        let product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ msg: 'Product not found' });
        }
        
        // Update fields
        product = await Product.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true, runValidators: true } // Return the updated doc and run schema validators
        );

        res.json(product);
    } catch (err) {
        console.error(err.message);
        // This is important for handling invalid ID formats
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Product not found' });
        }
        res.status(500).send('Server Error');
    }
});


// @route   DELETE /api/v1/products/:id
// @desc    Delete a product by ID (Admin Only)
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ msg: 'Product not found' });
        }

        await Product.deleteOne({ _id: req.params.id });

        res.json({ msg: 'Product removed' });
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Product not found' });
        }
        res.status(500).send('Server Error');
    }
});

module.exports = router;