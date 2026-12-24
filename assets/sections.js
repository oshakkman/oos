/* Numbers each home section's small label (01, 02, ...) to match the counter, like the RAFIQ guide. */
(function () {
  var secs = [].slice.call(document.querySelectorAll('body>section,main>section'));
  secs.forEach(function (s, i) {
    var k = s.querySelector('.kk,.kick'); if (!k || k.querySelector('.sn-n')) return;
    var n = document.createElement('span'); n.className = 'sn-n'; n.textContent = (i + 1 < 10 ? '0' : '') + (i + 1);
    k.insertBefore(n, k.firstChild);
  });
})();
