import jwt from "jsonwebtoken";

export const isAuth = (req, res, next) => {
  try {
    const token = req.headers.authorization;
    if (!token) {
      throw new Error("Unauthorized");
    }
    const decodedToken = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decodedToken;
    console.log("token data: ", decodedToken);
    next();
  } catch (error) {
    res.status(401).json({ error: error.message });
  }
};
