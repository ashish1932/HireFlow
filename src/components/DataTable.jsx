import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  ChevronUp, 
  ChevronDown, 
  Search, 
  Filter, 
  Download, 
  Trash2, 
  CheckSquare, 
  Square,
  FileText,
  Table as TableIcon,
  MoreVertical,
  Edit2,
  Eye
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

const DataTable = ({ 
  data = [], 
  columns = [], 
  title, 
  onBulkDelete, 
  onBulkStatusChange,
  onEditRow,
  onDeleteRow,
  actions = []
}) => {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [filters, setFilters] = useState({});
  const [globalSearch, setGlobalSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [showFilters, setShowFilters] = useState(false);
  const [openMenuId, setOpenMenuId] = useState(null);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const sortedData = useMemo(() => {
    let sortableItems = [...data];
    if (sortConfig.key !== null) {
      sortableItems.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [data, sortConfig]);

  const filteredData = useMemo(() => {
    return sortedData.filter(item => {
      const searchStr = globalSearch.toLowerCase();
      const matchesGlobal = Object.values(item).some(
        val => String(val).toLowerCase().includes(searchStr)
      );

      const matchesColumns = Object.keys(filters).every(key => {
        if (!filters[key]) return true;
        return String(item[key]).toLowerCase().includes(filters[key].toLowerCase());
      });

      return matchesGlobal && matchesColumns;
    });
  }, [sortedData, globalSearch, filters]);

  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredData.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredData.map(item => item._id)));
    }
  };

  const toggleSelectOne = (id) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text(title || 'Data Export', 14, 15);
    const tableData = filteredData.map(item => 
      columns.map(col => item[col.key] || '')
    );
    doc.autoTable({
      head: [columns.map(col => col.label)],
      body: tableData,
      startY: 20,
    });
    doc.save(`${title || 'export'}_${Date.now()}.pdf`);
  };

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(filteredData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Data");
    XLSX.writeFile(wb, `${title || 'export'}_${Date.now()}.xlsx`);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-3 rounded-lg border border-slate-200 shadow-soft">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
            <input 
              type="text" 
              placeholder="Search..." 
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              className="pl-9 pr-4 py-1.5 bg-[#f8f9fa] border border-[#ced4da] rounded text-sm outline-none w-64 focus:border-[#00a8a8] transition-all"
            />
          </div>
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded border text-[13px] font-medium transition-all ${showFilters ? 'bg-[#e0f7f7] text-[#00a8a8] border-[#00a8a8]' : 'bg-white text-slate-600 border-[#ced4da] hover:bg-[#f8f9fa]'}`}
          >
            <Filter size={14} /> Filters
          </button>
        </div>

        <div className="flex items-center gap-2">
          {selectedIds.size > 0 && (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-[#e0f7f7] border border-[#00a8a8]/20 rounded mr-2">
              <span className="text-[12px] font-bold text-[#00a8a8]">{selectedIds.size} SELECTED</span>
              <div className="w-[1px] h-4 bg-[#00a8a8]/30 mx-1"></div>
              {onBulkDelete && (
                <button onClick={() => onBulkDelete(Array.from(selectedIds))} className="p-1 text-red-500 hover:bg-red-50 rounded" title="Delete Selected">
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          )}
          
          <div className="flex gap-1">
            <button onClick={exportPDF} className="flex items-center gap-2 px-3 py-1.5 bg-white border border-[#ced4da] rounded text-[12px] font-medium text-[#495057] hover:bg-[#f8f9fa] transition-all">
              <FileText size={14} className="text-red-500" /> Export PDF
            </button>
            <button onClick={exportExcel} className="flex items-center gap-2 px-3 py-1.5 bg-white border border-[#ced4da] rounded text-[12px] font-medium text-[#495057] hover:bg-[#f8f9fa] transition-all">
              <TableIcon size={14} className="text-emerald-500" /> Export Excel
            </button>
          </div>
        </div>
      </div>

      {showFilters && (
        <div className="bg-[#f8f9fa] p-4 rounded border border-[#ced4da] grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 animate-in fade-in slide-in-from-top-2 duration-200">
          {columns.filter(col => col.filterable !== false).map(col => (
            <div key={col.key} className="space-y-1">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">{col.label}</label>
              <input 
                type="text" 
                placeholder={`Filter...`}
                value={filters[col.key] || ''}
                onChange={(e) => setFilters({...filters, [col.key]: e.target.value})}
                className="w-full px-2 py-1.5 text-xs bg-white border border-[#ced4da] rounded outline-none focus:border-[#00a8a8]"
              />
            </div>
          ))}
          <button 
            onClick={() => setFilters({})}
            className="mt-auto h-8 px-3 text-[11px] font-bold text-red-500 hover:bg-red-50 rounded border border-red-100 uppercase tracking-wider"
          >
            Clear All
          </button>
        </div>
      )}

      <div className="hireflow-table-container">
        <table className="hireflow-table">
          <thead>
            <tr>
              <th className="w-10">
                <button onClick={toggleSelectAll} className="text-slate-400 hover:text-[#00a8a8] transition-colors">
                  {selectedIds.size === filteredData.length && filteredData.length > 0 ? (
                    <CheckSquare size={18} className="text-[#00a8a8]" />
                  ) : (
                    <Square size={18} />
                  )}
                </button>
              </th>
              {columns.map(col => (
                <th 
                  key={col.key} 
                  onClick={() => col.sortable !== false && requestSort(col.key)}
                  className={`${col.sortable !== false ? 'cursor-pointer hover:bg-[#edf2f7] transition-colors' : ''}`}
                >
                  <div className="flex items-center gap-1">
                    {col.label}
                    {col.sortable !== false && (
                      <div className="flex flex-col opacity-30">
                        <ChevronUp size={10} className={sortConfig.key === col.key && sortConfig.direction === 'asc' ? 'opacity-100 text-[#00a8a8]' : ''} />
                        <ChevronDown size={10} className={sortConfig.key === col.key && sortConfig.direction === 'desc' ? 'opacity-100 text-[#00a8a8]' : ''} />
                      </div>
                    )}
                  </div>
                </th>
              ))}
              <th className="w-16">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.length > 0 ? (
              filteredData.map((item, idx) => (
                <tr 
                  key={item._id || idx} 
                  className={selectedIds.has(item._id) ? 'bg-[#e0f7f7]/30' : ''}
                >
                  <td>
                    <button onClick={() => toggleSelectOne(item._id)} className="text-slate-300 hover:text-[#00a8a8] transition-colors">
                      {selectedIds.has(item._id) ? (
                        <CheckSquare size={18} className="text-[#00a8a8]" />
                      ) : (
                        <Square size={18} />
                      )}
                    </button>
                  </td>
                  {columns.map(col => (
                    <td key={col.key}>
                      {col.render ? col.render(item[col.key], item) : <span className="text-[#495057]">{item[col.key]}</span>}
                    </td>
                  ))}
                  <td className="text-center relative">
                    <button
                      onClick={(e) => { e.stopPropagation(); setOpenMenuId(openMenuId === (item._id || idx) ? null : (item._id || idx)); }}
                      className="p-1.5 text-slate-400 hover:bg-[#edf2f7] hover:text-[#00a8a8] rounded transition-colors"
                    >
                      <MoreVertical size={16} />
                    </button>
                    {openMenuId === (item._id || idx) && (
                      <div 
                        ref={menuRef} 
                        className={`absolute right-4 ${idx >= filteredData.length - 2 && filteredData.length > 2 ? 'bottom-full mb-1' : 'top-10'} z-50 w-48 bg-white border border-slate-200 rounded shadow-md overflow-hidden`}
                      >
                        {onEditRow && (
                          <button
                            onClick={() => { setOpenMenuId(null); onEditRow(item); }}
                            className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-[#495057] hover:bg-[#f8f9fa] transition-colors font-medium"
                          >
                            <Edit2 size={14} className="text-blue-500" /> Edit Record
                          </button>
                        )}
                        {actions && actions.map((action, i) => (
                          <button
                            key={i}
                            onClick={() => { setOpenMenuId(null); action.onClick(item); }}
                            className={`w-full flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-[#f8f9fa] transition-colors font-medium ${action.className || 'text-[#495057]'}`}
                          >
                            {action.icon} {action.label}
                          </button>
                        ))}
                        {onDeleteRow && (
                          <button
                            onClick={() => {
                              setOpenMenuId(null);
                              if (window.confirm('Are you sure you want to delete this record?')) onDeleteRow(item._id);
                            }}
                            className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors font-medium border-t border-slate-100"
                          >
                            <Trash2 size={14} /> Delete Record
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length + 2} className="px-4 py-20 text-center">
                  <div className="flex flex-col items-center gap-3 opacity-20">
                    <TableIcon size={48} />
                    <p className="text-sm font-bold uppercase tracking-widest">No Records Found</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      
      <div className="flex items-center justify-between px-2">
        <span className="text-[12px] font-medium text-slate-500 uppercase tracking-wider">
          Showing {filteredData.length} to {filteredData.length} of {data.length} entries
        </span>
        <div className="flex gap-1">
          <button className="px-3 py-1 border border-[#ced4da] rounded text-[12px] font-bold text-slate-400 cursor-not-allowed">Previous</button>
          <button className="px-3 py-1 bg-[#00a8a8] text-white rounded text-[12px] font-bold">1</button>
          <button className="px-3 py-1 border border-[#ced4da] rounded text-[12px] font-bold text-slate-400 cursor-not-allowed">Next</button>
        </div>
      </div>
    </div>
  );
};

export default DataTable;
