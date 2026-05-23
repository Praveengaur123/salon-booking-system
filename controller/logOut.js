const userTable=require('../models/newUser')

exports.logout=async(req,res)=>{
    try {
        const userId=req.user.id;
        const userData=await userTable.findOne({where:{id:userId}});
        userData.status=false
        await userData.save()
        return res.status(200).json({success:true,message:'Logged Out',redirectUrl:'/login'})
    } catch (error) {
        console.log('log out error')
        return res.status(500).json({success:false,message:'log out error'})
    } 
}