import * as userService from "../services/userService.js";

// GET /admin/users
export const getUsers = async (req, res) => {
    try {
        const users = await userService.getAllUsers();

        return res.status(200).json({
            message: "Users retrieved successfully",
            users
        });
    } catch (error) {
        console.error("Get users error:", error);

        return res.status(500).json({
            err: "Failed to retrieve users"
        });
    }
};

// GET /admin/users/:id
export const getUserById = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ err: "Invalid user ID" });
        }

        const user = await userService.getUserById(id);

        if (!user) {
            return res.status(404).json({ err: "User not found" });
        }

        return res.status(200).json({
            message: "User retrieved successfully",
            user
        });
    } catch (error) {
        console.error("Get user error:", error);

        return res.status(500).json({
            err: "Failed to retrieve user"
        });
    }
};

// POST /admin/users
export const createUser = async (req, res) => {
    try {
        const user = await userService.createUser(req.validatedBody);

        return res.status(201).json({
            message: "User created successfully",
            user
        });
    } catch (error) {
        console.error("Create user error:", error);

        if (error.code === "P2002") {
            return res.status(409).json({
                err: "A user with this email already exists"
            });
        }

        return res.status(500).json({
            err: "Failed to create user"
        });
    }
};

// PATCH /admin/users/:id
export const updateUser = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ err: "Invalid user ID" });
        }

        const user = await userService.updateUser(
            id,
            req.validatedBody
        );

        if (!user) {
            return res.status(404).json({ err: "User not found" });
        }

        return res.status(200).json({
            message: "User updated successfully",
            user
        });
    } catch (error) {
        console.error("Update user error:", error);

        if (error.code === "P2002") {
            return res.status(409).json({
                err: "Email is already in use"
            });
        }

        return res.status(500).json({
            err: "Failed to update user"
        });
    }
};

// DELETE /admin/users/:id
export const deleteUser = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const adminId = Number(req.user.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                err: "Invalid user ID"
            });
        }

        const deletedUser = await userService.deleteUser(id, adminId);

        if (!deletedUser) {
            return res.status(404).json({
                err: "User not found"
            });
        }

        return res.status(200).json({
            message: "User deleted successfully"
        });

    } catch (error) {
        if (error.message === "CANNOT_DELETE_SELF") {
            return res.status(403).json({
                err: "You cannot delete your own account"
            });
        }

        if (error.message === "LAST_ADMIN") {
            return res.status(403).json({
                err: "You cannot delete the last administrator"
            });
        }

        console.error("Delete user error:", error);

        return res.status(500).json({
            err: "Failed to delete user"
        });
    }
};

// POST /admin/users/:id/roles
export const assignUserRole = async (req, res) => {
    try {
        const userId = Number(req.params.id);
        const { roleId } = req.validatedBody;

        if (!Number.isInteger(userId) || userId <= 0) {
            return res.status(400).json({ err: "Invalid user ID" });
        }

        const result = await userService.assignUserRole(userId, roleId);

        return res.status(200).json({
            message: "Role assigned successfully",
            result
        });
    } catch (error) {
        console.error("Assign role error:", error);

        if (error.code === "P2002") {
            return res.status(409).json({
                err: "User already has this role"
            });
        }

        if (error.code === "P2003" || error.code === "P2025") {
            return res.status(404).json({
                err: "User or role not found"
            });
        }

        return res.status(500).json({
            err: "Failed to assign role"
        });
    }
};

// DELETE /admin/users/:id/roles/:roleId
export const removeRole = async (req, res) => {
    try {
        const userId = Number(req.params.id);
        const roleId = Number(req.params.roleId);

        if (
            !Number.isInteger(userId) || userId <= 0 ||
            !Number.isInteger(roleId) || roleId <= 0
        ) {
            return res.status(400).json({ err: "Invalid user or role ID" });
        }

        const result = await userService.removeRole(userId, roleId);

        if (!result) {
            return res.status(404).json({
                err: "User role assignment not found"
            });
        }

        return res.status(200).json({
            message: "Role removed from user successfully"
        });
    } catch (error) {
        console.error("Remove role error:", error);

        return res.status(500).json({
            err: "Failed to remove role"
        });
    }
};

// Individual permissions 

export const assignUserPermission = async (req, res) => {
    try {
        const userId = Number(req.params.id);
        const { permissionId } = req.validatedBody;

        const result = await userService.assignUserPermission(
            userId,
            permissionId
        );

        return res.status(200).json({
            message: "Permission assigned successfully",
            result
        });

    } catch (error) {
        console.error("Assign user permission error:", error);

        if (error.code === "P2003") {
            return res.status(404).json({
                message: "User or permission not found"
            });
        }

        return res.status(500).json({
            message: "Failed to assign permission"
        });
    }
};


export const getUserPermissions = async (req, res) => {
    try {
        const userId = Number(req.params.id);

        const permissions = await userService.getUserPermissions(userId);

        return res.status(200).json({
            message: "User permissions retrieved successfully",
            permissions
        });

    } catch (error) {
        console.error("Get user permissions error:", error);

        return res.status(500).json({
            message: "Failed to retrieve user permissions"
        });
    }
};


export const removeIndividualPermission = async (req, res) => {
    try {
        const userId = Number(req.params.id);
        const permissionId = Number(req.params.permissionId);

        const removed = await userService.removeUserPermission(
            userId,
            permissionId
        );

        if (!removed) {
            return res.status(404).json({
                message: "User permission not found"
            });
        }

        return res.status(200).json({
            message: "Permission revoked successfully"
        });

    } catch (error) {
        console.error("Remove user permission error:", error);

        return res.status(500).json({
            message: "Failed to revoke permission"
        });
    }
};
