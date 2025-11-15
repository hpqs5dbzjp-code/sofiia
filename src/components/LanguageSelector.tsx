"use client";

import React from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

// A representative list of languages. This can be expanded to 150+ as needed.
// Using ISO 639-1 codes for language keys.
const allLanguages = [
  { code: "en", name: "English" },
  { code: "es", name: "Español" },
  { code: "fr", name: "Français" },
  { code: "de", name: "Deutsch" },
  { code: "zh", name: "中文 (简体)" },
  { code: "ja", name: "日本語" },
  { code: "ar", name: "العربية" },
  { code: "hi", name: "हिन्दी" },
  { code: "ru", name: "Русский" },
  { code: "pt", name: "Português" },
  { code: "uk", name: "Українська" }, // Added Ukrainian
  { code: "it", name: "Italiano" },
  { code: "ko", name: "한국어" },
  { code: "nl", name: "Nederlands" },
  { code: "sv", name: "Svenska" },
  { code: "pl", name: "Polski" },
  { code: "tr", name: "Türkçe" },
  { code: "th", name: "ไทย" },
  { code: "vi", name: "Tiếng Việt" },
  { code: "id", name: "Bahasa Indonesia" },
  { code: "he", name: "עברית" },
  { code: "el", name: "Ελληνικά" },
  { code: "cs", name: "Čeština" },
  { code: "da", name: "Dansk" },
  { code: "fi", name: "Suomi" },
  { code: "no", name: "Norsk" },
  { code: "hu", name: "Magyar" },
  { code: "ro", name: "Română" },
  { code: "sk", name: "Slovenčina" },
  { code: "uk", name: "Українська" },
  { code: "bg", name: "Български" },
  { code: "hr", name: "Hrvatski" },
  { code: "sr", name: "Српски" },
  { code: "lt", name: "Lietuvių" },
  { code: "lv", name: "Latviešu" },
  { code: "et", name: "Eesti" },
  { code: "sl", name: "Slovenščina" },
  { code: "fa", name: "فارسی" },
  { code: "ur", name: "اردو" },
  { code: "bn", name: "বাংলা" },
  { code: "gu", name: "ગુજરાતી" },
  { code: "kn", name: "ಕನ್ನಡ" },
  { code: "ml", name: "മലയാളം" },
  { code: "mr", name: "मराठी" },
  { code: "pa", name: "ਪੰਜਾਬੀ" },
  { code: "ta", name: "தமிழ்" },
  { code: "te", name: "తెలుగు" },
  { code: "af", name: "Afrikaans" },
  { code: "am", name: "አማርኛ" },
  { code: "az", name: "Azərbaycan dili" },
  { code: "eu", name: "Euskara" },
  { code: "gl", name: "Galego" },
  { code: "ka", name: "ქართული" },
  { code: "km", name: "ខ្មែរ" },
  { code: "lo", name: "ລາວ" },
  { code: "mk", name: "Македонски" },
  { code: "mn", name: "Монгол" },
  { code: "ne", name: "नेपाली" },
  { code: "si", name: "සිංහල" },
  { code: "so", name: "Soomaali" },
  { code: "sw", name: "Kiswahili" },
  { code: "tl", name: "Tagalog" },
  { code: "uz", name: "Oʻzbekcha" },
  { code: "xh", name: "isiXhosa" },
  { code: "zu", name: "isiZulu" },
  { code: "my", name: "မြန်မာဘာသာ" },
  { code: "ky", name: "Кыргызча" },
  { code: "kk", name: "Қазақша" },
  { code: "tg", name: "Тоҷикӣ" },
  { code: "tk", name: "Türkmençe" },
  { code: "ug", name: "ئۇيغۇرچە" },
  { code: "sd", name: "سنڌي" },
  { code: "ps", name: "پښتو" },
  { code: "ku", name: "Kurdî" },
  { code: "haw", name: "ʻŌlelo Hawaiʻi" },
  { code: "mi", name: "Māori" },
  { code: "sm", name: "Gagana Sāmoa" },
  { code: "to", name: "Lea Faka-Tonga" },
  { code: "fj", name: "Vosa Vakaviti" },
  { code: "mg", name: "Malagasy" },
  { code: "ht", name: "Kreyòl Ayisyen" },
  { code: "yo", name: "Yorùbá" },
  { code: "ig", name: "Igbo" },
  { code: "ha", name: "Hausa" },
  { code: "ff", name: "Pulaar" },
  { code: "sn", name: "chiShona" },
  { code: "rw", name: "Kinyarwanda" },
  { code: "ln", name: "Lingála" },
  { code: "sg", name: "Sängö" },
  { code: "ny", name: "Chichewa" },
  { code: "st", name: "Sesotho" },
  { code: "ts", name: "Xitsonga" },
  { code: "tn", name: "Setswana" },
  { code: "ss", name: "Siswati" },
  { code: "nr", name: "isiNdebele" },
  { code: "om", name: "Oromoo" },
  { code: "ti", name: "ትግርኛ" },
  { code: "gn", name: "Avañe'ẽ" },
  { code: "ay", name: "Aymar aru" },
  { code: "qu", name: "Runa simi" },
  { code: "dv", name: "ދިވެހި" },
  { code: "dz", name: "རྫོང་ཁ་" },
  { code: "sg", name: "Sängö" },
  { code: "ch", name: "Chamoru" },
  { code: "bi", name: "Bislama" },
  { code: "na", name: "Dorerin Naoero" },
  { code: "mh", name: "Kajin M̧ajeļ" },
  { code: "gil", name: "Kiribati" },
  { code: "niu", name: "Niuē" },
  { code: "pi", name: "Pāli" },
  { code: "rn", name: "Kirundi" },
  { code: "sg", name: "Sängö" },
  { code: "ss", name: "Siswati" },
  { code: "st", name: "Sesotho" },
  { code: "tn", name: "Setswana" },
  { code: "ts", "name": "Xitsonga" },
  { code: "ve", name: "Tshivenḓa" },
  { code: "xh", name: "isiXhosa" },
  { code: "zu", name: "isiZulu" }
];

