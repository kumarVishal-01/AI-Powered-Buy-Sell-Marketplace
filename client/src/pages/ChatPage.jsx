import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';
import { Send, Search, ChevronLeft, MessageCircle } from 'lucide-react';
import { format } from 'date-fns';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const ChatPage = () => {
    const { chatId: urlChatId } = useParams();
    const { user } = useAuth() || {};
    const { sendMessage, socket, onlineUsers = [] } = useChat() || {};
    const navigate = useNavigate();

    const [chats, setChats] = useState([]);
    const [currentChat, setCurrentChat] = useState(null);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(true);
    const [chatLoading, setChatLoading] = useState(false);
    const [error, setError] = useState(null);

    const scrollRef = useRef();

    useEffect(() => {
        const init = async () => {
            try {
                await fetchChats();
            } catch (err) {
                console.error('Init error:', err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        init();
    }, []);

    useEffect(() => {
        if (urlChatId && Array.isArray(chats)) {
            const chat = chats.find(c => c?._id === urlChatId);
            if (chat) {
                setCurrentChat(chat);
                fetchMessages(urlChatId);
            }
        }
    }, [urlChatId, chats]);

    useEffect(() => {
        if (socket) {
            const handleMessage = (message) => {
                if (message?.chat === urlChatId) {
                    setMessages((prev) => Array.isArray(prev) ? [...prev, message] : [message]);
                }
                fetchChats();
            };
            socket.on('receive-message', handleMessage);
            return () => socket.off('receive-message', handleMessage);
        }
    }, [socket, urlChatId]);

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const fetchChats = async () => {
        const res = await axios.get(`${API_URL}/chat`);
        setChats(res.data.data || []);
    };

    const fetchMessages = async (chatId) => {
        setChatLoading(true);
        try {
            const res = await axios.get(`${API_URL}/chat/${chatId}/messages`);
            setMessages(res.data.data || []);
        } catch (err) {
            console.error(err);
        } finally {
            setChatLoading(false);
        }
    };

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (!input.trim() || !currentChat) return;

        try {
            const receiver = currentChat?.participants?.find(p => (p?._id || p)?.toString() !== (user?.id || user?._id)?.toString());

            const messageData = {
                chatId: currentChat?._id,
                sender: (user?.id || user?._id)?.toString(),
                receiver: (receiver?._id || receiver)?.toString(),
                message: input
            };

            sendMessage(messageData);
            setInput('');
        } catch (err) {
            console.error('Send error:', err);
        }
    };

    const getReceiver = (chat) => {
        if (!user || !chat || !chat.participants) return null;
        try {
            const userId = (user?.id || user?._id)?.toString();
            return chat.participants.find(p => p && (p?._id || p)?.toString() !== userId);
        } catch (err) {
            return null;
        }
    };

    const formatDate = (date, formatStr) => {
        if (!date) return '';
        try {
            const d = new Date(date);
            if (isNaN(d.getTime())) return '';
            return format(d, formatStr);
        } catch (err) {
            return '';
        }
    };

    if (error) return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
            <h2 className="text-red-500 text-xl font-bold mb-2">Something went wrong</h2>
            <p className="text-slate-600 mb-4">{error}</p>
            <button onClick={() => window.location.reload()} className="px-4 py-2 bg-primary-600 text-white rounded-lg">Retry</button>
        </div>
    );

    if (loading) return (
        <div className="flex items-center justify-center min-h-screen">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
    );

    try {
        return (
            <div className="max-w-7xl mx-auto px-4 py-8 h-[calc(100vh-120px)]">
                <div className="glass h-full rounded-3xl overflow-hidden flex border-slate-100 shadow-2xl">
                    {/* Chat List */}
                    <div className={`w-full md:w-80 lg:w-96 flex-shrink-0 border-r border-slate-100 flex flex-col ${urlChatId ? 'hidden md:flex' : 'flex'}`}>
                        <div className="p-6 border-b border-slate-100 space-y-4">
                            <h2 className="text-2xl font-bold text-slate-900">Messages</h2>
                            <div className="relative">
                                <Search className="absolute left-3 top-2.5 text-slate-400 w-4 h-4" />
                                <input
                                    type="text"
                                    placeholder="Search chats..."
                                    className="w-full pl-10 pr-4 py-2 bg-slate-100 border-none rounded-xl text-sm outline-none focus:ring-1 focus:ring-primary-500"
                                />
                            </div>
                        </div>
                        <div className="flex-grow overflow-y-auto">
                            {Array.isArray(chats) && chats.map(chat => {
                                const receiver = getReceiver(chat);
                                const isActive = urlChatId === chat?._id;
                                const isOnline = receiver && onlineUsers?.includes(receiver?._id?.toString() || receiver?.toString());

                                return (
                                    <div
                                        key={chat?._id}
                                        onClick={() => navigate(`/chat/${chat?._id}`)}
                                        className={`p-4 flex items-center space-x-4 cursor-pointer transition-all border-l-4 ${isActive ? 'bg-primary-50 border-primary-600' : 'hover:bg-slate-50 border-transparent'
                                            }`}
                                    >
                                        <div className="relative flex-shrink-0">
                                            <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-sm">
                                                <img src={receiver?.avatar} alt="" className="w-full h-full object-cover" />
                                            </div>
                                            {isOnline && (
                                                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                                            )}
                                        </div>
                                        <div className="flex-grow min-w-0">
                                            <div className="flex justify-between items-baseline">
                                                <h3 className={`font-bold text-sm truncate ${isActive ? 'text-primary-700' : 'text-slate-900'}`}>
                                                    {receiver?.name || 'User'}
                                                </h3>
                                                <span className="text-[10px] text-slate-400 font-medium">
                                                    {formatDate(chat?.updatedAt, 'HH:mm')}
                                                </span>
                                            </div>
                                            <p className="text-xs text-slate-500 truncate mt-0.5">
                                                {chat?.lastMessage?.message || 'Started a conversation'}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Chat Window */}
                    <div className={`flex-grow flex flex-col bg-slate-50/50 ${!urlChatId ? 'hidden md:flex' : 'flex'}`}>
                        {currentChat ? (
                            <>
                                {/* Chat Header */}
                                <div className="p-4 glass border-b border-slate-100 flex items-center justify-between z-10">
                                    <div className="flex items-center space-x-4">
                                        <button onClick={() => navigate('/chat')} className="md:hidden p-2 hover:bg-slate-100 rounded-full">
                                            <ChevronLeft className="w-6 h-6" />
                                        </button>
                                        <div className="relative">
                                            <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white shadow-sm">
                                                <img src={getReceiver(currentChat)?.avatar} alt="" className="w-full h-full object-cover" />
                                            </div>
                                            {onlineUsers?.includes(getReceiver(currentChat)?._id?.toString() || getReceiver(currentChat)?.toString()) && (
                                                <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full"></div>
                                            )}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-900 leading-none">{getReceiver(currentChat)?.name || 'User'}</h3>
                                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">
                                                {onlineUsers?.includes(getReceiver(currentChat)?._id?.toString() || getReceiver(currentChat)?.toString()) ? 'Online' : 'Offline'}
                                            </p>
                                        </div>
                                    </div>

                                </div>

                                {/* Chat Messages */}
                                <div className="flex-grow overflow-y-auto p-6 space-y-4">
                                    {chatLoading ? (
                                        <div className="flex flex-col items-center justify-center h-full space-y-2">
                                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                                            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Loading history...</p>
                                        </div>
                                    ) : (
                                        Array.isArray(messages) && messages.map((msg, i) => {
                                            const senderId = (msg?.sender?._id || msg?.sender)?.toString();
                                            const userId = (user?.id || user?._id)?.toString();
                                            const isMine = senderId === userId;
                                            return (
                                                <div
                                                    key={i}
                                                    className={`flex ${isMine ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}
                                                >
                                                    <div className={`max-w-[70%] space-y-1`}>
                                                        <div className={`p-3 rounded-2xl shadow-sm text-sm leading-relaxed ${isMine
                                                            ? 'bg-primary-600 text-white rounded-tr-none'
                                                            : 'bg-white text-slate-800 rounded-tl-none border border-slate-100'
                                                            }`}>
                                                            {msg?.message}
                                                        </div>
                                                        <p className={`text-[9px] font-bold text-slate-400 uppercase tracking-tighter ${isMine ? 'text-right' : 'text-left'}`}>
                                                            {formatDate(msg?.createdAt || Date.now(), 'HH:mm')}
                                                        </p>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                    <div ref={scrollRef} />
                                </div>

                                {/* Chat Input */}
                                <div className="p-4 glass border-t border-slate-100">
                                    <form onSubmit={handleSendMessage} className="flex items-center space-x-4">

                                        <input
                                            type="text"
                                            placeholder="Type a message..."
                                            value={input}
                                            onChange={(e) => setInput(e.target.value)}
                                            className="flex-grow bg-white border border-slate-200 rounded-2xl px-6 py-3 text-sm outline-none focus:ring-2 focus:ring-primary-500 transition-all shadow-inner"
                                        />
                                        <button
                                            type="submit"
                                            disabled={!input.trim()}
                                            className="p-3 bg-primary-600 text-white rounded-2xl hover:bg-primary-700 transition-all shadow-lg shadow-primary-200 disabled:opacity-50 disabled:shadow-none"
                                        >
                                            <Send className="w-6 h-6" />
                                        </button>
                                    </form>
                                </div>
                            </>
                        ) : (
                            <div className="flex-grow flex flex-col items-center justify-center text-center p-12 space-y-6">
                                <div className="w-24 h-24 bg-primary-50 rounded-full flex items-center justify-center text-primary-600">
                                    <MessageCircle className="w-12 h-12" />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-bold text-slate-900">Select a conversation</h3>
                                    <p className="text-slate-500 mt-2 max-w-xs mx-auto">Pick a chat from the sidebar to start messaging buyers or sellers.</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    } catch (err) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
                <h2 className="text-red-500 text-xl font-bold mb-2">Render Error</h2>
                <p className="text-slate-600 mb-4">{err.message}</p>
                <pre className="text-xs text-left bg-slate-100 p-4 rounded overflow-auto max-w-full">
                    {err.stack}
                </pre>
            </div>
        );
    }
};

export default ChatPage;
