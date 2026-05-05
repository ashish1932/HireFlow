import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { SortAsc, SortDesc } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import JobCard from '../components/jobs/JobCard';
import JobFilters from '../components/jobs/JobFilters';
import JobSearch from '../components/jobs/JobSearch';
import Pagination from '../components/jobs/Pagination';
import Spinner from '../components/ui/Spinner';
import Button from '../components/ui/Button';
import Logo from '../components/Logo.jsx';

const JobsList = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [filters, setFilters] = useState({
    dept: [],
    type: [],
    experience: [],
    minSalary: 0
  });
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const { data: jobs = [], isLoading, error } = useQuery({
    queryKey: ['jobs'],
    queryFn: async () => {
      const response = await fetch('http://localhost:5000/api/jobs');
      const data = await response.json();
      return data.filter(job => job.status === 'Active');
    }
  });

  const handleFilterChange = (group, value) => {
    setFilters(prev => ({ ...prev, [group]: value }));
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setFilters({
      dept: [],
      type: [],
      experience: [],
      minSalary: 0
    });
    setSearchQuery('');
    setLocationQuery('');
    setCurrentPage(1);
  };

  const filteredJobs = useMemo(() => {
    return jobs.filter(job => {
      const title = job.title || '';
      const company = job.company || 'HireFlow';
      const location = job.location || 'Remote';
      const type = job.type || 'Full-time';
      const experience = job.experience || 'Entry-level';

      const matchesSearch = title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            company.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesLocation = location.toLowerCase().includes(locationQuery.toLowerCase());
      const matchesDept = filters.dept.length === 0 || filters.dept.includes(job.dept);
      const matchesType = filters.type.length === 0 || filters.type.includes(type);
      const matchesExperience = filters.experience.length === 0 || filters.experience.includes(experience);
      
      // Basic salary parsing for filter (expects "$100k" or similar)
      const jobSalary = parseInt(job.salary?.replace(/[^0-9]/g, '') || '0') * (job.salary?.includes('k') ? 1000 : 1);
      const matchesSalary = filters.minSalary === 0 || jobSalary >= filters.minSalary;

      return matchesSearch && matchesLocation && matchesDept && matchesType && matchesExperience && matchesSalary;
    }).sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === 'salary') {
        const salA = parseInt(a.salary?.replace(/[^0-9]/g, '') || '0');
        const salB = parseInt(b.salary?.replace(/[^0-9]/g, '') || '0');
        return salB - salA;
      }
      return 0;
    });
  }, [jobs, searchQuery, locationQuery, filters, sortBy]);

  const paginatedJobs = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredJobs.slice(start, start + itemsPerPage);
  }, [filteredJobs, currentPage]);

  const totalPages = Math.ceil(filteredJobs.length / itemsPerPage);

  if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-slate-50"><Spinner size="lg" /></div>;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Premium Navigation */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/careers')}>
            <div className="text-indigo-600">
              <Logo size={28} />
            </div>
            <span className="text-xl font-extrabold text-slate-900 font-['Outfit'] tracking-tight">HireFlow Careers</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-bold text-slate-500 uppercase tracking-widest">
            <a href="#" className="text-indigo-600 border-b-2 border-indigo-600 pb-1">Jobs</a>
            <a href="#" className="hover:text-slate-900 transition-colors">Culture</a>
            <a href="#" className="hover:text-slate-900 transition-colors">Benefits</a>
            <Button size="sm">Internal Portal</Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="bg-white border-b border-slate-200 pt-16 pb-24 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/3 h-full bg-indigo-50/50 skew-x-12 translate-x-24 z-0"></div>
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-2xl"
          >
            <h1 className="text-5xl font-black text-slate-900 font-['Outfit'] leading-tight mb-6">
              Find Your Next <span className="text-indigo-600">Opportunity</span>
            </h1>
            <p className="text-lg text-slate-500 font-medium mb-10 leading-relaxed">
              Browse through high-quality roles tailored for your skills. Join a team of innovators building the future of HR intelligence.
            </p>
            <JobSearch 
              query={searchQuery} 
              onQueryChange={setSearchQuery}
              location={locationQuery}
              onLocationChange={setLocationQuery}
            />
          </motion.div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
          {/* Sidebar */}
          <aside className="lg:col-span-1">
            <JobFilters 
              filters={filters} 
              onFilterChange={handleFilterChange}
              onClearFilters={handleClearFilters}
            />
          </aside>

          {/* List Area */}
          <div className="lg:col-span-3">
            <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
              <div>
                <h2 className="text-2xl font-black text-slate-900 font-['Outfit'] tracking-tight">
                  {filteredJobs.length} {filteredJobs.length === 1 ? 'Opportunity' : 'Opportunities'} Found
                </h2>
                <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mt-1">Showing page {currentPage} of {totalPages || 1}</p>
              </div>
              <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl px-4 py-2 shadow-sm">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Sort by</span>
                <select 
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="text-sm font-bold text-slate-700 bg-transparent outline-none cursor-pointer"
                >
                  <option value="newest">Newest First</option>
                  <option value="salary">Highest Salary</option>
                </select>
              </div>
            </div>

            <AnimatePresence mode="popLayout">
              <motion.div 
                layout
                className="grid grid-cols-1 md:grid-cols-2 gap-6"
              >
                {paginatedJobs.map((job) => (
                  <JobCard 
                    key={job._id} 
                    job={job} 
                    onClick={() => navigate(`/careers/${job._id}`)}
                  />
                ))}
              </motion.div>
            </AnimatePresence>

            {filteredJobs.length === 0 && (
              <div className="bg-white border border-slate-200 rounded-3xl p-20 text-center flex flex-col items-center">
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                  <SortDesc size={32} className="text-slate-300" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">No jobs match your criteria</h3>
                <p className="text-slate-500 max-w-sm mx-auto font-medium">Try adjusting your filters or search query to find more opportunities.</p>
                <Button variant="secondary" className="mt-8" onClick={handleClearFilters}>Clear All Filters</Button>
              </div>
            )}

            <Pagination 
              currentPage={currentPage} 
              totalPages={totalPages} 
              onPageChange={setCurrentPage} 
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default JobsList;
