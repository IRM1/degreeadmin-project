const sequelize = require("../../config/database");
const { parseAllCourseFiles } = require("../../utils/courseDataParser");

async function seedPrograms(allData) {
  console.log("Seeding programs...");

  for (const { program } of allData) {
    await sequelize.query(
      `
      INSERT INTO programs (code, name, type, "totalCredits", description, "createdAt", "updatedAt")
      VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
      ON CONFLICT (code) DO NOTHING;
    `,
      {
        bind: [
          program.code,
          program.name,
          program.type,
          program.totalCredits,
          program.description,
        ],
      }
    );
  }

  console.log("✅ Programs seeded");
}

async function seedCourses(allData) {
  console.log("Seeding courses...");

  // First get program IDs
  const programIds = {};
  const [programs] = await sequelize.query("SELECT id, code FROM programs");
  programs.forEach((p) => (programIds[p.code] = p.id));

  for (const { program, courses } of allData) {
    const programId = programIds[program.code];

    for (const course of courses) {
      await sequelize.query(
        `
        INSERT INTO courses (code, name, credits, description, "programId", "semesterOffered", "createdAt", "updatedAt")
        VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
        ON CONFLICT (code) DO NOTHING;
      `,
        {
          bind: [
            course.code,
            course.name,
            course.credits,
            course.description,
            programId,
            JSON.stringify(course.semesterOffered),
          ],
        }
      );
    }
  }

  console.log("✅ Courses seeded");
}

async function seedPrerequisites(allData) {
  console.log("Seeding prerequisites...");

  // Get course IDs
  const courseIds = {};
  const [courses] = await sequelize.query("SELECT id, code FROM courses");
  courses.forEach((c) => (courseIds[c.code] = c.id));

  for (const { courses } of allData) {
    for (const course of courses) {
      const courseId = courseIds[course.code];

      for (const prereq of course.prerequisites) {
        const prereqId = courseIds[prereq.courseCode];

        if (courseId && prereqId) {
          await sequelize.query(
            `
            INSERT INTO prerequisites ("courseId", "prerequisiteId", "minimumGrade", "createdAt", "updatedAt")
            VALUES ($1, $2, $3, NOW(), NOW())
            ON CONFLICT ("courseId", "prerequisiteId") DO NOTHING;
          `,
            {
              bind: [courseId, prereqId, prereq.minimumGrade],
            }
          );
        }
      }
    }
  }

  console.log("✅ Prerequisites seeded");
}

async function seedUsers() {
  console.log("Seeding required user accounts...");

  const users = [
    // Students
    {
      username: "mydegree", // Changed from "student1a"
      password: "TempPass123!",
      role: "student",
      firstName: "John",
      lastName: "Doe",
      email: "student1@wright.edu",
    },
    {
      username: "planacad", // Changed from "student2b"
      password: "TempPass124!",
      role: "student",
      firstName: "Jane",
      lastName: "Smith",
      email: "student2@wright.edu",
    },
    {
      username: "schdlman", // Changed from "student3c"
      password: "TempPass125!",
      role: "student",
      firstName: "Mike",
      lastName: "Johnson",
      email: "student3@wright.edu",
    },
    {
      username: "coursest", // Changed from "student4d"
      password: "TempPass126!",
      role: "student",
      firstName: "Sarah",
      lastName: "Wilson",
      email: "student4@wright.edu",
    },
    {
      username: "futurgrd", // Changed from "student5e"
      password: "TempPass127!",
      role: "student",
      firstName: "David",
      lastName: "Brown",
      email: "student5@wright.edu",
    },

    // Faculty
    {
      username: "facultad", // Changed from "faculty1f"
      password: "FacPass123!@",
      role: "faculty",
      firstName: "Dr. Alice",
      lastName: "Anderson",
      email: "faculty1@wright.edu",
    },
    {
      username: "advising", // Changed from "faculty2g"
      password: "FacPass124!",
      role: "faculty",
      firstName: "Dr. Bob",
      lastName: "Baker",
      email: "faculty2@wright.edu",
    },
    {
      username: "instruct", // Changed from "faculty3h"
      password: "FacPass125!",
      role: "faculty",
      firstName: "Dr. Carol",
      lastName: "Clark",
      email: "faculty3@wright.edu",
    },

    // Administrators
    {
      username: "mainsyst", // Changed from "admin001i"
      password: "AdminPass1!",
      role: "admin",
      firstName: "Admin",
      lastName: "One",
      email: "admin1@wright.edu",
    },
    {
      username: "sysmaint", // Changed from "admin002j"
      password: "AdminPass2!",
      role: "admin",
      firstName: "Admin",
      lastName: "Two",
      email: "admin2@wright.edu",
    },
  ];

  for (const user of users) {
    await sequelize.query(
      `
      INSERT INTO users (username, password, role, "firstName", "lastName", email, "createdAt", "updatedAt")
      VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
      ON CONFLICT (username) DO NOTHING;
    `,
      {
        bind: [
          user.username,
          user.password,
          user.role,
          user.firstName,
          user.lastName,
          user.email,
        ],
      }
    );
  }

  console.log("✅ Users seeded (5 students, 3 faculty, 2 admins)");
}

async function runSeeds() {
  try {
    console.log("Starting database seeding...\n");

    const allData = parseAllCourseFiles();

    await seedPrograms(allData);
    await seedCourses(allData);
    await seedPrerequisites(allData);
    await seedUsers();

    console.log("\n🎉 Database seeding completed successfully!");

    // Show summary
    const [programCount] = await sequelize.query(
      "SELECT COUNT(*) as count FROM programs"
    );
    const [courseCount] = await sequelize.query(
      "SELECT COUNT(*) as count FROM courses"
    );
    const [prereqCount] = await sequelize.query(
      "SELECT COUNT(*) as count FROM prerequisites"
    );
    const [userCount] = await sequelize.query(
      "SELECT COUNT(*) as count FROM users"
    );

    console.log("\n📊 Database Summary:");
    console.log(`   Programs: ${programCount[0].count}`);
    console.log(`   Courses: ${courseCount[0].count}`);
    console.log(`   Prerequisites: ${prereqCount[0].count}`);
    console.log(`   Users: ${userCount[0].count}`);

    await sequelize.close();
  } catch (error) {
    console.error("❌ Database seeding failed:", error);
  }
}

runSeeds();
