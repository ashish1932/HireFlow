const { sendEmail } = require('../services/emailService');

const triggerWelcomeEmail = async (employee) => {
  if (!employee.email) return;
  
  await sendEmail({
    to: employee.email,
    subject: `Welcome to HireFlow, ${employee.name}!`,
    templateName: 'welcome',
    context: {
      name: employee.name,
      role: employee.role,
      portal_url: process.env.FRONTEND_URL || 'http://localhost:5173'
    }
  });
};

const triggerLeaveStatusEmail = async (employee, leave) => {
  if (!employee.email) return;

  await sendEmail({
    to: employee.email,
    subject: `Leave Request Update: ${leave.status}`,
    templateName: 'leave-status',
    context: {
      name: employee.name,
      startDate: new Date(leave.startDate).toLocaleDateString(),
      endDate: new Date(leave.endDate).toLocaleDateString(),
      status: leave.status,
      note: leave.managerNote ? `Manager Note: ${leave.managerNote}` : ''
    }
  });
};

const triggerInterviewInvitationEmail = async (candidate, interview) => {
  if (!candidate.email) return;

  await sendEmail({
    to: candidate.email,
    subject: `Interview Invitation: ${interview.round} for ${candidate.role}`,
    templateName: 'interview-invitation',
    context: {
      name: candidate.name,
      role: candidate.role,
      round: interview.round,
      date: new Date(interview.date).toLocaleString(),
      interviewer: interview.interviewer,
      meeting_link: interview.meetingLink || '#'
    }
  });
};

const triggerOfferEmail = async (candidate, offer) => {
  if (!candidate.email) return;

  await sendEmail({
    to: candidate.email,
    subject: `Job Offer from HireFlow: ${offer.position}`,
    templateName: 'offer-letter',
    context: {
      name: candidate.name,
      position: offer.position,
      department: offer.department,
      salary: offer.salary ? `$${offer.salary.toLocaleString()}` : 'Competitive',
      startDate: new Date(offer.startDate).toLocaleDateString(),
      location: offer.location || 'Remote',
      offer_url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/offers/${offer._id}`,
      expirationDate: new Date(offer.expirationDate).toLocaleDateString()
    }
  });
};

const triggerPayrollEmail = async (employee, payroll) => {
  if (!employee.email) return;

  await sendEmail({
    to: employee.email,
    subject: `Your Payslip is Ready: ${payroll.month} ${payroll.year}`,
    templateName: 'payslip',
    context: {
      name: employee.name,
      month: payroll.month,
      year: payroll.year,
      baseSalary: payroll.baseSalary.toLocaleString(),
      bonus: payroll.bonus.toLocaleString(),
      deductions: payroll.deductions.toLocaleString(),
      netSalary: payroll.netSalary.toLocaleString()
    }
  });
};

const triggerApplicationReceivedEmail = async (candidate) => {
  if (!candidate.email) return;

  await sendEmail({
    to: candidate.email,
    subject: `We've received your application for ${candidate.role}`,
    templateName: 'application-received',
    context: {
      name: candidate.name,
      role: candidate.role
    }
  });
};

const triggerApplicationStatusEmail = async (candidate) => {
  if (!candidate.email) return;

  let message = '';
  switch(candidate.stage) {
    case 'Shortlisted':
      message = "Congratulations! Your profile has been shortlisted for further rounds. Our team will contact you soon for scheduling.";
      break;
    case 'Rejected':
      message = "Thank you for your interest. After careful consideration, we have decided not to move forward with your application at this time. We wish you the best in your career search.";
      break;
    case 'Interview':
      message = "You have been moved to the interview stage. You should receive a separate invitation shortly.";
      break;
    default:
      message = `Your application status has been updated to ${candidate.stage}.`;
  }

  await sendEmail({
    to: candidate.email,
    subject: `Update on your application for ${candidate.role}`,
    templateName: 'application-status',
    context: {
      name: candidate.name,
      role: candidate.role,
      status: candidate.stage,
      message
    }
  });
};

module.exports = {
  triggerWelcomeEmail,
  triggerLeaveStatusEmail,
  triggerInterviewInvitationEmail,
  triggerOfferEmail,
  triggerPayrollEmail,
  triggerApplicationReceivedEmail,
  triggerApplicationStatusEmail
};
