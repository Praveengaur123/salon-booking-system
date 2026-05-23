const express=require('express')

const router=express.Router()

const userDashboard=require('../controller/userDashboard')
const auth=require('../middleware/authrization')


// get the user dashboard data
router.get(`/userDashboard/:userEmail`,auth.authenticate,userDashboard.getUser)

router.get('/notAuthorised',userDashboard.notAuthorised)

// profile management
router.get('/profile_management/:id',auth.authenticate,userDashboard.profileManagement)

module.exports=router;
