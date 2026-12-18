
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [activeTab, setActiveTab] = useState("orders");
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const emptyForm = {
    name: "",
    description: "",
    price_per_kg: "",
    active: true,
  };

  const [form, setForm] = useState(emptyForm);

  const statuses = [
    "Menunggu",
    "Diproses",
    "Dicuci",
    "Disetrika",
    "Siap Diambil",
    "Selesai",
    "Dibatalkan",
  ];

  const formatRupiah = (number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(number || 0);

  const loadOrders = async () => {
    const { data, error } = await supabase
      .from("laundry_orders")
      .select(`
        *,
        profiles (full_name, phone),
        laundry_services (name)
      `)
      .order("created_at", { ascending: false });

    if (error) {
      setMessage("Gagal mengambil pesanan: " + error.message);
    } else {
      setOrders(data || []);
    }
  };

  const loadServices = async () => {
    const { data, error } = await supabase
      .from("laundry_services")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage("Gagal mengambil layanan: " + error.message);
    } else {
      setServices(data || []);
    }
  };

  const loadDashboard = async () => {
    setLoading(true);
    await Promise.all([loadOrders(), loadServices()]);
    setLoading(false);
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const updateStatus = async (orderId, newStatus) => {
    setMessage("");

    const { error } = await supabase
      .from("laundry_orders")
      .update({ status: newStatus })
      .eq("id", orderId);

    if (error) {
      setMessage("Gagal mengubah status: " + error.message);
      return;
    }

    setMessage("Status pesanan berhasil diperbarui.");
    await loadOrders();
  };

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const saveService = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const serviceData = {
      name: form.name.trim(),
      description: form.description.trim(),
      price_per_kg: Number(form.price_per_kg),
      active: form.active,
    };

    const result = editingId
      ? await supabase
          .from("laundry_services")
          .update(serviceData)
          .eq("id", editingId)
      : await supabase
          .from("laundry_services")
          .insert([serviceData]);

    setSaving(false);

    if (result.error) {
      setMessage("Gagal menyimpan layanan: " + result.error.message);
      return;
    }

    setMessage(
      editingId
        ? "Layanan berhasil diperbarui."
        : "Layanan baru berhasil ditambahkan."
    );

    setForm(emptyForm);
    setEditingId(null);
    await loadServices();
  };

  const editService = (service) => {
    setEditingId(service.id);
    setForm({
      name: service.name || "",
      description: service.description || "",
      price_per_kg: service.price_per_kg || "",
      active: service.active,
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleService = async (service) => {
    const { error } = await supabase
      .from("laundry_services")
      .update({ active: !service.active })
      .eq("id", service.id);

    if (error) {
      setMessage("Gagal mengubah status layanan: " + error.message);
      return;
    }

    setMessage("Status layanan berhasil diperbarui.");
    await loadServices();
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setMessage("");
  };

  const waiting = orders.filter(
    (order) => order.status === "Menunggu"
  ).length;

  const processing = orders.filter((order) =>
    ["Diproses", "Dicuci", "Disetrika", "Siap Diambil"].includes(
      order.status
    )
  ).length;

  const completed = orders.filter(
    (order) => order.status === "Selesai"
  ).length;

  if (loading) {
    return <div className="loading">Memuat dashboard admin...</div>;
  }

  return (
    <div className="dashboard-container admin-dashboard">
      <section className="dashboard-header">
        <div>
          <span>ADMIN PANEL</span>
          <h1>Dashboard Admin</h1>
          <p>Kelola pesanan dan operasional LaundryHub Express.</p>
        </div>

        <button onClick={loadDashboard} className="refresh-button">
          ↻ Refresh Data
        </button>
      </section>

      <section className="stats-grid">
        <div className="stat-card">
          <span>Total Pesanan</span>
          <strong>{orders.length}</strong>
        </div>
        <div className="stat-card">
          <span>Menunggu</span>
          <strong>{waiting}</strong>
        </div>
        <div className="stat-card">
          <span>Sedang Diproses</span>
          <strong>{processing}</strong>
        </div>
        <div className="stat-card">
          <span>Selesai</span>
          <strong>{completed}</strong>
        </div>
      </section>

      <div className="admin-tabs">
        <button
          className={activeTab === "orders" ? "active" : ""}
          onClick={() => setActiveTab("orders")}
        >
          Manajemen Pesanan
        </button>
        <button
          className={activeTab === "services" ? "active" : ""}
          onClick={() => setActiveTab("services")}
        >
          Manajemen Layanan
        </button>
      </div>

      {message && <p className="dashboard-message">{message}</p>}

      {activeTab === "orders" && (
        <section className="admin-orders">
          <div className="dashboard-section-title">
            <span>MANAJEMEN PESANAN</span>
            <h2>Daftar Pesanan Pelanggan</h2>
            <p>Periksa dan perbarui status setiap pesanan.</p>
          </div>

          {orders.length === 0 ? (
            <div className="empty-orders">
              <span>📋</span>
              <p>Belum ada pesanan dari pelanggan.</p>
            </div>
          ) : (
            <div className="admin-orders-list">
              {orders.map((order) => (
                <div className="admin-order-card" key={order.id}>
                  <div className="admin-order-top">
                    <strong>Pesanan #{order.id}</strong>
                    <span className="order-status">{order.status}</span>
                  </div>

                  <div className="admin-order-details">
                    <p><strong>Pelanggan:</strong> {order.profiles?.full_name || "Nama tidak tersedia"}</p>
                    <p><strong>Telepon:</strong> {order.profiles?.phone || "-"}</p>
                    <p><strong>Layanan:</strong> {order.laundry_services?.name || "-"}</p>
                    <p><strong>Berat:</strong> {order.weight} kg</p>
                    <p><strong>Alamat:</strong> {order.pickup_address}</p>
                    <p><strong>Total:</strong> {formatRupiah(order.total_price)}</p>
                  </div>

                  <div className="status-control">
                    <label>Ubah Status Pesanan</label>
                    <select
                      value={order.status}
                      onChange={(e) => updateStatus(order.id, e.target.value)}
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>

                  <small>
                    {new Date(order.created_at).toLocaleString("id-ID")}
                  </small>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {activeTab === "services" && (
        <section className="admin-orders">
          <div className="dashboard-section-title">
            <span>MANAJEMEN LAYANAN</span>
            <h2>Kelola Layanan Laundry</h2>
            <p>Tambah layanan dan atur harga laundry per kilogram.</p>
          </div>

          <form className="service-form" onSubmit={saveService}>
            <h3>{editingId ? "Edit Layanan" : "Tambah Layanan Baru"}</h3>

            <label>Nama Layanan</label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleFormChange}
              placeholder="Contoh: Cuci Express"
              required
            />

            <label>Deskripsi</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleFormChange}
              placeholder="Jelaskan layanan laundry"
              required
            />

            <label>Harga per Kilogram (Rp)</label>
            <input
              type="number"
              name="price_per_kg"
              value={form.price_per_kg}
              onChange={handleFormChange}
              placeholder="Contoh: 10000"
              min="1"
              required
            />

            <label className="service-checkbox">
              <input
                type="checkbox"
                name="active"
                checked={form.active}
                onChange={handleFormChange}
              />
              Layanan aktif dan tersedia untuk pelanggan
            </label>

            <div className="service-form-actions">
              <button type="submit" disabled={saving}>
                {saving ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Tambah Layanan"}
              </button>

              {editingId && (
                <button type="button" onClick={cancelEdit}>
                  Batal
                </button>
              )}
            </div>
          </form>

          <div className="service-list">
            <h3>Daftar Layanan</h3>

            {services.length === 0 ? (
              <p>Belum ada layanan tersedia.</p>
            ) : (
              services.map((service) => (
                <div className="service-admin-card" key={service.id}>
                  <div>
                    <h4>{service.name}</h4>
                    <p>{service.description || "Tidak ada deskripsi"}</p>
                    <strong>{formatRupiah(service.price_per_kg)} / kg</strong>
                    <span className={service.active ? "service-active" : "service-inactive"}>
                      {service.active ? "Aktif" : "Nonaktif"}
                    </span>
                  </div>

                  <div className="service-admin-actions">
                    <button onClick={() => editService(service)}>
                      Edit
                    </button>
                    <button onClick={() => toggleService(service)}>
                      {service.active ? "Nonaktifkan" : "Aktifkan"}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      )}
    </div>
  );
}

export default AdminDashboard;
