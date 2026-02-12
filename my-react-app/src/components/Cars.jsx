import React, { useState, useEffect } from "react";
import { Users, Fuel, Settings, X, LogOut } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config";
import "./Cars.css";

const Cars = () => {
  const navigate = useNavigate();

  const [selectedCar, setSelectedCar] = useState(null);
  const [fetchedCars, setFetchedCars] = useState([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoutPopup, setLogoutPopup] = useState(false);

  const handleLogoutConfirm = () => {
    localStorage.removeItem("token");
    navigate("/login");
    window.location.href = "/login";
  };

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/cars`)
      .then((res) => res.json())
      .then((data) => {
        const formatted = data.map((car) => ({
          ...car,
          image: car.image || "https://via.placeholder.com/400x300?text=Car+Image",
          transmission: car.transmission || "Automatic",
          fuel: car.fuel || "Gasoline",
          pricePerDay: car.pricePerDay || parseInt(car.price?.replace(/[^\d]/g, "")) || 0,
          description: car.description || "A well-maintained rental car suitable for trips.",
        }));
        setFetchedCars(formatted);
      })
      .catch((err) => console.error(err));
  }, []);

  const displayCars = fetchedCars;

  const openModal = (car) => setSelectedCar(car);
  const closeModal = () => setSelectedCar(null);

  const handleRentalOption = (option) => {
    const pricePerDay = selectedCar.pricePerDay;

    navigate("/booking", {
      state: {
        car: selectedCar,
        rentalType: option,
        pricePerDay,
        carId: selectedCar._id,
      },
    });
  };

  return (
    <div className="car-listing-page">
      {/* HEADER */}
      <header className="main-header">
        <div className="container">
          <h1 className="logo">
            <Link to="/">
              <span className="logo-drive">Drive</span>
              <span className="logo-easy">Easy</span>
            </Link>
          </h1>

          <nav className="main-nav">
            <ul>
              <li><NavLink to="/" end>Home</NavLink></li>
              <li><NavLink to="/cars">Cars</NavLink></li>
              <li><NavLink to="/contact">Contact</NavLink></li>
              <li><NavLink to="/about">About</NavLink></li>
              <li>
                <button className="logout-btn" onClick={() => setLogoutPopup(true)}>
                  <LogOut size={16} /> Logout
                </button>
              </li>
            </ul>
          </nav>

          <button
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? "✕" : "☰"}
          </button>
        </div>
      </header>

      {/* CAR GRID */}
      <main className="car-main">
        <div className="car-grid">
          {displayCars.map((car) => (
            <div
              key={car._id}
              className="car-card"
              onClick={() => openModal(car)}
            >
              <img src={car.image} className="car-image" />
              <h2 className="car-name">{car.name}</h2>

              <div className="car-specs">
                <div><Users size={16} /> {car.seats} Seats</div>
                <div><Settings size={16} /> {car.transmission}</div>
                <div><Fuel size={16} /> {car.fuel}</div>
              </div>

              <div className="car-price">₱{car.pricePerDay}/day</div>
              <button className="details-button">View Details</button>
            </div>
          ))}
        </div>
      </main>

      {/* MODAL */}
      {selectedCar && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button onClick={closeModal} className="close-button"><X size={28} /></button>
            <img src={selectedCar.image} className="modal-image" />
            <h2 className="modal-title">{selectedCar.name}</h2>
            <div className="modal-specs">
              <div><Users size={20} /> {selectedCar.seats} Seats</div>
              <div><Settings size={20} /> {selectedCar.transmission}</div>
              <div><Fuel size={20} /> {selectedCar.fuel}</div>
            </div>
            <p className="modal-description">{selectedCar.description}</p>
            <div className="modal-price">₱{selectedCar.pricePerDay}/day</div>

            <div className="modal-buttons">
              <button
                onClick={() => handleRentalOption("Self Drive")}
                className="rental-button self-drive-button"
              >
                Self Drive
              </button>
              <button
                onClick={() => handleRentalOption("With Driver")}
                className="rental-button with-driver-button"
              >
                With Driver
              </button>
            </div>

            <button onClick={closeModal} className="back-button">
              Back to Listings
            </button>
          </div>
        </div>
      )}

      {logoutPopup && (
        <div className="logout-overlay">
          <div className="logout-modal">
            <h2 className="logout-title">Confirm Logout</h2>
            <p className="logout-message">Are you sure you want to logout?</p>
            <div className="logout-buttons">
              <button className="logout-yes" onClick={handleLogoutConfirm}>Yes, Logout</button>
              <button className="logout-cancel" onClick={() => setLogoutPopup(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cars;
