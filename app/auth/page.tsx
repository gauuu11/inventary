"use client";

import { useState } from "react";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(false);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<any>({});

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
  });

  // Handle input
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  // =========================
  // SIGNUP
  // =========================
  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setErrors({});

    try {
      const res = await fetch("http://127.0.0.1:8000/users/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        if (Array.isArray(data.detail)) {
          const fieldErrors: any = {};

          data.detail.forEach((err: any) => {
            const field = err.loc[err.loc.length - 1];

            if (field === "email") {
              fieldErrors.email = "Please enter a valid email";
            } else if (field === "phone") {
              fieldErrors.phone = "Phone must be 10 digits";
            } else if (field === "password") {
              fieldErrors.password = "Min 6 characters required";
            }
          });

          setErrors(fieldErrors);
        } else {
          setMessage(data.detail || "Signup failed ❌");
        }
        return;
      }

      setMessage("✅ Signup successful! Please login");
      setIsLogin(true);

      setForm({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        password: "",
      });

    } catch {
      setMessage("Signup error ❌");
    }
  };

  // =========================
  // LOGIN
  // =========================
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setErrors({});

    try {
      const res = await fetch("http://127.0.0.1:8000/users/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: form.email,
          password: form.password,
        }),
      });

      const data = await res.json();
      console.log("LOGIN RESPONSE:", data);

      if (!res.ok) {
        setMessage(data.detail || "Invalid email or password ❌");
        return;
      }

      // ✅ Safe token handling
      const token = data.access_token || data.token;

      if (!token) {
        setMessage("Token not received ❌");
        return;
      }

      localStorage.setItem("token", token);

      setMessage("✅ Login successful!");

      // ✅ Redirect to dashboard
      window.location.href = "/dashboard";

    } catch {
      setMessage("Something went wrong ❌");
    }
  };

  return (
    <div style={container}>
      <div style={card}>
        <h1 style={title}>{isLogin ? "Login" : "Signup"}</h1>

        <form onSubmit={isLogin ? handleLogin : handleSignup} style={formStyle}>

          {!isLogin && (
            <>
              <input
                name="firstName"
                placeholder="First Name"
                value={form.firstName}
                onChange={handleChange}
                style={input}
              />

              <input
                name="lastName"
                placeholder="Last Name"
                value={form.lastName}
                onChange={handleChange}
                style={input}
              />

              <input
                name="phone"
                placeholder="Phone"
                value={form.phone}
                onChange={handleChange}
                style={{
                  ...input,
                  border: errors.phone ? "1px solid red" : "1px solid #ddd",
                }}
              />
              {errors.phone && <p style={errorText}>{errors.phone}</p>}
            </>
          )}

          <input
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            style={{
              ...input,
              border: errors.email ? "1px solid red" : "1px solid #ddd",
            }}
          />
          {errors.email && <p style={errorText}>{errors.email}</p>}

          <input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            style={{
              ...input,
              border: errors.password ? "1px solid red" : "1px solid #ddd",
            }}
          />
          {errors.password && <p style={errorText}>{errors.password}</p>}

          <button type="submit" style={button}>
            {isLogin ? "Login" : "Signup"}
          </button>
        </form>

        {message && <p style={msg}>{message}</p>}

        <p style={toggle}>
          {isLogin ? "New user?" : "Already registered?"}
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setMessage("");
              setErrors({});
            }}
            style={link}
          >
            {isLogin ? " Signup" : " Login"}
          </button>
        </p>
      </div>
    </div>
  );
}

/* STYLES */

const container = {
  minHeight: "100vh",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  background: "linear-gradient(to right, #dbeafe, #f8fafc)",
};

const card = {
  padding: "30px",
  borderRadius: "15px",
  background: "white",
  boxShadow: "0 8px 25px rgba(0,0,0,0.1)",
  width: "350px",
};

const title = {
  textAlign: "center" as const,
  marginBottom: "20px",
};

const formStyle = {
  display: "flex",
  flexDirection: "column" as const,
  gap: "8px",
};

const input = {
  padding: "10px",
  borderRadius: "8px",
  border: "1px solid #ddd",
};

const button = {
  padding: "10px",
  background: "#2563eb",
  color: "white",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer",
};

const msg = {
  textAlign: "center" as const,
  marginTop: "10px",
};

const toggle = {
  textAlign: "center" as const,
  marginTop: "15px",
};

const link = {
  color: "#2563eb",
  marginLeft: "5px",
  border: "none",
  background: "none",
  cursor: "pointer",
};

const errorText = {
  color: "red",
  fontSize: "12px",
  marginBottom: "5px",
};