import { Menu, Plus, MessageSquare, LogOut } from 'lucide-react';

export default function Sidebar({
  chats,
  activeChatId,
  collapsed,
  onToggleCollapse,
  onNewChat,
  onSelectChat,
  user,
  onLogout,
}) {
  const firstName = user?.fullName?.firstName || 'User';
  const initial = firstName.charAt(0).toUpperCase();

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-top">
        <button
          className="icon-btn"
          onClick={onToggleCollapse}
          title={collapsed ? 'Expand menu' : 'Collapse menu'}
          type="button"
        >
          <Menu size={20} />
        </button>
      </div>

      <button className="new-chat-btn" onClick={onNewChat} type="button" title="New chat">
        <Plus size={18} />
        {!collapsed && <span>New chat</span>}
      </button>

      {!collapsed && (
        <>
          <div className="sidebar-section-title">Recent</div>
          <div className="chat-list">
            {chats.length === 0 ? (
              <div style={{ padding: '8px 12px', fontSize: 13, color: 'var(--text-muted)' }}>
                No chats yet
              </div>
            ) : (
              chats.map((chat) => (
                <button
                  key={chat._id}
                  type="button"
                  className={`chat-item ${chat._id === activeChatId ? 'active' : ''}`}
                  onClick={() => onSelectChat(chat._id)}
                >
                  <MessageSquare size={16} style={{ minWidth: 16 }} />
                  <span className="chat-item-title">{chat.title}</span>
                </button>
              ))
            )}
          </div>
        </>
      )}

      <div className="sidebar-footer">
        <div className="user-pill" title={user?.email || firstName}>
          <div className="avatar">{initial}</div>
          {!collapsed && (
            <span className="user-name">
              {firstName} {user?.fullName?.lastName || ''}
            </span>
          )}
        </div>
        {!collapsed && (
          <button className="icon-btn" onClick={onLogout} title="Sign out" type="button">
            <LogOut size={18} />
          </button>
        )}
      </div>
    </aside>
  );
}
