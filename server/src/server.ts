import app from './app';

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`[SERVER] Express Server running on http://localhost:${PORT}`);
  console.log(`[SERVER] Health Check: http://localhost:${PORT}/api/health`);
});
