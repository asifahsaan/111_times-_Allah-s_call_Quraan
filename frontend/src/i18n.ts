export type Lang = "english" | "roman_urdu";

type Dict = Record<string, { english: string; roman_urdu: string }>;

export const STRINGS: Dict = {
  // Navigation / shell
  "nav.dashboard": { english: "Dashboard", roman_urdu: "Dashboard" },
  "nav.messages": { english: "111 Direct Messages", roman_urdu: "111 Direct Messages" },
  "nav.topics": { english: "Topics", roman_urdu: "Topics" },
  "nav.course": { english: "Course", roman_urdu: "Course" },
  "nav.journal": { english: "Journal", roman_urdu: "Journal" },
  "nav.guidedHelp": { english: "Guided Help", roman_urdu: "Guided Help" },
  "nav.profile": { english: "Profile", roman_urdu: "Profile" },
  "nav.login": { english: "Login", roman_urdu: "Login karein" },
  "nav.logout": { english: "Logout", roman_urdu: "Logout" },
  "nav.tagline": { english: "Allah's Call to You", roman_urdu: "Allah ki Pukaar" },
  "shell.footer": {
    english:
      "Quran Arabic and translations are sourced from the database. Explanations and daily actions are simplified learning notes reviewed by editors. For detailed religious rulings, consult a qualified scholar.",
    roman_urdu:
      "Quran ka Arabic text aur translations database se aate hain. Explanations aur daily actions simplified learning notes hain jo editors review karte hain. Detailed religious rulings ke liye qualified scholar se poochein.",
  },
  "search.placeholder": {
    english: "Search: taqwa, parents, speech, justice, 33:70...",
    roman_urdu: "Search karein: taqwa, walidain, zubaan, insaf, 33:70...",
  },

  // Common actions
  "common.deepDive": { english: "Deep Dive", roman_urdu: "Deep Dive" },
  "common.bookmark": { english: "Bookmark", roman_urdu: "Bookmark karein" },
  "common.bookmarked": { english: "Bookmarked", roman_urdu: "Bookmarked" },
  "common.markDone": { english: "Mark Action Done", roman_urdu: "Amal mukammal karein" },
  "common.done": { english: "Action Done", roman_urdu: "Amal ho gaya" },
  "common.nextMessage": { english: "Next Message", roman_urdu: "Agla message" },
  "common.back": { english: "Back", roman_urdu: "Wapas" },
  "common.todaysAction": { english: "Today's action:", roman_urdu: "Aaj ka amal:" },
  "common.reflection": { english: "Reflection:", roman_urdu: "Reflection:" },
  "common.writeReflection": { english: "Write Reflection", roman_urdu: "Reflection likhein" },
  "common.open": { english: "Open", roman_urdu: "Kholein" },
  "common.save": { english: "Save reflection", roman_urdu: "Reflection save karein" },
  "common.update": { english: "Update", roman_urdu: "Update karein" },
  "common.cancel": { english: "Cancel", roman_urdu: "Cancel" },
  "common.edit": { english: "Edit", roman_urdu: "Edit" },
  "common.delete": { english: "Delete", roman_urdu: "Delete" },
  "common.previous": { english: "Previous", roman_urdu: "Pichhla" },
  "common.next": { english: "Next", roman_urdu: "Agla" },
  "common.error": { english: "Could not load data. Please refresh the page.", roman_urdu: "Data load nahi ho saka. Please page refresh karein." },
  "common.saveError": { english: "Could not save. Please try again.", roman_urdu: "Save nahi hua. Dobara try karein." },

  // Login prompt modal
  "loginPrompt.title": { english: "Login required", roman_urdu: "Login zaroori hai" },
  "loginPrompt.body": {
    english: "This action saves to your personal account (bookmarks, progress, journal). Would you like to log in now?",
    roman_urdu: "Yeh action aapke personal account mein save hota hai (bookmarks, progress, journal). Kya aap abhi login karna chahte hain?",
  },
  "loginPrompt.confirm": { english: "Log in", roman_urdu: "Login karein" },
  "loginPrompt.later": { english: "Not now", roman_urdu: "Abhi nahi" },

  // Dashboard
  "dash.today": { english: "Today's Direct Message", roman_urdu: "Aaj ka Direct Message" },
  "dash.journey": { english: "Journey progress", roman_urdu: "Journey ki progress" },
  "dash.actionsDone": { english: "Actions done", roman_urdu: "Mukammal amal" },
  "dash.bookmarks": { english: "Bookmarks", roman_urdu: "Bookmarks" },
  "dash.reflections": { english: "Reflections", roman_urdu: "Reflections" },
  "dash.ofMessages": { english: "of", roman_urdu: "/" },
  "dash.loginCta": { english: "to track progress, bookmarks and your journal.", roman_urdu: "karein — progress, bookmarks aur journal ke liye." },
  "dash.loginWord": { english: "Log in", roman_urdu: "Login" },
  "dash.exploreTopics": { english: "Explore by topic", roman_urdu: "Topic se explore karein" },
  "dash.recentReflections": { english: "Recent reflections", roman_urdu: "Recent reflections" },
  "dash.categories": { english: "The three calls", roman_urdu: "Teen pukaarein" },
  "dash.errorSeed": { english: "Could not load today's message. Has the seed data been imported?", roman_urdu: "Aaj ka message load nahi hua. Kya seed data import hua hai?" },
  "dash.goal.daily_action": { english: "Your goal: one small action every day. Today's action is above — do it, then mark it done.", roman_urdu: "Aapka goal: har din ek chhota amal. Aaj ka amal upar hai — usay karein, phir done mark karein." },
  "dash.goal.topic_search": { english: "Your goal: find guidance by topic. Try the topics below or the search bar.", roman_urdu: "Aapka goal: topic se guidance dhundna. Neeche topics ya search bar try karein." },
  "dash.goal.complete_111": { english: "Your goal: complete all 111. Keep the streak going — the progress bar shows how far you've come.", roman_urdu: "Aapka goal: pura 111 journey. Progress bar dikhata hai aap kahan tak pahunche." },

  // Messages list
  "list.title": { english: "111 Direct Messages", roman_urdu: "111 Direct Messages" },
  "list.subtitle": { english: "Allah's direct calls — filter, search, and start acting on them.", roman_urdu: "Allah ki direct pukaar — filter karein, search karein, amal shuru karein." },
  "list.empty": { english: "No direct messages found for this filter. Try a different search or filter.", roman_urdu: "Is filter mein koi direct message nahi mila. Search ya filter change karein." },
  "list.all": { english: "All", roman_urdu: "Sab" },
  "list.completed": { english: "Completed", roman_urdu: "Mukammal" },
  "list.clearSearch": { english: "Clear search", roman_urdu: "Search hatayein" },

  // Detail
  "detail.meaning": { english: "Meaning", roman_urdu: "Matlab" },
  "detail.action": { english: "Action", roman_urdu: "Amal" },
  "detail.words": { english: "Words", roman_urdu: "Alfaaz" },
  "detail.tafsir": { english: "Tafsir", roman_urdu: "Tafsir" },
  "detail.related": { english: "Related", roman_urdu: "Related" },
  "detail.simpleExplanation": { english: "Simple explanation", roman_urdu: "Aasan tashreeh" },
  "detail.command": { english: "Allah's command", roman_urdu: "Allah ka hukam" },
  "detail.avoid": { english: "What to avoid", roman_urdu: "Kis se bachna hai" },
  "detail.dailyAction": { english: "Today's action", roman_urdu: "Aaj ka amal" },
  "detail.reflectionQ": { english: "Reflection question", roman_urdu: "Reflection ka sawal" },
  "detail.noWords": { english: "No word notes have been added yet.", roman_urdu: "Word notes abhi add nahi hue." },
  "detail.noTafsir": { english: "No tafsir notes have been added yet.", roman_urdu: "Tafsir notes abhi add nahi hue." },
  "detail.noRelated": { english: "No related messages have been linked yet.", roman_urdu: "Related messages abhi link nahi hue." },
  "detail.notFound": { english: "This message was not found or is not published yet.", roman_urdu: "Yeh message nahi mila ya abhi publish nahi hua." },

  // Topics
  "topics.title": { english: "Topics", roman_urdu: "Topics" },
  "topics.subtitle": { english: "Find direct messages related to an area of your life.", roman_urdu: "Apni zindagi ke kisi area se related direct messages dhundein." },
  "topics.whyTitle": { english: "Why these topics?", roman_urdu: "Yeh topics hi kyun?" },
  "topics.why": {
    english:
      "These topics are not a full index of the Qur'an — the Qur'an speaks about far more. Each topic here comes from the tags on the curated 111 direct-address ayahs themselves, so every topic leads to at least one direct message. As more of the 111 are added and reviewed, more topics will appear here automatically.",
    roman_urdu:
      "Yeh topics Qur'an ka mukammal index nahi hain — Qur'an is se kahin zyada mozuaat par baat karta hai. Yahan har topic curated 111 direct-address ayaat ke tags se aata hai, is liye har topic kam az kam ek direct message tak le jata hai. Jaise jaise 111 mein se mazeed ayaat add aur review hoti jayengi, yahan naye topics khud-ba-khud aate jayenge.",
  },
  "topics.sampleNote": {
    english: "Currently showing topics from the first {n} imported messages (development sample).",
    roman_urdu: "Filhaal pehle {n} imported messages (development sample) ke topics dikh rahe hain.",
  },
  "topics.empty": { english: "No topics have been added yet.", roman_urdu: "Abhi koi topic add nahi hua." },
  "topics.messages": { english: "direct messages", roman_urdu: "direct messages" },
  "topics.message": { english: "direct message", roman_urdu: "direct message" },

  // Course
  "course.title": { english: "Course — 111 Journey", roman_urdu: "Course — 111 ka Safar" },
  "course.subtitle": { english: "Learn the direct messages as a structured path.", roman_urdu: "Direct messages ko ek structured raste ki tarah seekhein." },
  "course.empty": { english: "The course is not set up yet. Ask an admin to run the 'create_sample_course' command.", roman_urdu: "Course abhi set nahi hua. Admin se 'create_sample_course' command chalane ko kahein." },
  "course.complete": { english: "complete", roman_urdu: "mukammal" },

  // Journal
  "journal.title": { english: "Reflection Journal", roman_urdu: "Reflection Journal" },
  "journal.private": { english: "Your journal is private to your account.", roman_urdu: "Aapka journal sirf aapke account tak private hai." },
  "journal.loginFirst": { english: "Your journal is private — please log in first.", roman_urdu: "Journal private hai — pehle login karein." },
  "journal.select": { english: "Direct message", roman_urdu: "Direct message" },
  "journal.prompt": { english: "Prompt:", roman_urdu: "Prompt:" },
  "journal.todays": { english: "Today's reflection", roman_urdu: "Aaj ki reflection" },
  "journal.editTitle": { english: "Edit reflection", roman_urdu: "Reflection edit karein" },
  "journal.placeholder": { english: "What is Allah asking me to change in this ayah?", roman_urdu: "Is ayah mein Allah mujhe kya change karne ko keh raha hai?" },
  "journal.firstNote": { english: "Your first reflection will be saved here.", roman_urdu: "Aapki pehli reflection yahan save hogi." },

  // Guided help
  "help.title": { english: "Guided Help", roman_urdu: "Guided Help" },
  "help.subtitle": {
    english: "Finds relevant guidance from the approved direct messages — no fatwas, no generated tafsir.",
    roman_urdu: "Approved direct messages mein se relevant guidance dhundta hai — koi fatwa ya generated tafsir nahi.",
  },
  "help.what": {
    english: "What can I ask? Describe a situation or feeling in plain words — English or Roman Urdu. It understands everyday words like namaz, parents, gossip, business and maps them to the right ayahs. It searches only reviewed content; it never invents answers.",
    roman_urdu: "Kya pooch sakte hain? Apni situation ya feeling seedhe alfaaz mein likhein — English ya Roman Urdu. Yeh aam alfaaz jaise namaz, walidain, gheebat, karobar ko samajh kar sahi ayaat tak le jata hai. Sirf reviewed content search karta hai; kabhi jawab invent nahi karta.",
  },
  "help.placeholder": { english: "Type your question or topic...", roman_urdu: "Apna sawal ya topic likhein..." },
  "help.error": { english: "Something went wrong. Please try again.", roman_urdu: "Kuch masla hua. Dobara try karein." },
  "help.tryTopic": { english: "Try one of these topics:", roman_urdu: "In topics mein se koi try karein:" },

  // Profile
  "profile.title": { english: "Profile & Preferences", roman_urdu: "Profile aur Preferences" },
  "profile.loginFirst": { english: "Please log in to view your profile.", roman_urdu: "Profile dekhne ke liye login karein." },
  "profile.language": { english: "Preferred language", roman_urdu: "Pasandeeda zubaan" },
  "profile.level": { english: "Learning level", roman_urdu: "Learning level" },
  "profile.goal": { english: "Goal", roman_urdu: "Goal" },
  "profile.langNote": { english: "Changes the app language immediately.", roman_urdu: "App ki zubaan foran change ho jati hai." },
};

export function translate(lang: Lang, key: string, vars?: Record<string, string | number>): string {
  const entry = STRINGS[key];
  let text = entry ? entry[lang] : key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) text = text.replace(`{${k}}`, String(v));
  }
  return text;
}
