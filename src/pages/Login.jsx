import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthShell from "./AuthShell";
import { Alert, Field, SubmitButton } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { providerService } from "../services";
import { errorMessage } from "../services/api";
import { isEmail } from "../utils/helpers";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();

    const errs = {};

    if (!isEmail(form.email)) {
      errs.email = "Enter a valid email address.";
    }

    if (!form.password) {
      errs.password = "Enter your password.";
    }

    setErrors(errs);

    if (Object.keys(errs).length) return;

    setLoading(true);
    setApiError("");

    try {
      const loggedInUser = await login(form);

      let destination = "/dashboard";

      if (loggedInUser?.role === "admin") {
        destination = "/admin";
      } else if (location.state?.from) {
        destination = location.state.from;
      } else {
        const accountType = localStorage.getItem(
          "whosabi_account_type"
        );

        if (accountType === "provider") {
          try {
            await providerService.getProfile();
            destination = "/dashboard";
          } catch (err) {
            if (err.response?.status === 404) {
              destination = "/dashboard/profile";
            } else {
              throw err;
            }
          }
        }
      }

      navigate(destination, { replace: true });
    } catch (err) {
      setApiError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to manage your account."
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Alert>{apiError}</Alert>

        <Field
          label="Email"
          type="email"
          autoComplete="email"
          value={form.email}
          error={errors.email}
          onChange={(e) =>
            setForm({ ...form, email: e.target.value })
          }
        />

        <Field
          label="Password"
          type="password"
          autoComplete="current-password"
          value={form.password}
          error={errors.password}
          onChange={(e) =>
            setForm({ ...form, password: e.target.value })
          }
        />

        <SubmitButton loading={loading}>
          Log in
        </SubmitButton>
      </form>

      <p className="mt-5 text-center text-sm text-ink/60">
        New here?{" "}
        <Link
          className="font-semibold text-adire-700"
          to="/register"
        >
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
