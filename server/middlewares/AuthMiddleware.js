import jwt from "jsonwebtoken";

export const verifyToken = (request, response, next) => {
  const token = request.cookies.jwt;
  if (!token) {
    return response.status(401).send("Unauthorized");
  }

  jwt.verify(token, process.env.JWT_KEY, async (err, decoded) => {
    if (err) {
      return response.status(401).send("Unauthorized");
    }
    // 注意，因为server端是用{email, userId}形成的jwt token - 参考createToken(email, userId)
    request.userId = decoded.userId;
    next();
  });
};
