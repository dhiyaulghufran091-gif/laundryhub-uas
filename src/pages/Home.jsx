
import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="home-page">
      <section className="hero">
        <div className="hero-content">
          <span className="hero-label">LAUNDRY SERVICE MODERN</span>

          <h1>
            Pakaian Bersih,
            <br />
            Hidup Lebih Praktis!
          </h1>

          <p>
            Nikmati layanan laundry yang praktis, cepat, dan terpercaya.
            Serahkan urusan pakaian kepada LaundryHub Express.
          </p>

          <div className="hero-buttons">
            <Link to="/register" className="btn-primary">
              Mulai Sekarang
            </Link>

            <Link to="/login" className="btn-secondary">
              Login Akun
            </Link>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-icon">🧺</div>
          <div className="hero-floating">
            <span>✨</span>
            <div>
              <strong>Fresh & Clean</strong>
              <small>Pakaian bersih setiap saat</small>
            </div>
          </div>
        </div>
      </section>

      <section className="services-section" id="layanan">
        <div className="section-heading">
          <span>LAYANAN KAMI</span>
          <h2>Solusi Laundry untuk Anda</h2>
          <p>Pilih layanan sesuai kebutuhan pakaian Anda.</p>
        </div>

        <div className="service-grid">
          <div className="service-card">
            <div className="service-icon">👕</div>
            <h3>Cuci Kering</h3>
            <p>Pakaian dicuci dan dikeringkan dengan praktis.</p>
            <strong>Rp5.000 / kg</strong>
          </div>

          <div className="service-card featured">
            <div className="service-icon">🧺</div>
            <h3>Cuci Setrika</h3>
            <p>Pakaian dicuci, dikeringkan, dan disetrika rapi.</p>
            <strong>Rp7.000 / kg</strong>
          </div>

          <div className="service-card">
            <div className="service-icon">👔</div>
            <h3>Setrika Saja</h3>
            <p>Membuat pakaian lebih rapi dan siap digunakan.</p>
            <strong>Rp4.000 / kg</strong>
          </div>
        </div>
      </section>

      <section className="steps-section" id="cara-kerja">
        <div className="section-heading">
          <span>CARA KERJA</span>
          <h2>Hanya Tiga Langkah Mudah</h2>
          <p>Pesan layanan laundry tanpa proses yang rumit.</p>
        </div>

        <div className="steps-grid">
          <div className="step-card">
            <span>01</span>
            <h3>Buat Akun</h3>
            <p>Daftar dan masuk ke akun pelanggan Anda.</p>
          </div>

          <div className="step-card">
            <span>02</span>
            <h3>Buat Pesanan</h3>
            <p>Pilih layanan, masukkan berat pakaian, dan alamat.</p>
          </div>

          <div className="step-card">
            <span>03</span>
            <h3>Pantau Pesanan</h3>
            <p>Lihat perkembangan proses laundry melalui dashboard.</p>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <h2>Siap Menikmati Laundry yang Lebih Praktis?</h2>
        <p>Bergabunglah bersama LaundryHub Express sekarang.</p>
        <Link to="/register" className="btn-primary">
          Daftar Sekarang
        </Link>
      </section>

      <footer className="footer" id="kontak">
        <h3>LaundryHub Express</h3>
        <p>Solusi laundry praktis, bersih, dan terpercaya.</p>
        <small>© 2026 LaundryHub Express. All rights reserved.</small>
      </footer>
    </div>
  );
}

export default Home;
