const path=require('path')
const userTable=require('../models/newUser')


// getting user dashborad
exports.getUser=async(req,res)=>{
    try {
        const userEmail=req.params.userEmail
        const id=req.user.id;
        console.log("user id",id)
        const userData= await userTable.findOne({where:{id}})

        return res.status(200).json({userData})
    } catch (error) {
        console.log('error in dashbord')
        return res.status(500).json({error:'error in dashboard'})
    }
   
}
// getting progile management
exports.profileManagement=async(req,res)=>{
   try {
    const id= req.params.id
    const userdata=await userTable.findOne({where:{id}})
    if(!id) return res.status(404).json({message:'user does not exist'});
    return res.json({userData:userdata,redirectUrl:'/profile_management'})
   } catch (error) {
    console.log("error in progile management",error)
    return res.status(500).json({error:'profile management erro'})
   }
    
}

// not authorised code
exports.notAuthorised=(req,res)=>{
    return res.json({status:404,html:"Not Authorised"})
}