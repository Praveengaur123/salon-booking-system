const express=require('express')

const newUserController=require('../controller/newUser')


const router=express.Router()

// saving users
router.post('/newUser',newUserController.newUser)

module.exports=router