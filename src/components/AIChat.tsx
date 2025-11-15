"use client";

import { useState, useRef, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { apiService } from '@/services/apiService';
import { toast } from 'sonner';
import { Send } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils'; // Import cn for conditional class names

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
}

interface AIChatProps {
  onCommandRecognized: (command: 'showDashboard' | 'purchase' | 'help') => void;
}

const AIChat: React.FC<AIChatProps> = ({ onCommandRecognized }) => {
  const { isLoggedIn } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const formatTimestamp = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleSendMessage = async () => {
    if (input.trim() === '') return;

    const userMessage: Message = { id: Date.now().toString(), text: input, sender: 'user', timestamp: new Date() };
    setMessages((prev) => [...prev, userMessage]);
    const currentInput = input.trim().toLowerCase();
    setInput('');
    setIsLoading(true);

    // Check for specific commands
    if (currentInput === 'show my dashboard') {
      onCommandRecognized('showDashboard');
      const aiResponseText = isLoggedIn
        ? "Okay, your dashboard is displayed."
        : "Please log in or register to view your dashboard. I've opened the login/register modal for you.";
      const aiMessage: Message = { id: (Date.now() + 1).toString(), text: aiResponseText, sender: 'ai', timestamp: new Date() };
      setMessages((prev) => [...prev, aiMessage]);
      setIsLoading(false);
      return;
    } else if (currentInput.startsWith('purchase ')) {
      onCommandRecognized('purchase');
      const product = currentInput.substring('purchase '.length).trim();
      const aiResponseText = isLoggedIn
        ? `Okay, initiating purchase for ${product}. (Feature not fully implemented yet)`
        : `To purchase ${product}, please log in or register. I've opened the login/register modal for you.`;
      const aiMessage: Message = { id: (Date.now() + 1).toString(), text: aiResponseText, sender: 'ai', timestamp: new Date() };
      setMessages((prev) => [...prev, aiMessage]);
      setIsLoading(false);
      return;
    } else if (currentInput === 'help') {
      onCommandRecognized('help');
      const aiMessage: Message = { id: (Date.now() + 1).toString(), text: "I can help you with product questions, purchases, and general inquiries. Try commands like 'Show my Dashboard' or 'Purchase [product]'.", sender: 'ai', timestamp: new Date() };
      setMessages((prev) => [...prev, aiMessage]);
      setIsLoading(false);
      return;
    }

    // If not a command, send to AI backend
    try {
      const result = await apiService.chatWithAI(currentInput);
      if (result.success && result.data?.response) {
        const aiMessage: Message = { id: (Date.now() + 1).toString(), text: result.data.response, sender: 'ai', timestamp: new Date() };
        setMessages((prev) => [...prev, aiMessage]);
      } else {
        toast.error(result.error || "Failed to get AI response.");
        const errorMessage: Message = { id: (Date.now() + 1).toString(), text: "Sorry, I couldn't get a response. Please try again.", sender: 'ai', timestamp: new Date() };
        setMessages((prev) => [...prev, errorMessage]);
      }
    } catch (error) {
      console.error("Error sending message to AI:", error);
      toast.error("An error occurred while connecting to the AI.");
      const errorMessage: Message = { id: (Date.now() + 1).toString(), text: "An unexpected error occurred. Please try again.", sender: 'ai', timestamp: new Date() };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto h-[600px] flex flex-col border-none shadow-xl dark:shadow-none bg-white dark:bg-gray-800">
      <CardHeader className="border-b dark:border-gray-700">
        <CardTitle className="text-center text-gray-900 dark:text-gray-100">SofiIA Chat Assistant</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col flex-grow p-4 overflow-hidden">
        <ScrollArea className="flex-grow h-full pr-4 mb-4">
          <div className="space-y-4">
            {messages.length === 0 && (
              <div className="text-center text-muted-foreground py-8">
                Ask me anything about our products or referral program! Try "Help" for commands.
              </div>
            )}
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex",
                  message.sender === 'user' ? 'justify-end' : 'justify-start',
                  "animate-fade-in-up" // Apply animation
                )}
              >
                <div
                  className={cn(
                    "max-w-[70%] p-3 rounded-lg shadow-md",
                    message.sender === 'user'
                      ? 'bg-blue-500 text-white' // User messages
                      : 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200' // AI messages
                  )}
                >
                  {message.text}
                  <span className={cn(
                    "block text-xs mt-1",
                    message.sender === 'user' ? 'text-blue-100' : 'text-gray-500 dark:text-gray-400'
                  )}>
                    {formatTimestamp(message.timestamp)}
                  </span>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start animate-fade-in-up">
                <div className="max-w-[70%] p-3 rounded-lg bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200 animate-pulse shadow-md">
                  Typing...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} /> {/* Scroll target */}
          </div>
        </ScrollArea>
        <div className="flex gap-2 pt-4 border-t dark:border-gray-700">
          <Input
            placeholder="Type your question or command..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && !isLoading) {
                handleSendMessage();
              }
            }}
            disabled={isLoading}
            className="flex-grow bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 focus:ring-blue-500 focus:border-blue-500"
          />
          <Button onClick={handleSendMessage} disabled={isLoading} className="bg-blue-600 hover:bg-blue-700 text-white">
            <Send className="h-4 w-4" />
            <span className="sr-only">Send</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default AIChat;