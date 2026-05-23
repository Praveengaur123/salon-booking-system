const userTable=require('../models/newUser')

const path = require('path')

const bcrypt =require('bcrypt')
// 
exports.newUser=async(req,res)=>{
    try {
        const {userName,userEmail,userPhone,userPassword}=req.body
        if(!userName||!userEmail) return res.json({message:"Enter the data"});
        const hashedPassword=await bcrypt.hash(userPassword,10)
        await userTable.create({userName,userEmail,userPhone,userPassword:hashedPassword})
        return res.json({message:"Account created succesfully"})
        
    } catch (error) {
        // duplicate entry
        if(error.name=='SequelizeUniqueConstraintError'){
            return res.json({message:'User already exist: Kindly Login'})
        }
        console.log("error while creating new user",error)
       return res.json(error)
    }
}


