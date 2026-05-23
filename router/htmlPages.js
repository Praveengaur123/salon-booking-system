const express=require('express')

router=express.Router()

// controllers
const htmlPages=require('../controller/htmlPages');

// get login page
router.get('/login',htmlPages.getLoginPage);

// get userdashboard page
router.get('/userDashboard',htmlPages.getUserDashboardPage);

// serving new user html page
router.get('/signup',htmlPages.getNewUserPage)

// serving profile management page
router.get('/profile_management',htmlPages.getProfileManagementPage);

module.exports=router