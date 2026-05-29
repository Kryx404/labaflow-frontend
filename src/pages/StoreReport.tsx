import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getStoreStats } from '../services/api';
import { ArrowLeft, TrendingUp, DollarSign, ShoppingBag, Percent, Activity } from 'lucide-react';

const formatRupiah = (number: number) => {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(number);
};

const StoreReport = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetchStats();
  }, [id]);

  const fetchStats = async () => {
    try {
      const res = await getStoreStats(id);
      setData(res);
    } catch (err) {
      console.error(err);
      alert('Gagal mengambil laporan dari server');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-center bg-gray-50 min-h-screen text-gray-500 font-medium">Memuat Laporan Statistik...</div>;

  const stats = data?.stats;
  const history = data?.history || [];

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-8">
      <div className="max-w-6xl mx-auto">
        <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 font-medium bg-white px-3 py-1.5 rounded-md border border-gray-200 shadow-sm">
          <ArrowLeft size={18} /> Kembali ke Dashboard
        </button>
        
        <div className="flex items-center gap-3 mb-8">
          <Activity className="h-8 w-8 text-primary-600" />
          <h1 className="text-2xl font-bold text-gray-900">Statistik Keuangan & Profit Toko</h1>
        </div>

        {/* STATISTIC CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5"><ShoppingBag size={64}/></div>
            <div className="flex items-center gap-2 text-gray-500 mb-2 relative z-10">
              <ShoppingBag size={16} /> <span className="text-xs font-semibold uppercase tracking-wide">Pesanan Selesai</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 relative z-10">{stats?.total_orders}</p>
          </div>
          <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm">
            <div className="flex items-center gap-2 text-gray-500 mb-2">
              <DollarSign size={16} /> <span className="text-xs font-semibold uppercase tracking-wide">Omset Pendapatan</span>
            </div>
            <p className="text-xl font-bold text-gray-900">{formatRupiah(stats?.total_revenue)}</p>
          </div>
          <div className="bg-white p-5 rounded-lg border border-red-100 shadow-sm relative">
            <div className="flex items-center gap-2 text-red-500 mb-2">
              <Percent size={16} /> <span className="text-xs font-semibold uppercase tracking-wide">Biaya Marketplace</span>
            </div>
            <p className="text-xl font-bold text-red-600">-{formatRupiah(stats?.total_fee)}</p>
          </div>
          <div className="bg-white p-5 rounded-lg border border-orange-100 shadow-sm relative">
            <div className="flex items-center gap-2 text-orange-500 mb-2">
              <Activity size={16} /> <span className="text-xs font-semibold uppercase tracking-wide">Total Modal Pokok</span>
            </div>
            <p className="text-xl font-bold text-orange-600">-{formatRupiah(stats?.total_cost)}</p>
          </div>
          <div className="bg-primary-50 p-5 rounded-lg border border-primary-200 shadow-md">
            <div className="flex items-center gap-2 text-primary-700 mb-2">
              <TrendingUp size={16} /> <span className="text-xs font-semibold uppercase tracking-wide">Laba Bersih (Profit)</span>
            </div>
            <p className="text-xl font-extrabold text-primary-700">{formatRupiah(stats?.total_profit)}</p>
          </div>
        </div>

        {/* TABLE */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
          <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
            <h2 className="text-base font-semibold text-gray-800">Rincian Riwayat Kalkulasi (Selesai)</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600">
              <thead className="bg-gray-50 text-gray-700 text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3 font-semibold border-b border-gray-200">No. Pesanan / Produk</th>
                  <th className="px-6 py-3 font-semibold border-b border-gray-200 text-right">Pendapatan</th>
                  <th className="px-6 py-3 font-semibold border-b border-gray-200 text-right">Potongan Fee</th>
                  <th className="px-6 py-3 font-semibold border-b border-gray-200 text-right">HPP Pokok</th>
                  <th className="px-6 py-3 font-semibold border-b border-gray-200 text-right">Profit Bersih</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {history.length === 0 && (
                   <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-500">Belum ada data excel transaksi yang diproses untuk Toko ini.</td></tr>
                )}
                {history.map((t: any) => {
                  const raw = JSON.parse(t.raw_data || "{}");
                  return (
                  <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-gray-800">{raw.orderId || t.product_name}</div>
                      <div className="text-xs text-gray-500 mt-1 max-w-xs truncate" title={t.product_name}>{t.product_name}</div>
                    </td>
                    <td className="px-6 py-4 text-right font-medium">{formatRupiah(t.revenue)}</td>
                    <td className="px-6 py-4 text-right text-red-500">-{formatRupiah(t.fee)}</td>
                    <td className="px-6 py-4 text-right text-orange-500">-{formatRupiah(t.cost)}</td>
                    <td className="px-6 py-4 text-right font-bold text-primary-600">{formatRupiah(t.profit)}</td>
                  </tr>
                )})}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};
export default StoreReport;
