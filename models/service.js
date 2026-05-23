const {Sequelize,DataTypes, ENUM}=require('sequelize')

const database=require('../util/database')

const serviceTable=database.define('services',{
    id: { 
        type:DataTypes.INTEGER,
        primaryKey:true,
        autoIncrement:true 
        },

    service_name :{
        type:DataTypes.STRING
    },
    description :{
        type:DataTypes.TEXT
    },
    duration :{
        type:DataTypes.INTEGER
    },
    price :{
        type:DataTypes.FLOAT
    }

})
module.exports=serviceTable