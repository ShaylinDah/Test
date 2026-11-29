// Images and logos from the club's current site (aisc.org.nz, Squarespace CDN).
// For the beta these are linked directly. In the full build they move into the CMS.

const cdn = "https://images.squarespace-cdn.com/content/v1/5e4cc75eaf3715758ae2e16a";

export const logo = `${cdn}/1592292465218-Q1OMQ7S0HOBCBGPST9AS/AISC-white.png?format=500w`;

export const photos = {
  mens: `${cdn}/1587347845661-FEMPLL37HZQAEIM30AL9/AISC+Mens-008.jpg?format=1500w`,
  historyHeader: `${cdn}/1587381527647-1WPJ3H7RV38HN46S01WY/24785270_1976042706004336_8020196078832016966_o.jpg?format=1500w`,
  team1948: `${cdn}/1584518418809-F0YHQYDH43N6Q8POA4GR/AISC1948.jpg?format=1500w`,
  cricket1948: `${cdn}/1584518672015-I7HT3PJ4QMIMX0JV6BP9/1948AISC-Cricket.jpg?format=1500w`,
  team1951: `${cdn}/1584519526059-QM8D36P0QFXNGFAIZFOY/1951.jpg?format=1500w`,
  sponsorsHeader: `${cdn}/023a581a-8b8c-448a-94a1-182a1e81f538/DSC_4784.jpg?format=1500w`,
};

export const sponsorLogos: { name: string; src: string }[] = [
  { name: "Aktive Auckland Sport & Recreation", src: `${cdn}/1630456108270-LR4BE8OG2GOM52J8RT2K/Aktive+Auckland+Sport+%26+Recreation` },
  { name: "Auckland Council", src: `${cdn}/1630456141360-2P9HNM0WS296QWDC23MS/Auckland+Council` },
  { name: "Foundation North", src: `${cdn}/1630456172635-IXCN22KCAXFVSBRDYL8N/One+Foundation+North` },
  { name: "Four Winds Foundation", src: `${cdn}/1630456203050-EU7ZWLCSEXVDASK2SACI/Four+Winds+Foundation` },
  { name: "Milestone Foundation", src: `${cdn}/1630456227875-QJDB3FO9RJSSUZHWWEAL/Milestone+Foundation` },
  { name: "NZ Community Trust", src: `${cdn}/1630456312981-UKXOGFDHV640F3BG24I5/NZ+Community+Trust` },
  { name: "One Foundation", src: `${cdn}/1630456337223-8ZGS55YIEVAR127OEYSO/One+Foundation` },
  { name: "Pub Charity Limited", src: `${cdn}/1630456368271-M6R439EO90QYFNHIAMAR/Pub+Charity+Limited` },
  { name: "Rano Community Trust", src: `${cdn}/1630456389002-2T2XFMCIQS9BV0XJMAF6/Rano+Community+Trust` },
  { name: "TAB", src: `${cdn}/1630456416354-9FXTLS17V5U8PQKZEAWI/TAB` },
  { name: "The Lion Foundation", src: `${cdn}/1630456432521-9Z0V85V5T1Q2HSEMP2DJ/The+Lion+Foundation` },
  { name: "The Trusts Community Foundation", src: `${cdn}/1630456492704-ENM4L4S9APFL06GYQTWH/The+Trusts+Community+Foundation` },
  { name: "Trillian Trust", src: `${cdn}/1630456543107-VKUOO6XYW575UDFSEBUR/Trillian+Trust` },
];

export const lifeMembers = {
  active: ["Rama Pancha", "Chandu Daji", "Jayanti Keshaw", "Vinod B. Patel", "Nuggin Lala", "Kanu C. Patel", "Dipak Chhima", "Deepak Lala", "Kanu Kesry", "Dilip Parbhu"],
  past: ["Arvin Kesry", "Chibba Lala", "Daya Nana", "Morari Soma", "Chotu Sima", "Khusal Madhu", "Lala Kika", "Daji Soma", "Jiwan Parbhoo", "Bhana Fakir", "Parbhu Kanji"],
};

