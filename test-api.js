const http = require('http');

const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjMsInVzZXJuYW1lIjoidGVzdHVzZXIiLCJlbWFpbCI6InRlc3RAZXhhbXBsZS5jb20iLCJpYXQiOjE3Nzk0MjE2OTksImV4cCI6MTc4MDAyNjQ5OX0.l2efnl3-YbIyQNmIJBwpnLk1m7rXj7J8EJjEvHjZp3g';

const postData = JSON.stringify({
  content: 'test'
});

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/v1/ai/chat/stream',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + token,
    'Content-Length': Buffer.byteLength(postData)
  }
};

const req = http.request(options, (res) => {
  console.log('Status:', res.statusCode);
  res.on('data', (chunk) => {
    console.log('Received:', chunk.toString().substring(0, 100));
  });
  res.on('end', () => {
    console.log('End');
  });
});

req.on('error', (e) => console.error('Error:', e.message));
req.write(postData);
req.end();