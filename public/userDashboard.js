let id=null;
document.addEventListener('DOMContentLoaded',(event)=>{
    event.preventDefault();
    const token=localStorage.getItem('token')
    const userEmail=localStorage.getItem('userEmail')
    console.log("user dashboard")
    
    notAuthorised(token,userEmail); // user login failed if data mismatch
    
    axios.get(`http://localhost:5050/userDashboard/${userEmail}`,{headers:{'Authorization':token}})
    .then(response=>{
        console.log('usre dashboard response')
        
        const userNameHeading=document.getElementById('userNameHeading')
        const userDetails=response.data.userData
        console.log(userDetails.userName)
        id=userDetails.id
        localStorage.setItem('id',id)
        userNameHeading.textContent=`Welcome ${userDetails.userName}`
    })
    .catch(err=>{
        console.log("err in dashboard",err)

    })
})

//  profile button
const editProfileBtn=document.getElementById('profile');
    
    editProfileBtn.onclick=function()
    {
        window.location.href='/profile_management'
    
    }


// user login failed if log in data mismatch
function notAuthorised(token,userEmail) {
if(token===null&&userEmail===null) window.location.href='/login';
} 