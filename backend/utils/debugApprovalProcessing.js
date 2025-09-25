const { Sequelize } = require("sequelize");
require("dotenv").config();

const sequelize = new Sequelize(
  process.env.DB_NAME || "degreeadmin1",
  process.env.DB_USER || "postgres",
  process.env.DB_PASSWORD || "",
  {
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || 5432,
    dialect: "postgresql",
    logging: false,
  }
);

async function debugApprovalProcessing() {
  try {
    console.log("🔍 Debugging Approval Processing...\n");

    // Get mydegree user ID
    const [userResult] = await sequelize.query(`
      SELECT id, username FROM users WHERE username = 'mydegree';
    `);
    const userId = userResult[0].id;

    // Check recent approval requests for mydegree
    console.log("Recent Approval Requests for mydegree:");
    const [approvals] = await sequelize.query(`
      SELECT 
        id,
        type,
        status,
        "requestData",
        metadata,
        "createdAt",
        "updatedAt"
      FROM approvals 
      WHERE "studentId" = ${userId}
      ORDER BY "updatedAt" DESC 
      LIMIT 5;
    `);

    approvals.forEach((approval) => {
      console.log(`\nApproval ID: ${approval.id}`);
      console.log(`  Type: ${approval.type}`);
      console.log(`  Status: ${approval.status}`);
      console.log(
        `  Request Data:`,
        JSON.stringify(approval.requestData, null, 2)
      );
      console.log(`  Created: ${approval.createdAt}`);
      console.log(`  Updated: ${approval.updatedAt}`);

      if (approval.metadata) {
        console.log(`  Metadata:`, JSON.stringify(approval.metadata, null, 2));
      }
    });

    // Check current mydegree program enrollments
    console.log("\n\nCurrent mydegree Program Enrollments:");
    const [currentPrograms] = await sequelize.query(`
      SELECT 
        up.id as enrollment_id,
        p.code,
        p.name,
        p.type,
        up.status,
        up."enrollmentDate",
        up."updatedAt"
      FROM user_programs up
      JOIN programs p ON up."programId" = p.id
      WHERE up."userId" = ${userId}
      ORDER BY up."updatedAt" DESC;
    `);

    currentPrograms.forEach((program) => {
      console.log(`  ${program.code} (${program.type}): ${program.name}`);
      console.log(`    Status: ${program.status}`);
      console.log(`    Enrollment Date: ${program.enrollmentDate}`);
      console.log(`    Last Updated: ${program.updatedAt}`);
      console.log("");
    });

    // Check if there's an ApprovalHistory table tracking processing
    try {
      const [historyCheck] = await sequelize.query(`
        SELECT COUNT(*) as count FROM approval_history WHERE "approvalId" IN (${approvals
          .map((a) => a.id)
          .join(",")});
      `);
      console.log(`\nApproval History Records: ${historyCheck[0].count}`);

      if (historyCheck[0].count > 0) {
        const [history] = await sequelize.query(`
          SELECT ah.*, u.username as actor_username
          FROM approval_history ah
          LEFT JOIN users u ON ah."actorId" = u.id
          WHERE ah."approvalId" IN (${approvals.map((a) => a.id).join(",")})
          ORDER BY ah."createdAt" DESC;
        `);

        console.log("\nApproval History:");
        history.forEach((h) => {
          console.log(
            `  ${h.action} by ${h.actor_username || h.actorId} at ${
              h.createdAt
            }`
          );
          if (h.comments) console.log(`    Comments: ${h.comments}`);
        });
      }
    } catch (error) {
      console.log("\nApproval History table not accessible or doesn't exist");
    }

    // Look for any approval processing functions that might exist
    console.log("\n🔧 Recommendation:");
    console.log("The issue appears to be that:");
    console.log("1. Approval requests are being created successfully");
    console.log('2. Faculty can approve them (status changes to "approved")');
    console.log(
      "3. BUT the actual program changes are not being applied to user_programs table"
    );
    console.log(
      "\nCheck your backend/routes/faculty.js approval endpoints to ensure they:"
    );
    console.log(
      '- Call a processing function after changing status to "approved"'
    );
    console.log(
      "- Actually modify the user_programs table based on the requestData"
    );
    console.log('- Handle both "add" and "remove" program actions');

    await sequelize.close();
  } catch (error) {
    console.error("Error debugging approvals:", error.message);
    await sequelize.close();
  }
}

debugApprovalProcessing();
