import jwt from "jsonwebtoken";

export const isAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Please Login - No auth header",
      });
    }

    const token = authHeader.split(" ")[1];

    const decodeValue = jwt.verify(token, process.env.JWT_SEC);

    if (!decodeValue || !decodeValue.user) {
      return res.status(401).json({
        message: "Invalid token",
      });
    }

    req.user = decodeValue.user; // ✅ attach user to request
    next();
  } catch (error) {
    console.error("JWT verification error:", error.message);
    return res.status(401).json({
      message: "Please Login - Jwt error",
    });
  }
};