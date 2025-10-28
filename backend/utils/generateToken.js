// utils/generateToken.js
const jwt = require('jsonwebtoken');

/**
 * Generates a JSON Web Token (JWT) for the authenticated user.
 * @param {string} id - The user's MongoDB ID.
 * @param {string} role - The user's role (e.g., 'user', 'admin').
 * @returns {string} The signed JWT token.
 */
const generateToken = (id, role) => {
    // The payload includes the user ID and role, which are used for authentication and authorization later.
    return jwt.sign({ id, role }, process.env.JWT_SECRET, {
        expiresIn: '1h', // Token expires in 1 hour (set expiration for security)
    });
};

module.exports = generateToken;