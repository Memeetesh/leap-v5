// Local stand-in for the judge gateway: every submission passes. Lets the real site run its
// Accepted flow (points, level-up, badges, share card) for the reel without touching the AWS judges.
import http from 'node:http';
http.createServer((req, res) => {
  if (req.url === '/gw/health') return res.end('{"ok":true}');
  let body = '';
  req.on('data', (c) => (body += c));
  req.on('end', () => {
    const results = Array.from({ length: +(process.env.N || 10) }, (_, i) => ({ verdict: 'AC', time_ms: 38 + ((i * 7) % 23), stdout: '' }));
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify({ total: +(process.env.N || 10), results }));
  });
}).listen(8799, '127.0.0.1', () => console.log('mock judge on :8799'));
