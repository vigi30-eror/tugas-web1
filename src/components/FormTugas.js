import React, { useState } from 'react';

function FormTugas({ onTambahTugas }) {
  const [mataKuliah, setMataKuliah] = useState('');
  const [judulTugas, setJudulTugas] = useState('');
  const [deadline, setDeadline] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!mataKuliah.trim()) {
      setError('Nama Mata Kuliah harus diisi!');
      return;
    }
    if (!judulTugas.trim()) {
      setError('Judul Tugas harus diisi!');
      return;
    }
    if (!deadline) {
      setError('Deadline harus diisi!');
      return;
    }

    onTambahTugas({
      mataKuliah: mataKuliah.trim(),
      judulTugas: judulTugas.trim(),
      deadline,
    });

    // Reset Form
    setMataKuliah('');
    setJudulTugas('');
    setDeadline('');
    setError('');
  };

  return (
    <div className="form-container glass-card">
      <h2 className="section-title">
        <span className="icon-wrapper">➕</span> Tambah Tugas Baru
      </h2>
      <form onSubmit={handleSubmit} className="tugas-form">
        {error && <div className="error-message">{error}</div>}
        
        <div className="input-group">
          <label htmlFor="mataKuliah">Mata Kuliah</label>
          <div className="input-wrapper">
            <span className="input-icon">📖</span>
            <input
              type="text"
              id="mataKuliah"
              placeholder="Contoh: Pemrograman Web"
              value={mataKuliah}
              onChange={(e) => setMataKuliah(e.target.value)}
              className="form-input"
            />
          </div>
        </div>

        <div className="input-group">
          <label htmlFor="judulTugas">Judul Tugas</label>
          <div className="input-wrapper">
            <span className="input-icon">📝</span>
            <input
              type="text"
              id="judulTugas"
              placeholder="Contoh: Membuat PWA React"
              value={judulTugas}
              onChange={(e) => setJudulTugas(e.target.value)}
              className="form-input"
            />
          </div>
        </div>

        <div className="input-group">
          <label htmlFor="deadline">Deadline</label>
          <div className="input-wrapper">
            <span className="input-icon">📅</span>
            <input
              type="date"
              id="deadline"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="form-input date-input"
            />
          </div>
        </div>

        <button type="submit" className="btn btn-primary submit-btn">
          <span>Tambah Tugas</span>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        </button>
      </form>
    </div>
  );
}

export default FormTugas;
