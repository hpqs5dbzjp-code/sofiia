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
import { useTranslation } from "react-i18next"; // Import useTranslation

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const videoInstructionsLink = "https://www.youtube.com/watch?v=dQw4w9WgXcQ"; // Example link

const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  const { t } = useTranslation(); // Initialize useTranslation

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-center">{t("help_modal_title")}</DialogTitle>
          <DialogDescription className="text-center">
            {t("help_modal_description")}
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="flex-grow p-4 -mx-4">
          <div className="space-y-6 text-gray-700 dark:text-gray-300">
            <section>
              <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-gray-100">{t("getting_started_title")}</h3>
              <p>
                {t("getting_started_text")}
              </p>
              <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                <li>{t("getting_started_item_1")}</li>
                <li>{t("getting_started_item_2")}</li>
                <li>{t("getting_started_item_3")}</li>
                <li>{t("getting_started_item_4")}</li>
              </ul>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-gray-100">{t("ai_chat_commands_title")}</h3>
              <p>{t("ai_chat_commands_text")}</p>
              <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                <li>{t("ai_chat_command_1")}</li>
                <li>{t("ai_chat_command_2")}</li>
                <li>{t("ai_chat_command_3")}</li>
              </ul>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-gray-100">{t("video_guides_title")}</h3>
              <p className="mb-3">
                {t("video_guides_text")}
              </p>
              <Button asChild className="w-full sm:w-auto">
                <a href={videoInstructionsLink} target="_blank" rel="noopener noreferrer">
                  {t("watch_video_instructions")}
                </a>
              </Button>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-gray-100">{t("contact_support_title")}</h3>
              <p>
                {t("contact_support_text", { email: "support@sofiia.com" })}
              </p>
            </section>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default HelpModal;