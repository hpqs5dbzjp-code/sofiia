"use client";

import { useState, useRef, useEffect, forwardRef } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { apiService } from '@/services/apiService';
import { toast } from 'sonner';
import { Send } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
}

interface AIChatProps {
  onCommandRecognized: (command: 'showDashboard' | 'purchase' | 'help') => void;
}

const AIChat = forwardRef<HTMLDivElement, AIChatProps>(({ onCommandRecognized }, ref) => {
  const { isLoggedIn } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { t, i18n } = useTranslation();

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
    if (currentInput === t('show_my_dashboard_command').toLowerCase()) {
      onCommandRecognized('showDashboard');
      const aiResponseText = isLoggedIn
        ? t("dashboard_displayed_info_toast")
        : t("dashboard_login_info_toast");
      const aiMessage: Message = { id: (Date.now() + 1).toString(), text: aiResponseText, sender: 'ai', timestamp: new Date() };
      setMessages((prev) => [...prev, aiMessage]);
      setIsLoading(false);
      return;
    } else if (currentInput.startsWith(t('purchase_command_prefix').toLowerCase())) {
      onCommandRecognized('purchase');
      // The 'product' variable was declared but not used, so it's removed.
      // const product = currentInput.substring(t('purchase_command_prefix').toLowerCase().length).trim();
      const aiResponseText = isLoggedIn
        ? t("opening_cart_info_toast")
        : t("purchase_login_info_toast");
      const aiMessage: Message = { id: (Date.now() + 1).toString(), text: aiResponseText, sender: 'ai', timestamp: new Date() };
      setMessages((prev) => [...prev, aiMessage]);
      setIsLoading(false);
      return;
    } else if (currentInput === t('help_command').toLowerCase()) {
      onCommandRecognized('help');
      const aiMessage: Message = { id: (Date.now() + 1).toString(), text: t("ai_chat_help_response"), sender: 'ai', timestamp: new Date() };
      setMessages((prev) => [...prev, aiMessage]);
      setIsLoading(false);
      return;
    }

    // If not a command, send to AI backend
    try {
      const result = await apiService.chatWithAI(currentInput, i18n.language); // Pass current language
      if (result.success && result.data?.response) {
        const aiMessage: Message = { id: (Date.now() + 1).toString(), text: result.data.response, sender: 'ai', timestamp: new Date() };
        setMessages((prev) => [...prev, aiMessage]);
      } else {
        toast.error(t("ai_response_fail_toast"));
        const errorMessage: Message = { id: (Date.now() + 1).toString(), text: t("ai_error_try_again_toast"), sender: 'ai', timestamp: new Date() };
        setMessages((prev) => [...prev, errorMessage]);
      }
    } catch (error) {
      console.error("Error sending message to AI:", error);
      toast.error(t("ai_network_error_toast"));
      const errorMessage: Message = { id: (Date.now() + 1).toString(), text: t("ai_unexpected_error_toast"), sender: 'ai', timestamp: new Date() };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card ref={ref} className="w-full mx-auto h-full flex flex-col border-none shadow-xl dark:shadow-none bg-white dark:bg-gray-800">
      <CardHeader className="border-b dark:border-gray-700">
        {/* Removed CardTitle */}
      </CardHeader>
      <CardContent className="flex flex-col flex-grow p-4 overflow-hidden">
        <ScrollArea className="flex-grow h-full pr-4 mb-4">
          <div className="space-y-4">
            {messages.length === 0 && (
              <div className="text-center text-muted-foreground py-8">
                {t("chat_empty_message")}
              </div>
            )}
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex",
                  message.sender === 'user' ? 'justify-end' : 'justify-start',
                  "animate-fade-in-up"
                )}
              >
                <div
                  className={cn(
                    "max-w-[70%] p-3 rounded-lg shadow-md",
                    message.sender === 'user'
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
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
                  {t("typing")}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>
        <div className="flex gap-2 pt-4 border-t dark:border-gray-700">
          <Input
            placeholder={t("chat_input_placeholder")}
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
            <span className="sr-only">{t("send")}</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
});

AIChat.displayName = 'AIChat';

export default AIChat;