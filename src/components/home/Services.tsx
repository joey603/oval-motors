import { ImmersiveChapter } from "@/components/home/ImmersiveChapter";
import { asset } from "@/lib/asset";

const chapters = [
  {
    index: "01",
    title: "מכירת רכבי יוקרה",
    text: "מלאי מובחר של רכבים שמורים, עם שקיפות מלאה על מצב הרכב והיסטוריה. כל רכב נבחר בקפידה לפני שהוא מגיע אליכם.",
    videoSrc: asset("/videos/chapter-02-aww-hq.mp4"),
    // Freeze just before door starts opening
    endAt: 4.15,
    ctaLabel: "לצפייה במלאי",
    ctaHref: "/stock",
    desktopZoomOut: true,
    objectPosition: "48% 42%",
  },
  {
    index: "02",
    title: "ליווי אישי",
    text: "תהליך רכישה רגוע: ייעוץ, נסיעת מבחן, ותיאום מול מימון וביטוח לפי הצורך. חוויה מדויקת — לא עוד מגרש.",
    videoSrc: asset("/videos/chapter-01-aww-hq.mp4"),
    ctaLabel: "דברו עם מיכאל",
    ctaHref: "/contact",
    objectPosition: "50% 45%",
  },
  {
    index: "03",
    title: "רכישת רכב מכם",
    text: "פנו אלינו עם הרכב שלכם. אחרי שיחה והערכה — נוכל להוסיף אותו למלאי שלנו. שקיפות, כבוד, וליווי צמוד.",
    videoSrc: asset("/videos/chapter-03-aww-hq.mp4"),
    // Stop ~2s before end
    endAt: 2.73,
    ctaLabel: "רוצים למכור רכב?",
    ctaHref: "/sell",
    softDesktopVignette: true,
    desktopZoomOut: true,
    // Shift up: less empty headroom, car higher in frame
    objectPosition: "46% 58%",
    maskVideoChrome: true,
  },
];

export function Services() {
  return (
    <>
      {chapters.map((chapter) => (
        <ImmersiveChapter key={chapter.index} {...chapter} />
      ))}
    </>
  );
}
