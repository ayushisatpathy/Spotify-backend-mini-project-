const userModel = require('../models/user.model');
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs")

async function registerUser(req,res){
    const {username, email,password,role="user"} = req.body;

    const isUserAlreadyExists = await userModel.findOne({
  $or: [
    { username },
    { email }
  ]
});

if (isUserAlreadyExists) {
  return res.status(409).json({ message: "User already exists" });
}


const hash = await bcrypt.hash(password,10)

const user = await userModel.create({
  username,
  email,
  password:hash,
  role,
});


const token = jwt.sign({
    id: user._id,
    role: user.role,

},process.env.JWT_SECRET)
// HUMNE TOKEN GENERATE LIYA AND AB COOKIE SET KARENGE PHIR RESPONSE BHEJENGE 

res.cookie("token",token)

res.status(201).json({
    message:"User registered successfully",
    user:{
        id: user._id,
        username:user.username,
        email:user.email,
        role: user.role,

    }
})

}


async function loginUser(req,res){
    const{username,email,password} = req.body;
    // ab humko chahiye ki ya toh username password daalke login hojaye 
    // ta phir email password daalke hojaye 
    // inme se koui ek value undefined jayegi 

    const user = await userModel.findOne({
        $or:[
            {username},
            {email}
        ]
    })

    if(!user){
        return res.status(401).json({
            message:"invalid credentials"
        })
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    // pehle password jo daalte hain user usko hash mein convert karta hai aur phir jo database mein hash stored hai usse compare karte hain 

    
    if(!isPasswordValid){
        return res.status(401).json({
            message:"invalid credentials"
        })
    }

    // agar password valid nikalta hai toh token generate karo 
    const token = jwt.sign(
    {
        id: user._id,
        role: user.role,
    },
    process.env.JWT_SECRET
);

res.cookie("token", token);

res.status(200).json({
    message: "User logged in successfully",
    user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
    },
});

}

async function logoutUser(req, res) {
    res.clearCookie("token");

    res.status(200).json({
        message: "User logged out successfully",
    });
}
module.exports = {registerUser, loginUser, logoutUser};
// login controller ko bhi export kiya 