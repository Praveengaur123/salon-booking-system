
const User = require('../models/newUser');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

// Generate JWT token
function generateToken(user) {
    return jwt.sign(
        {
            userId: user.id,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: '1d'
        }
    );
}

// User login
exports.userLogin = async (req, res) => {
    try {
        const { userEmail, userPassword } = req.body;

        // Validate input
        if (!userEmail || !userPassword) {
            return res.status(400).json({
                success: false,
                message: 'Please enter email and password.'
            });
        }

        if (!process.env.JWT_SECRET) {
            console.error('JWT_SECRET is missing.');
            return res.status(500).json({
                success: false,
                message: 'Server configuration error.'
            });
        }

        // Find user
        const email = userEmail.trim().toLowerCase();

        const userCred = await User.findOne({
            where: {
                userEmail: email
            }
        });

        if (!userCred) {
            return res.status(401).json({
                success: false,
                message: 'Email or password is incorrect.'
            });
        }

        // Compare password
        const isCompared = await bcrypt.compare(
            userPassword,
            userCred.userPassword
        );

        if (!isCompared) {
            return res.status(401).json({
                success: false,
                message: 'Email or password is incorrect.'
            });
        }

        // Check account status if your status field means active/inactive
        if (!userCred.status) {
            return res.status(403).json({
                success: false,
                message: 'Your account is inactive. Please contact support.'
            });
        }

        // Redirect according to role
        let redirectUrl;

        switch (userCred.role) {
            case 'admin':
                redirectUrl = '/adminDashboard';
                break;

            case 'staff':
                redirectUrl = '/staffDashboard';
                break;

            case 'customer':
                redirectUrl = '/userDashboardPage';
                break;

            default:
                return res.status(403).json({
                    success: false,
                    message: 'Invalid account role.'
                });
        }

        // Generate token
        const token = generateToken(userCred);

        return res.status(200).json({
            success: true,
            userName: userCred.userName,
            message: 'User logged in successfully.',
            redirectUrl,
            token
        });

    } catch (error) {
        console.error('Error in userLogin:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to login. Please try again later.'
        });
    }
};

module.exports = exports;