// Sort the languages alphabetically by name
const sortedLanguages = [...allLanguages].sort((a, b) => a.name.localeCompare(b.name));

const LanguageSelector: React.FC = () => {
  const { i18n, t } = useTranslation();
  const [open, setOpen] = React.useState(false);
  const [selectedLanguage, setSelectedLanguage] = React.useState(
    sortedLanguages.find((lang) => lang.code === i18n.language) || sortedLanguages[0]
  );

  React.useEffect(() => {
    const currentLang = sortedLanguages.find((lang) => lang.code === i18n.language);
    if (currentLang) {
      setSelectedLanguage(currentLang);
    }
  }, [i18n.language]);

  const handleLanguageChange = (langCode: string) => {
    const newLang = sortedLanguages.find((lang) => lang.code === langCode);
    if (newLang) {
      i18n.changeLanguage(newLang.code);
      setSelectedLanguage(newLang);
      setOpen(false);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Tooltip delayDuration={0}>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              role="combobox"
              aria-expanded={open}
              className="w-full justify-center text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-sm"
            >
              {selectedLanguage.code.toUpperCase()}
              <span className="sr-only">{t("select_your_preferred_language")}</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right" className="bg-popover text-popover-foreground border-border">
            {t("language")}
          </TooltipContent>
        </Tooltip>
      </PopoverTrigger>
      <PopoverContent className="w-[200px] p-0 bg-popover text-popover-foreground border-border rounded-md">
        <Command className="bg-popover text-popover-foreground">
          <CommandInput placeholder={t("select_your_preferred_language")} className="border-b border-border" />
          <CommandList>
            <CommandEmpty>{t("no_language_found")}</CommandEmpty>
            <CommandGroup>
              {selectedLanguage && (
                <CommandItem
                  key={selectedLanguage.code}
                  value={selectedLanguage.name}
                  onSelect={() => handleLanguageChange(selectedLanguage.code)}
                  className="bg-accent text-accent-foreground hover:bg-accent/80"
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4 opacity-100"
                    )}
                  />
                  {selectedLanguage.name}
                </CommandItem>
              )}
              {sortedLanguages
                .filter((language) => language.code !== selectedLanguage?.code)
                .map((language) => (
                  <CommandItem
                    key={language.code}
                    value={language.name}
                    onSelect={() => handleLanguageChange(language.code)}
                    className="hover:bg-accent hover:text-accent-foreground"
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        selectedLanguage.code === language.code ? "opacity-100" : "opacity-0"
                      )}
                    />
                    {language.name}
                  </CommandItem>
                ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default LanguageSelector;