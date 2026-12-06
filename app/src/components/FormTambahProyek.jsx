import { useState, useRef } from 'react';

const API_URL = 'http://127.0.0.1:8000';

export default function FormTambahProyek({ onSubmitProyek }) {
  const [formData, setFormData] = useState({
    judul: '',
    kategori: 'Aplikasi Web',
    teknologi: 'JavaScript',
    tahun: 2026,
    tautan: 'https://github.com/mulyadelani',
  });
  const [catatan, setCatatan] = useState('');
  const [ringkasanAI, setRingkasanAI] = useState('');
  const [adaHasilAI, setAdaHasilAI] = useState(false);
  const [memuatAI, setMemuatAI] = useState(false);
  const [galatAI, setGalatAI] = useState('');
  const [pesanError, setPesanError] = useState('');
  const kendaliAI = useRef(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const mintaSaranAI = async () => {
    if (formData.judul.trim().length < 3 || catatan.trim().length < 15) {
      setGalatAI('Isi judul (min. 3 karakter) dan catatan proyek (min. 15 karakter) dulu.');
      return;
    }

    kendaliAI.current = new AbortController();
    setMemuatAI(true);
    setGalatAI('');

    try {
      const res = await fetch(`${API_URL}/projects/saran`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          judul: formData.judul,
          teknologi: formData.teknologi,
          catatan,
        }),
        signal: kendaliAI.current.signal,
      });

      if (!res.ok) {
        if (res.status === 422) {
          throw new Error('Masukan terlalu pendek. Periksa judul dan catatan proyek.');
        }
        throw new Error(`Gagal meminta saran AI (kode ${res.status}). Coba lagi nanti.`);
      }

      const data = await res.json();
      setFormData((prev) => ({ ...prev, kategori: data.kategori }));
      setRingkasanAI(data.ringkasan);
      setAdaHasilAI(true);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setGalatAI(
          err.message || 'Gagal menghubungi server AI. Pastikan FastAPI aktif lalu coba lagi.'
        );
      }
    } finally {
      setMemuatAI(false);
    }
  };

  const batalAI = () => {
    kendaliAI.current?.abort();
  };

  const kirimForm = (e) => {
    e.preventDefault();
    if (!formData.judul.trim()) {
      setPesanError('Judul proyek wajib diisi');
      return;
    }
    onSubmitProyek(formData);
  };

  return (
    <form onSubmit={kirimForm} className="form-proyek">
      {pesanError && (
        <div role="alert" className="notif-error">
          {pesanError}
        </div>
      )}

      <div className="baris-input">
        <label htmlFor="field-judul">Judul</label>
        <input
          id="field-judul"
          name="judul"
          type="text"
          value={formData.judul}
          onChange={handleChange}
          placeholder="Nama proyek"
        />
      </div>

      <div className="baris-input">
        <label htmlFor="field-teknologi">Teknologi</label>
        <input
          id="field-teknologi"
          name="teknologi"
          type="text"
          value={formData.teknologi}
          onChange={handleChange}
        />
      </div>

      <div className="baris-input">
        <label htmlFor="field-catatan">Catatan Proyek (untuk Saran AI)</label>
        <textarea
          id="field-catatan"
          rows={3}
          value={catatan}
          onChange={(e) => setCatatan(e.target.value)}
          placeholder="Tulis deskripsi singkat proyek minimal 15 karakter..."
          disabled={memuatAI}
        />
      </div>

      <div className="baris-input" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <button type="button" onClick={mintaSaranAI} disabled={memuatAI}>
          {memuatAI ? 'Meminta Saran AI...' : 'Minta Saran Kategori & Ringkasan AI'}
        </button>

        {memuatAI && (
          <button type="button" onClick={batalAI}>
            Batal
          </button>
        )}
      </div>

      {memuatAI && (
        <p role="status" style={{ fontSize: '0.9rem', color: '#475569' }}>
          Meminta saran AI, biasanya 3 sampai 15 detik...
        </p>
      )}

      {galatAI && (
        <div role="alert" className="notif-error">
          {galatAI}
        </div>
      )}

      {adaHasilAI && (
        <div
          className="baris-input"
          style={{
            padding: '12px',
            border: '1px solid #cbd5e1',
            borderRadius: '6px',
            backgroundColor: '#f8fafc',
          }}
        >
          <p style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#b45309', marginBottom: '6px' }}>
            Dibuat AI, periksa sebelum dipakai (kategori & ringkasan bisa diedit)
          </p>
          <label htmlFor="field-ringkasan-ai">Ringkasan Deskripsi Proyek</label>
          <textarea
            id="field-ringkasan-ai"
            rows={3}
            value={ringkasanAI}
            onChange={(e) => setRingkasanAI(e.target.value)}
          />
        </div>
      )}

      <div className="baris-input">
        <label htmlFor="field-kategori">Kategori</label>
        <select
          id="field-kategori"
          name="kategori"
          value={formData.kategori}
          onChange={handleChange}
        >
          <option value="Aplikasi Web">Aplikasi Web</option>
          <option value="Aplikasi Mobile">Aplikasi Mobile</option>
          <option value="Kecerdasan Buatan">Kecerdasan Buatan</option>
          <option value="Internet of Things">Internet of Things</option>
          <option value="Sistem Informasi Geografis">Sistem Informasi Geografis</option>
        </select>
      </div>

      <div className="baris-input">
        <label htmlFor="field-tahun">Tahun</label>
        <input
          id="field-tahun"
          name="tahun"
          type="number"
          value={formData.tahun}
          onChange={handleChange}
        />
      </div>

      <div className="baris-input">
        <label htmlFor="field-tautan">Tautan</label>
        <input
          id="field-tautan"
          name="tautan"
          type="url"
          value={formData.tautan}
          onChange={handleChange}
        />
      </div>

      <button type="submit" className="tombol-simpan" disabled={memuatAI}>
        Simpan Proyek
      </button>
    </form>
  );
}