const Sequelize=require('sequelize');

const dbUser=process.env.DB_USER;
const dbName=process.env.DB_NAME;
const dbPassword=process.env.DB_PASSWORD;

const sequelize=new Sequelize(dbName,dbUser,dbPassword,{
    dialect:process.env.DIALECT,
    host:process.env.RDS_ENDPOINT,
    logging:false

})
console.log(`Connected to Database (${process.env.DB_NAME} )`)
module.exports=sequelize