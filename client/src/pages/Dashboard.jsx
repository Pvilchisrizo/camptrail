//The parent's home: children, registrationand and updates feed
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { formatDate, formatDateTime } from "../utils/formatDate";
import ChildForm from "../components/ChildForm";

function Dashboard() {
  const { user } = useAuth([]);

  const [children, setChildren] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [childrenData, registrationsData, updatesData] =
          await Promise.all([
            apiRequest("/children"),
            apiRequest("/registrations"),
            apiRequest("/updates"),
          ]);
        setChildren(childrenData);
        setRegistrations(registrationsData);
        setUpdates(updatesData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  const handleChildAdded = (newChild) => {
    setChildren((prev) => [...prev, newChild]);
  };

  const handleCancel = async (registration) => {
    const name = registration.child?.firstName || " this child";
    if (!window.confirm(`Cancel the registration for ${name}`)) return;

    try {
      await apiRequest(`/registrations/${registration._id}`, {
        method: "DELETE",
      });
      setRegistrations((prev) =>
        prev.filter((r) => r._id !== registration._id)
      );
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading)
    return (
      <main>
        <p>Loading your dashboard...</p>
      </main>
    );

  return (
    <main>
      <h1>Hi, {user.name}</h1>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}

      {/* ---------- Children ---------- */}
      <section className="dashboard-section" aria-labelledby="children-heading">
        <h2 id="children-heading"> My children</h2>

        <div className="two-columns">
          <div>
            {children.length === 0 ? (
              <p>No children yet. Add your first one to start registering.</p>
            ) : (
              <ul className="simple-list">
                {children.map((child) => (
                  <li key={child._id}>
                    <strong>
                      {" "}
                      {child.firstName} {child.lastName}
                    </strong>
                    <span className="muted">
                      {" "}
                      born {formatDate(child.birthDate)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <ChildForm onChildAdded={handleChildAdded} />
        </div>
      </section>

      {/* ---------- Registrations ---------- */}
      <section
        className="dashboard-section"
        aria-labelledby="registrations-heading"
      >
        <h2 id="registrations-heading">My registrations</h2>

        {registrations.length === 0 ? (
          <p>
            No registrations yet. <Link to="/">Browse programs</Link>
          </p>
        ) : (
          <ul className="simple-list">
            {registrations.map((reg) => (
              <li key={reg._id} className="registration-row">
                <div>
                  <strong>{reg.child?.firstName}</strong> in{" "}
                  {reg.program ? (
                    <Link to={`/programs/${reg.program._id}`}>
                      {reg.program.title}
                    </Link>
                  ) : (
                    "a program that no longer exist"
                  )}
                  {reg.program && (
                    <span className="muted">
                      {" "}
                      {formatDate(reg.program.startDate)} to{" "}
                      {formatDate(reg.program.endDate)}
                    </span>
                  )}
                </div>

                <div className="row-actions">
                  <span className={`status status-${reg.status}`}>
                    {reg.status}
                  </span>
                  <button
                    type="button"
                    className="link-button danger"
                    onClick={() => handleCancel(reg)}
                  >
                    Cancel
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="dashboard-section" aria-labelledby="update-heading">
        <h2 id="update-heading">Camp updates</h2>

        {updates.length === 0 ? (
          <p>Updates will appear here while your child's camp is running.</p>
        ) : (
          <div className="feed">
            {updates.map((update) => (
              <article key={update._id} className="card">
                <p className="badge">{update.program?.title}</p>
                <p>{update.message}</p>
                {update.imageUrl && (
                  <img
                    src={update.imageUrl}
                    alt={`Photo from ${update.program?.title || "camp"}`}
                    className="update-image"
                  />
                )}
                <p className="muted">
                  {update.author?.name} · {formatDateTime(update.createdAt)}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default Dashboard;
