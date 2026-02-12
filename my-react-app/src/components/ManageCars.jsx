import { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";
import "./ManageCars.css";

export default function ManageCars() {
  const [cars, setCars] = useState([]);
  const [form, setForm] = useState({
    name: "",
    image: "",
    seats: "",
    transmission: "",
    fuel: "",
    price: "",
    description: "",
  });
  const [editingCar, setEditingCar] = useState(null);

  // Fetch all cars
  const loadCars = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/cars`);
      setCars(res.data);
    } catch (err) {
      console.error("Error loading cars:", err);
    }
  };

  useEffect(() => {
    loadCars();
  }, []);

  // Add car
  const addCar = async () => {
    try {
      await axios.post(`${API_BASE_URL}/api/cars/add`, form);
      loadCars();
      clearForm();
    } catch (err) {
      console.error("Error adding car:", err);
    }
  };

  // Update car
  const updateCar = async () => {
    try {
      await axios.put(`${API_BASE_URL}/api/cars/update/${editingCar._id}`, form);
      loadCars();
      clearForm();
      setEditingCar(null);
    } catch (err) {
      console.error("Error updating car:", err);
    }
  };

  // Delete
  const deleteCar = async (id) => {
    if (!window.confirm("Delete this car permanently?")) return;

    try {
      await axios.delete(`${API_BASE_URL}/api/cars/delete/${id}`);
      loadCars();
    } catch (err) {
      console.error("Error deleting car:", err);
    }
  };

  // Edit
  const editCar = (car) => {
    setEditingCar(car);
    setForm({ ...car });
  };

  // Clear Form
  const clearForm = () => {
    setForm({
      name: "",
      image: "",
      seats: "",
      transmission: "",
      fuel: "",
      price: "",
      description: "",
    });
    setEditingCar(null);
  };

  // Submit handler
  const handleSubmit = (e) => {
    e.preventDefault();
    editingCar ? updateCar() : addCar();
  };

  return (
    <div className="admin-card enhanced-ui">
      <h2 className="title">Manage Cars</h2>

      {/* FORM */}
      <form className="car-form grid-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Car Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />

        <input
          type="url"
          placeholder="Image URL"
          value={form.image}
          onChange={(e) => setForm({ ...form, image: e.target.value })}
        />

        <input
          type="number"
          placeholder="Seats"
          value={form.seats}
          onChange={(e) => setForm({ ...form, seats: e.target.value })}
          min="1"
          required
        />

        <input
          type="text"
          placeholder="Transmission"
          value={form.transmission}
          onChange={(e) => setForm({ ...form, transmission: e.target.value })}
        />

        <input
          type="text"
          placeholder="Fuel"
          value={form.fuel}
          onChange={(e) => setForm({ ...form, fuel: e.target.value })}
        />

        <input
          type="text"
          placeholder="Price (₱ / day)"
          value={form.price}
          onChange={(e) => setForm({ ...form, price: e.target.value })}
          required
        />

        <textarea
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="full-width"
        ></textarea>

        {/* BUTTONS */}
        {editingCar ? (
          <>
            <button type="submit" className="btn btn-update full-width">
              Update Car
            </button>

            <button
              type="button"
              className="btn btn-cancel full-width"
              onClick={clearForm}
            >
              Cancel Edit
            </button>
          </>
        ) : (
          <button type="submit" className="btn btn-add full-width">
            Add Car
          </button>
        )}
      </form>

      {/* CAR TABLE */}
      <table className="car-table elegant-table">
        <thead>
          <tr>
            <th>Image</th>
            <th>Name</th>
            <th>Seats</th>
            <th>Fuel</th>
            <th>Transmission</th>
            <th>Price</th>
            <th style={{ width: "180px" }}>Actions</th>
          </tr>
        </thead>

        <tbody>
          {cars.map((car) => (
            <tr key={car._id}>
              <td>
                {car.image ? (
                  <img src={car.image} className="thumbnail" alt="" />
                ) : (
                  <span>No Image</span>
                )}
              </td>
              <td>{car.name}</td>
              <td>{car.seats}</td>
              <td>{car.fuel}</td>
              <td>{car.transmission}</td>
              <td>{car.price}</td>

              <td className="action-buttons">
                <button className="btn btn-edit" onClick={() => editCar(car)}>
                  Edit
                </button>

                <button
                  className="btn btn-delete"
                  onClick={() => deleteCar(car._id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
