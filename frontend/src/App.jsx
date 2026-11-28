import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import AuthView from './components/AuthView';
import Sidebar from './components/Sidebar';
import ChatArea from './components/ChatArea';

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const socketRef = useRef(null);
  const activeChatRef = useRef(activeChatId);
  activeChatRef.current = activeChatId;

  // Check if user already has a valid token cookie
  useEffect(() => {
    fetch('/api/auth/me', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) setUser(data.user);
      })
      .catch(() => {})
      .finally(() => setCheckingAuth(false));
  }, []);

  // Load chats & connect Socket.IO once authenticated
  useEffect(() => {
    if (!user) return;

    fetch('/api/chat', { credentials: 'include' })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data?.chats)) {
          setChats(data.chats);
        }
      })
      .catch(() => {});

    const socket = io('/', { withCredentials: true });
    socketRef.current = socket;

    socket.on('connect_error', (err) => {
      setError(`Socket connection error: ${err.message}`);
    });

    socket.on('ai-response', (payload) => {
      setIsGenerating(false);
      if (payload.chat === activeChatRef.current) {
        setMessages((prev) => [...prev, { role: 'model', content: payload.content }]);
      }
    });

    socket.on('ai-error', (payload) => {
      setIsGenerating(false);
      setError(payload?.message || 'Failed to generate response');
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [user]);

  const handleSelectChat = async (chatId) => {
    setError('');
    setActiveChatId(chatId);
    try {
      const res = await fetch(`/api/chat/${chatId}/messages`, { credentials: 'include' });
      const data = await res.json();
      setMessages(Array.isArray(data?.messages) ? data.messages : []);
    } catch {
      setError('Failed to load chat messages');
    }
  };

  const handleNewChat = () => {
    setError('');
    setActiveChatId(null);
    setMessages([]);
  };

  const handleSendMessage = async (content) => {
    setError('');
    let chatId = activeChatId;

    // Create a new chat automatically if starting from empty state
    if (!chatId) {
      try {
        const title = content.length > 36 ? `${content.slice(0, 36)}...` : content;
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ title }),
        });
        const data = await res.json();
        if (!res.ok || !data?.chat?._id) {
          throw new Error(data?.message || 'Could not create chat');
        }
        chatId = data.chat._id;
        setChats((prev) => [data.chat, ...prev]);
        setActiveChatId(chatId);
        activeChatRef.current = chatId;
      } catch (err) {
        setError(err.message);
        return;
      }
    }

    setMessages((prev) => [...prev, { role: 'user', content }]);
    setIsGenerating(true);

    socketRef.current?.emit('ai-message', {
      chat: chatId,
      content,
    });
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    setUser(null);
    setChats([]);
    setActiveChatId(null);
    setMessages([]);
  };

  if (checkingAuth) {
    return (
      <div className="auth-page">
        <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <AuthView onAuthSuccess={(u) => setUser(u)} />;
  }

  return (
    <div className="app-shell">
      <Sidebar
        chats={chats}
        activeChatId={activeChatId}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
        user={user}
        onLogout={handleLogout}
      />
      <ChatArea
        user={user}
        messages={messages}
        isGenerating={isGenerating}
        error={error}
        onSendMessage={handleSendMessage}
        onOpenSidebarMobile={() => setSidebarCollapsed((c) => !c)}
      />
    </div>
  );
}
