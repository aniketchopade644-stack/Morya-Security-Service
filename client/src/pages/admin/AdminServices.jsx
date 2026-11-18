import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { serviceApi } from '../../services/api';
import { Layers, Plus, CheckCircle2, Edit, Trash2, AlertCircle, Save, X } from 'lucide-react';

const AdminServices = () => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.resolvedLanguage || i18n.language || 'en';
  const isMarathi = currentLang.startsWith('mr');

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingService, setEditingService] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    nameMarathi: '',
    description: '',
    descriptionMarathi: '',
    details: '',
    active: true
  });

  const fetchServices = async () => {
    setLoading(true);
    try {
      const res = await serviceApi.getAll(true);
      if (res.data?.success) {
        setServices(res.data.services || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleEditClick = (service) => {
    setEditingService(service);
    setFormData({
      name: service.name,
      nameMarathi: service.nameMarathi,
      description: service.description,
      descriptionMarathi: service.descriptionMarathi,
      details: service.details || '',
      active: service.active
    });
    setShowAddForm(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      if (editingService) {
        const res = await serviceApi.update(editingService._id, formData);
        if (res.data?.success) {
          setSuccess('Service updated successfully.');
          setEditingService(null);
          await fetchServices();
        }
      } else {
        const res = await serviceApi.create(formData);
        if (res.data?.success) {
          setSuccess('New service created successfully.');
          setShowAddForm(false);
          setFormData({ name: '', nameMarathi: '', description: '', descriptionMarathi: '', details: '', active: true });
          await fetchServices();
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save service.');
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900">
            {isMarathi ? 'सुरक्षा व बंदोबस्त सेवा सूची' : 'Security & Bandobast Services Catalog'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {isMarathi
              ? 'अधिकृत सेवा सूची, इंग्रजी व मराठी वर्णन आणि कार्यसज्जता व्यवस्थापित करा'
              : 'Manage official service offerings, English & Marathi descriptions, and operational readiness'}
          </p>
        </div>

        <button
          onClick={() => {
            setShowAddForm(!showAddForm);
            setEditingService(null);
            setFormData({ name: '', nameMarathi: '', description: '', descriptionMarathi: '', details: '', active: true });
          }}
          className="inline-flex items-center px-4 py-2.5 bg-red-700 hover:bg-red-600 text-white font-bold text-xs rounded-xl shadow transition-colors shrink-0"
        >
          <Plus className="w-4 h-4 mr-1.5" />
          <span>{showAddForm ? (isMarathi ? 'रद्द करा' : 'Cancel Form') : (isMarathi ? 'नवीन सेवा जोडा' : 'Add New Service')}</span>
        </button>
      </div>

      {success && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Add / Edit Form */}
      {(showAddForm || editingService) && (
        <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 text-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h3 className="text-sm font-bold text-slate-900">
              {editingService
                ? (isMarathi ? `सेवा संपादित करा: ${editingService.nameMarathi || editingService.name}` : `Edit Service: ${editingService.name}`)
                : (isMarathi ? 'नवीन सुरक्षा सेवा तयार करा' : 'Create New Security Service')}
            </h3>
            <button
              type="button"
              onClick={() => { setShowAddForm(false); setEditingService(null); }}
              className="text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{isMarathi ? 'सेवेचे नाव (इंग्रजी) *' : 'Service Name (English) *'}</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-slate-300 text-sm font-bold"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">{isMarathi ? 'सेवेचे नाव (मराठी) *' : 'Service Name (मराठी) *'}</label>
              <input
                type="text"
                required
                value={formData.nameMarathi}
                onChange={(e) => setFormData({ ...formData, nameMarathi: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-slate-300 text-sm font-bold"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">{isMarathi ? 'वर्णन (इंग्रजी) *' : 'Description (English) *'}</label>
              <textarea
                rows={2}
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-slate-300 text-xs"
              ></textarea>
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">{isMarathi ? 'वर्णन (मराठी) *' : 'Description (मराठी) *'}</label>
              <textarea
                rows={2}
                required
                value={formData.descriptionMarathi}
                onChange={(e) => setFormData({ ...formData, descriptionMarathi: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-slate-300 text-xs"
              ></textarea>
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">{isMarathi ? 'कार्यप्रणाली तपशील' : 'Operational Details'}</label>
              <textarea
                rows={2}
                value={formData.details}
                onChange={(e) => setFormData({ ...formData, details: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-slate-300 text-xs"
              ></textarea>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="activeToggle"
                checked={formData.active}
                onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                className="rounded text-red-700 h-4 w-4"
              />
              <label htmlFor="activeToggle" className="font-semibold text-slate-700">{isMarathi ? 'सेवा सक्रिय आहे' : 'Service is Active'}</label>
            </div>
          </div>

          <div className="pt-2 flex justify-end space-x-2">
            <button
              type="button"
              onClick={() => { setShowAddForm(false); setEditingService(null); }}
              className="px-4 py-2 border border-slate-300 rounded-lg text-slate-600 hover:bg-slate-50 font-semibold"
            >
              {isMarathi ? 'रद्द करा' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-red-700 hover:bg-red-600 text-white rounded-lg font-bold shadow flex items-center space-x-1"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isMarathi ? 'सेवा जतन करा' : 'Save Service'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Services List Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-bold">{isMarathi ? 'सेवेचे नाव' : 'Service Name'}</th>
                <th className="py-3 px-4 font-bold">{isMarathi ? 'वर्णन' : 'Description'}</th>
                <th className="py-3 px-4 font-bold">{isMarathi ? 'स्थिती' : 'Status'}</th>
                <th className="py-3 px-4 font-bold text-right">{isMarathi ? 'कृती' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {services.map((s) => (
                <tr key={s._id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-4 px-4 font-bold text-slate-900 whitespace-nowrap">
                    <div className="font-bold text-slate-900 text-sm">
                      {isMarathi ? (s.nameMarathi || s.name) : s.name}
                    </div>
                    {isMarathi && s.name && (
                      <div className="text-[11px] text-slate-400 font-medium mt-0.5">
                        {s.name}
                      </div>
                    )}
                  </td>
                  <td className="py-4 px-4 text-slate-600 max-w-md">
                    <p className="line-clamp-2 leading-relaxed">
                      {isMarathi ? (s.descriptionMarathi || s.description) : (s.description || s.descriptionMarathi)}
                    </p>
                  </td>
                  <td className="py-4 px-4 whitespace-nowrap">
                    <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${s.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                      {s.active ? (isMarathi ? 'सक्रिय' : 'ACTIVE') : (isMarathi ? 'निष्क्रिय' : 'INACTIVE')}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right whitespace-nowrap">
                    <button
                      onClick={() => handleEditClick(s)}
                      className="inline-flex items-center px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded font-bold transition-colors"
                    >
                      <Edit className="w-3 h-3 mr-1" />
                      <span>{isMarathi ? 'संपादित करा' : 'Edit'}</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default AdminServices;
