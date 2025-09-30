const { Approval, User, sequelize } = require("../models");

async function auditCoopSystem() {
  try {
    console.log("\n=== CO-OP SYSTEM AUDIT ===\n");

    // Check for any co-op requests in approvals table
    const coopApprovals = await Approval.findAll({
      where: { type: "coop_request" },
      include: [
        {
          model: User,
          as: "student",
          attributes: ["id", "username", "firstName", "lastName"],
        },
        {
          model: User,
          as: "faculty",
          attributes: ["id", "username", "firstName", "lastName"],
        },
      ],
    });

    console.log(`Found ${coopApprovals.length} co-op requests in database`);

    if (coopApprovals.length > 0) {
      console.log("\nSample co-op request structure:");
      console.log(JSON.stringify(coopApprovals[0].toJSON(), null, 2));
    }

    // Check all approval types
    const approvalStats = await sequelize.query(
      `SELECT type, status, COUNT(*) as count FROM approvals GROUP BY type, status`,
      { type: sequelize.QueryTypes.SELECT }
    );

    console.log("\nApproval Statistics:");
    console.table(approvalStats);

    // Check requestData structure for co-op requests
    const coopRequestData = await sequelize.query(
      `SELECT id, type, "requestData", "createdAt" FROM approvals WHERE type = 'coop_request' LIMIT 5`,
      { type: sequelize.QueryTypes.SELECT }
    );

    console.log("\nCo-op Request Data Samples:");
    coopRequestData.forEach((req) => {
      console.log(`\nRequest ID ${req.id}:`);
      console.log(JSON.stringify(req.requestData, null, 2));
    });
  } catch (error) {
    console.error("Audit failed:", error);
  } finally {
    await sequelize.close();
  }
}

auditCoopSystem();
