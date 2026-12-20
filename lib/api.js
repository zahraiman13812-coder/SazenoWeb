export async function send(action, data, id) {
  const response = await fetch("/api", {
    method: "POST",
    headers: {
      "X-Sazeno": "1",
      "Content-Type": action === "upload" ? data.type : "application/json",
    },
    body: action === "upload" ? data : JSON.stringify({ action, data, id }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw Error(result.error || "درخواست انجام نشد.");
  return result;
}
