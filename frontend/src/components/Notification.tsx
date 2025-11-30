 
import { XCircle, CheckCircle } from "lucide-react";
import React from 'react';

type NotificationProps = {
  message: string;
  type: "success" | "error";
  onClose: () => void;
};

const Notification: React.FC<NotificationProps> = ({ message, type, onClose }) => {
  const bgColor = type === "success" ? "bg-green-600" : "bg-red-600";
  const Icon = type === "success" ? CheckCircle : XCircle;

  return (
    <div className={`fixed top-4 right-4 ${bgColor} text-white p-4 rounded-xl shadow-2xl z-50 transition-all duration-300 transform`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <Icon className="w-5 h-5 mr-3" />
          <span>{message}</span>
        </div>
        <button onClick={onClose} className="ml-4 font-bold text-xl leading-none opacity-80 hover:opacity-100 transition">
          &times;
        </button>
      </div>
    </div>
  );
};

export default Notification;