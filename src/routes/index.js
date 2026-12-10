import express from "express"
import authRoutes from "./authRoutes.js";
import adminRoutes from "./adminRoutes.js";


const apiRouter = express.Router();

// Mount the post routes

apiRouter.use("/auth", authRoutes);

apiRouter.use("/admin", adminRoutes )

export default apiRouter;