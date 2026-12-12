const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Please login as a customer first",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Only allow customer accounts
    if (decoded.role !== "customer") {
      return res.status(403).json({
        message: "Customer access only",
      });
    }

    const customerId = decoded.id || decoded._id;

    if (!customerId) {
      return res.status(401).json({
        message: "Customer ID missing. Please login again.",
      });
    }

    req.customer = {
      ...decoded,
      id: String(customerId),
    };

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired customer token",
    });
  }
};