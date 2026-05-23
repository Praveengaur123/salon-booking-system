
const signUpForm=document.getElementById('signUpForm');

signUpForm.addEventListener('submit',(event)=>{
    event.preventDefault()
    const userName=document.getElementById('userName').value
    const userEmail=document.getElementById('userEmail').value
    const userPhone=document.getElementById('userPhone').value
    const userPassword=document.getElementById('userPassword').value

    const newUserData={
        userName, userEmail, userPhone, userPassword
    }
    // console.log("new user data",newUserData)
    
    axios.post(`http://localhost:5050/newUser`,newUserData)
    .then(response=>{
        alert(response.data.message,10)
    })
    .catch(err=>{
        console.log(err)
        alert("Something went wrong",err.message)
    })
       signUpForm.reset()
})

