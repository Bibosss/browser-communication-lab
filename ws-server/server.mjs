// server.mjs
import { WebSocketServer } from 'ws';

const wss = new WebSocketServer({ port: 3001 });
const rooms = {};

wss.on('connection', ws => {
  console.log('🔌 New client connected');

  ws.on('message', data => {
    let msg;
    try {
      msg = JSON.parse(data);
    } catch {
      console.error('❌ Invalid JSON:', data);
      return;
    }

    if (msg.type === 'join') {
      handleJoin(ws, msg.nickname, msg.room);
    } else if (msg.type === 'message') {
      handleMessage(ws, msg.text);
    } else if (msg.type === 'typing') {
      handleTyping(ws);
    }
  });

  ws.on('close', () => {
    handleDisconnect(ws);
  });
});

function handleTyping(ws) {
  if (!ws.roomName) return;
  broadcastToRoom(
    ws.roomName,
    {
      type: 'typing',
      nickname: ws.nickname,
    },
    ws
  );
}

function handleJoin(ws, nickname, roomName) {
  if (!rooms[roomName]) {
    rooms[roomName] = [];
  }

  if (!rooms[roomName].some(u => u.ws === ws)) {
    rooms[roomName].push({ ws, nickname });
  }

  ws.roomName = roomName;
  ws.nickname = nickname;

  console.log(`👤 ${nickname} joined room: ${roomName}`);

  ws.send(
    JSON.stringify({
      type: 'joined',
      room: roomName,
      nickname,
    })
  );

  broadcastUserList(roomName);

  broadcastToRoom(
    roomName,
    {
      type: 'userJoined',
      nickname,
    },
    ws
  );
}

function handleMessage(ws, text) {
  if (!ws.roomName) return;
  const messageData = {
    type: 'message',
    nickname: ws.nickname,
    text,
  };
  broadcastToRoom(ws.roomName, messageData);
}

function broadcastUserList(roomName) {
  const userList = rooms[roomName]?.map(u => u.nickname) || [];
  broadcastToRoom(roomName, {
    type: 'userListUpdate',
    users: userList,
  });
}

function broadcastToRoom(roomName, message, excludeWs = null) {
  if (!rooms[roomName]) return;

  rooms[roomName].forEach(({ ws }) => {
    if (ws.readyState === ws.OPEN && ws !== excludeWs) {
      ws.send(JSON.stringify(message));
    }
  });
}

function handleDisconnect(ws) {
  const { roomName, nickname } = ws;
  if (!roomName || !rooms[roomName]) return;

  rooms[roomName] = rooms[roomName].filter(u => u.ws !== ws);

  if (rooms[roomName].length === 0) {
    delete rooms[roomName];
  } else {
    broadcastUserList(roomName);

    broadcastToRoom(roomName, {
      type: 'userLeft',
      nickname,
    });
  }

  console.log(`❌ ${nickname || 'Unknown'} disconnected`);
}

console.log('🚀 WebSocket server running on ws://localhost:3001');
