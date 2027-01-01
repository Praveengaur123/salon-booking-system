exports.logout = (req, res) => res.json(
    { success: true, 
        message: 'Logged out. Remove the token from this browser.', 
        redirectUrl: '/login' 
    });
