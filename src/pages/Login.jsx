import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, useSearchParams } from "react-router-dom";
import Field from "../components/Field";
import { login } from "../store/authSlice";

export default function Login() {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  useEffect(() => inputRef.current?.focus(), []);

  // Once signed in, go to the page the user originally asked for.
  if (user) return <Navigate to={searchParams.get("redirect") || "/"} replace />;

  const onSubmit = (event) => {
    event.preventDefault();
    if (name.trim().length < 2) {
      setError("Enter at least 2 characters");
      return;
    }
    dispatch(login(name.trim()));
  };

  return (
    <main className="login">
      <section className="card login-card">
        <h1>DevStudio</h1>
        <p className="muted">Sign in to open your workspace.</p>
        <form className="stack" onSubmit={onSubmit} noValidate>
          <Field ref={inputRef} label="Your name" name="username" value={name} onChange={(e) => setName(e.target.value)} error={error} />
          <button className="btn" type="submit">Sign in</button>
        </form>
        <p className="muted small">Demo sign-in: any name of 2 or more characters works.</p>
      </section>
    </main>
  );
}
