import facultyService from '../services/facultyService';

export const testFacultyEndpoints = async () => {
    console.log('Testing Faculty API Endpoints...');

    try {
        // Test advisees endpoint
        console.log('1. Testing /faculty/advisees...');
        const adviseesResponse = await facultyService.getAdvisees();
        console.log('Advisees Response:', adviseesResponse);

        // Test pending approvals endpoint
        console.log('2. Testing /faculty/approvals/pending...');
        const approvalsResponse = await facultyService.getPendingApprovals();
        console.log('Approvals Response:', approvalsResponse);

        // Test co-op requests endpoint
        console.log('3. Testing /faculty/coop/pending...');
        const coopResponse = await facultyService.getCoopRequests();
        console.log('Co-op Response:', coopResponse);

        console.log('All faculty API tests completed!');

    } catch (error) {
        console.error('Faculty API Test Error:', error);
    }
};