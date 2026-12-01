var express = require('express');
const userModel = require("../models/userModel");
var router = express.Router();
let bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken")

/* GET home page. */
router.get('/', function(req, res, next) {
  res.render('index', { title: 'Express' });
});

const JWTSECRET = "thisismysecret"

router.post("/signUp", async (req, res) => {
  try {

    let {name, email, password} = req.body;

    if(!name || !email || !password){
      return res.json({
        success: false, msg:"Please provide all the required details!"
      })
    }

    let emailUser = await userModel.findOne({email});
    if(emailUser){
      return res.json({
        success: false, msg:"Email already exists!"
      })
    }

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);

    let newUser = await userModel.create({
      name, email, password: hash
    })

    let token = jwt.sign({ foo: 'bar' }, JWTSECRET)

    return res.json({
      success: true, msg:"User created successfully!", token
    })

  } catch (error) {
    return res.json({success: false, msg:error.message})
  }
})


module.exports = router;
