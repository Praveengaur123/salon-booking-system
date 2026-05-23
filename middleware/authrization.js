const jwt=require('jsonwebtoken')

const userTable=require('../models/newUser')

const secretKey=process.env.JWT_SECRET

exports.authenticate=(req,res,next)=>{
    try {
        const token=req.header('Authorization') // request token from header
    if(!token) return res.status(401).json({message:"Not Authorised : Token is null"});
    const keyVerify=jwt.verify(token,secretKey);
    // find user by primary key
    const user=userTable.findByPk(keyVerify.userId)
    .then(user=>{
        req.user=user
        next()
    })
    } catch (error) {
        console.log(error.message)
        return res.status(500).json({error:"Bad request from middleware"})
    }
}