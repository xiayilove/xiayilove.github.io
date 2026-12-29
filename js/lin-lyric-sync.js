/**
 * 《琳》（Cover）— kyrieondabeat 歌词时间轴校准
 *
 * 网易云原始歌词的时间轴比当前播放的这版音频慢（越到后面偏差越大），
 * 这里让 APlayer 读取本站重新对齐后的歌词文件。
 * 如果更换了歌曲，请同步更新 SONG_ID / LOCAL_LRC，或移除本脚本的注入。
 */
(function () {
  'use strict';

  var SONG_ID = '3337197773';
  var LOCAL_LRC = '/lyrics/lin.txt?v=20261229-1';
  var nativeOpen = XMLHttpRequest.prototype.open;

  XMLHttpRequest.prototype.open = function (method, url) {
    if (
      typeof url === 'string' &&
      url.indexOf('type=lrc') !== -1 &&
      url.indexOf('id=' + SONG_ID) !== -1
    ) {
      arguments[1] = LOCAL_LRC;
    }
    return nativeOpen.apply(this, arguments);
  };
})();
