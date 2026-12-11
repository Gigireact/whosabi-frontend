import { Link } from "react-router-dom";
import { Alert, Spinner } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import useAsync from "../hooks/useAsync";
import { providerService } from "../services";

function ProviderPanel() {
  const {
    data: profile,
    loading,
    error,
    status,
  } = useAsync(() => providerService.getProfile(), []);
  if (loading) return <Spinner className="h-6 w-6 text-adire-700" />;
  if (status === 404 || (!profile && !error))
    return (
      <div className="card p-6">
        <h2 className="text-xl font-bold">Set up your provider profile</h2>
        <p className="mt-1 text-sm text-ink/60">
          Clients can only find you once your profile exists.
        </p>
        <Link to="/dashboard/profile" className="btn btn-accent mt-5">
          Create profile
        </Link>
      </div>
    );
  if (error) return <Alert>{error}</Alert>;
  return (
    <div className="card p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">
            {profile.businessName || "Your profile"}
          </h2>
          <p className="text-sm text-ink/60">
            {[profile.category, profile.city, profile.state]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <Link to="/dashboard/profile" className="btn btn-primary">
          Edit profile
        </Link>
      </div>
      {profile.bio && (
        <p className="mt-4 max-w-prose text-sm text-ink/75">{profile.bio}</p>
      )}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const isProvider = user?.role === "provider";
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-extrabold">
        Hello{user?.firstName ? `, ${user.firstName}` : ""}
      </h1>
      <p className="mt-1 text-ink/60">
        {isProvider
          ? "Manage how clients see you."
          : "Find someone who sabi what you need."}
      </p>
      <div className="mt-8 space-y-6">
        {isProvider ? (
          <ProviderPanel />
        ) : (
          <div className="card p-6">
            <h2 className="text-xl font-bold">Looking for help?</h2>
            <p className="mt-1 text-sm text-ink/60">
              Search providers by trade and location.
            </p>
            <Link to="/services" className="btn btn-primary mt-5">
              Find services
            </Link>
          </div>
        )}
        <div className="card p-6">
          <h2 className="text-lg font-bold">Account</h2>
          <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-ink/50">Name</dt>
              <dd className="font-medium">{user?.firstName || "—"}</dd>
            </div>
            <div>
              <dt className="text-ink/50">Email</dt>
              <dd className="font-medium">{user?.email || "—"}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
