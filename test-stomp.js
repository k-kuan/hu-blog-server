const WebSocket = require('ws');

const WS_URL = process.argv[2] || 'ws://localhost:3000/ws';

console.log(`连接 ${WS_URL} ...`);
const ws = new WebSocket(WS_URL);

ws.on('open', () => {
  console.log('✅ 已连接\n');

  // 发送 CONNECT 帧
  const frame = 'CONNECT\naccept-version:1.2\n\n\0';
  console.log('>>> CONNECT (发送)');
  ws.send(frame);

  // 发完 CONNECT 后等 1 秒再测试 SUBSCRIBE + SEND
  setTimeout(() => {
    // 订阅 /topic/test
    console.log('\n>>> SUBSCRIBE /topic/test');
    ws.send('SUBSCRIBE\nid:sub-1\ndestination:/topic/test\n\n\0');

    // 再等 500ms 发消息
    setTimeout(() => {
      console.log('>>> SEND /topic/test (hello)');
      ws.send("SEND\ndestination:/topic/test\ncontent-type:text/plain\n\nHello STOMP!\0");

      // 再过 1 秒断开
      setTimeout(() => {
        console.log('\n>>> DISCONNECT');
        ws.send('DISCONNECT\nreceipt:bye\n\n\0');
        setTimeout(() => ws.close(), 500);
      }, 1000);
    }, 500);
  }, 1000);
});

ws.on('message', (data) => {
  const text = data.toString();
  // 去掉 NULL 字符方便阅读
  const clean = text.replace(/\0/g, '␀');
  console.log(`<<< ${clean}`);
});

ws.on('close', (code) => {
  console.log(`\n连接关闭 (code=${code})`);
  process.exit(0);
});

ws.on('error', (err) => {
  console.error(`❌ 错误: ${err.message}`);
  process.exit(1);
});
