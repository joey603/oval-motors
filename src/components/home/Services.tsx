import { ImmersiveChapter } from "@/components/home/ImmersiveChapter";
import { asset } from "@/lib/asset";

const chapters = [
  {
    index: "01",
    title: "מכירת רכבי יוקרה",
    text: "מלאי מובחר של רכבים שמורים, עם שקיפות מלאה על מצב הרכב והיסטוריה. כל רכב נבחר בקפידה לפני שהוא מגיע אליכם.",
    // Voiture bleue — orbite studio
    videoSrc: asset("/videos/chapter-01-orbit-circular.mp4"),
    ctaLabel: "לצפייה במלאי",
    ctaHref: "/stock",
    desktopZoomOut: true,
    objectPosition: "50% 45%",
  },
  {
    index: "02",
    title: "ליווי אישי",
    text: "תהליך רכישה רגוע: ייעוץ, נסיעת מבחן, ותיאום מול מימון וביטוח לפי הצורך. חוויה מדויקת — לא עוד מגרש.",
    videoSrc: asset("/videos/chapter-01-aww-hq.mp4"),
    startAt: 5,
    ctaLabel: "דברו עם מיכאל",
    ctaHref: "/contact",
    objectPosition: "50% 45%",
  },
  {
    index: "03",
    title: "רכישת רכב מכם",
    text: "פנו אלינו עם הרכב שלכם. אחרי שיחה והערכה — נוכל להוסיף אותו למלאי שלנו. שקיפות, כבוד, וליווי צמוד.",
    videoSrc: asset("/videos/chapter-03-aww-hq-edited.mp4"),
    endAt: 2.73,
    ctaLabel: "רוצים למכור רכב?",
    ctaHref: "/sell",
    softDesktopVignette: true,
    desktopZoomOut: true,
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
