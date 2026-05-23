const path=require('path')

// getting user dashboard page
exports.getUserDashboardPage=(req,res)=>{
    res.sendFile(path.join(__dirname,'../views','userDashboard.html'))
}

// serving new user html page
exports.getNewUserPage=async(req,res)=>{
    res.sendFile(path.join(__dirname,'../views','newUser.html'))
}
// serving login page
exports.getLoginPage=(req,res)=>{
    res.sendFile(path.join(__dirname,'../views','/login.html'))
}

// profile mangement
exports.getProfileManagementPage=(req,res)=>{
    res.sendFile(path.join(__dirname,'../views','profile_management.html'))
}