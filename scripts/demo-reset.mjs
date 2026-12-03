// npm run demo:reset [-- --keep-registry]: fresh epoch, starting balances, phones reload.
const keepRegistry = process.argv.includes("--keep-registry");
const r = await fetch(`http://localhost:${process.env.ENGINE_PORT ?? 4000}/api/admin/reset`, {
  method: "POST", headers: { "Content-Type": "application/json", ...(process.env.ADMIN_TOKEN ? { "x-admin-token": process.env.ADMIN_TOKEN } : {}) },
  body: JSON.stringify({ keepRegistry }),
});
console.log(r.status, await r.text());
