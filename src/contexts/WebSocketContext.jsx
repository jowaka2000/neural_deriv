import { createContext, useContext, useEffect, useState } from "react";

const WebSocketContext = createContext();

export const WebSocketProvider = ({ children }) => {
  const [logs, setLogs] = useState([]);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Connect to the FastAPI WebSocket
    const ws = new WebSocket("ws://localhost:8000/ws/dashboard");

    ws.onopen = () => {
      console.log("Connected to Live Dashboard WS");
      setIsConnected(true);
    };

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      // Add new log to the top of the list, keep max 50 logs
      setLogs((prevLogs) => [message, ...prevLogs].slice(0, 50));
    };

    ws.onclose = () => {
      console.log("Disconnected from Live Dashboard WS");
      setIsConnected(false);
    };

    return () => ws.close();
  }, []);

  return (
    <WebSocketContext.Provider value={{ logs, isConnected }}>
      {children}
    </WebSocketContext.Provider>
  );
};

export const useWebSocket = () => useContext(WebSocketContext);