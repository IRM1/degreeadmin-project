/**
 * Co-op Request System Test Suite
 * Comprehensive testing of co-op functionality including models, API, and business logic
 */

const { sequelize, User, CoopRequest, CoopSemester } = require('./models');
const CoopLogic = require('./utils/coopLogic');
const BusinessLogic = require('./utils/businessLogic');

async function runCoopSystemTests() {
  try {
    console.log('🚀 Setting up Co-op System Test Suite...\n');

    // Use existing test user
    const testUser = await User.findOne({ where: { username: 'planacad' } });
    if (!testUser) {
      throw new Error('Test user "planacad" not found. Please run the main test suite first.');
    }

    console.log(`Using test user: ${testUser.username} (ID: ${testUser.id})`);

    // Test co-op impact analysis
    console.log('\n=== CO-OP IMPACT ANALYSIS TESTS ===\n');

    console.log('Testing basic co-op impact analysis...');
    const basicImpactTest = await testBasicCoopImpact(testUser.id);

    console.log('Testing multi-semester co-op impact...');
    const multiSemesterTest = await testMultiSemesterCoopImpact(testUser.id);

    console.log('Testing conflict validation...');
    const conflictTest = await testConflictValidation(testUser.id);

    // Test API endpoints
    console.log('\n=== CO-OP API ENDPOINT TESTS ===\n');

    console.log('Testing co-op request creation...');
    const requestCreationTest = await testCoopRequestCreation(testUser.id);

    console.log('Testing co-op request retrieval...');
    const requestRetrievalTest = await testCoopRequestRetrieval(testUser.id);

    console.log('Testing co-op request workflow...');
    const workflowTest = await testCoopRequestWorkflow(testUser.id);

    // Test business logic integration
    console.log('\n=== BUSINESS LOGIC INTEGRATION TESTS ===\n');

    console.log('Testing graduation timeline integration...');
    const timelineIntegrationTest = await testTimelineIntegration(testUser.id);

    console.log('Testing prerequisite validation...');
    const prerequisiteTest = await testPrerequisiteValidation(testUser.id);

    // Test risk assessment
    console.log('\n=== RISK ASSESSMENT TESTS ===\n');

    console.log('Testing risk assessment algorithm...');
    const riskAssessmentTest = await testRiskAssessment(testUser.id);

    console.log('Testing alternative options generation...');
    const alternativesTest = await testAlternativeGeneration(testUser.id);

    // Summary
    console.log('\n=== TEST RESULTS SUMMARY ===\n');

    const allTests = {
      'Basic Impact Analysis': basicImpactTest,
      'Multi-Semester Impact': multiSemesterTest,
      'Conflict Validation': conflictTest,
      'Request Creation': requestCreationTest,
      'Request Retrieval': requestRetrievalTest,
      'Request Workflow': workflowTest,
      'Timeline Integration': timelineIntegrationTest,
      'Prerequisite Validation': prerequisiteTest,
      'Risk Assessment': riskAssessmentTest,
      'Alternative Generation': alternativesTest,
    };

    let passedTests = 0;
    let totalTests = Object.keys(allTests).length;

    Object.entries(allTests).forEach(([testName, result]) => {
      const status = result ? '✅ PASS' : '❌ FAIL';
      console.log(`${status} ${testName}`);
      if (result) passedTests++;
    });

    console.log(`\n📊 Test Results: ${passedTests}/${totalTests} tests passed`);

    if (passedTests === totalTests) {
      console.log('🎉 All co-op system tests passed! System is ready for use.');
    } else {
      console.log('⚠️  Some tests failed. Please review the output above.');
    }

  } catch (error) {
    console.error('❌ Test suite failed:', error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

// Test basic co-op impact analysis
async function testBasicCoopImpact(studentId) {
  try {
    const proposedSemesters = [
      { semester: 'fall', year: 2025, duration: 'full' }
    ];

    const analysis = await CoopLogic.analyzeCoopImpact(studentId, proposedSemesters);

    // Validate analysis structure
    const requiredFields = ['impact', 'comparison', 'recommendations', 'feasible', 'riskAssessment'];
    const hasRequiredFields = requiredFields.every(field => analysis.hasOwnProperty(field));

    if (!hasRequiredFields) {
      console.log('❌ Missing required fields in analysis:',
        requiredFields.filter(field => !analysis.hasOwnProperty(field)));
      return false;
    }

    // Validate impact data
    if (!analysis.impact || typeof analysis.impact.graduationDelay !== 'number') {
      console.log('❌ Invalid impact data structure');
      return false;
    }

    console.log(`✅ Basic impact analysis complete`);
    console.log(`   - Graduation delay: ${analysis.impact.graduationDelay} semesters`);
    console.log(`   - Feasible: ${analysis.feasible}`);
    console.log(`   - Risk level: ${analysis.riskAssessment?.level || 'unknown'}`);

    return true;
  } catch (error) {
    console.log('❌ Basic impact test failed:', error.message);
    return false;
  }
}

// Test multi-semester co-op impact
async function testMultiSemesterCoopImpact(studentId) {
  try {
    const proposedSemesters = [
      { semester: 'fall', year: 2025, duration: 'full' },
      { semester: 'spring', year: 2026, duration: 'full' }
    ];

    const analysis = await CoopLogic.analyzeCoopImpact(studentId, proposedSemesters);

    // Multi-semester should generally have higher impact
    if (analysis.impact.graduationDelay < 0) {
      console.log('❌ Unexpected negative graduation delay for multi-semester co-op');
      return false;
    }

    console.log(`✅ Multi-semester analysis complete`);
    console.log(`   - Proposed semesters: ${proposedSemesters.length}`);
    console.log(`   - Graduation delay: ${analysis.impact.graduationDelay} semesters`);
    console.log(`   - Recommendations: ${analysis.recommendations?.length || 0}`);

    return true;
  } catch (error) {
    console.log('❌ Multi-semester test failed:', error.message);
    return false;
  }
}

// Test conflict validation
async function testConflictValidation(studentId) {
  try {
    const proposedSemesters = [
      { semester: 'spring', year: 2025, duration: 'full' }
    ];

    const conflicts = await CoopLogic.validateCoopSemesterConflicts(studentId, proposedSemesters);

    // Validate conflict structure
    if (!conflicts.hasOwnProperty('hasConflicts') || !conflicts.hasOwnProperty('conflicts')) {
      console.log('❌ Invalid conflict validation structure');
      return false;
    }

    console.log(`✅ Conflict validation complete`);
    console.log(`   - Has conflicts: ${conflicts.hasConflicts}`);
    console.log(`   - Number of conflicts: ${conflicts.conflicts?.length || 0}`);

    return true;
  } catch (error) {
    console.log('❌ Conflict validation test failed:', error.message);
    return false;
  }
}

// Test co-op request creation
async function testCoopRequestCreation(studentId) {
  try {
    const requestData = {
      studentId,
      requestedSemesters: [
        { semester: 'fall', year: 2025, duration: 'full' }
      ],
      coopType: 'industry',
      duration: 'full',
      companyName: 'Test Company Inc.',
      position: 'Software Engineering Intern',
      location: 'Boston, MA',
      justification: 'This co-op opportunity aligns perfectly with my career goals in software development and will provide hands-on experience with industry-standard technologies.',
      careerGoals: 'I aim to become a full-stack software engineer specializing in web technologies.'
    };

    // Create request
    const request = await CoopRequest.create(requestData);

    if (!request || !request.id) {
      console.log('❌ Failed to create co-op request');
      return false;
    }

    // Validate request data
    if (request.status !== 'draft') {
      console.log('❌ New request should have "draft" status');
      return false;
    }

    console.log(`✅ Co-op request created successfully`);
    console.log(`   - Request ID: ${request.id}`);
    console.log(`   - Status: ${request.status}`);
    console.log(`   - Company: ${request.companyName}`);

    // Clean up test data
    await request.destroy();

    return true;
  } catch (error) {
    console.log('❌ Request creation test failed:', error.message);
    return false;
  }
}

// Test co-op request retrieval
async function testCoopRequestRetrieval(studentId) {
  try {
    // Create a test request first
    const testRequest = await CoopRequest.create({
      studentId,
      requestedSemesters: [{ semester: 'summer', year: 2025, duration: 'summer-only' }],
      coopType: 'research',
      duration: 'summer-only',
      justification: 'Research experience will complement my academic studies.',
      status: 'draft'
    });

    // Test retrieval by student
    const requests = await CoopRequest.findAll({
      where: { studentId },
      include: [
        { model: User, as: 'student', attributes: ['id', 'firstName', 'lastName', 'username'] }
      ]
    });

    if (!requests || requests.length === 0) {
      console.log('❌ Failed to retrieve co-op requests');
      return false;
    }

    const foundRequest = requests.find(r => r.id === testRequest.id);
    if (!foundRequest) {
      console.log('❌ Test request not found in retrieval results');
      return false;
    }

    console.log(`✅ Request retrieval successful`);
    console.log(`   - Retrieved ${requests.length} request(s)`);
    console.log(`   - Test request found: ${foundRequest.id}`);

    // Clean up test data
    await testRequest.destroy();

    return true;
  } catch (error) {
    console.log('❌ Request retrieval test failed:', error.message);
    return false;
  }
}

// Test co-op request workflow (submit, review, approve)
async function testCoopRequestWorkflow(studentId) {
  try {
    // Create test request
    const request = await CoopRequest.create({
      studentId,
      requestedSemesters: [{ semester: 'fall', year: 2026, duration: 'full' }],
      coopType: 'industry',
      justification: 'Industry experience is crucial for my professional development.',
      status: 'draft'
    });

    // Test submission
    await request.update({
      status: 'submitted',
      submittedAt: new Date()
    });

    if (request.status !== 'submitted') {
      console.log('❌ Request submission failed');
      return false;
    }

    // Test review/approval
    await request.update({
      status: 'approved',
      reviewerId: 1, // Assuming user ID 1 exists as faculty/admin
      reviewNotes: 'Approved for Fall 2026 co-op term',
      approvedAt: new Date()
    });

    if (request.status !== 'approved') {
      console.log('❌ Request approval failed');
      return false;
    }

    // Test co-op semester creation upon approval
    const coopSemester = await CoopSemester.create({
      studentId,
      coopRequestId: request.id,
      semester: 'fall',
      year: 2026,
      duration: 'full',
      status: 'planned'
    });

    if (!coopSemester || !coopSemester.id) {
      console.log('❌ Co-op semester creation failed');
      return false;
    }

    console.log(`✅ Request workflow test successful`);
    console.log(`   - Request status progression: draft → submitted → approved`);
    console.log(`   - Co-op semester created: ${coopSemester.id}`);

    // Clean up test data
    await coopSemester.destroy();
    await request.destroy();

    return true;
  } catch (error) {
    console.log('❌ Request workflow test failed:', error.message);
    return false;
  }
}

// Test graduation timeline integration
async function testTimelineIntegration(studentId) {
  try {
    // Test baseline timeline calculation
    const baselineTimeline = await BusinessLogic.calculateGraduationTimeline(studentId, {
      coopSemesters: []
    });

    if (!baselineTimeline || !baselineTimeline.timeline) {
      console.log('❌ Baseline timeline calculation failed');
      return false;
    }

    // Test timeline with co-op
    const coopTimeline = await BusinessLogic.calculateGraduationTimeline(studentId, {
      coopSemesters: [{ semester: 'fall', year: 2025 }]
    });

    if (!coopTimeline || !coopTimeline.timeline) {
      console.log('❌ Co-op timeline calculation failed');
      return false;
    }

    // Validate timeline comparison
    const baselineSemesters = baselineTimeline.timeline.totalSemestersToGraduation;
    const coopSemesters = coopTimeline.timeline.totalSemestersToGraduation;

    console.log(`✅ Timeline integration test successful`);
    console.log(`   - Baseline semesters to graduation: ${baselineSemesters}`);
    console.log(`   - With co-op semesters to graduation: ${coopSemesters}`);
    console.log(`   - Impact: ${coopSemesters - baselineSemesters} additional semesters`);

    return true;
  } catch (error) {
    console.log('❌ Timeline integration test failed:', error.message);
    return false;
  }
}

// Test prerequisite validation
async function testPrerequisiteValidation(studentId) {
  try {
    // Test prerequisite chain disruption check
    const proposedSemesters = [
      { semester: 'spring', year: 2025, duration: 'full' }
    ];

    const disruption = await CoopLogic.checkPrerequisiteChainDisruption(studentId, proposedSemesters);

    if (!disruption || typeof disruption.hasDisruption !== 'boolean') {
      console.log('❌ Prerequisite disruption check failed');
      return false;
    }

    console.log(`✅ Prerequisite validation successful`);
    console.log(`   - Has prerequisite disruption: ${disruption.hasDisruption}`);
    console.log(`   - Disruption severity: ${disruption.severity}`);
    console.log(`   - Disrupted chains: ${disruption.disruptedChains?.length || 0}`);

    return true;
  } catch (error) {
    console.log('❌ Prerequisite validation test failed:', error.message);
    return false;
  }
}

// Test risk assessment
async function testRiskAssessment(studentId) {
  try {
    const proposedSemesters = [
      { semester: 'fall', year: 2025, duration: 'full' },
      { semester: 'spring', year: 2026, duration: 'full' }
    ];

    const analysis = await CoopLogic.analyzeCoopImpact(studentId, proposedSemesters);
    const riskAssessment = analysis.riskAssessment;

    if (!riskAssessment || !riskAssessment.level) {
      console.log('❌ Risk assessment not generated');
      return false;
    }

    const validRiskLevels = ['low', 'medium', 'high'];
    if (!validRiskLevels.includes(riskAssessment.level)) {
      console.log('❌ Invalid risk level:', riskAssessment.level);
      return false;
    }

    console.log(`✅ Risk assessment successful`);
    console.log(`   - Risk level: ${riskAssessment.level}`);
    console.log(`   - Number of concerns: ${riskAssessment.concerns?.length || 0}`);

    if (riskAssessment.concerns && riskAssessment.concerns.length > 0) {
      console.log(`   - Sample concern: "${riskAssessment.concerns[0]}"`);
    }

    return true;
  } catch (error) {
    console.log('❌ Risk assessment test failed:', error.message);
    return false;
  }
}

// Test alternative options generation
async function testAlternativeGeneration(studentId) {
  try {
    const proposedSemesters = [
      { semester: 'fall', year: 2025, duration: 'full' },
      { semester: 'spring', year: 2026, duration: 'full' }
    ];

    const alternatives = await CoopLogic.generateAlternativeCoopOptions(studentId, proposedSemesters);

    if (!Array.isArray(alternatives)) {
      console.log('❌ Alternatives should be an array');
      return false;
    }

    // Validate alternative structure
    if (alternatives.length > 0) {
      const firstAlt = alternatives[0];
      if (!firstAlt.type || !firstAlt.description || !firstAlt.semesters) {
        console.log('❌ Invalid alternative structure');
        return false;
      }
    }

    console.log(`✅ Alternative generation successful`);
    console.log(`   - Generated ${alternatives.length} alternative(s)`);

    if (alternatives.length > 0) {
      alternatives.forEach((alt, index) => {
        console.log(`   - Alternative ${index + 1}: ${alt.description}`);
      });
    }

    return true;
  } catch (error) {
    console.log('❌ Alternative generation test failed:', error.message);
    return false;
  }
}

// Run the test suite
runCoopSystemTests();