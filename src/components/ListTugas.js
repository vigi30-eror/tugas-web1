import React, { useState } from 'react';

function ListTugas({ tugasList, onToggleStatus, onHapusTugas }) {
  const [filter, setFilter] = useState('semua'); // semua, belum_selesai, selesai
  const [sortBy, setSortBy] = useState('terdekat'); // terdekat, terlama, alfabet
  const [searchQuery, setSearchQuery] = useState('');

  // Helper untuk format tanggal dalam Bahasa Indonesia
  const formatTanggal = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const taskDate = new Date(date);
    taskDate.setHours(0, 0, 0, 0);

    const options = { day: 'numeric', month: 'short', year: 'numeric' };
    const formattedDate = date.toLocaleDateString('id-ID', options);

    if (taskDate.getTime() === today.getTime()) {
      return `Hari Ini (${formattedDate})`;
    } else if (taskDate.getTime() === tomorrow.getTime()) {
      return `Besok (${formattedDate})`;
    }

    return formattedDate;
  };

  // Helper untuk memeriksa apakah tugas sudah lewat deadline (overdue)
  const cekTerlewat = (dateStr, status) => {
    if (status === 'Selesai') return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const taskDate = new Date(dateStr);
    taskDate.setHours(0, 0, 0, 0);
    return taskDate < today;
  };

  // 1. Filter berdasarkan status dan pencarian
  const filteredTugas = tugasList
    .filter((tugas) => {
      // Filter status
      if (filter === 'belum_selesai') return tugas.status === 'Belum Selesai';
      if (filter === 'selesai') return tugas.status === 'Selesai';
      return true;
    })
    .filter((tugas) => {
      // Filter pencarian
      const query = searchQuery.toLowerCase();
      return (
        tugas.mataKuliah.toLowerCase().includes(query) ||
        tugas.judulTugas.toLowerCase().includes(query)
      );
    });

  // 2. Sortir data
  const sortedTugas = [...filteredTugas].sort((a, b) => {
    if (sortBy === 'terdekat') {
      return new Date(a.deadline) - new Date(b.deadline);
    } else if (sortBy === 'terlama') {
      return new Date(b.deadline) - new Date(a.deadline);
    } else if (sortBy === 'alfabet') {
      return a.mataKuliah.localeCompare(b.mataKuliah);
    }
    return 0;
  });

  // Helper untuk menentukan warna mata kuliah secara dinamis
  const getCourseColor = (courseName) => {
    let hash = 0;
    for (let i = 0; i < courseName.length; i++) {
      hash = courseName.charCodeAt(i) + ((hash << 5) - hash);
    }
    const h = Math.abs(hash) % 360;
    return `hsl(${h}, 70%, 65%)`;
  };

  return (
    <div className="list-container">
      {/* Search and Filters Card */}
      <div className="filter-card glass-card">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Cari tugas atau mata kuliah..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filter-sort-controls">
          <div className="filter-group">
            <span className="control-label">Status:</span>
            <div className="tabs">
              <button
                className={`tab-btn ${filter === 'semua' ? 'active' : ''}`}
                onClick={() => setFilter('semua')}
              >
                Semua
              </button>
              <button
                className={`tab-btn ${filter === 'belum_selesai' ? 'active' : ''}`}
                onClick={() => setFilter('belum_selesai')}
              >
                Belum Selesai
              </button>
              <button
                className={`tab-btn ${filter === 'selesai' ? 'active' : ''}`}
                onClick={() => setFilter('selesai')}
              >
                Selesai
              </button>
            </div>
          </div>

          <div className="sort-group">
            <span className="control-label">Urutkan:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="sort-select"
            >
              <option value="terdekat">⏰ Deadline Terdekat</option>
              <option value="terlama">⏳ Deadline Terlama</option>
              <option value="alfabet">🔤 Mata Kuliah (A-Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Task List Rendering */}
      <div className="tasks-grid">
        {sortedTugas.length > 0 ? (
          sortedTugas.map((tugas) => {
            const terlewat = cekTerlewat(tugas.deadline, tugas.status);
            const courseColor = getCourseColor(tugas.mataKuliah);

            return (
              <div
                key={tugas.id}
                className={`task-card glass-card ${tugas.status === 'Selesai' ? 'completed' : ''} ${terlewat ? 'overdue' : ''}`}
              >
                <div className="task-card-header">
                  <span
                    className="course-badge"
                    style={{
                      backgroundColor: `${courseColor}15`,
                      color: courseColor,
                      border: `1px solid ${courseColor}30`,
                    }}
                  >
                    📖 {tugas.mataKuliah}
                  </span>
                  <div className="status-badges">
                    {tugas.status === 'Selesai' ? (
                      <span className="status-badge success">✓ Selesai</span>
                    ) : (
                      <span className="status-badge warning">⏳ Belum Selesai</span>
                    )}
                    {terlewat && (
                      <span className="status-badge danger">⚠️ Terlewat!</span>
                    )}
                  </div>
                </div>

                <h3 className="task-title">{tugas.judulTugas}</h3>

                <div className="task-details">
                  <div className="detail-item">
                    <span className="detail-icon">📅</span>
                    <span className="detail-text">
                      <strong>Deadline:</strong> {formatTanggal(tugas.deadline)}
                    </span>
                  </div>
                </div>

                <div className="task-actions">
                  {tugas.status === 'Belum Selesai' && (
                    <button
                      onClick={() => onToggleStatus(tugas.id)}
                      className="btn btn-success action-btn"
                      title="Tandai Selesai"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                      <span>Selesai</span>
                    </button>
                  )}
                  {tugas.status === 'Selesai' && (
                    <button
                      onClick={() => onToggleStatus(tugas.id)}
                      className="btn btn-outline action-btn"
                      title="Tandai Belum Selesai"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 2v6h6M21.5 22v-6h-6"/><path d="M22 11.5A10 10 0 0 0 9.5 3.14L2.5 8m0 4.5A10 10 0 0 0 14.5 20.86l7-4.86"/></svg>
                      <span>Batal Selesai</span>
                    </button>
                  )}
                  <button
                    onClick={() => onHapusTugas(tugas.id)}
                    className="btn btn-danger action-btn"
                    title="Hapus Tugas"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="empty-state glass-card">
            <div className="empty-icon">🎉</div>
            <h3>Tidak ada tugas</h3>
            <p>
              {searchQuery
                ? 'Tidak ada tugas yang cocok dengan pencarian Anda.'
                : filter === 'belum_selesai'
                ? 'Hebat! Semua tugas Anda sudah selesai.'
                : filter === 'selesai'
                ? 'Belum ada tugas yang selesai. Tetap semangat!'
                : 'Mulai tambah tugas baru untuk mengelola jadwal kuliahmu!'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default ListTugas;
