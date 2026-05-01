"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { API_URL } from "../../lib/api";
import { Button } from "../../components/Button";
import { Alert } from "../../components/Alert";
import { StatusBadge } from "../../components/StatusBadge";
import { EmptyState } from "../../components/EmptyState";
import { RecorderCard } from "../../components/RecorderCard";

type Recording = {
  id: number;
  title: string;
  mimeType: string;
  createdAt: string;
};

export default function DashboardPage() {
  const router = useRouter();
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadRecordings = async (isRefresh = false) => {
    setError("");
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/recordings`, {
        headers: { Authorization: `Bearer ${token}` },
        credentials: "include",
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data?.message || "Failed to load recordings");
      }

      setRecordings(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadRecordings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    router.push("/login");
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-bg-primary">
      {/* Header */}
      <header className="bg-white border-b border-border-primary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-text-primary">Audio Dashboard</h1>
              <p className="text-text-secondary mt-1">Manage your recordings and create new ones</p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="secondary"
                onClick={() => loadRecordings(true)}
                disabled={refreshing}
              >
                {refreshing ? "Refreshing..." : "Refresh"}
              </Button>
              <Button onClick={() => router.push("/record")}>
                New Recording
              </Button>
              <Button variant="secondary" onClick={logout}>
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error Alert */}
        {error && (
          <Alert type="error">
            {error}
          </Alert>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <RecorderCard>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-2">{recordings.length}</div>
              <div className="text-text-secondary">Total Recordings</div>
            </div>
          </RecorderCard>

          <RecorderCard>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-2">
                {loading ? "—" : new Date().toLocaleTimeString()}
              </div>
              <div className="text-text-secondary">Last Updated</div>
            </div>
          </RecorderCard>

          <RecorderCard>
            <div className="text-center">
              <StatusBadge
                status={recordings.length > 0 ? "success" : "info"}
              >
                {recordings.length > 0 ? "Ready to Review" : "Ready to Record"}
              </StatusBadge>
              <div className="text-text-secondary">Status</div>
            </div>
          </RecorderCard>
        </div>

        {/* Recordings Section */}
        <RecorderCard className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-text-primary">Your Recordings</h2>
            <Button variant="secondary" onClick={() => router.push("/record")}>
              Create New
            </Button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              <span className="ml-3 text-text-secondary">Loading recordings...</span>
            </div>
          ) : recordings.length === 0 ? (
            <EmptyState
              title="No recordings yet"
              description="Start by creating your first audio recording. Click the button above to begin."
              action={
                <Button onClick={() => router.push("/record")}>
                  Create First Recording
                </Button>
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border-primary">
                    <th className="text-left py-3 px-4 font-medium text-text-secondary">ID</th>
                    <th className="text-left py-3 px-4 font-medium text-text-secondary">Title</th>
                    <th className="text-left py-3 px-4 font-medium text-text-secondary">Type</th>
                    <th className="text-left py-3 px-4 font-medium text-text-secondary">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {recordings.map((recording) => (
                    <tr key={recording.id} className="border-b border-border-primary hover:bg-bg-secondary">
                      <td className="py-3 px-4 text-text-primary font-mono">#{recording.id}</td>
                      <td className="py-3 px-4 text-text-primary font-medium">{recording.title}</td>
                      <td className="py-3 px-4">
                        <StatusBadge status="info" size="sm">
                          {recording.mimeType}
                        </StatusBadge>
                      </td>
                      <td className="py-3 px-4 text-text-secondary">
                        {formatDate(recording.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </RecorderCard>
      </div>
    </div>
  );
}