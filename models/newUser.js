const {Sequelize,DataTypes, ENUM}=require('sequelize')

const database=require('../util/database')

const userTable=database.define('user',{
    id:{
        type:DataTypes.INTEGER,
        autoIncrement:true,
        primaryKey:true,
        unique:true,
        allowNull:false
    },
    userName:{
        type:DataTypes.TEXT,
        allowNull:false,

    },
    userEmail:{
        type:DataTypes.STRING,
        allowNull:false,
        unique:true

    },
    userPhone:{ 
        type:DataTypes.STRING(10),
        allowNull:false,
        unique:true

    },
    userPassword:{
        type:DataTypes.STRING,
        allowNull:false

    },
    role:{
        type:ENUM('customer','Admin','Staff'),
        dafaultValue:'customer'
    },
    status:{
        type:DataTypes.BOOLEAN,
        defaultValue:false
    }
})

module.exports=userTable