const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '127.0.0.1';
const PUBLIC_DIR = path.resolve(__dirname);

const MIME_TYPES = {
  '.html': 'text/html; charset=UTF-8',
  '.css': 'text/css; charset=UTF-8',
  '.js': 'application/javascript; charset=UTF-8',
  '.mjs': 'application/javascript; charset=UTF-8',
  '.json': 'application/json; charset=UTF-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.txt': 'text/plain; charset=UTF-8',
  '.xml': 'application/xml; charset=UTF-8',
  '.webmanifest': 'application/manifest+json; charset=UTF-8'
};

function isInsidePublicDir(targetPath) {
  const relative = path.relative(PUBLIC_DIR, targetPath);
  return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative));
}

function sendError(res, statusCode, message) {
  res.writeHead(statusCode, {
    'Content-Type': 'text/plain; charset=UTF-8',
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(message);
}

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, {
      'Content-Type': 'text/plain; charset=UTF-8',
      Allow: 'GET, HEAD',
      'X-Content-Type-Options': 'nosniff'
    });
    res.end('405 Method Not Allowed');
    return;
  }

  let rawPath;
  try {
    const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    rawPath = decodeURIComponent(parsedUrl.pathname);
  } catch {
    sendError(res, 400, '400 Bad Request');
    return;
  }

  if (rawPath === '/favicon.ico') {
    rawPath = '/assets/favicon.svg';
  } else if (rawPath === '/') {
    rawPath = '/index.html';
  }

  const normalizedPath = path.normalize(rawPath).replace(/^[/\\]+/, '');
  let filePath = path.resolve(PUBLIC_DIR, normalizedPath);

  if (!isInsidePublicDir(filePath)) {
    sendError(res, 403, '403 Forbidden');
    return;
  }

  fs.stat(filePath, (statErr, stats) => {
    if (statErr) {
      if (statErr.code === 'ENOENT' || statErr.code === 'ENOTDIR') {
        sendError(res, 404, '404 Not Found');
      } else {
        sendError(res, 500, '500 Internal Server Error');
      }
      return;
    }

    if (stats.isDirectory()) {
      filePath = path.join(filePath, 'index.html');
      if (!isInsidePublicDir(filePath)) {
        sendError(res, 403, '403 Forbidden');
        return;
      }
    }

    fs.stat(filePath, (fileStatErr, fileStats) => {
      if (fileStatErr || !fileStats.isFile()) {
        sendError(res, 404, '404 Not Found');
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';

      const noCacheExts = new Set(['.html', '.css', '.js', '.mjs', '.json']);
      const headers = {
        'Content-Type': contentType,
        'Content-Length': fileStats.size,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': noCacheExts.has(ext) ? 'no-cache, must-revalidate' : 'public, max-age=3600'
      };

      res.writeHead(200, headers);
      if (req.method === 'HEAD') {
        res.end();
        return;
      }

      const stream = fs.createReadStream(filePath);
      stream.on('error', () => {
        if (!res.headersSent) {
          sendError(res, 500, '500 Error reading file');
        } else {
          res.destroy();
        }
      });
      stream.pipe(res);
    });
  });
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Stop the existing process or run with PORT=3001 node server.js`);
  } else {
    console.error('Server error:', err.message);
  }
  process.exit(1);
});

server.listen(PORT, HOST, () => {
  console.log(`Server running at http://localhost:${PORT}/`);
});
