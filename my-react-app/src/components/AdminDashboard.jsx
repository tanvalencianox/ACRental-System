  import "./Admin.css";
  import { useState, useEffect } from "react";
  import { API_BASE_URL } from "../config";
  import ManageCars from "./ManageCars";
  import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
  } from 'chart.js';
  import { Bar } from 'react-chartjs-2';

  ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
  );

  export default function AdminDashboard({ onLogout }) {
    const [activeTab, setActiveTab] = useState("overview");

    // State
    const [bookings, setBookings] = useState([]);
    const [completedBookings, setCompletedBookings] = useState([]);
    const [loadingBookings, setLoadingBookings] = useState(false);

    const [users, setUsers] = useState([]);
    const [loadingUsers, setLoadingUsers] = useState(false);

    const [overview, setOverview] = useState({
      totalBookings: 0,
      totalUsers: 0,
      totalCars: 0,
      totalRevenue: 0,
      activeRentals: 0,
      recentBookings: [],
    });
    const [notifications, setNotifications] = useState([]);
    const [loadingOverview, setLoadingOverview] = useState(false);

    const [analytics, setAnalytics] = useState({
      totalBookings: 0,
      totalUsers: 0,
      totalCars: 0,
      totalRevenue: 0,
      yearlyRevenue: 0,
      yearlyBookings: 0,
      monthlyRevenue: [],
      monthlyBookings: [],
      carAvailability: { available: 0, rented: 0 },
    });
    const [lastUpdated, setLastUpdated] = useState(new Date());
    const [trackedCars, setTrackedCars] = useState([]);

    // Auto Refresh & Fetch data when tab changes
    useEffect(() => {
      const loadData = () => {
        if (activeTab === "bookings") fetchBookings();
        if (activeTab === "users") fetchUsers();
        if (activeTab === "overview") fetchOverview();
        if (activeTab === "analytics") fetchAnalytics();
        if (activeTab === "tracking") fetchTrackingData();
        setLastUpdated(new Date());
      };

      loadData();
      const interval = setInterval(loadData, 10000); // Auto refresh every 10s
      return () => clearInterval(interval);
    }, [activeTab]);

    // Real-time tracking simulation
    useEffect(() => {
      if (activeTab !== "tracking") return;

      const interval = setInterval(() => {
        setTrackedCars(prev => prev.map(car => {
          const isMoving = Math.random() > 0.3;
          return {
            ...car,
            speed: isMoving ? Math.floor(Math.random() * 60) + 20 : 0,
            status: isMoving ? "Moving" : "Idle",
            lat: car.lat + (Math.random() - 0.5) * 0.001,
            lng: car.lng + (Math.random() - 0.5) * 0.001,
          };
        }));
      }, 2000);

      return () => clearInterval(interval);
    }, [activeTab]);

    // -------------------
    // Fetch Overview
    // -------------------
    const fetchOverview = async () => {
      try {
        setLoadingOverview(true);
        const [bookingsRes, usersRes, carsRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/bookings`),
          fetch(`${API_BASE_URL}/api/users`),
          fetch(`${API_BASE_URL}/api/cars`),
        ]);

        const bookingsData = await bookingsRes.json();
        const usersData = await usersRes.json();
        const carsData = await carsRes.json();

        // Calculate Stats
        const revenue = bookingsData.reduce((sum, b) => sum + (Number(b.totalPrice) || 0), 0);
        const active = bookingsData.filter(b => b.status !== "Returned").length;
        const recent = bookingsData.slice(-5).reverse(); // Last 5 bookings

        // Generate Notifications (Mock based on recent data)
        const newNotifs = bookingsData.slice(-3).reverse().map(b => ({
          id: b._id,
          message: `New booking by ${b.name} for ${b.carName}`,
          time: "Just now"
        }));
        setNotifications(newNotifs);

        setOverview({
          totalBookings: bookingsData.length,
          totalUsers: usersData.length,
          totalCars: carsData.length,
          totalRevenue: revenue,
          activeRentals: active,
          recentBookings: recent,
        });
      } catch (err) {
        console.error("Error fetching overview:", err);
        alert("Failed to fetch overview data");
      } finally {
        setLoadingOverview(false);
      }
    };

    // -------------------
    // Fetch Bookings
    // -------------------
    const fetchBookings = async () => {
      try {
        setLoadingBookings(true);
        const res = await fetch(`${API_BASE_URL}/api/bookings`);
        if (!res.ok) throw new Error("Failed to fetch bookings");

        const data = await res.json();
        setBookings(data.filter((b) => b.status !== "Returned"));
        setCompletedBookings(data.filter((b) => b.status === "Returned"));
      } catch (err) {
        console.error("Error fetching bookings:", err);
        alert("Failed to load bookings");
      } finally {
        setLoadingBookings(false);
      }
    };

    // -------------------
    // Fetch Users
    // -------------------
    const fetchUsers = async () => {
      try {
        setLoadingUsers(true);
        const res = await fetch(`${API_BASE_URL}/api/users`);
        if (!res.ok) throw new Error("Failed to fetch users");
        const data = await res.json();
        setUsers(data);
      } catch (err) {
        console.error("Error fetching users:", err);
        alert("Failed to load users");
      } finally {
        setLoadingUsers(false);
      }
    };

    // -------------------
    // Fetch Analytics
    // -------------------
    const fetchAnalytics = async () => {
      try {
        const [bookingsRes, usersRes, carsRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/bookings`),
          fetch(`${API_BASE_URL}/api/users`),
          fetch(`${API_BASE_URL}/api/cars`),
        ]);

        const bookingsData = await bookingsRes.json();
        const usersData = await usersRes.json();
        const carsData = await carsRes.json();

        // Revenue & Booking Charts Data
        const revenueByMonth = new Array(12).fill(0);
        const bookingsByMonth = new Array(12).fill(0);
        const currentYear = new Date().getFullYear();
        let yearlyRevenue = 0;
        let yearlyBookings = 0;

        bookingsData.forEach(b => {
          const date = new Date(b.startDate);
          if (isNaN(date) || date.getFullYear() !== currentYear) return;

          const month = date.getMonth(); // 0-11
          const price = Number(b.totalPrice) || 0;
          revenueByMonth[month] += price;
          bookingsByMonth[month] += 1;
          yearlyRevenue += price;
          yearlyBookings += 1;
        });

        const totalRevenue = bookingsData.reduce((sum, b) => sum + (Number(b.totalPrice) || 0), 0);
        
        // Vehicle Availability
        const rentedCount = bookingsData.filter(b => b.status !== "Returned").length;
        const availableCount = carsData.length - rentedCount;

        setAnalytics({
          totalBookings: bookingsData.length,
          totalUsers: usersData.length,
          totalCars: carsData.length,
          totalRevenue,
          yearlyRevenue,
          yearlyBookings,
          monthlyRevenue: revenueByMonth.map((val, i) => ({
            month: new Date(0, i).toLocaleString('default', { month: 'short' }),
            value: val
          })),
          monthlyBookings: bookingsByMonth.map((val, i) => ({
            month: new Date(0, i).toLocaleString('default', { month: 'short' }),
            value: val
          })),
          carAvailability: { available: availableCount, rented: rentedCount }
        });
      } catch (err) {
        console.error("Error fetching analytics:", err);
      }
    };

    // -------------------
    // Fetch Tracking Data
    // -------------------
    const fetchTrackingData = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/bookings`);
        const data = await res.json();
        const active = data.filter(b => b.status !== "Returned");
        
        // Merge with existing to preserve simulation state if possible, else reset
        setTrackedCars(prev => {
          if (prev.length > 0 && prev.length === active.length) return prev;
          return active.map(b => ({
            id: b._id,
            carName: b.carName,
            user: b.name,
            speed: 0,
            lat: 14.6091, // Manila center approx
            lng: 121.0223,
            status: "Idle"
          }));
        });
      } catch (err) {
        console.error("Error fetching tracking data:", err);
      }
    };

    // -------------------
    // Actions
    // -------------------
    const deleteBooking = async (id) => {
      if (!window.confirm("Delete this booking?")) return;
      try {
        const res = await fetch(`${API_BASE_URL}/api/bookings/${id}`, { method: "DELETE" });
        if (res.ok) setBookings((prev) => prev.filter((b) => b._id !== id));
        else alert("Failed to delete booking");
      } catch (err) {
        console.error(err);
        alert("Error deleting booking");
      }
    };

    const approveBooking = async (id) => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/bookings/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "Approved" }),
        });
        if (res.ok) {
          setBookings((prev) => prev.map((b) => (b._id === id ? { ...b, status: "Approved" } : b)));
        } else alert("Failed to approve booking");
      } catch (err) {
        console.error(err);
        alert("Error approving booking");
      }
    };

    const returnBooking = async (id) => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/bookings/${id}/return`, { method: "PATCH" });
        if (res.ok) fetchBookings();
        else alert("Failed to mark as returned");
      } catch (err) {
        console.error(err);
        alert("Error updating booking");
      }
    };

    const deleteUser = async (id) => {
      if (!window.confirm("Delete this user?")) return;
      try {
        const res = await fetch(`${API_BASE_URL}/api/users/${id}`, { method: "DELETE" });
        if (res.ok) setUsers((prev) => prev.filter((u) => u._id !== id));
        else alert("Failed to delete user");
      } catch (err) {
        console.error(err);
        alert("Error deleting user");
      }
    };

    // -------------------
    // Helper Components
    // -------------------
    const chartOptions = {
      responsive: true,
      plugins: {
        legend: { position: 'top' },
        title: { display: false },
      },
      scales: {
        y: { beginAtZero: true }
      }
    };

    // -------------------
    // JSX
    // -------------------
    return (
      <div className="admin-container">
        {/* Sidebar */}
        <aside className="admin-sidebar">
          <h2 className="admin-title">Admin Panel</h2>
          <ul className="admin-menu">
            <li className={activeTab === "overview" ? "active" : ""} onClick={() => setActiveTab("overview")}>🏠 Overview</li>
            <li className={activeTab === "tracking" ? "active" : ""} onClick={() => setActiveTab("tracking")}>📍 Tracking</li>
            <li className={activeTab === "cars" ? "active" : ""} onClick={() => setActiveTab("cars")}>🚗 Manage Cars</li>
            <li className={activeTab === "bookings" ? "active" : ""} onClick={() => setActiveTab("bookings")}>📅 Bookings</li>
            <li className={activeTab === "users" ? "active" : ""} onClick={() => setActiveTab("users")}>👥 Users</li>
            <li className={activeTab === "analytics" ? "active" : ""} onClick={() => setActiveTab("analytics")}>📊 Analytics</li>
          </ul>
          <button className="logout-btn" onClick={onLogout}>🔒 Logout</button>
        </aside>

        {/* Main Content */}
        <main className="admin-content">
          {/* Overview */}
          {activeTab === "overview" && (
            <div className="overview-container">
              <h2>Dashboard Overview</h2>
              {loadingOverview ? <p>Loading...</p> : (
                <div className="overview-content">
                  {/* Stats Cards */}
                  <div className="stats-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "20px", marginBottom: "30px" }}>
                    <div className="stat-card" style={{ background: "white", padding: "20px", borderRadius: "10px", boxShadow: "0 2px 5px rgba(0,0,0,0.1)", textAlign: "center" }}>
                      <h3 style={{ margin: "0 0 10px", color: "#7f8c8d", fontSize: "14px", textTransform: "uppercase" }}>Total Revenue</h3>
                      <p style={{ margin: 0, fontSize: "28px", fontWeight: "bold", color: "#2ecc71" }}>₱{overview.totalRevenue.toLocaleString()}</p>
                    </div>
                    <div className="stat-card" style={{ background: "white", padding: "20px", borderRadius: "10px", boxShadow: "0 2px 5px rgba(0,0,0,0.1)", textAlign: "center" }}>
                      <h3 style={{ margin: "0 0 10px", color: "#7f8c8d", fontSize: "14px", textTransform: "uppercase" }}>Active Rentals</h3>
                      <p style={{ margin: 0, fontSize: "28px", fontWeight: "bold", color: "#3498db" }}>{overview.activeRentals}</p>
                    </div>
                    <div className="stat-card" style={{ background: "white", padding: "20px", borderRadius: "10px", boxShadow: "0 2px 5px rgba(0,0,0,0.1)", textAlign: "center" }}>
                      <h3 style={{ margin: "0 0 10px", color: "#7f8c8d", fontSize: "14px", textTransform: "uppercase" }}>Total Users</h3>
                      <p style={{ margin: 0, fontSize: "28px", fontWeight: "bold", color: "#9b59b6" }}>{overview.totalUsers}</p>
                    </div>
                    <div className="stat-card" style={{ background: "white", padding: "20px", borderRadius: "10px", boxShadow: "0 2px 5px rgba(0,0,0,0.1)", textAlign: "center" }}>
                      <h3 style={{ margin: "0 0 10px", color: "#7f8c8d", fontSize: "14px", textTransform: "uppercase" }}>Total Cars</h3>
                      <p style={{ margin: 0, fontSize: "28px", fontWeight: "bold", color: "#e67e22" }}>{overview.totalCars}</p>
                    </div>
                  </div>

                  <div className="dashboard-lower-section" style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "20px" }}>
                    {/* Recent Bookings */}
                    <div className="recent-bookings-card" style={{ background: "white", padding: "20px", borderRadius: "10px", boxShadow: "0 2px 5px rgba(0,0,0,0.1)" }}>
                      <h3 style={{ marginTop: 0, borderBottom: "1px solid #eee", paddingBottom: "10px" }}>Recent Bookings</h3>
                      <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                          <tr style={{ textAlign: "left", color: "#7f8c8d", fontSize: "12px" }}>
                            <th style={{ padding: "10px 0" }}>Car</th>
                            <th style={{ padding: "10px 0" }}>User</th>
                            <th style={{ padding: "10px 0" }}>Status</th>
                            <th style={{ padding: "10px 0" }}>Price</th>
                          </tr>
                        </thead>
                        <tbody>
                          {overview.recentBookings.map(b => (
                            <tr key={b._id} style={{ borderBottom: "1px solid #f5f5f5" }}>
                              <td style={{ padding: "12px 0", fontWeight: "500" }}>{b.carName}</td>
                              <td style={{ padding: "12px 0", color: "#666" }}>{b.name}</td>
                              <td style={{ padding: "12px 0" }}>
                                <span style={{ 
                                  padding: "4px 8px", 
                                  borderRadius: "12px", 
                                  fontSize: "11px",
                                  background: b.status === "Approved" ? "#e8f8f5" : b.status === "Returned" ? "#ebf5fb" : "#fef9e7",
                                  color: b.status === "Approved" ? "#2ecc71" : b.status === "Returned" ? "#3498db" : "#f1c40f"
                                }}>
                                  {b.status || "Pending"}
                                </span>
                              </td>
                              <td style={{ padding: "12px 0", fontWeight: "bold" }}>₱{b.totalPrice}</td>
                            </tr>
                          ))}
                          {overview.recentBookings.length === 0 && <tr><td colSpan="4" style={{ padding: "20px", textAlign: "center", color: "#999" }}>No recent bookings</td></tr>}
                        </tbody>
                      </table>
                    </div>

                    {/* Notifications */}
                    <div className="notifications-card" style={{ background: "white", padding: "20px", borderRadius: "10px", boxShadow: "0 2px 5px rgba(0,0,0,0.1)" }}>
                      <h3 style={{ marginTop: 0, borderBottom: "1px solid #eee", paddingBottom: "10px" }}>🔔 Notifications</h3>
                      <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                        {notifications.map((n, i) => (
                          <li key={i} style={{ padding: "15px 0", borderBottom: "1px solid #f5f5f5", display: "flex", alignItems: "start", gap: "10px" }}>
                            <div style={{ width: "8px", height: "8px", background: "#e74c3c", borderRadius: "50%", marginTop: "6px" }}></div>
                            <div>
                              <p style={{ margin: "0 0 5px", fontSize: "13px", fontWeight: "500" }}>{n.message}</p>
                              <span style={{ fontSize: "11px", color: "#999" }}>{n.time}</span>
                            </div>
                          </li>
                        ))}
                        {notifications.length === 0 && <li style={{ padding: "20px 0", color: "#999", textAlign: "center" }}>No new notifications</li>}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tracking */}
          {activeTab === "tracking" && (
            <div className="admin-card">
              <h2>Car Tracking</h2>
              <p>Real-time fleet monitoring system.</p>
              
              <div className="tracking-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: "20px", marginTop: "20px" }}>
                {trackedCars.length === 0 ? <p>No active vehicles to track.</p> : trackedCars.map(car => (
                  <div key={car.id} style={{ 
                    padding: "15px", 
                    border: "1px solid #eee", 
                    borderRadius: "8px", 
                    background: car.status === "Moving" ? "#f0fdf4" : "#fff" 
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                      <h3 style={{ margin: 0, fontSize: "16px" }}>{car.carName}</h3>
                      <span style={{ 
                        fontSize: "12px", 
                        padding: "4px 8px", 
                        borderRadius: "12px", 
                        background: car.status === "Moving" ? "#2ecc71" : "#95a5a6", 
                        color: "white" 
                      }}>{car.status}</span>
                    </div>
                    <p style={{ margin: "5px 0", fontSize: "14px" }}><strong>Driver:</strong> {car.user}</p>
                    <p style={{ margin: "5px 0", fontSize: "14px" }}><strong>Speed:</strong> {car.speed} km/h</p>
                    <p style={{ margin: "5px 0", fontSize: "12px", color: "#666" }}>
                      📍 {car.lat.toFixed(4)}, {car.lng.toFixed(4)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Manage Cars */}
          {activeTab === "cars" && <ManageCars />}

          {/* Bookings */}
          {activeTab === "bookings" && (
            <div className="admin-card">
              <h2>Bookings</h2>
              {loadingBookings ? <p>Loading...</p> : (
                <>
                  <h3>Active Bookings</h3>
                  {bookings.length === 0 ? <p>No active bookings.</p> : (
                    <table className="bookings-table">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Car</th>
                          <th>User</th>
                          <th>Start</th>
                          <th>End</th>
                          <th>Total</th>
                          <th>Payment</th>
                          <th>Return</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bookings.map((b) => (
                          <tr key={b._id} style={{ backgroundColor: b.status === "Approved" ? "#FFD580" : "white" }}>
                            <td>{b._id}</td>
                            <td>{b.carName}</td>
                            <td> {b.userId ? `${b.userId.name} (${b.userId.email})` : "Guest"} </td>
                            <td>{new Date(b.startDate).toLocaleDateString()}</td>
                            <td>{new Date(b.endDate).toLocaleDateString()}</td>
                            <td>₱{b.totalPrice}</td>
                            <td>{b.payment || "-"}</td>
                            <td>
                              {b.status === "Returned" ? new Date(b.returnedAt).toLocaleDateString() :
                                <button className="return-btn" onClick={() => returnBooking(b._id)}>Mark as Returned</button>
                              }
                            </td>
                            <td>
                              {b.status !== "Returned" && <button className="approve-btn" onClick={() => approveBooking(b._id)}>Approve</button>}
                              <button className="delete-btn" onClick={() => deleteBooking(b._id)}>Delete</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}

                  <h3 style={{ marginTop: "30px" }}>Completed Bookings</h3>
                  {completedBookings.length === 0 ? <p>No completed bookings.</p> : (
                    <table className="bookings-table">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Car</th>
                          <th>User</th>
                          <th>Start</th>
                          <th>End</th>
                          <th>Total</th>
                          <th>Payment</th>
                          <th>Return Date</th>
                          <th>Approved</th>
                        </tr>
                      </thead>
                      <tbody>
                        {completedBookings.map((b) => (
                          <tr key={b._id} style={{ backgroundColor: "#B6F2A8" }}>
                            <td>{b._id}</td>
                            <td>{b.carName}</td>
                            <td> {b.userId ? `${b.userId.name} (${b.userId.email})` : "Guest"} </td>
                            <td>{new Date(b.startDate).toLocaleDateString()}</td>
                            <td>{new Date(b.endDate).toLocaleDateString()}</td>
                            <td>₱{b.totalPrice}</td>
                            <td>{b.payment || "-"}</td>
                            <td>{new Date(b.returnedAt).toLocaleDateString()}</td>
                            <td>✅</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </>
              )}
            </div>
          )}

          {/* Users */}
          {activeTab === "users" && (
            <div className="admin-card">
              <h2>User Management</h2>
              {loadingUsers ? <p>Loading...</p> :
                users.length === 0 ? <p>No users yet.</p> :
                <table className="users-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u._id}>
                        <td>{u._id}</td>
                        <td>{u.name}</td>
                        <td>{u.email}</td>
                        <td>
                          <button className="delete-btn" onClick={() => deleteUser(u._id)}>Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              }
            </div>
          )}

          {/* Analytics */}
          {activeTab === "analytics" && (
            <div className="analytics-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
              {/* Revenue Chart */}
              <div className="admin-card">
                <h2>Monthly Revenue ({new Date().getFullYear()})</h2>
                <h3 style={{ color: "#2ecc71" }}>Total: ₱{analytics.yearlyRevenue?.toLocaleString() || 0}</h3>
                <div style={{ height: "250px" }}>
                  <Bar options={chartOptions} data={{
                    labels: analytics.monthlyRevenue.map(d => d.month),
                    datasets: [{ label: 'Revenue (₱)', data: analytics.monthlyRevenue.map(d => d.value), backgroundColor: '#2ecc71' }]
                  }} />
                </div>
              </div>

              {/* Booking Chart */}
              <div className="admin-card">
                <h2>Monthly Bookings ({new Date().getFullYear()})</h2>
                <h3>Total: {analytics.yearlyBookings || 0}</h3>
                <div style={{ height: "250px" }}>
                  <Bar options={chartOptions} data={{
                    labels: analytics.monthlyBookings.map(d => d.month),
                    datasets: [{ label: 'Bookings', data: analytics.monthlyBookings.map(d => d.value), backgroundColor: '#3498db' }]
                  }} />
                </div>
              </div>

              {/* Vehicle Availability */}
              <div className="admin-card">
                <h2>Vehicle Availability</h2>
                <div style={{ display: "flex", justifyContent: "space-around", marginTop: "20px" }}>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: "30px", color: "#e74c3c" }}>{analytics.carAvailability.rented}</div>
                    <div>Rented</div>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: "30px", color: "#27ae60" }}>{analytics.carAvailability.available}</div>
                    <div>Available</div>
                  </div>
                </div>
                <div style={{ width: "100%", height: "20px", backgroundColor: "#eee", borderRadius: "10px", marginTop: "20px", overflow: "hidden" }}>
                  <div style={{ 
                    width: `${(analytics.carAvailability.rented / (analytics.carAvailability.rented + analytics.carAvailability.available)) * 100}%`, 
                    height: "100%", 
                    backgroundColor: "#e74c3c" 
                  }}></div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    );
  }