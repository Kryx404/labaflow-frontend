import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStores, uploadFile, processMapping } from '../services/api';
import { Upload as UploadIcon, CheckCircle, ArrowRight, FileSpreadsheet } from 'lucide-react';

const UploadData = () => {
  const [stores, setStores] = useState<any[]>([]);
  const [storeId, setStoreId] = useState('');
  
  const [orderFile, setOrderFile] = useState<File | null>(null);
  const [settleFile, setSettleFile] = useState<File | null>(null);
  const [prodFile, setProdFile] = useState<File | null>(null);
  
  const [step, setStep] = useState(1);
  const [uploadResp, setUploadResp] = useState<any>(null);
  
  const [mappingOrder, setMappingOrder] = useState<any>({});
  const [mappingSettle, setMappingSettle] = useState<any>({});
  const [mappingProduct, setMappingProduct] = useState<any>({});
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    getStores().then(data => {
      setStores(data);
      if (data.length > 0) setStoreId(data[0].id.toString());
    }).catch(err => {
      console.error(err);
      if (err.response?.status === 401) navigate('/login');
    });
  }, []);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderFile || !settleFile || !prodFile || !storeId) return setError('Ketiga file Excel wajib diunggah secara bersamaan.');
    
    setLoading(true);
    setError('');
    try {
      const data = await uploadFile(orderFile, settleFile, prodFile, storeId);
      setUploadResp(data); 
      setStep(2);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal mengupload files');
    } finally {
      setLoading(false);
    }
  };

  const handleProcess = async () => {
    if (!mappingOrder.order_id || !mappingSettle.order_id || !mappingProduct.sku || !mappingProduct.cost || !mappingSettle.amount) {
      setError('Mohon lengkapi seluruh kolom yang bertanda Bintang Merah (*)');
      // scroll ke atas agar user lihat error
      window.scrollTo(0, 0);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const finalMapping = {
        order: mappingOrder,
        settle: mappingSettle,
        product: mappingProduct
      };

      await processMapping(
        uploadResp.storeId, 
        finalMapping, 
        uploadResp.filePaths
      );
      setStep(3);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal mengeksekusi mesin data.');
      window.scrollTo(0, 0);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-8">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-8 flex items-center gap-2">
          <UploadIcon className="text-primary-600" />
          Sistem Kalkulasi Laba Berbasis 3 Dokumen
        </h1>

        <div className="card p-6 mb-6 border border-gray-200">
          {error && <div className="mb-6 text-red-500 bg-red-50 py-3 px-4 border border-red-200 rounded font-medium shadow-sm">{error}</div>}
          
          {step === 1 && (
            <form onSubmit={handleUpload} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700">1. Pilih Toko Terkait</label>
                <select className="input-field mt-1 border border-gray-300" value={storeId} onChange={e => setStoreId(e.target.value)} required>
                  {stores.length === 0 && <option value="">Belum ada toko...</option>}
                  {stores.map(store => <option key={store.id} value={store.id}>{store.name} ({store.platform})</option>)}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-gray-200 pt-6">
                <div className="p-4 bg-blue-50/50 border border-blue-200 rounded-lg">
                  <FileSpreadsheet className="text-blue-500 mb-2" size={24} />
                  <label className="block text-[13px] font-bold text-blue-900 mb-1">File Laporan Pesanan (Order)</label>
                  <p className="text-[11px] text-blue-700 mb-4 h-8">Wajb punya: ID Pesanan & SKU Produk.</p>
                  <input type="file" accept=".xlsx, .xls, .csv" onChange={e => setOrderFile(e.target.files?.[0] || null)} className="w-full text-xs text-blue-800" required />
                </div>
                
                <div className="p-4 bg-green-50/50 border border-green-200 rounded-lg">
                  <FileSpreadsheet className="text-green-500 mb-2" size={24} />
                  <label className="block text-[13px] font-bold text-green-900 mb-1">File Pencairan (Settlement)</label>
                  <p className="text-[11px] text-green-700 mb-4 h-8">Wajib punya: ID Pesanan, & Jumlah (Nominal).</p>
                  <input type="file" accept=".xlsx, .xls, .csv" onChange={e => setSettleFile(e.target.files?.[0] || null)} className="w-full text-xs text-green-800" required />
                </div>

                <div className="p-4 bg-orange-50/50 border border-orange-200 rounded-lg">
                  <FileSpreadsheet className="text-orange-500 mb-2" size={24} />
                  <label className="block text-[13px] font-bold text-orange-900 mb-1">Daftar Modal (Product Cost)</label>
                  <p className="text-[11px] text-orange-700 mb-4 h-8">Wajib punya: SKU Produk dan Harga Beli (Modal).</p>
                  <input type="file" accept=".xlsx, .xls, .csv" onChange={e => setProdFile(e.target.files?.[0] || null)} className="w-full text-xs text-orange-800" required />
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button type="submit" disabled={loading} className="btn btn-primary px-8 py-3 font-semibold w-full sm:w-auto">
                  {loading ? 'Mengunggah & Membaca Kolom...' : 'Upload Ke-3 File Ini!'}
                </button>
              </div>
            </form>
          )}

          {step === 2 && uploadResp && (
            <div className="space-y-6">
              <div className="bg-indigo-50 text-indigo-900 p-4 rounded-md text-sm mb-6 border border-indigo-100">
                Data Laporan telah terkirim! Silakan serasikan/mapping kolom pada tabel di tiap-tiap file agar LabaFlow dapat memadukannya jadi kalkulasi mutlak.
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* MAPPING ORDER */}
                <div className="p-4 bg-white border border-blue-200 rounded-lg shadow-sm">
                  <h3 className="font-bold text-blue-800 mb-4 border-b border-blue-100 pb-2">1. Kolom Laporan Pesanan</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1">ID Pesanan Utama <span className="text-red-500">*</span></label>
                      <select className="input-field text-xs py-1.5 border-gray-300" value={mappingOrder.order_id || ''} onChange={e => setMappingOrder({...mappingOrder, order_id: e.target.value})} required>
                        <option value="">-- Bebas Pilih --</option>
                        {uploadResp.headers.order?.map((h: string) => <option key={h} value={h}>{h}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Status Pesanan</label>
                      <select className="input-field text-xs py-1.5 border-gray-300" value={mappingOrder.status || ''} onChange={e => setMappingOrder({...mappingOrder, status: e.target.value})}>
                        <option value="">-- Otomatis Loloskan Semua --</option>
                        {uploadResp.headers.order?.map((h: string) => <option key={h} value={h}>{h}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Identifikasi SKU Produk <span className="text-red-500">*</span></label>
                      <select className="input-field text-xs py-1.5 border-gray-300" value={mappingOrder.sku || ''} onChange={e => setMappingOrder({...mappingOrder, sku: e.target.value})} required>
                        <option value="">-- Bebas Pilih --</option>
                        {uploadResp.headers.order?.map((h: string) => <option key={h} value={h}>{h}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Kuantitas Qty Terjual</label>
                      <select className="input-field text-xs py-1.5 border-gray-300" value={mappingOrder.quantity || ''} onChange={e => setMappingOrder({...mappingOrder, quantity: e.target.value})}>
                        <option value="">-- Anggap Selalu Terjual 1 --</option>
                        {uploadResp.headers.order?.map((h: string) => <option key={h} value={h}>{h}</option>)}
                      </select>
                    </div>
                  </div>
                </div>

                {/* MAPPING SETTLEMENT */}
                <div className="p-4 bg-white border border-green-200 rounded-lg shadow-sm">
                  <h3 className="font-bold text-green-800 mb-4 border-b border-green-100 pb-2">2. Kolom Uang/Pencairan</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1">ID Pesanan Utama <span className="text-red-500">*</span></label>
                      <select className="input-field text-xs py-1.5 border-gray-300" value={mappingSettle.order_id || ''} onChange={e => setMappingSettle({...mappingSettle, order_id: e.target.value})} required>
                        <option value="">-- Bebas Pilih --</option>
                        {uploadResp.headers.settlement?.map((h: string) => <option key={h} value={h}>{h}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Tipe (Masuk/Keluar)</label>
                      <select className="input-field text-xs py-1.5 border-gray-300" value={mappingSettle.type || ''} onChange={e => setMappingSettle({...mappingSettle, type: e.target.value})}>
                        <option value="">-- Auto-deteksi dari Plus/Minus --</option>
                        {uploadResp.headers.settlement?.map((h: string) => <option key={h} value={h}>{h}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Deskripsi Tambahan</label>
                      <select className="input-field text-xs py-1.5 border-gray-300" value={mappingSettle.desc || ''} onChange={e => setMappingSettle({...mappingSettle, desc: e.target.value})}>
                        <option value="">-- Kosongkan Jika Tak Ada --</option>
                        {uploadResp.headers.settlement?.map((h: string) => <option key={h} value={h}>{h}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Nilai Nominal / Amount <span className="text-red-500">*</span></label>
                      <select className="input-field text-xs py-1.5 border-gray-300" value={mappingSettle.amount || ''} onChange={e => setMappingSettle({...mappingSettle, amount: e.target.value})} required>
                        <option value="">-- Bebas Pilih --</option>
                        {uploadResp.headers.settlement?.map((h: string) => <option key={h} value={h}>{h}</option>)}
                      </select>
                    </div>
                  </div>
                </div>

                {/* MAPPING COMPONENT */}
                <div className="p-4 bg-white border border-orange-200 rounded-lg shadow-sm">
                  <h3 className="font-bold text-orange-800 mb-4 border-b border-orange-100 pb-2">3. Kolom Master Produk</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1">Identifikasi SKU/Nama Produk <span className="text-red-500">*</span></label>
                      <select className="input-field text-xs py-1.5 border-gray-300" value={mappingProduct.sku || ''} onChange={e => setMappingProduct({...mappingProduct, sku: e.target.value})} required>
                        <option value="">-- Bebas Pilih --</option>
                        {uploadResp.headers.product?.map((h: string) => <option key={h} value={h}>{h}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Harga Beli / Bahan Modal <span className="text-red-500">*</span></label>
                      <select className="input-field text-xs py-1.5 border-gray-300" value={mappingProduct.cost || ''} onChange={e => setMappingProduct({...mappingProduct, cost: e.target.value})} required>
                        <option value="">-- Bebas Pilih --</option>
                        {uploadResp.headers.product?.map((h: string) => <option key={h} value={h}>{h}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center mt-8 pt-4 border-t border-gray-200">
                <button onClick={() => setStep(1)} className="btn bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 py-2">Ubah / Upload Ulang</button>
                <button onClick={handleProcess} disabled={loading} className="btn btn-primary py-3 px-8 font-bold flex gap-2">
                  {loading ? 'Mesin Mengkalkulasi...' : 'Eksekusi Rumus Profit!'} <ArrowRight size={18} />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="text-center py-16">
              <div className="rounded-full bg-green-100 p-4 w-fit mx-auto mb-4">
                <CheckCircle className="h-16 w-16 text-green-600" />
              </div>
              <h2 className="text-3xl font-extrabold text-gray-900 mb-3">Mesin Profit Selesai Dieksekusi!</h2>
              <p className="text-gray-600 mb-8 max-w-lg mx-auto">Kami telah menjalin 3 data krusial: Filter Order sukses, Potongan pencairan otomatis, dan Modal Harga disatukan dalam database.</p>
              <button onClick={() => navigate('/dashboard')} className="btn btn-primary px-8">
                Lihat di Dashboard Induk
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default UploadData;
