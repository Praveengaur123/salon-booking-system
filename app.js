require('dotenv').config({override:true})
const express=require('express')
const Sequelize=require('./util/database')
const path=require('path')

const newUserRouter=require('./router/newUser')
const userLoginRouter=require('./router/userLogin')
const userDashboardRouter=require('./router/userDashboard')

const htmlPageRouter=require('./router/htmlPages')
const serviceRouter=require('./router/service')
const paymentRouter=require('./router/payment')
const appointmentRouter=require('./router/appointment')
const adminRouter=require('./router/admin')

const app=express()


// to serve static files
app.use(express.static(path.join(__dirname,'public')))

app.use(express.json()) // to parse the json request from backend

app.use(express.urlencoded({extended:true})) // to parse the form request from frontend



// router files
app.use(htmlPageRouter)
app.use(newUserRouter)
app.use(userLoginRouter)
app.use(userDashboardRouter)
app.use(serviceRouter)
app.use(paymentRouter)
app.use(appointmentRouter)
app.use(adminRouter)


// Sequelize syncing
Sequelize.sync()
.then(response=>{
app.listen(process.env.PORT,()=>{
    console.log("server starts @ local host 5050")
})
})
.catch(err=>{
    console.log('Error in Sequelize',err)
})

