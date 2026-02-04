import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import DashboardNavbar from '../components/DashboardNavbar';

const Messages = () => {
  const [conversations, setConversations] = useState([]);
  const [currentChat, setCurrentChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [onlineUsers, setOnlineUsers] = useState([]);
  const socket = useRef();
  const scrollRef = useRef();
  const currentChatRef = useRef();
  const [searchParams] = useSearchParams();
  
  const user = JSON.parse(localStorage.getItem('user'));
  const userId = user?._id || user?.id;

  useEffect(() => {
    currentChatRef.current = currentChat;
  }, [currentChat]);

  useEffect(() => {
    socket.current = io("http://localhost:5000");
    socket.current.on("getMessage", (data) => {
      const incomingMsg = {
        senderId: data.senderId,
        text: data.text,
        createdAt: Date.now(),
      };
      
      if (currentChatRef.current?.members.some(m => m._id === data.senderId)) {
        setMessages((prev) => [...prev, incomingMsg]);
      }
    });
  }, []);

  useEffect(() => {
    if (!userId) return;
    socket.current.emit("addUser", userId);
    socket.current.on("getUsers", (users) => {
      setOnlineUsers(users);
    });
  }, [userId]);

  useEffect(() => {
    const getConversations = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/chat/conversations/${userId}`);
        setConversations(res.data);
      } catch (err) {
        console.log(err);
      }
    };
    if (userId) getConversations();
  }, [userId]);

  useEffect(() => {
    const openConversation = async () => {
      const conversationId = searchParams.get('conversationId');
      const otherUserId = searchParams.get('userId');
      if (!userId) return;

      try {
        if (conversationId) {
          const existing = conversations.find(c => c._id === conversationId);
          if (existing) {
            setCurrentChat(existing);
            return;
          }
          const res = await axios.get(`http://localhost:5000/api/chat/conversations/id/${conversationId}`);
          setCurrentChat(res.data);
          return;
        }

        if (otherUserId) {
          const res = await axios.post('http://localhost:5000/api/chat/conversations', {
            senderId: userId,
            receiverId: otherUserId
          });
          setCurrentChat(res.data);
        }
      } catch (err) {
        console.log(err);
      }
    };

    openConversation();
  }, [searchParams, userId, conversations]);

  useEffect(() => {
    const getMessages = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/chat/messages/${currentChat?._id}`);
        setMessages(res.data);
      } catch (err) {
        console.log(err);
      }
    };
    if (currentChat) getMessages();
  }, [currentChat]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const message = {
      senderId: userId,
      text: newMessage,
      conversationId: currentChat._id,
    };

    const receiverId = currentChat.members.find(
      (member) => member._id !== userId
    )._id;

    socket.current.emit("sendMessage", {
      senderId: userId,
      receiverId,
      text: newMessage,
    });

    try {
      const res = await axios.post("http://localhost:5000/api/chat/messages", message);
      setMessages([...messages, res.data]);
      setNewMessage("");
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const getRecipient = (members) => {
    return members.find(m => m._id !== userId);
  };

  const isOnline = (userId) => {
    return onlineUsers.some(u => u.userId === userId);
  };

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar role={user.role} />
      <div className="flex-1 ml-64 flex flex-col">
        <DashboardNavbar title="Messages" />
        
        <main className="flex-1 flex overflow-hidden h-[calc(100vh-64px)]">
          {/* Chat List */}
          <div className="w-1/3 bg-white border-r border-gray-100 flex flex-col">
            <div className="p-6 border-b border-gray-100">
              <input 
                type="text" 
                placeholder="Search messages..." 
                className="w-full p-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-blue-500 font-medium"
              />
            </div>
            <div className="flex-1 overflow-y-auto">
              {conversations.map((c) => (
                <div 
                  key={c._id}
                  onClick={() => setCurrentChat(c)}
                  className={`p-6 flex items-center gap-4 cursor-pointer transition-all border-l-4 ${currentChat?._id === c._id ? 'bg-blue-50 border-l-blue-600' : 'border-l-transparent hover:bg-gray-50'}`}
                >
                  <div className="relative">
                    <div className="w-12 h-12 bg-gray-200 rounded-2xl flex items-center justify-center font-bold text-gray-600 uppercase">
                      {getRecipient(c.members)?.fullName.substring(0, 2)}
                    </div>
                    {isOnline(getRecipient(c.members)?._id) && (
                      <span className="absolute -bottom-1 -right-1 w-4 h-4 border-2 border-white rounded-full bg-green-500"></span>
                    )}
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <div className="flex justify-between items-center mb-1">
                      <h4 className="font-bold text-gray-900 truncate">{getRecipient(c.members)?.fullName}</h4>
                    </div>
                    <p className="text-sm text-gray-500 truncate font-medium">{c.lastMessage || "Start a conversation"}</p>
                  </div>
                </div>
              ))}
              {conversations.length === 0 && (
                <div className="p-10 text-center text-gray-400 font-bold">
                  No conversations yet.
                </div>
              )}
            </div>
          </div>

          {/* Chat Window */}
          <div className="w-2/3 flex flex-col bg-gray-50">
            {currentChat ? (
              <>
                {/* Header */}
                <div className="p-6 bg-white border-b border-gray-100 flex justify-between items-center shadow-sm">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center font-bold text-blue-600 uppercase">
                      {getRecipient(currentChat.members)?.fullName.substring(0, 2)}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">{getRecipient(currentChat.members)?.fullName}</h3>
                      <p className={`text-xs font-bold uppercase tracking-wider ${isOnline(getRecipient(currentChat.members)?._id) ? 'text-green-500' : 'text-gray-400'}`}>
                        {isOnline(getRecipient(currentChat.members)?._id) ? 'Online' : 'Offline'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                  {messages.map((msg, index) => (
                    <div key={index} ref={scrollRef} className={`flex ${msg.senderId === userId ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-md p-4 rounded-3xl font-medium ${msg.senderId === userId ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-white text-gray-800 rounded-tl-none shadow-sm border border-gray-100'}`}>
                        <p>{msg.text}</p>
                        <p className={`text-[10px] mt-2 font-bold ${msg.senderId === userId ? 'text-blue-200 text-right' : 'text-gray-400'}`}>
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Input */}
                <div className="p-6 bg-white border-t border-gray-100">
                  <form onSubmit={handleSubmit} className="flex gap-4">
                    <input 
                      type="text" 
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type your message here..." 
                      className="flex-1 p-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 font-medium"
                    />
                    <button type="submit" className="bg-blue-600 text-white px-8 py-3 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 active:scale-95">
                      Send
                    </button>
                  </form>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-gray-400 font-bold text-xl">
                Select a conversation to start chatting
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Messages;
