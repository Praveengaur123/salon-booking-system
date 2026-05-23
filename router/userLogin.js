const express=require('express')

const auth=require('../middleware/authrization')

const userLoginController=require('../controller/userLogin')

const logOutController=require('../controller/logOut')

const router=express.Router()


// loggin in
router.post('/userLogin',userLoginController.userLogin)

// logging out
router.get('/logOut',auth.authenticate,logOutController.logout)

module.exports=router