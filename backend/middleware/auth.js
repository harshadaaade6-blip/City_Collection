
const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Please login first",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const sellerId =
      decoded.sellerId ||
      decoded.id ||
      decoded._id ||
      decoded.userId ||
      decoded.seller?.id ||
      decoded.seller?._id;

    const sellerName =
      decoded.name ||
      decoded.sellerName ||
      decoded.seller?.name ||
      "";

    if (!sellerId) {
      return res.status(401).json({
        message: "Seller ID missing from login token. Please login again.",
      });
    }

    req.seller = {
      ...decoded,
      id: String(sellerId),
      name: sellerName,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};
