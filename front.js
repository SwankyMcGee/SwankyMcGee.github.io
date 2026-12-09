/* Front page: signed-in visitors get "Open your Toolshed" instead of the sign-in button. */
(function () {
  'use strict';
  var S = window.ToolshedShell;
  if (!S || !S.me) return;
  S.me().then(function (me) {
    if (!me || !me.user) return;
    var a = document.getElementById('frontMain');
    if (a) { a.textContent = 'Open your Toolshed'; a.href = '/home/'; }
  }).catch(function () {});
})();
