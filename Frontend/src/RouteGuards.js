import React from "react";
import { Navigate } from "react-router-dom";
import { isAdminToken } from "./auth";

export const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  if (!token) return <Navigate to="/login" replace />;
  return children;
};

export const AdminRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  if (!token) return <Navigate to="/login" replace />;
  if (!isAdminToken(token)) return <Navigate to="/" replace />;
  return children;
};
