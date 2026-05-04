const test = async () => {
  const res = await fetch("http://localhost:3000/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: "Say hello" })
  });
  const data = await res.json();
  console.log("Response:", data);
};
test();
