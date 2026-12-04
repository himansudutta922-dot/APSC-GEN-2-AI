/* Public configuration only. Never put private API keys in this file. */
window.APSC_CONFIG = {
  aiEndpoint: "",       // Cloudflare Worker URL, e.g. https://apsc-mentor.username.workers.dev
  newsFile: "news.json",
  targetHours: 6,
  weeklyExamDay: 0,      // 0 = Sunday
  monthlyExamDay: "last" // month-end reminder is shown in app
};