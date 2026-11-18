import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { adminService } from '../../services/api';
import { Users, Search, RefreshCw, Calendar, Phone, Mail, Shield } from 'lucide-react';

const AdminUsers = () => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.resolvedLanguage || i18n.language || 'en';
  const isMarathi = currentLang.startsWith('mr');

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await adminService.getUsers();
      if (res.data?.success) {
        setUsers(res.data.users || []);
      }
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = users.filter((u) => {
    const q = search.toLowerCase();
    return (
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.mobile?.includes(q)
    );
  });

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900">
            {isMarathi ? 'नोंदणीकृत वापरकर्ते सूची' : 'Registered Users Directory'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {isMarathi
              ? `सुरक्षा सेवेची मागणी करण्यासाठी नोंदणीकृत खाती (${users.length} एकूण वापरकर्ते)`
              : `Verified platform accounts registered to requisition security services (${users.length} Total Users)`}
          </p>
        </div>

        <button
          onClick={fetchUsers}
          className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl transition-colors shrink-0"
          title={isMarathi ? 'सूची रीफ्रेश करा' : 'Refresh User Directory'}
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Security Notice */}
      <div className="p-4 bg-slate-900 text-white rounded-xl text-xs space-y-1">
        <div className="flex items-center space-x-2 text-accent-400 font-bold">
          <Shield className="w-4 h-4" />
          <span>{isMarathi ? 'कडक भूमिका सुरक्षा लागू' : 'Strict Role Integrity Enforced'}</span>
        </div>
        <p className="text-slate-300">
          {isMarathi
            ? 'केवळ अधिकृत ग्राहक वापरकर्ते नोंदणी करू शकतात. सुरक्षित पर्यावरण व्हेरिएबल्सद्वारे केवळ एक प्रशासकीय खाते तयार केले आहे. सार्वजनिक प्रशासक नोंदणी पूर्णपणे प्रतिबंधित आहे.'
            : 'Only authorized client users can register. There is only one authorized administrator account initialized via secure environment variables. Public registration or user role promotion is strictly disabled.'}
        </p>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isMarathi ? 'नाव, ईमेल किंवा मोबाईलद्वारे शोधा...' : 'Search by name, email, or mobile...'}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-800"
          />
        </div>
      </div>

      {/* Users Table */}
      {loading ? (
        <div className="text-center py-16 text-xs text-slate-500">
          {isMarathi ? 'वापरकर्ते सूची लोड होत आहे...' : 'Loading user directory...'}
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <Users className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="text-sm font-bold text-slate-800">
            {isMarathi ? 'कोणतेही वापरकर्ते सापडले नाहीत' : 'No Users Found'}
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {isMarathi
              ? (users.length === 0 ? 'अद्याप कोणतेही वापरकर्ते नोंदणीकृत नाहीत.' : 'आपल्या शोध निकषाशी जुळणारे वापरकर्ते सापडले नाहीत.')
              : (users.length === 0 ? 'No users registered yet.' : 'No users match your search query.')}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4 font-bold">{isMarathi ? 'पूर्ण नाव' : 'Full Name'}</th>
                  <th className="py-3 px-4 font-bold">{isMarathi ? 'मोबाईल' : 'Mobile'}</th>
                  <th className="py-3 px-4 font-bold">{isMarathi ? 'ईमेल' : 'Email'}</th>
                  <th className="py-3 px-4 font-bold">{isMarathi ? 'पत्ता' : 'Address'}</th>
                  <th className="py-3 px-4 font-bold">{isMarathi ? 'नोंदणी तारीख' : 'Registration Date'}</th>
                  <th className="py-3 px-4 font-bold text-center">{isMarathi ? 'विनंत्या' : 'Requests'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-4 font-bold text-slate-900 whitespace-nowrap">
                      {u.name}
                    </td>
                    <td className="py-4 px-4 font-semibold text-slate-700 whitespace-nowrap">
                      {u.mobile}
                    </td>
                    <td className="py-4 px-4 text-slate-600 whitespace-nowrap">
                      {u.email}
                    </td>
                    <td className="py-4 px-4 text-slate-600 truncate max-w-[200px]">
                      {u.address || '—'}
                    </td>
                    <td className="py-4 px-4 text-slate-500 whitespace-nowrap text-[11px]">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-4 text-center whitespace-nowrap">
                      <span className="inline-block px-2.5 py-0.5 rounded-full font-bold bg-slate-100 text-slate-800 text-[11px]">
                        {u.requestCount || 0}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminUsers;
