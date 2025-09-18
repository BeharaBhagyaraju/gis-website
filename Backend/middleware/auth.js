import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

/**
 * Protect routes - require login
 */
export const protect = async (req, res, next) => {
  let token;
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      req.user = await User.findById(decoded.id).select("-password");
      if (!req.user) {
        return res.status(401).json({ message: "User not found" });
      }
      next();
    } catch (error) {
      return res.status(401).json({ message: "Not authorized, token failed" });
    }
  }

  if (!token) {
    return res.status(401).json({ message: "Not authorized, no token" });
  }
};

/**
 * Check Super Admin role
 */
export const isSuperAdmin = (req, res, next) => {
  if (req.user && req.user.role === "superadmin") {
    next();
  } else {
    res.status(403).json({ message: "Access denied, Super Admin only" });
  }
};


//check is manager role

export const isManager = (req, res, next) => {
  if (req.user && (req.user.role === "manager" || req.user.role === "superadmin")) {
    next();
  } else {
    res.status(403).json({ message: "Access denied, Manager only" });
  }
};


//access to everyone
export const iseveryone = (req , res, next) =>{
  if(req.user && (req.user.role === "surveyor" || req.user.role === "manager" || req.user.role === "superadmin")){
    next();
  } else {
    res.status(403).json({ message: "Access denied, make sure you are logged in" });
  }
}

//access to surveyor only
export const isSurveyor = (req , res, next) =>{
  if(req.user && ((req.user.role === "surveyor")  || (req.user.role === "superadmin"))){
    next();
  } else {
    res.status(403).json({ message: "Access denied, Surveyor only" });
  }
};