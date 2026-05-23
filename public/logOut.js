const logOutBtn=document.getElementById('logOutBtn')

logOutBtn.addEventListener('click',(event)=>{
    const token=localStorage.getItem('token')
    axios.get('http://localhost:5050/logOut',{headers:{'Authorization':token}})
    .then(response=>{
        localStorage.removeItem('token')
        localStorage.removeItem('userEmail')
        window.location.href=response.data.redirectUrl
    })
    .catch(error=>{
        console.log("error in logging out",error)
    })
    
})