export const YOUTUBE_CHANNEL = "https://www.youtube.com/channel/UC4i7nQPlbb3fMvBWlSHV-dQ";

const g = (path: string) => `${cdn}/${path}?format=1000w`;

export type GalleryItem = { src: string; caption: string; album: "Hockey" | "Netball" | "History" };

export const gallery: GalleryItem[] = [
  { src: g("1587347845661-FEMPLL37HZQAEIM30AL9/AISC+Mens-008.jpg"), caption: "AISC men's hockey", album: "Hockey" },
  { src: g("1587725360498-0F3TGQRC0MHBZSGJPZ4Z/AISC+Mens-090.jpg"), caption: "AISC men's hockey", album: "Hockey" },
  { src: g("1587381527647-1WPJ3H7RV38HN46S01WY/24785270_1976042706004336_8020196078832016966_o.jpg"), caption: "AISC on the turf", album: "Hockey" },
  { src: g("023a581a-8b8c-448a-94a1-182a1e81f538/DSC_4784.jpg"), caption: "Club day", album: "Hockey" },
  { src: g("1587252807261-WO3YOK11EYHDIDHIAY8C/AISC-Netball-Team-Winners.jpg"), caption: "Netball team, winners", album: "Netball" },
  { src: g("1587254638264-ZVRYDL7ZTD87W3SBVJEI/AISC+Netball-01.jpg"), caption: "AISC netball", album: "Netball" },
  { src: g("1587254832434-WKEJMI80E2R2V7FJONJ3/AISC+Netball-02.jpg"), caption: "AISC netball", album: "Netball" },
  { src: g("1587254729007-ISAAYXGPDUFDFUXWXFVL/AISC+Netball-03.jpg"), caption: "AISC netball", album: "Netball" },
  { src: g("1587254788962-D0J22TEK0D1GDS11KTPQ/AISC+Netball-04.jpg"), caption: "AISC netball", album: "Netball" },
  { src: g("1587254598423-FXL410L3FMEE3DRNG7MO/AISC+Netball-05.jpg"), caption: "AISC netball", album: "Netball" },
  { src: g("1587254481935-0M976WGTGL9A3CQZGXDG/AISC+Netball-06.jpg"), caption: "AISC netball", album: "Netball" },
  { src: g("1587255306848-E72X8QX98BTI85LUEB7B/AISC+Netball-07.jpg"), caption: "AISC netball", album: "Netball" },
  { src: g("1584518418809-F0YHQYDH43N6Q8POA4GR/AISC1948.jpg"), caption: "Auckland Indian Sports Club, 1948-49", album: "History" },
  { src: g("1584518672015-I7HT3PJ4QMIMX0JV6BP9/1948AISC-Cricket.jpg"), caption: "Auckland Indian cricket team, 1948-49", album: "History" },
  { src: g("1584519526059-QM8D36P0QFXNGFAIZFOY/1951.jpg"), caption: "Auckland Indian Sports Club, 1951-52", album: "History" },
  { src: g("1591327642635-A0XFMG1X5JQ3BB4SAHY2/aisc+dhyan+chand+winners+1965.jpg"), caption: "Dhyan Chand trophy winners, 1965", album: "History" },
  { src: g("1591327542463-01TDKXNULPD4ECASCIBY/aisc+b+section+winners+1989.jpg"), caption: "B section winners, 1989", album: "History" },
  { src: g("1591327523895-L7MFQ9K8W2OKQL0ZEUGT/aisc+d4c+1986.jpg"), caption: "Division 4C, 1986", album: "History" },
  { src: g("1591327538855-2CUGQSRT8BD9GI8JICK9/aisc+d2+1997.jpg"), caption: "Division 2, 1997", album: "History" },
];

export const netballPhoto = g("1587252807261-WO3YOK11EYHDIDHIAY8C/AISC-Netball-Team-Winners.jpg");
export const mensAction = g("1587725360498-0F3TGQRC0MHBZSGJPZ4Z/AISC+Mens-090.jpg");
