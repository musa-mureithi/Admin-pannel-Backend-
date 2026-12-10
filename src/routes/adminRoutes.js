import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";
import { requirePermission } from "../middleware/requirePermission.js";
import {createUserSchema, assignUserPermissionSchema, assignUserRoleSchema}  from "../schemas/authSchema.js";
import validate from "../middleware/validate.js";

// User controllers
import {
    getUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
    assignUserRole,
    removeRole,
    assignUserPermission,
    getUserPermissions,
    removeIndividualPermission
} from "../controllers/userController.js";

// Role controllers
import {
    getRoles,
    getRoleById,
    createRole,
    updateRole,
    deleteRole,
    assignPermission,
    removePermission
} from "../controllers/roleController.js";

// Permission controllers
import {
    getPermissions,
    getPermissionById,
    createPermission,
    updatePermission,
    deletePermission, 

} from "../controllers/permissionController.js";


const router = express.Router();

// USER ROUTES
router.get("/users", authMiddleware, requirePermission("users.read"), getUsers);
router.get("/users/:id", authMiddleware, requirePermission("users.read"), getUserById);
router.post("/users", authMiddleware, requirePermission("users.create"), validate(createUserSchema), createUser);
router.patch("/users/:id", authMiddleware, requirePermission("users.update"), updateUser);
router.delete("/users/:id", authMiddleware, requirePermission("users.delete"), deleteUser);

router.post("/users/:id/roles", authMiddleware, requirePermission("users.assign_role"),validate(assignUserRoleSchema), assignUserRole);
router.delete("/users/:id/roles/:roleId", authMiddleware, requirePermission("users.remove_role"), removeRole);

// ROLE ROUTES
router.get("/roles", authMiddleware, requirePermission("roles.read"), getRoles);
router.get("/roles/:id", authMiddleware, requirePermission("roles.read"), getRoleById);
router.post("/roles", authMiddleware, requirePermission("roles.create"), createRole);
router.patch("/roles/:id", authMiddleware, requirePermission("roles.update"), updateRole);
router.delete("/roles/:id", authMiddleware, requirePermission("roles.delete"), deleteRole);


router.post("/roles/:id/permissions", authMiddleware, requirePermission("roles.assign_permission"), assignPermission);
router.delete("/roles/:id/permissions/:permissionId", authMiddleware, requirePermission("roles.remove_permission"), removePermission);

// PERMISSION ROUTES
router.get("/permissions", authMiddleware, requirePermission("permissions.read"), getPermissions);
router.get("/permissions/:id", authMiddleware, requirePermission("permissions.read"), getPermissionById);
router.post("/permissions", authMiddleware, requirePermission("permissions.create"), createPermission);
router.patch("/permissions/:id", authMiddleware, requirePermission("permissions.update"), updatePermission);
router.delete("/permissions/:id", authMiddleware, requirePermission("permissions.delete"), deletePermission);


// INDIVIDUAL USER PERMISSIONS

router.get("/users/:id/permissions",authMiddleware,requirePermission("users.read"),getUserPermissions);

router.post("/users/:id/permissions",authMiddleware,requirePermission("users.assign_permission"),validate(assignUserPermissionSchema),assignUserPermission);

router.delete("/users/:id/permissions/:permissionId",authMiddleware,requirePermission("users.remove_permission"),removeIndividualPermission);

export default router;