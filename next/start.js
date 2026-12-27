// next/start.js – starts the new app. Loaded last, after every screen file.
/* =========================================================
   6. Start
   ========================================================= */
document.title = tr("خودرو ایتالیا");
drawTabbar();
if (SEEN) render("tab");
else { document.body.classList.add("ob"); tabbarEl.classList.add("hide"); cur = { id: "welcome", arg: null, tab: "home" }; render("tab"); }   // first start: welcome screens
loadNews();
syncReminders();
