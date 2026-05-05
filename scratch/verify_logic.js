const editingJob = {
  _id: "69f783e867ad937e8d45f929",
  tags: ["Indeed", "LinkedIn"],
  indeedStatus: "Live"
};

const simulateAddNewJob = (fd, editingJob) => {
    let currentTags = editingJob?.tags || [];
    if (fd.status === 'Active') {
      if (!currentTags.includes('HireFlowCareer')) {
        currentTags = [...currentTags, 'HireFlowCareer'];
      }
    } else {
      currentTags = currentTags.filter(t => t !== 'HireFlowCareer');
    }

    const jobPayload = {
      ...fd,
      tags: currentTags,
      indeedStatus: fd.status === 'Active' ? 'Live' : (editingJob?.indeedStatus || 'Not Published')
    };
    return jobPayload;
};

// Test 1: Active
const fd1 = { status: 'Active', title: 'Test Job' };
const payload1 = simulateAddNewJob(fd1, editingJob);
console.log('Test 1 (Active):', payload1.tags.includes('HireFlowCareer') ? 'PASS' : 'FAIL');
console.log('Tags:', payload1.tags);
console.log('IndeedStatus:', payload1.indeedStatus);

// Test 2: Paused
const fd2 = { status: 'Paused', title: 'Test Job' };
const payload2 = simulateAddNewJob(fd2, { ...editingJob, tags: ['Indeed', 'LinkedIn', 'HireFlowCareer'] });
console.log('Test 2 (Paused):', !payload2.tags.includes('HireFlowCareer') ? 'PASS' : 'FAIL');
console.log('Tags:', payload2.tags);
