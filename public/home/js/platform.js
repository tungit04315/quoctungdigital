(function () {
    var plat = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
    if (!(/mac/i.test(plat) || /Macintosh/.test(navigator.userAgent || ''))) return;
    var groups = document.querySelectorAll('[data-hm-osgroup]');
    for (var i = 0; i < groups.length; i++) {
        var win = groups[i].querySelector('[data-hm-os="win"]');
        var mac = groups[i].querySelector('[data-hm-os="mac"]');
        if (!win || !mac) continue;
        if (win.classList.contains('hm-btn--dark')) {
            win.classList.remove('hm-btn--dark');
            win.classList.add('hm-btn--ghost');
            mac.classList.remove('hm-btn--ghost');
            mac.classList.add('hm-btn--dark');
        } else {
            win.classList.remove('is-main');
            mac.classList.add('is-main');
        }
        mac.parentNode.insertBefore(mac, win);
    }
})();
