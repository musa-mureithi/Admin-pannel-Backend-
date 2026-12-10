import * as permissionService from "../services/permissionService.js";

// GET /admin/permissions
export const getPermissions = async (req, res) => {
    try {
        const permissions = await permissionService.getAllPermissions();

        return res.status(200).json({
            message: "Permissions retrieved successfully",
            permissions
        });
    } catch (error) {
        console.error("Get permissions error:", error);

        return res.status(500).json({
            err: "Failed to retrieve permissions"
        });
    }
};

// GET /admin/permissions/:id
export const getPermissionById = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ err: "Invalid permission ID" });
        }

        const permission = await permissionService.getPermissionById(id);

        if (!permission) {
            return res.status(404).json({ err: "Permission not found" });
        }

        return res.status(200).json({
            message: "Permission retrieved successfully",
            permission
        });
    } catch (error) {
        console.error("Get permission error:", error);

        return res.status(500).json({
            err: "Failed to retrieve permission"
        });
    }
};

// POST /admin/permissions
export const createPermission = async (req, res) => {
    try {
        const permission = await permissionService.createPermission(
            req.validatedBody
        );

        return res.status(201).json({
            message: "Permission created successfully",
            permission
        });
    } catch (error) {
        console.error("Create permission error:", error);

        if (error.code === "P2002") {
            return res.status(409).json({
                err: "This permission already exists"
            });
        }

        return res.status(500).json({
            err: "Failed to create permission"
        });
    }
};

// PATCH /admin/permissions/:id
export const updatePermission = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ err: "Invalid permission ID" });
        }

        const permission = await permissionService.updatePermission(
            id,
            req.validatedBody
        );

        if (!permission) {
            return res.status(404).json({ err: "Permission not found" });
        }

        return res.status(200).json({
            message: "Permission updated successfully",
            permission
        });
    } catch (error) {
        console.error("Update permission error:", error);

        if (error.code === "P2002") {
            return res.status(409).json({
                err: "A permission with this name already exists"
            });
        }

        return res.status(500).json({
            err: "Failed to update permission"
        });
    }
};

// DELETE /admin/permissions/:id
export const deletePermission = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ err: "Invalid permission ID" });
        }

        const deletedPermission = await permissionService.deletePermission(id);

        if (!deletedPermission) {
            return res.status(404).json({ err: "Permission not found" });
        }

        return res.status(200).json({
            message: "Permission deleted successfully"
        });
    } catch (error) {
        console.error("Delete permission error:", error);

        return res.status(500).json({
            err: "Failed to delete permission"
        });
    }
};