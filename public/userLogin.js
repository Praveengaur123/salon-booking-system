const loginCred=document.getElementById('loginCred')
loginCred.addEventListener('submit',(event)=>{
    event.preventDefault()
const userEmail=document.getElementById('userEmail').value
const userPassword=document.getElementById('userPassword').value
const userData={userEmail,userPassword}
axios.post('http://localhost:5050/userLogin',userData)
.then(response=>{
    console.log(response)
    localStorage.setItem('token',response.data.token)
    localStorage.setItem('userEmail',userEmail)
    // console.log('user login',response.data)
    if(response.data.token==null) alert('error:JWT is null');
    else{
        alert(response.data.message)
        window.location.href=response.data.redirectUrl
    }
    
})
.catch(err=>{
    console.log(err)
    alert(err.response.data.message)
})
loginCred.reset()
})