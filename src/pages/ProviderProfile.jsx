import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Alert, Field, Spinner, SubmitButton } from "../components/ui";
import useAsync from "../hooks/useAsync";
import { providerService } from "../services";
import { errorMessage } from "../services/api";
import { CATEGORIES } from "../utils/helpers";

const EMPTY = {
  businessName: "",
  providerCategory: "",
  bio: "",
  state: "",
  city: "",
  experience: "",
  skills: "",
  category: "",
};

export default function ProviderProfile() {
  const navigate = useNavigate();

  const { data, loading, status } = useAsync(
    () => providerService.getProfile(),
    [],
  );

  // The backend returns { data: { provider } }.
  const provider = data?.provider;

  const exists = !!provider && status === 200;

  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (provider) {
      setForm({
        businessName: provider.businessName || "",
        providerCategory: provider.providerCategory || "",
        bio: provider.bio || "",
        state: provider.location?.state || "",
        city: provider.location?.city || "",
        experience: provider.experience ?? "",
        skills: provider.skills?.join(", ") || "",
        category: provider.categories?.[0] || "",
      });
    }
  }, [provider]);

  const set = (key) => (e) => {
    setForm((prev) => ({
      ...prev,
      [key]: e.target.value,
    }));
  };

  const submit = async (e) => {
    e.preventDefault();

    const errs = {};

    if (!form.businessName.trim()) {
      errs.businessName = "Enter your business or trading name.";
    }

    if (!form.providerCategory) {
      errs.providerCategory = "Choose the type of service you offer.";
    }

    if (!form.bio.trim()) {
      errs.bio = "Tell clients about your services.";
    }

    if (!form.state.trim()) {
      errs.state = "Enter your state.";
    }

    if (!form.city.trim()) {
      errs.city = "Enter your city.";
    }

    if (form.experience === "" || Number(form.experience) < 0) {
      errs.experience = "Enter your years of experience.";
    }

    if (!form.category) {
      errs.category = "Choose your main service category.";
    }

    setErrors(errs);

    if (Object.keys(errs).length) return;

    const payload = {
      businessName: form.businessName.trim(),
      providerCategory: form.providerCategory,
      bio: form.bio.trim(),
      location: {
        country: "Nigeria",
        state: form.state.trim(),
        city: form.city.trim(),
      },
      experience: Number(form.experience),
      skills: form.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
      categories: [form.category],
    };

    setSaving(true);
    setApiError("");
    setSaved(false);

    try {
      if (exists) {
        await providerService.updateProfile(payload);
      } else {
        await providerService.createProfile(payload);
      }

      setSaved(true);

      if (!exists) {
        navigate("/dashboard/portfolio", { replace: true });
      }
    } catch (err) {
      setApiError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner className="h-7 w-7 text-adire-700" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <Link to="/dashboard" className="text-sm font-medium text-adire-700">
        Back to dashboard
      </Link>

      <h1 className="mt-2 text-3xl font-extrabold">
        {exists ? "Edit your profile" : "Create your provider profile"}
      </h1>

      <p className="mt-2 text-sm text-ink/60">
        Tell clients what you do, where you work, and what makes your services
        worth choosing.
      </p>

      <form onSubmit={submit} noValidate className="card mt-6 space-y-4 p-6">
        <Alert>{apiError}</Alert>
        <Alert tone="ok">{saved && "Profile saved successfully."}</Alert>

        <Field
          label="Business or trading name"
          value={form.businessName}
          error={errors.businessName}
          onChange={set("businessName")}
        />

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">
            What type of provider are you?
          </span>

          <select
            className="input"
            value={form.providerCategory}
            onChange={set("providerCategory")}
          >
            <option value="">Choose provider type</option>
            <option value="artisan">Artisan</option>
            <option value="digital_freelancer">Digital freelancer</option>
          </select>

          {errors.providerCategory && (
            <span className="mt-1 block text-xs text-red-600">
              {errors.providerCategory}
            </span>
          )}
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">
            Main service category
          </span>

          <select
            className="input"
            value={form.category}
            onChange={set("category")}
          >
            <option value="">Choose a category</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          {errors.category && (
            <span className="mt-1 block text-xs text-red-600">
              {errors.category}
            </span>
          )}
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">
            About your services
          </span>

          <textarea
            rows={4}
            className="input"
            value={form.bio}
            onChange={set("bio")}
            placeholder="Describe what you do and why clients should choose you."
          />

          {errors.bio && (
            <span className="mt-1 block text-xs text-red-600">
              {errors.bio}
            </span>
          )}
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="State"
            value={form.state}
            error={errors.state}
            onChange={set("state")}
          />

          <Field
            label="City"
            value={form.city}
            error={errors.city}
            onChange={set("city")}
          />
        </div>

        <Field
          label="Years of experience"
          type="number"
          value={form.experience}
          error={errors.experience}
          onChange={set("experience")}
        />

        <Field
          label="Skills"
          value={form.skills}
          onChange={set("skills")}
          placeholder="Tailoring, alterations, fashion design"
        />

        <p className="text-xs text-ink/50">Separate your skills with commas.</p>

        <SubmitButton loading={saving}>
          {exists ? "Save changes" : "Create provider profile"}
        </SubmitButton>
      </form>
      {exists && (
        <Link
          to="/dashboard/portfolio"
          className="mt-5 inline-flex rounded-xl bg-adire-700 px-6 py-3 font-semibold text-white hover:opacity-90"
        >
          Continue to My Portfolio
        </Link>
      )}
    </div>
  );
}
