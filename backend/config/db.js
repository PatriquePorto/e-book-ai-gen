require("dotenv").config();

let mongoose = require("mongoose");

let dbURI = process.env.DBURI || "mongodb://localhost:27017/EbookFlow";

const connectDB = async () => {
    try {

        await mongoose.connect(dbURI);
        console.log("MongoDB connected!");
    } catch (error) {
        return {success: false, msg:error.message}
    }
}

module.exports = connectDB;