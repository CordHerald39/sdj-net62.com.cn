/* sdj-net62.com.cn — 文档站交互：侧栏折叠 / 目录高亮 / 广告层（每次刷新必弹，不写任何存储） */
(function () {
  "use strict";

  /* 1. 移动端侧栏开合 */
  var toggle = document.querySelector(".sdj62-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var group = toggle.closest(".sdj62-navgroup");
      if (!group) return;
      var open = group.classList.toggle("sdj62-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* 2. 正文标题自动生成锚点（复制链接用），并把 h2 收集进目录 */
  var article = document.querySelector(".sdj62-article");
  if (article) {
    var heads = article.querySelectorAll("h2[id]");
    var tocList = document.querySelector(".sdj62-toc ol");
    if (tocList) {
      tocList.innerHTML = "";
      Array.prototype.forEach.call(heads, function (h, i) {
        var li = document.createElement("li");
        var a = document.createElement("a");
        a.href = "#" + h.id;
        a.textContent = h.textContent;
        li.appendChild(a);
        tocList.appendChild(li);
        if (i === 0) a.classList.add("sdj62-on");
      });
    }
    if ("IntersectionObserver" in window && tocList) {
      var links = tocList.querySelectorAll("a");
      var map = {};
      Array.prototype.forEach.call(links, function (a) {
        map[a.getAttribute("href").slice(1)] = a;
      });
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          Array.prototype.forEach.call(links, function (a) { a.classList.remove("sdj62-on"); });
          var cur = map[en.target.id];
          if (cur) cur.classList.add("sdj62-on");
        });
      }, { rootMargin: "-10% 0px -75% 0px", threshold: 0 });
      Array.prototype.forEach.call(heads, function (h) { io.observe(h); });
    }
  }

  /* 3. 广告层：不做任何持久化记录（不使用浏览器存储与 cookie），每次加载都重新渲染 */
  var AD_HREF = "https://189.24.66";
  var AD_HTML =
    '<div class="popup-content" role="document">' +
      '<button class="popup-close" type="button" aria-label="关闭广告">×</button>' +
      '<span class="popup-ad-label">广告</span>' +
      '<div class="popup-stack">' +
        '<a class="popup-link" href="' + AD_HREF + '" target="_blank" rel="sponsored noopener noreferrer">' +
          '<p class="popup-title" id="popup-title">Clash 机场推荐</p>' +
          '<img width="1200" height="300" class="popup-image" src="./assets/ad-popup.png" alt="Clash 机场推荐广告" loading="lazy" referrerpolicy="no-referrer" data-fb="1">' +
        '</a>' +
        '<div class="popup-shop-wrap"><a class="popup-shop-btn" href="' + AD_HREF + '" target="_blank" rel="sponsored noopener noreferrer" aria-label="打开加速器下载页面">加速器下载</a></div>' +
      '</div>' +
    '</div>';

  function mountAd() {
    if (document.querySelector(".popup-overlay")) return;
    var overlay = document.createElement("div");
    overlay.className = "popup-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-labelledby", "popup-title");
    overlay.innerHTML = AD_HTML;
    document.body.appendChild(overlay);

    var closeBtn = overlay.querySelector(".popup-close");
    function close() {
      if (!overlay.parentNode) return;
      overlay.parentNode.removeChild(overlay);
      document.removeEventListener("keydown", onKey);
    }
    function onKey(e) {
      if (e.key === "Escape") close();
    }
    closeBtn.addEventListener("click", close);
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) close();
    });
    document.addEventListener("keydown", onKey);

    /* 图片加载失败兜底：换成本地图占位纹理，避免裂图 */
    var img = overlay.querySelector(".popup-image");
    if (img) {
      img.addEventListener("error", function () {
        if (img.dataset.fb === "2") return;
        img.dataset.fb = "2";
        img.src = "./assets/ad-popup.png";
      });
    }

    /* 首次渲染后聚焦关闭键，键盘可退让 */
    window.setTimeout(function () { try { closeBtn.focus(); } catch (e) {} }, 60);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountAd);
  } else {
    mountAd();
  }

  /* 从 bfcache 返回时同样重新弹出（没有任何持久化状态） */
  window.addEventListener("pageshow", function (e) {
    if (e.persisted) mountAd();
  });
})();
