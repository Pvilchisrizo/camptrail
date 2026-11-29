import { useState } from "react";
import { apiRequest } from "../services/api";

function ChildForm({ onChildAdded }) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);

    try {
      const child = await apiRequest("/children", {
        method: "POST",
        body: JSON.stringify({ firstName, lastName, birthDate }),
      });
      onChildAdded(child);

      setMessage(`${child.firstName} was added.`);
      setFirstName("");
      setLastName("");
      setBirthDate("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="form">
      <h3>Add a child</h3>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="success">
          {message}
        </p>
      )}
      <label htmlFor="firstName">First Name</label>
      <input
        id="firstName"
        value={firstName}
        onChange={(e) => setFirstName(e.target.value)}
        required
      />

      <label htmlFor="lastName"> Last name</label>
      <input
        id="lastName"
        value={lastName}
        onChange={(e) => setLastName(e.target.value)}
        required
      />

      <label htmlFor="birthDate">Birth Date</label>
      <input
        id="birthDate"
        type="date"
        value={birthDate}
        onChange={(e) => setBirthDate(e.target.value)}
        required
      />

      <button type="submit" className="button" disabled={submitting}>
        {submitting ? "Adding..." : "Add child"}
      </button>
    </form>
  );
}
export default ChildForm;
