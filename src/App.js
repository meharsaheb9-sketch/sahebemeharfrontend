import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API = "https://sahebemehar1.onrender.com/api/orders";

function App() {
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState({
    phone: "",
    price: "",
    endDate: ""
  });
  const [showModal, setShowModal] = useState(false);

  // Fetch all orders
  const fetchOrders = async () => {
    const res = await axios.get(API);
    setOrders(res.data);
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Add new order
  const addOrder = async () => {
    if (!form.phone || !form.price || !form.endDate) {
      alert("Please fill all fields");
      return;
    }

    await axios.post(API, form);
    setShowModal(false);
    setForm({ phone: "", price: "", endDate: "" });
    fetchOrders();
  };

  // Complete task
  const completeTask = async (id, task) => {
    await axios.patch(`${API}/${id}/task/${task}`);
    fetchOrders();
  };

  // Cancel order
  const cancelOrder = async (id) => {
    await axios.delete(`${API}/${id}`);
    fetchOrders();
  };

  // Delete order
  const deleteOrder = async (id) => {
    await axios.delete(`${API}/${id}`);
    fetchOrders();
  };

  // Check if all tasks completed
  const isOrderCompleted = (order) => {
    return Object.values(order.tasks).every(task => task.completed);
  };

  // Task color logic
  const getStatus = (task) => {
    const today = new Date();
    const taskDate = new Date(task.date);

    today.setHours(0, 0, 0, 0);
    taskDate.setHours(0, 0, 0, 0);

    if (task.completed) return "green";
    if (today >= taskDate) return "yellow";
    return "red";
  };

  const renderCell = (order, taskName) => {
    const task = order.tasks[taskName];
    const status = getStatus(task);

    return (
      <td className={`task-cell ${status}`} data-label={taskName}>
        {task.completed ? (
          taskName === "ready" ? (
            <button
              className="completed-btn"
              onClick={() => deleteOrder(order._id)}
            >
              Completed
            </button>
          ) : (
            "Completed"
          )
        ) : (
          <button
            disabled={status !== "yellow"}
            onClick={() => completeTask(order._id, taskName)}
            className="done-btn"
          >
            Done
          </button>
        )}
      </td>
    );
  };

  return (
    <div className="container">
      <div className="header">
        <h1>Saheb E Mehar</h1>
        <button className="add-btn" onClick={() => setShowModal(true)}>
          Add Order
        </button>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Serial</th>
              <th>Phone</th>
              <th>Price</th>
              <th>Cut</th>
              <th>St</th>
              <th>FC</th>
              <th>TR</th>
              <th>Ready</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order._id}>
                <td data-label="Serial">{order.serialNo}</td>
                <td data-label="Phone">{order.phone}</td>
                <td data-label="Price">₹ {order.price}</td>

                {renderCell(order, "cutting")}
                {renderCell(order, "stitching")}
                {renderCell(order, "fitCheck")}
                {renderCell(order, "tirpai")}
                {renderCell(order, "ready")}

                <td data-label="Action">
                  {isOrderCompleted(order) ? (
                    <button
                      className="delete-btn"
                      onClick={() => deleteOrder(order._id)}
                    >
                      Delete
                    </button>
                  ) : (
                    <button
                      className="cancel-btn"
                      onClick={() => cancelOrder(order._id)}
                    >
                      Cancel
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Add Order</h2>

            <input
              placeholder="Phone"
              value={form.phone}
              onChange={(e) =>
                setForm({ ...form, phone: e.target.value })
              }
            />

            <input
              placeholder="Price"
              type="number"
              value={form.price}
              onChange={(e) =>
                setForm({ ...form, price: e.target.value })
              }
            />

            <input
              type="date"
              value={form.endDate}
              onChange={(e) =>
                setForm({ ...form, endDate: e.target.value })
              }
            />

            <div className="modal-buttons">
              <button className="submit-btn" onClick={addOrder}>
                Submit
              </button>

              <button
                className="cancel-modal-btn"
                onClick={() => {
                  setShowModal(false);
                  setForm({ phone: "", price: "", endDate: "" });
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
