const mongoose = require("mongoose")

const otpSchema=new mongoose.Schema({
    otp:{
        type : Number,
        required : true
    },
    email :{
        type : String,
        required : true,
        unique : true
    },
    expireAt :{
        type : Date,
        default : Date.now,
        expires : 120
    }
},{
    timestamps : true
})

const OTP = mongoose.model("OTP",otpSchema)

module.exports={
    OTP
}