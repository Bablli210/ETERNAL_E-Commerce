/**
 * What shoppers type → the words the catalogue uses, applied to a search
 * before it is matched (lib/search.ts). To teach search a new spelling, add it
 * to a line or add a line. Capitals, accents, Arabic vowel marks, a leading
 * "ال", and the forms of أ/إ/آ, ة and ى are evened out first, so one form of
 * each word is enough. A term may be several words; the longest one wins.
 */
export const synonyms: { typed: string[]; means: string }[] = [
  // Houses and the originals people know
  { typed: ["savage", "سوفاج", "سافاج"], means: "sauvage" },
  { typed: ["channel", "شانيل"], means: "chanel" },
  { typed: ["ديور"], means: "dior" },
  { typed: ["كريد"], means: "creed" },
  { typed: ["افنتوس"], means: "aventus" },
  { typed: ["bacarat", "بكارات", "باكارات"], means: "baccarat" },
  { typed: ["لويس فيتون", "لوي فيتون"], means: "louis vuitton" },
  { typed: ["ysl", "ايف سان لوران"], means: "yves saint laurent" },
  { typed: ["ارماني"], means: "armani" },
  { typed: ["برادا"], means: "prada" },
  { typed: ["جيفنشي"], means: "givenchy" },
  { typed: ["بربري"], means: "burberry" },
  { typed: ["بولغاري", "بلغاري"], means: "bvlgari" },
  { typed: ["جان بول", "جوتييه", "غوتييه"], means: "jean paul gaultier" },
  { typed: ["باكو رابان"], means: "paco rabanne" },
  { typed: ["انفيكتوس"], means: "invictus" },
  { typed: ["فيكتوريا سيكريت"], means: "victoria's secret" },
  { typed: ["جيرلان"], means: "guerlain" },
  { typed: ["كيالي"], means: "kayali" },
  { typed: ["امواج"], means: "amouage" },
  { typed: ["جيمي تشو"], means: "jimmy choo" },
  // Notes
  { typed: ["فانيليا", "فانيلا"], means: "vanilla" },
  { typed: ["مسك"], means: "musk" },
  { typed: ["عنبر"], means: "amber" },
  { typed: ["بخور"], means: "incense" },
  { typed: ["ياسمين"], means: "jasmine" },
  { typed: ["ورد"], means: "rose" },
  { typed: ["لافندر"], means: "lavender" },
  { typed: ["برجموت"], means: "bergamot" },
  { typed: ["ليمون"], means: "lemon" },
  { typed: ["برتقال"], means: "orange" },
  { typed: ["صندل"], means: "sandalwood" },
  { typed: ["ارز"], means: "cedar" },
  { typed: ["زعفران"], means: "saffron" },
  { typed: ["كراميل"], means: "caramel" },
  { typed: ["جوز هند"], means: "coconut" },
  { typed: ["مانجو"], means: "mango" },
  { typed: ["زنجبيل"], means: "ginger" },
  { typed: ["عود"], means: "oud" },
  // Who it is for
  { typed: ["حريمي", "نسائي"], means: "her" },
  { typed: ["رجالي"], means: "him" },
  // Not a scent: search answers with the finder (isGiftSearch)
  { typed: ["gifts", "هدية", "هدايا"], means: "gift" },
];
