require('dotenv').config();

const mongoose=require('mongoose');



async function connectToDB(){
    if (!process.env.MONGO_URL) {
        throw new Error("MONGO_URL must be configured before starting the backend.")
    }

    await mongoose.connect(process.env.MONGO_URL)
    console.log("connected to database")
}


module.exports=connectToDB;