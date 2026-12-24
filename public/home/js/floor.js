
    (function(){
        var fl = document.querySelector('[data-hm-floor]');
        var num = document.querySelector('[data-hm-shape-num]');
        if (!fl || !num || !('MutationObserver' in window)) return;
        var sync = function() {
            var v = (num.textContent || '').trim();
            if (v) fl.setAttribute('data-shape', v);
        };
        new MutationObserver(sync).observe(num, { childList: true, characterData: true, subtree: true });
        sync();
    })();
    