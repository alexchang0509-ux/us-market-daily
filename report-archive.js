(() => {
  const navigation = document.getElementById("public-report-navigation");
  if (!navigation) return;

  const share = navigation.querySelector("[data-share]");
  const status = navigation.querySelector("[data-status]");
  if (navigator.clipboard && window.isSecureContext) {
    share.textContent = "공유 링크 복사";
    share.addEventListener("click", async (event) => {
      event.preventDefault();
      try {
        await navigator.clipboard.writeText(share.href);
        status.textContent = "링크를 복사했습니다.";
      } catch {
        window.location.assign(share.href);
      }
    });
  }

  const siteRoot = new URL(".", document.currentScript.src);
  fetch(new URL("reports/index.json", siteRoot))
    .then((response) => response.ok ? response.json() : Promise.reject())
    .then((editions) => {
      const current = editions.findIndex(({date}) => date === navigation.dataset.issue);
      if (current < 0 || editions.length < 2) return;

      const picker = navigation.querySelector("[data-date-picker]");
      const selector = picker.querySelector("select");
      editions.forEach(({date, url}, index) => {
        selector.add(new Option(date, new URL(url, siteRoot).href, index === current, index === current));
      });
      selector.addEventListener("change", () => window.location.assign(selector.value));

      const neighbors = [
        ["[data-previous]", editions[current + 1]],
        ["[data-next]", editions[current - 1]],
      ];
      for (const [attribute, edition] of neighbors) {
        if (!edition) continue;
        const control = picker.querySelector(attribute);
        control.href = new URL(edition.url, siteRoot).href;
        control.hidden = false;
      }
      picker.hidden = false;
    })
    .catch(() => {});
})();
