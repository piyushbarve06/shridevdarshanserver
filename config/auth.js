require("dotenv").config();
const jwt = require("jsonwebtoken");

const signInToken = (user) => {
  return jwt.sign(
    {
      _id: user._id,
      uid: user.uid,
      username: user.username,
      fullname: user.fullname,
      mobile: user.mobile,
      email: user.email,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "15d",
    }
  );
};

const tokenForVerify = (user) => {
  return jwt.sign(
    {
      _id: user._id,
      name: user.name,
      email: user.email,
      password: user.password,
    },
    process.env.JWT_SECRET_FOR_VERIFY,
    { expiresIn: "15m" }
  );
};

const isAuth = async (req, res, next) => {
  const { authorization } = req.headers;
  try {
    const token = authorization.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).send({
      message: err.message,
    });
  }
};


module.exports = {
  signInToken,
  tokenForVerify,
  isAuth,
};
