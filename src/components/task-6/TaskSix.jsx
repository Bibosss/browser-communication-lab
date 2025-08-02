import { useEffect, useState } from 'react';

const TaskSix = () => {
  const [nickname, setNickname] = useState('');
  const [room, setRoom] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isInRoom, setIsInRoom] = useState(false);
  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState('');
  const [users, setUsers] = useState([]);
  const [typingUser, setTypingUser] = useState('');

  useEffect(() => {
    const savedName = localStorage.getItem('nickName');
    const savedRoom = localStorage.getItem('roomName');

    if (savedName) {
      setNickname(savedName);
      setIsLoggedIn(true);
    }
    if (savedRoom) {
      setRoom(savedRoom);
    }
  }, []);

  const handleLogin = () => {
    if (nickname.trim()) {
      localStorage.setItem('nickName', nickname);
      setIsLoggedIn(true);
    }
  };

  const handleJoinRoom = () => {
    if (room.trim()) {
      const ws = new WebSocket('ws://localhost:3001');

      ws.onopen = () => {
        console.log('✅ Connected to server');
        ws.send(
          JSON.stringify({
            type: 'join',
            nickname,
            room,
          })
        );
      };

      ws.onmessage = event => {
        try {
          const message = JSON.parse(event.data);
          console.log('📩 Message from server:', message);
          if (message.type === 'message') {
            setMessages(prev => [
              ...prev,
              `${message.nickname}: ${message.text}`,
            ]);
          }
          if (message.type === 'joined') {
            setMessages(prev => [...prev, `✅ You joined ${message.room}`]);
          }
          if (message.type === 'userJoined') {
            setMessages(prev => [...prev, `👤 ${message.nickname} joined`]);
          }
          if (message.type === 'userLeft') {
            setMessages(prev => [...prev, `🚪 ${message.nickname} left`]);
          }
          if (message.type === 'userListUpdate') {
            setUsers(message.users);
          }
          if (message.type === 'typing') {
            setTypingUser(message.nickname);
            setTimeout(() => {
              setTypingUser('');
            }, 2000);
          }
        } catch {
          console.warn('❗ Received non-JSON message:', event.data);
        }
      };

      ws.onclose = () => {
        console.log('❌ Disconnected from server');
      };

      setSocket(ws);
      setIsInRoom(true);
    }
  };

  const handleSendMessage = () => {
    if (socket && messageText.trim()) {
      socket.send(JSON.stringify({ type: 'message', text: messageText }));
      setMessageText('');
    }
  };

  const handleTyping = () => {
    if (socket) {
      socket.send(JSON.stringify({ type: 'typing' }));
    }
  };

  const handleLeaveRoom = () => {
    if (socket) {
      socket.close();
      setIsInRoom(false);
      setMessages([]);
      setUsers([]);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="login-container">
        <h2>Enter in the chat</h2>
        <input
          type="text"
          placeholder="Enter your name"
          value={nickname}
          onChange={e => setNickname(e.target.value)}
        />
        <button onClick={handleLogin}>Come in</button>
      </div>
    );
  }

  if (!isInRoom) {
    return (
      <div className="room-container">
        <h2>Hello, {nickname} 👋</h2>
        <input
          type="text"
          placeholder="Name of the room"
          value={room}
          onChange={e => setRoom(e.target.value)}
        />
        <button onClick={handleJoinRoom}>Create / Join</button>
      </div>
    );
  }

  return (
    <div className="chat-wrapper">
      <div className="chat-container">
        <div className="chat-header">
          <h2>Room: {room}</h2>
          <button onClick={handleLeaveRoom} className="leave-btn">
            Leave room
          </button>
        </div>
        <div className="messages">
          {messages.map((m, i) => (
            <div key={i}>{m}</div>
          ))}
        </div>
        <div className="typing-indicator">
          {typingUser && <em>💬 {typingUser} is typing...</em>}
        </div>
        <div className="message-input">
          <input
            type="text"
            value={messageText}
            onChange={e => {
              setMessageText(e.target.value);
              handleTyping();
            }}
            placeholder="Type a message"
          />
          <button onClick={handleSendMessage}>Send</button>
        </div>
      </div>

      <div className="users-container">
        <h3>🟢 Online</h3>
        <ul>
          {users.map((user, i) => (
            <li key={i}>{user}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default TaskSix;
