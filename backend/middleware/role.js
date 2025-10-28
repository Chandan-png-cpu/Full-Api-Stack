// middleware/role.js

// factory function that returns the middleware
const authorize = (roles = []) => {
    // roles param can be a single role string (e.g., 'admin') or an array of roles (e.g., ['admin', 'manager'])
    if (typeof roles === 'string') {
        roles = [roles];
    }

    return (req, res, next) => {
        // If no roles are specified, allow access
        if (roles.length === 0) {
            return next();
        }

        // Check if the user's role is included in the authorized roles array
        if (!roles.includes(req.userRole)) {
            // Forbidden (403) status
            return res.status(403).json({ msg: 'Forbidden: You do not have the required role to access this resource.' });
        }

        // Role is authorized, so proceed
        next();
    };
};

module.exports = { authorize };