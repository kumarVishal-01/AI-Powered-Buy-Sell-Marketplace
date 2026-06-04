import { createContext, useState, useEffect, useContext } from "react";
import { io } from "socket.io-client";
import { useAuth } from "./AuthContext";

const ChatContext = createContext();

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";

export const ChatProvider = ({ children }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);

  useEffect(() => {
    if (user) {
      const newSocket = io(SOCKET_URL, {
        withCredentials: true,
      });

      newSocket.emit("join", user.id || user._id);

      newSocket.on("receive-message", (message) => {
        setMessages((prev) => [...prev, message]);
        return () => {
          newSocket.off("receive-message");
          newSocket.off("user-online");
          newSocket.off("user-offline");
          newSocket.close();
        };
      });

      newSocket.on("user-online", (userId) => {
        setOnlineUsers((prev) => [...new Set([...prev, userId.toString()])]);
      });

      newSocket.on("user-offline", (userId) => {
        setOnlineUsers((prev) => prev.filter((id) => id !== userId.toString()));
      });

      setSocket(newSocket);

      return () => newSocket.close();
    } else {
      if (socket) {
        socket.emit("user-offline", user?.id || user?._id);
        socket.close();
        setSocket(null);
      }
    }
  }, [user]);

  const sendMessage = (messageData) => {
    if (socket) {
      socket.emit("send-message", messageData);
    }
  };

  return (
    <ChatContext.Provider
      value={{ socket, messages, setMessages, sendMessage, onlineUsers }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => useContext(ChatContext);
