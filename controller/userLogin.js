const userTable=require('../models/newUser')

const jwt=require('jsonwebtoken')

const bcrypt=require('bcrypt')

const path=require('path')

// generating token
function generateToken(id){
    return jwt.sign({
        userId:id,
        role:userTable.role
    },process.env.JWT_SECRET)
}
// user login
exports.userLogin=async(req,res)=>{
    const {userEmail,userPassword}=req.body;
    if(!req.body) return res.json({message:'no data'});
    try {
        // finding user credentials
        const userCred=await userTable.findOne({where:{userEmail}});
        if(!userCred) return res.json({message:'User Not Found'});
        // comparing password
        const isCompared=bcrypt.compare(userPassword,userCred.userPassword)
        if(isCompared) {
            userCred.status=true
            await userCred.save()
            return res.status(200).json({
                userName:userCred.userName,
                message:'User Logged in Succesfully',
                
                redirectUrl:'/userDashboard',
                token:generateToken(userCred.id)
            })
        }
        else{
            return res.json({message:'email or password is wrong'})
        }
    } catch (error) {
        console.log("error in userLogin")
        return res.status(401).json({error:error.message})
    }
}

