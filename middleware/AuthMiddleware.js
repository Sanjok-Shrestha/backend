const { verify } = require("jsonwebtoken");

function validateTokenMiddleware(req, res, next) {
    console.log("Authorization header:", req.headers.authorization);
    
  const rawAccessToken = req.headers.authorization;

  if (!rawAccessToken) {
    return res.status(401).json({
      message: "User is not Authenticated",
    });
  }

  const accessToken = req.headers.authorization.split(" ")[1];

  if (!accessToken || accessToken === "null") {
    return res.status(401).json({
      message: "User is not Authenticated",
    });
  }

  try {
    const verifyToken = verify(accessToken, process.env.AUTH_SECRET_KEY);
    req.user = verifyToken;
    next();
  } catch (err) {
      console.error("JWT verification error:", err.message);
    return res.status(401).json({
      message: "User is not Authenticated",
    });
  }
}

module.exports = {
  validateTokenMiddleware,
};