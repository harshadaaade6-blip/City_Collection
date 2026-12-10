
import { Navigate } from "react-router-dom";
import { getToken } from "../services/sellerApi";

const SellerProtectedRoute = ({ children }) => {
  const token = getToken();

  if (!token) {
    return <Navigate to="/seller/login" replace />;
  }

  return children;
};

export default SellerProtectedRoute;
