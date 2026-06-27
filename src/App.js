import React, { useState, useEffect } from 'react';
import './App.css';
import FormTugas from './components/FormTugas';
import ListTugas from './components/ListTugas';

function App() {
  // Inisialisasi state dari Local Storage
  const [tugasList, setTugasList] = useState(() => {
    const savedTugas = localStorage.getItem('tugas_mahasiswa');
    return savedTugas ? JSON.parse(savedTugas) : [];
  });

  // State untuk melacak status koneksi
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // State untuk PWA Install Prompt
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showInstallBtn, setShowInstallBtn] = useState(false);

  // Efek untuk memantau perubahan tugasList dan menyimpannya ke Local Storage
  useEffect(() => {
    localStorage.setItem('tugas_mahasiswa', JSON.stringify(tugasList));
  }, [tugasList]);

  // Efek untuk memantau status koneksi internet
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Efek untuk menangani instalasi PWA
  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      // Cegah default browser mini-infobar muncul
      e.preventDefault();
      // Simpan event untuk digunakan nanti
      setDeferredPrompt(e);
      // Tunjukkan tombol install
      setShowInstallBtn(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  // Handler untuk menginstal PWA
  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    // Tampilkan prompt instalasi
    deferredPrompt.prompt();
    // Tunggu respon user
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User response to install prompt: ${outcome}`);
    // Reset deferredPrompt
    setDeferredPrompt(null);
    setShowInstallBtn(false);
  };

  // Handler CRUD Tugas
  const handleTambahTugas = (tugasBaru) => {
    const tugas = {
      id: Date.now(),
      ...tugasBaru,
      status: 'Belum Selesai',
    };
    setTugasList([tugas, ...tugasList]);
  };

  const handleToggleStatus = (id) => {
    setTugasList(
      tugasList.map((tugas) =>
        tugas.id === id
          ? {
              ...tugas,
              status: tugas.status === 'Belum Selesai' ? 'Selesai' : 'Belum Selesai',
            }
          : tugas
      )
    );
  };

  const handleHapusTugas = (id) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus tugas ini?')) {
      setTugasList(tugasList.filter((tugas) => tugas.id !== id));
    }
  };

  // Kalkulasi Statistik
  const totalTugas = tugasList.length;
  const tugasSelesai = tugasList.filter((t) => t.status === 'Selesai').length;
  const tugasBelumSelesai = totalTugas - tugasSelesai;
  const persentaseSelesai = totalTugas > 0 ? Math.round((tugasSelesai / totalTugas) * 100) : 0;

  return (
    <div className="app-container">
      {/* Background Glows */}
      <div className="bg-glow bg-glow-1"></div>
      <div className="bg-glow bg-glow-2"></div>

      {/* Header */}
      <header className="app-header">
        <div className="header-left">
          <h1>📚 Daftar Tugas Mahasiswa</h1>
          <p className="subtitle">Kelola tugas kuliahmu dengan mudah & efisien</p>
        </div>
        <div className="header-right">
          {/* Status Koneksi */}
          <div className={`connection-badge ${isOnline ? 'online' : 'offline'}`}>
            <span className="badge-dot"></span>
            <span>{isOnline ? 'Online' : 'Offline Mode'}</span>
          </div>

          {/* Tombol Install PWA */}
          {showInstallBtn && (
            <button onClick={handleInstallClick} className="btn btn-install">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              <span>Install Aplikasi</span>
            </button>
          )}
        </div>
      </header>

      {/* Stats Dashboard */}
      <section className="stats-section">
        <div className="stats-grid">
          <div className="stat-card glass-card">
            <span className="stat-icon">📊</span>
            <div className="stat-info">
              <span className="stat-label">Total Tugas</span>
              <span className="stat-value">{totalTugas}</span>
            </div>
          </div>
          <div className="stat-card glass-card">
            <span className="stat-icon text-warning">⏳</span>
            <div className="stat-info">
              <span className="stat-label">Belum Selesai</span>
              <span className="stat-value text-warning">{tugasBelumSelesai}</span>
            </div>
          </div>
          <div className="stat-card glass-card">
            <span className="stat-icon text-success">✅</span>
            <div className="stat-info">
              <span className="stat-label">Tugas Selesai</span>
              <span className="stat-value text-success">{tugasSelesai}</span>
            </div>
          </div>
          <div className="stat-card glass-card pct-card">
            <div className="pct-header">
              <span className="stat-label">Kemajuan Belajar</span>
              <span className="stat-value text-accent">{persentaseSelesai}%</span>
            </div>
            <div className="progress-bar-container">
              <div
                className="progress-bar"
                style={{ width: `${persentaseSelesai}%` }}
              ></div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Layout */}
      <main className="main-content">
        <div className="content-grid">
          {/* Form Column */}
          <div className="form-column">
            <FormTugas onTambahTugas={handleTambahTugas} />
          </div>

          {/* List Column */}
          <div className="list-column">
            <ListTugas
              tugasList={tugasList}
              onToggleStatus={handleToggleStatus}
              onHapusTugas={handleHapusTugas}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <p>📚 <strong>Daftar Tugas Mahasiswa</strong> &copy; {new Date().getFullYear()} &bull; PWA Tugas Kuliah</p>
        <p className="footer-sub">Bisa di-install dan berjalan offline dengan Service Worker</p>
      </footer>
    </div>
  );
}

export default App;
