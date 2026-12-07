import { whatsappUrl } from "@/data/site";

export function WhatsAppSticky() {
  return (
    <a
      href={whatsappUrl("שלום מאתר OVAL MOTORS, אשמח לעזרה")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp"
      className="fixed bottom-5 left-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-2xl text-white shadow-lg shadow-black/40 transition hover:scale-105 md:bottom-8 md:left-8"
    >
      ✆
    </a>
  );
}
