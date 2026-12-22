const SERVER_URL = "http://localhost:5000";

export async function getServerMessage() {
  const response = await fetch(SERVER_URL);

  if (!response.ok) {
    throw new Error("Server request failed");
  }

  return response.json();
}
