import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export default function App() {
  const [status, setStatus] = useState("checking");
  const [wakingUp, setWakingUp] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => setWakingUp(true), 3000);

    fetch(`${API_URL}/health`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((data) => setStatus(data.status || "ok"))
      .catch((err) => {
        if (err.name !== "AbortError") {
          setStatus(`error: ${err.message}`);
        }
      })
      .finally(() => clearTimeout(timer));

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, []);

  return (
    <main style={{ fontFamily: "sans-serif", padding: "2rem" }}>
      <h1>Tixora</h1>
      <p>API health: {status}</p>
      {wakingUp && status === "checking" ? (
        <p>Server is waking up — this may take up to a minute on the free tier.</p>
      ) : null}
    </main>
  );
}
