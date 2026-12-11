import { useEffect, useRef, useState } from "react";
import { portfolioService } from "../services";
import { errorMessage } from "../services/api";
import { Link } from "react-router-dom";

export default function ProviderPortfolio() {
  const fileInputRef = useRef(null);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    title: "",
    description: "",
    category: "",
    image: null,
  };

  const [form, setForm] = useState(emptyForm);
  const [preview, setPreview] = useState("");

  const fetchPortfolio = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await portfolioService.getMyPortfolio();
      setItems(data?.portfolioItems || []);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPortfolio();
  }, []);

  useEffect(() => {
    if (!form.image) {
      setPreview("");
      return;
    }

    const objectUrl = URL.createObjectURL(form.image);
    setPreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [form.image]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    setForm((current) => ({
      ...current,
      [name]: name === "image" ? files?.[0] || null : value,
    }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setForm({
      title: item.title || "",
      description: item.description || "",
      category: item.category || "",
      image: null,
    });

    setSuccess("");
    setError("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!editingId && !form.image) {
      setError("Please select an image for your portfolio.");
      return;
    }

    if (form.image) {
      const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

      if (!allowedTypes.includes(form.image.type)) {
        setError("Only JPEG, PNG and WebP images are allowed.");
        return;
      }

      if (form.image.size > 5 * 1024 * 1024) {
        setError("Image size must not exceed 5MB.");
        return;
      }
    }

    try {
      setSaving(true);

      const payload = new FormData();

      payload.append("title", form.title.trim());
      payload.append("description", form.description.trim());
      payload.append("category", form.category.trim());

      if (form.image) {
        payload.append("image", form.image);
      }

      if (editingId) {
        await portfolioService.update(editingId, payload);
        setSuccess("Portfolio item updated successfully.");
      } else {
        await portfolioService.create(payload);
        setSuccess("Portfolio item uploaded successfully.");
      }

      resetForm();
      await fetchPortfolio();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (portfolioId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this portfolio item?",
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await portfolioService.delete(portfolioId);

      setItems((current) => current.filter((item) => item._id !== portfolioId));

      setSuccess("Portfolio item deleted successfully.");

      if (editingId === portfolioId) {
        resetForm();
      }
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-emerald-600">
          Provider dashboard
        </p>

        <h1 className="mt-2 text-3xl font-bold text-gray-900">My Portfolio</h1>

        <p className="mt-2 max-w-2xl text-gray-600">
          Showcase your previous work to help potential clients understand your
          skills and the quality of your services.
        </p>
      </div>

      {(error || success) && (
        <div
          className={`rounded-xl p-4 text-sm ${
            error ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"
          }`}
        >
          {error || success}
        </div>
      )}

      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900">
            {editingId ? "Edit portfolio item" : "Add to your portfolio"}
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Upload an image of work you have completed.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Portfolio title *
            </label>

            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              maxLength={100}
              placeholder="e.g. Custom Ankara Wedding Dress"
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Description
            </label>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              maxLength={1000}
              rows={4}
              placeholder="Tell clients a little about this project..."
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Category
            </label>

            <input
              name="category"
              value={form.category}
              onChange={handleChange}
              placeholder="e.g. Fashion Design"
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Portfolio image {!editingId && "*"}
            </label>

            <input
              ref={fileInputRef}
              type="file"
              name="image"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleChange}
              required={!editingId}
              className="block w-full rounded-xl border border-gray-300 p-3 text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-4 file:py-2 file:font-medium file:text-emerald-700"
            />

            <p className="mt-2 text-xs text-gray-500">
              JPEG, PNG or WebP. Maximum size: 5MB.
              {editingId && " Leave empty to keep the existing image."}
            </p>
          </div>

          {preview && (
            <div>
              <p className="mb-2 text-sm font-medium text-gray-700">
                Image preview
              </p>

              <img
                src={preview}
                alt="Portfolio preview"
                className="h-56 w-full rounded-xl object-cover sm:w-80"
              />
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update portfolio item"
                  : "Upload portfolio item"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-gray-300 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-50"
              >
                Cancel editing
              </button>
            )}
          </div>
        </form>
      </section>

      <section>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Your work</h2>

            <p className="mt-1 text-sm text-gray-500">
              {items.length} portfolio {items.length === 1 ? "item" : "items"}
            </p>
          </div>
        </div>

        {loading ? (
          <p className="py-10 text-center text-gray-500">
            Loading your portfolio...
          </p>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-6 py-16 text-center">
            <h3 className="text-lg font-semibold text-gray-800">
              Your portfolio is empty
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Upload pictures of your previous work to build trust with
              potential clients.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <article
                key={item._id}
                className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
              >
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-56 w-full object-cover"
                />

                <div className="space-y-3 p-5">
                  {item.category && (
                    <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                      {item.category}
                    </span>
                  )}

                  <h3 className="text-lg font-semibold text-gray-900">
                    {item.title}
                  </h3>

                  <p className="text-sm text-gray-600">
                    {item.description || "No description provided."}
                  </p>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(item)}
                      className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(item._id)}
                      className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
      <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">
              Next onboarding step
            </p>

            <h2 className="mt-2 text-xl font-bold text-gray-900">
              Verify your identity
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-6 text-gray-600">
              Your portfolio showcases your work. Now submit a valid identity
              document so the WhoSabi team can review your provider application.
            </p>
          </div>

          <Link
            to="/dashboard/verification"
            className="inline-flex shrink-0 items-center justify-center rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white transition hover:bg-emerald-700"
          >
            Continue to Verification →
          </Link>
        </div>
      </section>
    </div>
  );
}
