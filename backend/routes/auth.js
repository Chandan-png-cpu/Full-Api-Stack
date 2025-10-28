// backend/routes/auth.js

const logger = require('../config/winston'); // <-- NEW: Import the logger
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { check, validationResult } = require('express-validator');

// Utility to generate a JWT token
const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, {
        expiresIn: '1h', // Token expires in 1 hour
    });
};

// @route   POST /api/v1/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', [
    check('username', 'Username is required').not().isEmpty(),
    check('email', 'Please include a valid email').isEmail(),
    check('password', 'Password must be 6 or more characters').isLength({ min: 6 }),
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { username, email, password, role } = req.body;

    try {
        let user = await User.findOne({ $or: [{ email }, { username }] });
        if (user) {
            return res.status(400).json({ msg: 'User already exists' });
        }

        user = new User({ username, email, password, role }); 

        // Note: If role validation fails (e.g., you send 'User1'), the error will be caught here.
        await user.save();

        res.status(201).json({
            _id: user._id,
            username: user.username,
            email: user.email,
            role: user.role,
            token: generateToken(user._id, user.role),
        });

    } catch (err) {
        // APPLY LOGGING HERE for registration errors (e.g., duplicate email, validation failed)
        logger.error(`Registration error for email: ${email || 'N/A'}. Error: ${err.message}`, { 
            stack: err.stack 
        });
        res.status(500).send('Server error');
    }
});

// @route   POST /api/v1/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });

        if (user && (await user.matchPassword(password))) {
            res.json({
                _id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                token: generateToken(user._id, user.role),
            });
        } else {
            // Log failed login attempt
            logger.warn(`Failed login attempt for email: ${email}`); 
            res.status(401).json({ msg: 'Invalid credentials' });
        }
    } catch (err) {
        // APPLY LOGGING HERE for server errors during login
        logger.error(`Login server error for email: ${email || 'N/A'}. Error: ${err.message}`, { 
            stack: err.stack 
        });
        res.status(500).send('Server error');
    }
});

module.exports = router;