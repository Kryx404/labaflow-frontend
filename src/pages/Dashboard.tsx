import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStores, deleteStore, createStore } from '../services/api';
import { Store, Plus, Trash2, LogOut } from 'lucide-react';

const Dashboard = () => {
  const [stores, setStores] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [platform, setPlatform] = useState('Shopee');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchStores();
  }, []);

  const fetchStores = async () => {
    try {
      const data = await getStores();
      setStores(data);
    } catch (err: any) {
      console.error(err);
      if (err.response?.status === 401 || err.response?.status === 403) {
        handleLogout();
      }
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError('');
      await createStore(name, platform);
      setName('');
      fetchStores();
    } catch (err) {
      setError('Gagal menambah toko');
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Yakin ingin menghapus toko ini?')) {
      try {
        await deleteStore(id);
        fetchStores();
      } catch (err) {
        alert('Gagal menghapus toko');
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Store className="text-primary-600" />
            LabaFlow Dashboard
          </h1>
          <button onClick={handleLogout} className="btn bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 flex items-center gap-2">
            <LogOut size={16} /> Keluar
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="card p-6 lg:col-span-1 h-fit">
            <h2 className="text-lg font-medium mb-4">Tambah Toko Baru</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              {error && <div className="text-red-500 text-sm p-2 bg-red-50 rounded">{error}</div>}
              <div>
                <label className="block text-sm font-medium text-gray-700">Nama Toko</label>
                <input type="text" required className="input-field mt-1 border border-gray-300" value={name} onChange={e => setName(e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Platform</label>
                <select className="input-field mt-1 border border-gray-300" value={platform} onChange={e => setPlatform(e.target.value)}>
                  <option value="Shopee">Shopee</option>
                  <option value="Tokopedia">Tokopedia</option>
                  <option value="Lazada">Lazada</option>
                  <option value="TikTok Shop">TikTok Shop</option>
                </select>
              </div>
              <button type="submit" className="w-full btn btn-primary flex items-center justify-center gap-2">
                <Plus size={16} /> Tambah Toko
              </button>
            </form>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow overflow-hidden border border-gray-200">
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                <h2 className="text-lg font-medium text-gray-700">Daftar Toko Anda</h2>
              </div>
              {stores.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <Store className="mx-auto h-12 w-12 text-gray-300 mb-3" />
                  <p>Belum ada toko yang ditambahkan.</p>
                </div>
              ) : (
                <ul className="divide-y divide-gray-200">
                  {stores.map((store) => (
                    <li key={store.id} className="p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center hover:bg-gray-50 transition-colors gap-4">
                      <div>
                        <h3 className="font-semibold text-gray-900 border-b border-transparent hover:border-gray-900 inline-block cursor-pointer">{store.name}</h3>
                        <p className="text-sm text-gray-500 mt-1 inline-block bg-gray-100 px-2 py-0.5 rounded-full">{store.platform}</p>
                      </div>
                      <div className="flex flex-wrap gap-2 w-full sm:w-auto mt-3 sm:mt-0 justify-end">
                        <button onClick={() => navigate('/upload')} className="btn w-full sm:w-auto bg-white border border-gray-300 text-sm hover:bg-gray-50 text-gray-700 font-medium">
                          Kelola Excel
                        </button>
                        <button onClick={() => navigate(`/report/${store.id}`)} className="btn w-full sm:w-auto bg-primary-50 border border-primary-200 text-sm hover:bg-primary-100 text-primary-700 font-medium">
                          Lihat Laporan
                        </button>
                        <button onClick={() => handleDelete(store.id)} className="btn w-full sm:w-auto bg-white border border-red-200 text-red-600 hover:bg-red-50 px-3">
                          <Trash2 size={16} className="mx-auto sm:mx-0" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
