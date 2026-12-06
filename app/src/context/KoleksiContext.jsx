import { createContext, useContext, useState, useEffect } from 'react';

const API_URL = 'http://127.0.0.1:8000/projects';

function dariApi(p) {
  return {
    id: String(p.id),
    judul: p.judul,
    kategori: p.deskripsi || 'Aplikasi Web',
    teknologi: p.teknologi,
    tahun: Number(p.tahun),
    tautan: p.link_github || '',
  };
}

function keApi(item) {
  return {
    judul: item.judul.trim(),
    deskripsi: item.kategori?.trim() || 'Aplikasi Web',
    teknologi: item.teknologi?.trim() || 'React',
    link_github: item.tautan?.trim() || 'https://github.com',
    tahun: Number(item.tahun) || 2026,
  };
}

export const KoleksiContext = createContext();

export function KoleksiProvider({ children }) {
  const [koleksi, setKoleksi] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function ambilData() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error('Gagal mengambil data dari API FastAPI');
        const data = await res.json();
        setKoleksi(data.map(dariApi));
      } catch (err) {
        setError(err.message || 'Error memuat data');
      } finally {
        setLoading(false);
      }
    }
    ambilData();
  }, []);

  const tambahItem = async (itemBaru) => {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(keApi(itemBaru)),
    });
    if (!res.ok) throw new Error('Gagal menambah proyek ke API');
    const baru = await res.json();
    setKoleksi((lama) => [...lama, dariApi(baru)]);
  };

  const hapusItem = async (id) => {
    const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Gagal menghapus proyek dari API');
    setKoleksi((lama) => lama.filter((item) => String(item.id) !== String(id)));
  };

  return (
    <KoleksiContext.Provider value={{ koleksi, loading, error, tambahItem, hapusItem }}>
      {children}
    </KoleksiContext.Provider>
  );
}

export function useKoleksi() {
  return useContext(KoleksiContext);
}