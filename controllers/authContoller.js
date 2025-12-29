const User = require("../Model/User");
const bcrypt = require("bcryptjs");

const jwt = require("jsonwebtoken");
const { register } = require("node:module");

const generateaccessToken = (user)=>{
    return jwt.sign(
        {id : user._id},
        process.env.JSON_SECRET,
        {expiresIn : "1m"}
    )
}

const generateRefreshToekn = (user)=>{
       return jwt.sign(
        {id : user._id},
        process.env.REFRESH_TOKEN_SECRET,
        {expiresIn : "7D"}
    )
}


exports.register = async (req,res)=>{
    const {name , email , password} = req.body;

    const checkUserExistIf = await User.findOne({email})
    if(checkUserExistIf) {
        return res.status(400).json({
            message : "User Already exits"
        })
    }

    const hashedPassword = await bcrypt.hash(password , 10);

    const user = await User.create({
        name ,
        email,
        password : hashedPassword
    })

    res.status(200).json({
        message : "User registered successfully"
    })
}

exports.login = async (req,res)=>{
    const {email , password} =  req.body;

    const user = await User.findOne({email});
    if (!user) {
        return res.status(400).json({
            message : "Invalid credentials"
        })
    }
console.log(user._id)
    const isMatch = await bcrypt.compare(password, user.password)

    const accessToken = generateaccessToken(user)
    const refreshToken = generateRefreshToekn(user)

    user.refreshToken = refreshToken;
    await user.save()

    res.json({
        accessToken,
        refreshToken
    })
}

exports.refreshToken = async (req,res)=>{
    const {refreshToken} = req.body;

    if(!refreshToken) return res.status(401).json({
        message : "Token missing"
    })

    const user = await User.findOne({refreshToken})

    if(!user){
        return res.status(403).json({
            message : "Invalid refresh token"
        })
    }

    jwt.verify(refreshToken , process.env.REFRESH_TOKEN_SECRET , (err ,decoded)=>{
        if(err) return res.status(403).json({
            message : "Invalid token"
        })

        const newAccessToken = generateaccessToken(user)
        res.json({
            accessToken : newAccessToken
        })
    })
}