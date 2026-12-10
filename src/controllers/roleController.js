import * as roleService from "../services/roleService.js";

// GET /admin/roles
export const getRoles = async (req, res) => {
    try {
        const roles = await roleService.getAllRoles();

        return res.status(200).json({
            message: "Roles retrieved successfully",
            roles
        });
    } catch (error) {
        console.error("Get roles error:", error);

        return res.status(500).json({
            err: "Failed to retrieve roles"
        });
    }
};

// GET /admin/roles/:id
export const getRoleById = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ err: "Invalid role ID" });
        }

        const role = await roleService.getRoleById(id);

        if (!role) {
            return res.status(404).json({ err: "Role not found" });
        }

        return res.status(200).json({
            message: "Role retrieved successfully",
            role
        });
    } catch (error) {
        console.error("Get role error:", error);

        return res.status(500).json({
            err: "Failed to retrieve role"
        });
    }
};

// POST /admin/roles
export const createRole = async (req, res) => {
    try {
        const role = await roleService.createRole(req.validatedBody);

        return res.status(201).json({
            message: "Role created successfully",
            role
        });
    } catch (error) {
        console.error("Create role error:", error);

        if (error.code === "P2002") {
            return res.status(409).json({
                err: "This role already exists"
            });
        }

        return res.status(500).json({
            err: "Failed to create role"
        });
    }
};

// PATCH /admin/roles/:id
export const updateRole = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ err: "Invalid role ID" });
        }

        const role = await roleService.updateRole(
            id,
            req.validatedBody
        );

        if (!role) {
            return res.status(404).json({ err: "Role not found" });
        }

        return res.status(200).json({
            message: "Role updated successfully",
            role
        });
    } catch (error) {
        console.error("Update role error:", error);

        if (error.code === "P2002") {
            return res.status(409).json({
                err: "A role with this name already exists"
            });
        }

        return res.status(500).json({
            err: "Failed to update role"
        });
    }
};

// DELETE /admin/roles/:id
export const deleteRole = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ err: "Invalid role ID" });
        }

        const deletedRole = await roleService.deleteRole(id);

        if (!deletedRole) {
            return res.status(404).json({ err: "Role not found" });
        }

        return res.status(200).json({
            message: "Role deleted successfully"
        });
    } catch (error) {
        console.error("Delete role error:", error);

        return res.status(500).json({
            err: "Failed to delete role"
        });
    }
};

// POST /admin/roles/:id/permissions
export const assignPermission = async (req, res) => {
    try {
        const roleId = Number(req.params.id);
        const { permissionId } = req.validatedBody;

        if (!Number.isInteger(roleId) || roleId <= 0) {
            return res.status(400).json({ err: "Invalid role ID" });
        }

        const result = await roleService.assignPermission(
            roleId,
            permissionId
        );

        return res.status(200).json({
            message: "Permission assigned to role successfully",
            result
        });
    } catch (error) {
        console.error("Assign permission error:", error);

        if (error.code === "P2002") {
            return res.status(409).json({
                err: "This permission is already assigned to the role"
            });
        }

        if (error.code === "P2003" || error.code === "P2025") {
            return res.status(404).json({
                err: "Role or permission not found"
            });
        }

        return res.status(500).json({
            err: "Failed to assign permission"
        });
    }
};

// DELETE /admin/roles/:id/permissions/:permissionId
export const removePermission = async (req, res) => {
    try {
        const roleId = Number(req.params.id);
        const permissionId = Number(req.params.permissionId);

        if (
            !Number.isInteger(roleId) || roleId <= 0 ||
            !Number.isInteger(permissionId) || permissionId <= 0
        ) {
            return res.status(400).json({
                err: "Invalid role or permission ID"
            });
        }

        const result = await roleService.removePermission(
            roleId,
            permissionId
        );

        if (!result) {
            return res.status(404).json({
                err: "Role permission assignment not found"
            });
        }

        return res.status(200).json({
            message: "Permission removed from role successfully"
        });
    } catch (error) {
        console.error("Remove permission error:", error);

        return res.status(500).json({
            err: "Failed to remove permission"
        });
    }
};