import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { verificationService } from "../services";
import { errorMessage } from "../services/api";

const documentTypes = [
  { value: "nin", label: "National Identification Number (NIN)" },
  { value: "international_passport", label: "International Passport" },
  { value: "drivers_license", label: "Driver's License" },
  { value: "voters_card", label: "Voter's Card" },
];

const statusStyles = {
  pending: "bg-yellow-100 text-yellow-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
};

export default function ProviderVerification() {
  const [verification, setVerification] = useState(null);
  const [documentType, setDocumentType] = useState("nin");
  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchStatus = async () => {
    try {
      setError("");
      const data = await verificationService.getMyStatus();
      setVerification(data?.verification || { status: "not_submitted" });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    setError("");
    setSuccess("");

    if (!file) {
      setDocument(null);
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "application/pdf",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please upload a JPEG, PNG, WebP or PDF document.");
      event.target.value = "";
      setDocument(null);
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Your document must not exceed 10MB.");
      event.target.value = "";
      setDocument(null);
      return;
    }

    setDocument(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!document) {
      setError("Please select your identity document.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const formData = new FormData();
      formData.append("documentType", documentType);
      formData.append("document", document);

      const data = await verificationService.submit(formData);

      setVerification(data?.verification || { status: "pending" });
      setDocument(null);
      event.target.reset();

      setSuccess(
        data?.message || "Your identity document was submitted successfully."
      );
    } catch (err) {
      setError(errorMessage(err));

      // If the backend says a verification is already pending or approved,
      // refresh the displayed status.
      if (err.response?.status === 409) {
        fetchStatus();
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <p className="text-gray-500">Loading verification status...</p>
      </div>
    );
  }

  const status = verification?.status || "not_submitted";
  const canSubmit = status === "not_submitted" || status === "rejected";

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link
        to="/dashboard/portfolio"
        className="mb-6 inline-flex text-sm font-medium text-adire-700 hover:underline"
      >
        ← Back to portfolio
      </Link>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-adire-700">
          Provider onboarding
        </p>

        <h1 className="mt-2 text-2xl font-bold text-gray-900">
          Identity verification
        </h1>

        <p className="mt-2 text-sm leading-6 text-gray-600">
          Submit a valid identity document so our admin team can verify your
          identity. Your document will be stored privately and will not appear
          in your public portfolio.
        </p>

        {error && (
          <div className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mt-6 rounded-xl bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        <div className="mt-6 rounded-xl border border-gray-200 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-semibold text-gray-900">
              Verification status
            </h2>

            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                statusStyles[status] || "bg-gray-100 text-gray-700"
              }`}
            >
              {status === "not_submitted"
                ? "Not submitted"
                : status}
            </span>
          </div>

          {status === "pending" && (
            <p className="mt-3 text-sm leading-6 text-gray-600">
              Your identity document has been submitted. Please wait while
              our admin team reviews it.
            </p>
          )}

          {status === "approved" && (
            <p className="mt-3 text-sm leading-6 text-green-700">
              Your identity has been verified. You can proceed with the next
              stage of your provider onboarding.
            </p>
          )}

          {status === "rejected" && (
            <div className="mt-3">
              <p className="text-sm leading-6 text-red-700">
                Your previous verification submission was rejected.
              </p>

              {verification?.rejectionReason && (
                <p className="mt-2 text-sm text-gray-700">
                  <strong>Reason:</strong> {verification.rejectionReason}
                </p>
              )}

              <p className="mt-2 text-sm text-gray-600">
                Please review the reason and submit a valid document again.
              </p>
            </div>
          )}

          {verification?.submittedAt && (
            <p className="mt-3 text-xs text-gray-500">
              Submitted:{" "}
              {new Date(verification.submittedAt).toLocaleString()}
            </p>
          )}

          {verification?.reviewedAt && (
            <p className="mt-1 text-xs text-gray-500">
              Reviewed:{" "}
              {new Date(verification.reviewedAt).toLocaleString()}
            </p>
          )}
        </div>

        {canSubmit && (
          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <div>
              <label
                htmlFor="documentType"
                className="mb-2 block text-sm font-medium text-gray-800"
              >
                Identification document type
              </label>

              <select
                id="documentType"
                value={documentType}
                onChange={(event) => setDocumentType(event.target.value)}
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-adire-700 focus:ring-2 focus:ring-adire-100"
                required
              >
                {documentTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="document"
                className="mb-2 block text-sm font-medium text-gray-800"
              >
                Upload identity document
              </label>

              <input
                id="document"
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
                onChange={handleFileChange}
                required
                className="block w-full rounded-xl border border-gray-300 p-3 text-sm text-gray-700 file:mr-4 file:rounded-lg file:border-0 file:bg-adire-100 file:px-4 file:py-2 file:font-medium file:text-adire-800"
              />

              <p className="mt-2 text-xs text-gray-500">
                Accepted formats: JPEG, PNG, WebP and PDF. Maximum file size:
                10MB.
              </p>

              {document && (
                <p className="mt-2 text-sm text-gray-700">
                  Selected file: <strong>{document.name}</strong>
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-adire-700 px-6 py-3 font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? "Submitting document..."
                : status === "rejected"
                  ? "Resubmit for verification"
                  : "Submit for verification"}
            </button>
          </form>
        )}

        {status === "approved" && (
          <Link
            to="/dashboard"
            className="mt-6 inline-flex rounded-xl bg-adire-700 px-6 py-3 font-semibold text-white hover:opacity-90"
          >
            Return to dashboard
          </Link>
        )}
      </div>
    </div>
  );
}
