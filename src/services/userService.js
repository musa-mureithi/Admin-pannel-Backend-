import prisma from "../config/db.js";
import bcrypt from "bcrypt";

// Fields safe to return to the API
const safeUserSelect = {
    id: true,
    first_name: true,
    last_name: true,
    email: true,
    createdAt: true,
    roles: {
        include: {
            role: true
        }
    }
};

// Get all users
export const getAllUsers = async () => {
    return await prisma.user.findMany({
        select: safeUserSelect,
        orderBy: {
            id: "desc"
        }
    });
};

// Get one user
export const getUserById = async (id) => {
    return await prisma.user.findUnique({
        where: { id },
        select: safeUserSelect
    });
};

// Create user
export const createUser = async (data) => {
    const hashedPassword = await bcrypt.hash(data.password, 12);

    return await prisma.$transaction(async (tx) => {

        // Get or create the normal USER role
        const userRole = await tx.role.upsert({
            where: {
                name: "USER"
            },
            update: {},
            create: {
                name: "USER",
                description: "Normal application user"
            }
        });

        // Create user account
        const user = await tx.user.create({
            data: {
                first_name: data.first_name,
                last_name: data.last_name,
                email: data.email.toLowerCase(),
                password: hashedPassword
            }
        });

        // Automatically assign USER role
        await tx.userRole.create({
            data: {
                userId: user.id,
                roleId: userRole.id
            }
        });

        // Return user without password
        return await tx.user.findUnique({
            where: {
                id: user.id
            },
            select: safeUserSelect
        });
    });
};

// Update user
export const updateUser = async (id, data) => {
    const existingUser = await prisma.user.findUnique({
        where: { id }
    });

    if (!existingUser) return null;

    const updateData = {
        ...(data.first_name !== undefined && {
            first_name: data.first_name
        }),
        ...(data.last_name !== undefined && {
            last_name: data.last_name
        }),
        ...(data.email !== undefined && {
            email: data.email
        })
    };

    if (data.password) {
        updateData.password = await bcrypt.hash(data.password, 12);
    }

    return await prisma.user.update({
        where: { id },
        data: updateData,
        select: safeUserSelect
    });
};

// Delete user safely
export const deleteUser = async (id, adminId) => {
    return await prisma.$transaction(
        async (tx) => {
            // Prevent an administrator from deleting their own account
            if (id === adminId) {
                throw new Error("CANNOT_DELETE_SELF");
            }

            // Check whether the account exists and retrieve its roles
            const user = await tx.user.findUnique({
                where: { id },
                include: {
                    roles: {
                        include: {
                            role: true
                        }
                    }
                }
            });

            if (!user) {
                return null;
            }

            const isAdmin = user.roles.some(
                (userRole) => userRole.role.name === "ADMIN"
            );

            // Protect the last administrator
            if (isAdmin) {
                const adminRole = await tx.role.findUnique({
                    where: { name: "ADMIN" }
                });

                const adminCount = await tx.userRole.count({
                    where: {
                        roleId: adminRole.id
                    }
                });

                if (adminCount <= 1) {
                    throw new Error("LAST_ADMIN");
                }
            }

            return await tx.user.delete({
                where: { id }
            });
        },
        {
            isolationLevel: "Serializable"
        }
    );
};

// Assign role to user
export const assignUserRole =  async(userId, roleId) => {
    return await prisma.userRole.create({
        data: {
            userId,
            roleId: Number(roleId)
        }
    });
};

// Remove role from user
export const removeRole = async (userId, roleId) => {
    const result = await prisma.userRole.deleteMany({
        where: {
            userId,
            roleId
        }
    });

    return result.count > 0;
};

// Individual permissions
export const assignUserPermission = async (userId, permissionId) => {
    return prisma.userPermission.upsert({
        where: {
            userId_permissionId: {
                userId: Number(userId),
                permissionId: Number(permissionId)
            }
        },
        update: {},
        create: {
            userId: Number(userId),
            permissionId: Number(permissionId)
        },
        include: {
            permission: true
        }
    });
};


export const getUserPermissions = async (userId) => {
    return prisma.userPermission.findMany({
        where: {
            userId: Number(userId)
        },
        include: {
            permission: true
        }
    });
};


export const removeUserPermission = async (userId, permissionId) => {
    const result = await prisma.userPermission.deleteMany({
        where: {
            userId: Number(userId),
            permissionId: Number(permissionId)
        }
    });

    return result.count > 0;
};
