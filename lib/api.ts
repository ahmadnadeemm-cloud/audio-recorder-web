const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3002/api";

export { API_URL };

export async function postJSON(path: string, body: any) {
  const url = `${API_URL}${path}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message || "Request failed");
  return data;
}