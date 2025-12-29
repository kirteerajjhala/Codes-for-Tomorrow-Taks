const express = require("express")
const connectDb = require("./config/db")
require("dotenv").config();
const authRoutes = require("./routes/authRoutes")
const app = express();


app.use(express.json())
app.use("/api/auth" ,authRoutes )


app.listen(process.env.PORT , ()=>{
    connectDb()
    console.log("Server running on port 3000")
})