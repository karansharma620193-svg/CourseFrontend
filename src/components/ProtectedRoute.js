import { Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../api/api";

const ProtectedRoute = ({ children }) => {
  const [state, setState] = useState("loading");

  useEffect(() => {
    api
      .get("/auth/check")
      .then((res) => {
        localStorage.setItem("userMonth", res.data.user.month); // ✅ store allowed month
        setState("ok");
      })
      .catch(() => {
        setState("fail");
      });
  }, []);

  if (state === "loading") return <p>Checking session...</p>;
  if (state === "fail") return <Navigate to="/" replace />;

  return children;
};

export default ProtectedRoute;
