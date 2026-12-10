
import readline from "node:readline/promises";
import passwordPrompt from "password-prompt";
import { stdin, stdout } from "node:process";
import bcrypt from "bcrypt";
import prisma from "../src/config/db.js";

const rl = readline.createInterface({
    input: stdin,
    output: stdout
});

// All permissions available to ADMIN
const adminPermissions = [
    ["users.create", "Create user accounts"],
    ["users.read", "View user accounts"],
    ["users.update", "Update user accounts"],
    ["users.delete", "Delete user accounts"],
    ["users.assign_role", "Assign roles to users"],
    ["users.remove_role", "Remove roles from users"],

    ["roles.create", "Create roles"],
    ["roles.read", "View roles"],
    ["roles.update", "Update roles"],
    ["roles.delete", "Delete roles"],
    ["roles.assign_permission", "Assign permissions to roles"],
    ["roles.remove_permission", "Remove permissions from roles"],

    ["permissions.create", "Create permissions"],
    ["permissions.read", "View permissions"],
    ["permissions.update", "Update permissions"],
    ["permissions.delete", "Delete permissions"],
    ["users.assign_permission", "Assign individual permissions to users"],
    ["users.remove_permission", "Revoke individual permissions from users"]
];

const createAdmin = async () => {
    try {
        console.log("\n===== CREATE ADMIN ACCOUNT =====\n");

        const first_name = await rl.question("First name: ");
        const last_name = await rl.question("Last name: ");
        const email = (await rl.question("Email: ")).trim().toLowerCase();

        rl.close();

        const password = await passwordPrompt("Password: ");
        const confirmPassword = await passwordPrompt("Confirm password: ");

        if (password !== confirmPassword) {
            throw new Error("Passwords do not match.");
        }

        if (password.length < 6) {
            throw new Error("Password must be at least 6 characters.");
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        await prisma.$transaction(async (tx) => {

            // 1. Create ADMIN role
            const adminRole = await tx.role.upsert({
                where: { name: "ADMIN" },
                update: {},
                create: {
                    name: "ADMIN",
                    description: "Administrator with full system access"
                }
            });

            // 2. Create USER role
            await tx.role.upsert({
                where: { name: "USER" },
                update: {},
                create: {
                    name: "USER",
                    description: "Normal application user"
                }
            });

            // 3. Create all permissions
            for (const [name, description] of adminPermissions) {

                const permission = await tx.permission.upsert({
                    where: { name },
                    update: { description },
                    create: { name, description }
                });

                // 4. Assign every permission to ADMIN
                await tx.rolePermission.upsert({
                    where: {
                        roleId_permissionId: {
                            roleId: adminRole.id,
                            permissionId: permission.id
                        }
                    },
                    update: {},
                    create: {
                        roleId: adminRole.id,
                        permissionId: permission.id
                    }
                });
            }

            // 5. Check whether admin email already exists
            const existingUser = await tx.user.findUnique({
                where: { email }
            });

            if (existingUser) {
                throw new Error("A user with this email already exists.");
            }

            // 6. Create admin account
            const admin = await tx.user.create({
                data: {
                    first_name,
                    last_name,
                    email,
                    password: hashedPassword
                }
            });

            // 7. Assign ADMIN role to the new user
            await tx.userRole.create({
                data: {
                    userId: admin.id,
                    roleId: adminRole.id
                }
            });

            console.log("\nADMIN ACCOUNT CREATED SUCCESSFULLY!");
            console.log(`Name: ${first_name} ${last_name}`);
            console.log(`Email: ${email}`);
            console.log("Role: ADMIN");
            console.log(`Permissions: ${adminPermissions.length}`);
        });

    } catch (error) {
        console.error("\nError:", error.message);
    } finally {
        if (rl) {
            rl.close();
        }

        await prisma.$disconnect();
    }
};

createAdmin();
