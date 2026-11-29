import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { apiRequest } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { formatDate } from "../utils/formatDate";

function ProgramDetail() {
  const { id } = useParams();
  const { user } = useAuth();

  const [program, setProgram] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [children, setChildren] = useState([]);
  const [childId, setChildId] = useState("");
  const [message, setMessage] = useState("");
  const [regError, setRegError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadPrograms = async () => {
      try {
        const data = await apiRequest(`/programs/${id}`);
        setProgram(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadPrograms();
  }, [id]);

  useEffect(() => {
    if (!user || user.role !== "parent") return;

    const loadChildren = async () => {
      try {
        const data = await apiRequest("/children");
        setChildren(data);
        if (data.length > 0) setChildId(data[0]._id);
      } catch (err) {
        setRegError(err.message);
      }
    };
    loadChildren();
  }, [user]);

  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage("");
    setRegError("");
    setSubmitting(true);

    try {
      const registration = await apiRequest("/registrations", {
        method: "POST",
        body: JSON.stringify({ childId, programId: id }),
      });

      const child = children.find((c) => c._id === childId);
      setMessage(
        registration.status === "confirmed"
          ? `${child.firstName} is registered 🎉`
          : `The program is full, so ${child.firstName} was added to the waitlist.`
      );
    } catch (err) {
      setRegError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const renderRegistration = () => {
    if (program.status !== "upcoming") {
      return <p>Registration is closed for this program.</p>;
    }
    if (!user) {
      return (
        <p>
          <Link to="/login" state={{ from: `/programs/${id}` }}>
            Log in
          </Link>{" "}
          or <Link to="/register">create an account</Link> to register a child.
        </p>
      );
    }
    if (user.role === "admin") {
      return <p className="muted">You're logged in as an admin.</p>;
    }
    if (children.length === 0) {
      return (
        <p>
          <Link to="/dashboard">Add a child in your dashboard</Link> to
          register.
        </p>
      );
    }

    return (
      <form onSubmit={handleRegister} className="form">
        {message && (
          <p role="status" className="success">
            {message}
          </p>
        )}
        {regError && (
          <p role="alert" className="error">
            {regError}
          </p>
        )}

        <label htmlFor="child-select">Child</label>
        <select
          id="child-select"
          value={childId}
          onChange={(e) => setChildId(e.target.value)}
        >
          {children.map((child) => (
            <option key={child._id} value={child._id}>
              {child.firstName} {child.lastName}
            </option>
          ))}
        </select>

        <button type="submit" className="button" disabled={submitting}>
          {submitting ? "Registering..." : "Register"}
        </button>
      </form>
    );
  };

  if (loading)
    return (
      <main>
        <p>Loading...</p>
      </main>
    );

  if (error) {
    return (
      <main>
        <p role="alert">{error}</p>
        <Link to="/">Back to programs</Link>
      </main>
    );
  }

  return (
    <main>
      <Link to="/">← All programs</Link>
      <p className="badge">{program.topic}</p>
      <h1>{program.title}</h1>
      <p>{program.description}</p>

      <ul className="details">
        <li>
          <strong>Ages:</strong>
          {program.ageMin} to {program.ageMax}
        </li>
        <li>
          <strong>Dates:</strong>
          {formatDate(program.startDate)} to {formatDate(program.endDate)}
        </li>
        <li>
          <strong>Capacity:</strong> {program.capacity} campers
        </li>
        <li>
          <strong>Status:</strong> {program.status}
        </li>
      </ul>

      <section
        className="dashboard-section form-page"
        aria-labelledby="register-heading"
      >
        <h2 id="register-heading">Register a child</h2>
        {renderRegistration()}
      </section>
    </main>
  );
}

export default ProgramDetail;
