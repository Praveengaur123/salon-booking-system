// profile management
document.addEventListener('DOMContentLoaded',()=>{
    event.preventDefault()
    const id=localStorage.getItem('id')
    const token=localStorage.getItem('token')
    axios.get(`http://localhost:5050/profile_management/${id}`,{headers:{'Authorization':token}})
    .then(response=>{
        
        const userDetails=response.data.userData
        console.log("response in profile management",userDetails)
        const userDataTable=document.getElementById('userDataTable')

        userDataTable.innerHTML=   `
        <tr><td>Name: ${userDetails.userName}</td></tr>
        <tr><td>Email:${userDetails.userEmail}</td></tr>
        <tr><td>Phone: ${userDetails.userPhone}</td></tr>
        `
    })
    .catch(err=>{
        console.log("error in profile management",err)
    })
    


})
