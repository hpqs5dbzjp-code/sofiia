"use client";

import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const videoInstructionsLink = "https://www.youtube.com/watch?v=dQw4w9WgXcQ"; // Example link

const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-center">Help & Instructions</DialogTitle>
          <DialogDescription className="text-center">
            Find answers to your questions and learn how to use SofiIA.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="flex-grow p-4 -mx-4">
          <div className="space-y-6 text-gray-700 dark:text-gray-300">
            <section>
              <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-gray-100">Getting Started with SofiIA</h3>
              <p>
                Welcome to SofiIA, your intelligent platform for referrals, analytics, and financial management.
                Here's how you can make the most of it:
              </p>
              <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                <li>**Chat with AI:** Ask questions about our products, services, or general inquiries directly in the chat window.</li>
                <li>**Dashboard:** If you're logged in, access your personalized dashboard to view statistics, transaction history, and activity.</li>
                <li>**Referral Links:** Generate and manage your unique referral links to earn commissions (available after login).</li>
                <li>**Purchases:** Explore products and services. For purchases, you'll be prompted to log in or register.</li>
              </ul>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-gray-100">AI Chat Commands</h3>
              <p>You can use specific commands in the chat for quick actions:</p>
              <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                <li>**"Show my Dashboard"**: Displays your personal dashboard (requires login).</li>
                <li>**"Purchase [product name]"**: Initiates a purchase flow for the specified product (requires login).</li>
                <li>**"Help"**: Shows this help information.</li>
              </ul>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-gray-100">Video Guides</h3>
              <p className="mb-3">
                Watch our comprehensive video tutorials to get a visual walkthrough of SofiIA's features.
              </p>
              <Button asChild className="w-full sm:w-auto">
                <a href={videoInstructionsLink} target="_blank" rel="noopener noreferrer">
                  Watch Video Instructions
                </a>
              </Button>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-gray-100">Contact Support</h3>
              <p>
                If you can't find what you're looking for, please don't hesitate to contact our support team.
                You can reach us at <a href="mailto:support@sofiia.com" className="text-blue-600 hover:underline">support@sofiia.com</a>.
              </p>
            </section>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default HelpModal;