// fixStudentPrograms.js
// Script to properly assign students to programs per project requirements

const { User, Program, UserProgram } = require("../models");
const sequelize = require("../config/database");

async function fixStudentPrograms() {
    try {
        console.log("🔄 Starting student program assignment fix...\n");

        // Clear existing assignments
        await UserProgram.destroy({ where: {} });
        console.log("✅ Cleared existing program assignments\n");

        // Get all programs
        const programs = await Program.findAll();
        const programMap = {};
        programs.forEach((program) => {
            programMap[program.code] = program.id;
        });

        console.log("📚 Available programs:");
        programs.forEach((p) =>
            console.log(`  - ${p.code}: ${p.name} (${p.type})`)
        );
        console.log("");

        // Define student assignments per requirements
        const assignments = [
            {
                username: "mydegree",
                name: "John Doe",
                requirement: "Student 1: 1 major",
                programs: ["BSCS"],
            },
            {
                username: "planacad",
                name: "Jane Smith",
                requirement: "Student 2: 1 major, 1 minor",
                programs: ["BSITC", "BA"],
            },
            {
                username: "schdlman",
                name: "Mike Johnson",
                requirement: "Student 3: 1 major, 2 minors",
                programs: ["BSCS", "BA", "MTH"],
            },
            {
                username: "coursest",
                name: "Sarah Wilson",
                requirement: "Student 4: 2 majors, 1 minor",
                programs: ["BSCS", "BSITC", "BA"],
            },
            {
                username: "futurgrd",
                name: "David Brown",
                requirement: "Student 5: 2 majors, 2 minors",
                programs: ["BSCS", "BSITC", "BA", "MTH"],
            },
        ];

        // Process each student
        for (const assignment of assignments) {
            console.log(`👨‍🎓 Processing ${assignment.name} (${assignment.username})`);
            console.log(`   Requirement: ${assignment.requirement}`);

            // Find user
            const user = await User.findOne({
                where: { username: assignment.username },
            });
            if (!user) {
                console.log(`   ❌ User not found: ${assignment.username}`);
                continue;
            }

            // Assign programs
            const enrollments = [];
            for (const programCode of assignment.programs) {
                const programId = programMap[programCode];
                if (!programId) {
                    console.log(`   ❌ Program not found: ${programCode}`);
                    continue;
                }

                await UserProgram.create({
                    userId: user.id,
                    programId: programId,
                    status: "enrolled",
                    enrollmentDate: new Date(),
                });

                const program = programs.find((p) => p.code === programCode);
                enrollments.push(`${programCode} (${program.type})`);
            }

            console.log(`   ✅ Assigned: ${enrollments.join(", ")}`);
            console.log("");
        }

        console.log("🎯 Assignment complete! Verifying results...\n");

        // Verify assignments
        const users = await User.findAll({
            where: { role: "student" },
            include: [
                {
                    model: Program,
                    as: "programs",
                    attributes: ["code", "name", "type"],
                    through: { attributes: ["status", "enrollmentDate"] },
                },
            ],
            attributes: ["username", "firstName", "lastName"],
            order: [["username", "ASC"]],
        });

        console.log("📋 Final verification:");
        console.log("=".repeat(50));

        users.forEach((user, index) => {
            const studentNum = index + 1;
            console.log(
                `Student ${studentNum} - ${user.username} (${user.firstName} ${user.lastName}):`
            );

            if (user.programs && user.programs.length > 0) {
                const majors = user.programs.filter((p) => p.type === "major");
                const minors = user.programs.filter((p) => p.type === "minor");

                console.log(
                    `  Majors (${majors.length}): ${
                        majors.map((p) => p.code).join(", ") || "None"
                    }`
                );
                console.log(
                    `  Minors (${minors.length}): ${
                        minors.map((p) => p.code).join(", ") || "None"
                    }`
                );

                // Check requirements
                const requirements = [
                    { majors: 1, minors: 0 }, // Student 1
                    { majors: 1, minors: 1 }, // Student 2
                    { majors: 1, minors: 2 }, // Student 3
                    { majors: 2, minors: 1 }, // Student 4
                    { majors: 2, minors: 2 }, // Student 5
                ];

                const req = requirements[index];
                const matches =
                    majors.length === req.majors && minors.length === req.minors;
                console.log(`  Status: ${matches ? "✅ CORRECT" : "❌ INCORRECT"}`);
            } else {
                console.log(`  ❌ No programs assigned`);
            }
            console.log("");
        });

        console.log("🚀 Script completed successfully!");
    } catch (error) {
        console.error("❌ Error fixing student programs:", error);
        throw error;
    } finally {
        await sequelize.close();
    }
}

// Execute if run directly
if (require.main === module) {
    fixStudentPrograms()
        .then(() => {
            console.log("\n✨ All done! You can now test the API endpoints.");
            process.exit(0);
        })
        .catch((error) => {
            console.error("\n💥 Script failed:", error);
            process.exit(1);
        });
}

module.exports = fixStudentPrograms;