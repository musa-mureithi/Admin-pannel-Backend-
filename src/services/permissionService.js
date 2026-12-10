import prisma from "../config/db.js";

// Get all permissions
export const getAllPermissions = async () => {
    return await prisma.permission.findMany({
        include: {
            _count: {
                select: {
                    roles: true
                }
            }
        },
        orderBy: {
            id: "asc"
        }
    });
};

// Get one permission
export const getPermissionById = async (id) => {
    return await prisma.permission.findUnique({
        where: { id },
        include: {
            roles: {
                include: {
                    role: true
                }
            }
        }
    });
};

// Create permission
export const createPermission = async (data) => {
    return await prisma.permission.create({
        data: {
            name: data.name.toLowerCase(),
            description: data.description
        }
    });
};

// Update permission
export const updatePermission = async (id, data) => {
    const permission = await prisma.permission.findUnique({
        where: { id }
    });

    if (!permission) return null;

    return await prisma.permission.update({
        where: { id },
        data: {
            ...(data.name && {
                name: data.name.toLowerCase()
            }),
            ...(data.description !== undefined && {
                description: data.description
            })
        }
    });
};

// Delete permission
export const deletePermission = async (id) => {
    const permission = await prisma.permission.findUnique({
        where: { id }
    });

    if (!permission) return null;

    return await prisma.permission.delete({
        where: { id }
    });
};