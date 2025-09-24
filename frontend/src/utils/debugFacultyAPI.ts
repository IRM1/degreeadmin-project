import facultyService from '../services/facultyService';

export const debugFacultyAPI = async () => {
    try {
        console.log('=== DEBUG: Faculty API Response Structure ===');

        const adviseesResponse = await facultyService.getAdvisees();
        console.log('Raw Advisees Response:', adviseesResponse);
        console.log('Advisees Response Keys:', Object.keys(adviseesResponse));

        const approvalsResponse = await facultyService.getPendingApprovals();
        console.log('Raw Approvals Response:', approvalsResponse);
        console.log('Approvals Response Keys:', Object.keys(approvalsResponse));

        const coopResponse = await facultyService.getCoopRequests();
        console.log('Raw Coop Response:', coopResponse);
        console.log('Coop Response Keys:', Object.keys(coopResponse));

    } catch (error) {
        console.error('Debug API Error:', error);
    }
};