
import prisma from "../config/db.js";

export const requirePermission = (permissionName) => {
    return async (req, res, next) => {
        try {
            const userId = Number(req.user.id);

            const user = await prisma.user.findUnique({
                where: { id: userId },
                include: {
                    // Permissions inherited through roles
                    roles: {
                        include: {
                            role: {
                                include: {
                                    permissions: {
                                        include: {
                                            permission: true
                                        }
                                    }
                                }
                            }
                        }
                    },

                    // Permissions assigned directly to the user
                    permissions: {
                        include: {
                            permission: true
                        }
                    }
                }
            });

            if (!user) {
                return res.status(404).json({
                    message: "User not found"
                });
            }

            // Collect role permissions
            const rolePermissions = user.roles.flatMap(userRole =>
                userRole.role.permissions.map(
                    rp => rp.permission.name
                )
            );

            // Collect direct user permissions
            const directPermissions = user.permissions.map(
                up => up.permission.name
            );

            // Combine both permission sources
            const allPermissions = [
                ...new Set([
                    ...rolePermissions,
                    ...directPermissions
                ])
            ];

            if (!allPermissions.includes(permissionName)) {
                return res.status(403).json({
                    message: "You do not have permission to perform this action"
                });
            }

            next();

        } catch (error) {
            console.error("Permission middleware error:", error);

            return res.status(500).json({
                message: "Internal server error"
            });
        }
    };
};
