import prisma from "../config/db.js";

// Get all roles
export const getAllRoles = async () => {
    return await prisma.role.findMany({
        include: {
            permissions: {
                include: {
                    permission: true
                }
            },
            _count: {
                select: {
                    users: true
                }
            }
        },
        orderBy: {
            id: "asc"
        }
    });
};

// Get one role
export const getRoleById = async (id) => {
    return await prisma.role.findUnique({
        where: { id },
        include: {
            permissions: {
                include: {
                    permission: true
                }
            },
            users: {
                include: {
                    user: {
                        select: {
                            id: true,
                            first_name: true,
                            last_name: true,
                            email: true
                        }
                    }
                }
            }
        }
    });
};

// Create a role
export const createRole = async (data) => {
    return await prisma.role.create({
        data: {
            name: data.name.toUpperCase(),
            description: data.description
        }
    });
};

// Update a role
export const updateRole = async (id, data) => {
    const role = await prisma.role.findUnique({
        where: { id }
    });

    if (!role) return null;

    // ADMIN is a protected system role
    if (role.name === "ADMIN" && data.name &&
        data.name.toUpperCase() !== "ADMIN") {
        throw new Error("ADMIN_ROLE_PROTECTED");
    }

    return await prisma.role.update({
        where: { id },
        data: {
            ...(data.name && { name: data.name.toUpperCase() }),
            ...(data.description !== undefined && {
                description: data.description
            })
        }
    });
};

// Delete a role
export const deleteRole = async (id) => {
    const role = await prisma.role.findUnique({
        where: { id }
    });

    if (!role) return null;

    if (role.name === "ADMIN" || role.name === "USER") {
        throw new Error("SYSTEM_ROLE_PROTECTED");
    }

    return await prisma.role.delete({
        where: { id }
    });
};

// Assign permission to role
export const assignPermission = async (roleId, permissionId) => {
    return await prisma.rolePermission.create({
        data: {
            roleId,
            permissionId
        }
    });
};

// Remove permission from role
export const removePermission = async (roleId, permissionId) => {
    const result = await prisma.rolePermission.deleteMany({
        where: {
            roleId,
            permissionId
        }
    });

    return result.count > 0;
};