// Vercel derives this header from the visitor's IP. Never cache across visitors.
module.exports = function currency(req, res) {
  const country = req.headers["x-vercel-ip-country"];
  const international = /^[A-Z]{2}$/.test(country) && !["IN", "XX"].includes(country);
  res.writeHead(200, {
    "Content-Type": "application/json",
    "Cache-Control": "private, no-store",
  });
  res.end(JSON.stringify({ currency: international ? "USD" : "INR" }));
};
