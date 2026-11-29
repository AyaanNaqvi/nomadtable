import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  CURRENT_USER,
  CONVERSATIONS,
  NOTIFICATIONS,
  EVENTS,
  MY_PAST_EVENTS,
  TRAVELERS,
} from '../data/mockData';

// Pick the map position (in %) that is farthest from every existing pin,
// so a newly created event is never hidden underneath another one.
function findFreeSpot(existing) {
  let best = { x: 50, y: 50 };
  let bestDist = -1;
  for (let i = 0; i < 60; i++) {
    const x = 12 + Math.random() * 76;
    const y = 18 + Math.random() * 62;
    const nearest = Math.min(...existing.map((p) => Math.hypot(p.x - x, p.y - y)));
    if (nearest > bestDist) {
      bestDist = nearest;
      best = { x, y };
    }
  }
  return best;
}

const CATEGORY_STYLE = {
  nightlife: { icon: 'wine-outline', color: '#8B5CF6' },
  food: { icon: 'restaurant-outline', color: '#F5A623' },
  outdoors: { icon: 'bicycle-outline', color: '#2FB380' },
  culture: { icon: 'color-palette-outline', color: '#3B82F6' },
};

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [joinedEventIds, setJoinedEventIds] = useState([]);
  const [notInterestedIds, setNotInterestedIds] = useState([]);
  const [savedEventIds, setSavedEventIds] = useState([]);
  const [notifications, setNotifications] = useState(NOTIFICATIONS);
  const [conversations, setConversations] = useState(CONVERSATIONS);
  const [createdEvents, setCreatedEvents] = useState(MY_PAST_EVENTS);
  const events = useMemo(() => [...EVENTS, ...createdEvents], [createdEvents]);
  const myEvents = useMemo(() => events.filter((e) => e.mine), [events]);

  const unreadChatCount = conversations.reduce((sum, c) => sum + c.unread, 0);
  const unreadNotifCount = notifications.filter((n) => !n.read).length;

  // Every event you join or host gets a group chat (created once, newest first).
  const addEventChat = (ev, role) => {
    const chatId = `chat-${ev.id}`;
    const existing = conversations.find((c) => c.id === chatId);
    if (existing) return existing;
    const words = ev.title.replace(/[^\p{L}\p{N}\s]/gu, '').split(/\s+/).filter(Boolean);
    const initials = words.slice(0, 2).map((w) => w[0].toUpperCase()).join('');
    const welcome =
      role === 'host'
        ? `You created ${ev.title}. Travelers who join will show up in this chat.`
        : `Welcome to ${ev.title}! ${ev.host.name} is hosting — say hi to the group 👋`;

    // Sample messages from other attendees (mock data until there's a real backend)
    const lines = [
      'So excited for this, anyone else here solo? 🙋',
      "Just booked! What's the best way to get there?",
      'See you all there 🙌',
    ];
    const others = ev.attendees
      .filter((i) => i !== CURRENT_USER.initials)
      .map((i) => TRAVELERS.find((t) => t.initials === i)?.name)
      .filter(Boolean)
      .slice(0, 3);
    const messages = [
      { id: 'm1', fromMe: false, sender: role === 'host' ? undefined : ev.host.name, text: welcome },
      ...others.map((name, i) => ({ id: `m${i + 2}`, fromMe: false, sender: name, text: lines[i] })),
    ];
    const last = messages[messages.length - 1];
    const preview = last.sender && messages.length > 1 ? `${last.sender}: ${last.text}` : last.text;
    const chat = {
      id: chatId,
      name: ev.title,
      initials,
      color: ev.color,
      lastMessage: preview,
      messages,
      time: 'now',
      unread: 1,
      group: true,
      eventId: ev.id,
    };
    setConversations((prev) => (prev.some((c) => c.id === chatId) ? prev : [chat, ...prev]));
    return chat;
  };

  const actions = {
    joinEvent: (id) => {
      setJoinedEventIds((prev) => [...new Set([...prev, id])]);
      const ev = events.find((e) => e.id === id);
      return ev ? addEventChat(ev, 'join') : null;
    },
    toggleSaveEvent: (id) =>
      setSavedEventIds((prev) =>
        prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      ),
    createEvent: ({ title, category, description, schedule, price }) => {
      const style = CATEGORY_STYLE[category] ?? CATEGORY_STYLE.nightlife;
      const id = `u${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const event = {
        id,
        category,
        icon: style.icon,
        color: style.color,
        title,
        host: { name: CURRENT_USER.name, initials: CURRENT_USER.initials, color: CURRENT_USER.color },
        description: description || 'Come hang out and meet other travelers!',
        schedule: schedule || 'Today',
        price: price || 'Free',
        attendeesCount: 1,
        attendees: [CURRENT_USER.initials],
        sponsored: false,
        mine: true,
        status: 'upcoming',
        ...findFreeSpot(events.filter((e) => e.status !== 'past')),
      };
      setCreatedEvents((prev) => [...prev, event]);
      setJoinedEventIds((prev) => [...new Set([...prev, id])]);
      addEventChat(event, 'host');
      return event;
    },
    endEvent: (id) =>
      setCreatedEvents((prev) => prev.map((e) => (e.id === id ? { ...e, status: 'past' } : e))),
    markNotInterested: (id) => setNotInterestedIds((prev) => [...new Set([...prev, id])]),
    markAllNotificationsRead: () =>
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true }))),
  };

  return (
    <AppContext.Provider
      value={{
        user: CURRENT_USER,
        events,
        myEvents,
        joinedEventIds,
        notInterestedIds,
        savedEventIds,
        notifications,
        conversations,
        unreadChatCount,
        unreadNotifCount,
        actions,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
