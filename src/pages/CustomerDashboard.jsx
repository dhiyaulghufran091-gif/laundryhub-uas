
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

function CustomerDashboard() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState({
    full_name: "",
    phone: "",
  });
  const [services, setServices] = useState([]);
  const [orders, setOrders] = useState([]);
  const [serviceId, setServiceId] = useState("");
  const [weight, setWeight] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [message, setMessage] = useState("");
  const [profileMessage, setProfileMessage] = useState("");
  const [activeTab, setActiveTab] = useState("booking");

  const selectedService = services.find(
    (service) => String(service.id) === String(serviceId)
  );

  const totalPrice =
    selectedService && weight
      ? Number(selectedService.price_per_kg) * Number(weight)
      : 0;

  const formatRupiah = (number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(number || 0);

  const loadDashboard = async () => {
    setLoading(true);

    const { data: userData } = await supabase.auth.getUser();

    if (!userData.user) {
      setLoading(false);
      return;
    }

    setUser(userData.user);

    const { data: profileData } = await supabase
      .from("profiles")
      .select("full_name, phone")
      .eq("id", userData.user.id)
      .single();

    if (profileData) {
      setProfile({
        full_name: profileData.full_name || "",
        phone: profileData.phone || "",
      });
    }

    const { data: serviceData } = await supabase
      .from("laundry_services")
      .select("*")
      .eq("active", true)
      .order("id");

    const { data: orderData, error } = await supabase
      .from("laundry_orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (serviceData) {
      setServices(serviceData);
      if (serviceData.length > 0) {
        setServiceId(String(serviceData[0].id));
      }
    }

    if (error) {
      setMessage("Gagal mengambil riwayat pesanan: " + error.message);
    } else {
      setOrders(orderData || []);
    }

    setLoading(false);
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleProfileChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMessage("");

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: profile.full_name.trim(),
        phone: profile.phone.trim(),
      })
      .eq("id", user.id);

    if (error) {
      setProfileMessage("Gagal memperbarui profil: " + error.message);
      setSavingProfile(false);
      return;
    }

    const { error: metadataError } = await supabase.auth.updateUser({
      data: {
        full_name: profile.full_name.trim(),
        phone: profile.phone.trim(),
      },
    });

    setSavingProfile(false);

    if (metadataError) {
      setProfileMessage(
        "Profil tersimpan, tetapi metadata akun gagal diperbarui."
      );
    } else {
      setProfileMessage("Profil berhasil diperbarui!");
      setUser((previous) => ({
        ...previous,
        user_metadata: {
          ...previous.user_metadata,
          full_name: profile.full_name.trim(),
          phone: profile.phone.trim(),
        },
      }));
    }
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!serviceId || !weight || Number(weight) <= 0 || !address.trim()) {
      setMessage("Lengkapi semua data pesanan dengan benar.");
      return;
    }

    setSubmitting(true);

    const { error } = await supabase
      .from("laundry_orders")
      .insert({
        customer_id: user.id,
        service_id: Number(serviceId),
        weight: Number(weight),
        pickup_address: address.trim(),
        status: "Menunggu",
      });

    setSubmitting(false);

    if (error) {
      setMessage("Pesanan gagal dibuat: " + error.message);
      return;
    }

    setMessage("Pesanan laundry berhasil dibuat!");
    setWeight("");
    setAddress("");

    await loadDashboard();
  };

  if (loading) {
    return <div className="loading">Memuat dashboard...</div>;
  }

  return (
    <div className="dashboard-container">
      <section className="dashboard-header">
        <div>
          <span>DASHBOARD PELANGGAN</span>
          <h1>Halo, {profile.full_name || user?.email}!</h1>
          <p>Selamat datang di LaundryHub Express.</p>
        </div>
      </section>

      <div className="customer-tabs">
        <button
          className={activeTab === "booking" ? "active" : ""}
          onClick={() => setActiveTab("booking")}
        >
          Pemesanan
        </button>
        <button
          className={activeTab === "history" ? "active" : ""}
          onClick={() => setActiveTab("history")}
        >
          Riwayat Pesanan
        </button>
        <button
          className={activeTab === "profile" ? "active" : ""}
          onClick={() => setActiveTab("profile")}
        >
          Profil Saya
        </button>
      </div>

      {activeTab === "booking" && (
        <section className="booking-section">
          <div className="dashboard-section-title">
            <span>PEMESANAN</span>
            <h2>Buat Pesanan Laundry</h2>
            <p>Isi informasi berikut untuk memesan layanan laundry.</p>
          </div>

          <form className="booking-form" onSubmit={handleBooking}>
            <label>Pilih Layanan</label>
            <select
              value={serviceId}
              onChange={(e) => setServiceId(e.target.value)}
              required
            >
              {services.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.name} - {formatRupiah(service.price_per_kg)}/kg
                </option>
              ))}
            </select>

            {services.length === 0 && (
              <p>Belum ada layanan laundry yang tersedia.</p>
            )}

            <label>Berat Pakaian (kg)</label>
            <input
              type="number"
              min="0.1"
              step="0.1"
              placeholder="Contoh: 3"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              required
            />

            <label>Alamat Penjemputan</label>
            <textarea
              rows="3"
              placeholder="Masukkan alamat lengkap"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />

            <div className="booking-total">
              <span>Estimasi Total Biaya</span>
              <strong>{formatRupiah(totalPrice)}</strong>
            </div>

            {message && <p className="dashboard-message">{message}</p>}

            <button
              type="submit"
              disabled={submitting || services.length === 0}
            >
              {submitting ? "Mengirim Pesanan..." : "Buat Pesanan"}
            </button>
          </form>
        </section>
      )}

      {activeTab === "history" && (
        <section className="orders-section">
          <div className="dashboard-section-title">
            <span>RIWAYAT</span>
            <h2>Pesanan Saya</h2>
            <p>Pantau perkembangan pesanan laundry Anda.</p>
          </div>

          {orders.length === 0 ? (
            <div className="empty-orders">
              <span>🧺</span>
              <p>Belum ada pesanan laundry.</p>
            </div>
          ) : (
            <div className="orders-list">
              {orders.map((order) => (
                <div className="order-card" key={order.id}>
                  <div>
                    <strong>Pesanan #{order.id}</strong>
                    <p>Berat: {order.weight} kg</p>
                    <p>Alamat: {order.pickup_address}</p>
                    <small>
                      {new Date(order.created_at).toLocaleString("id-ID")}
                    </small>
                  </div>

                  <div className="order-info">
                    <strong>{formatRupiah(order.total_price)}</strong>
                    <span className="order-status">{order.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {activeTab === "profile" && (
        <section className="profile-section">
          <div className="dashboard-section-title">
            <span>AKUN SAYA</span>
            <h2>Profil Pelanggan</h2>
            <p>Perbarui informasi pribadi akun Anda.</p>
          </div>

          <form className="profile-form" onSubmit={handleProfileSave}>
            <label>Nama Lengkap</label>
            <input
              type="text"
              name="full_name"
              value={profile.full_name}
              onChange={handleProfileChange}
              required
            />

            <label>Email</label>
            <input
              type="email"
              value={user?.email || ""}
              disabled
            />

            <label>Nomor Telepon</label>
            <input
              type="tel"
              name="phone"
              value={profile.phone}
              onChange={handleProfileChange}
              required
            />

            {profileMessage && (
              <p className="dashboard-message">{profileMessage}</p>
            )}

            <button type="submit" disabled={savingProfile}>
              {savingProfile ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </form>
        </section>
      )}
    </div>
  );
}

export default CustomerDashboard;
