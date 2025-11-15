// jsを記述する際はここに記載していく
// 新規追加：More ボタンで news-cards を上にコピーして表示する
(function ($) {
  $(function () {
    $('.btn-more').on('click', function (e) {
      e.preventDefault();
      const $original = $('#news .news-cards').first();
      if (!$original.length) return;

      // クローンして More ボタンの上に差し込む
      const $clone = $original.clone(true, true);
      $clone.css({ opacity: 0 });
      // .more 要素の直前に挿入
      $('.more').before($clone);
      // フェードイン
      $clone.animate({ opacity: 1 }, 300);

      // 固定ヘッダ分のオフセットを考慮してスクロール
      const headerH = $('header').outerHeight() || 140;
      const targetTop = $clone.offset().top - headerH - 10;
      $('html, body').animate({ scrollTop: targetTop }, 400);

      // 必要ならボタンを一度だけ有効化（重複挿入を防ぎたい場合は解除）
      // $(this).prop('disabled', true);
    });
    const $stalker = $('#js-stalker');
    const storageKey = 'stalkerImage';
    let currentObjectUrl = null;

    // 起動時に保存された画像があれば反映
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      $stalker.css('background-image', 'url(' + saved + ')');
    }

    // ファイル選択で差し替え（プレビュー用 URL を使用し、localStorage に保存）
    $('#stalkerImageInput').on('change', function (e) {
      const file = this.files && this.files[0];
      if (!file) return;

      // 前回の objectURL を解放
      if (currentObjectUrl) {
        URL.revokeObjectURL(currentObjectUrl);
        currentObjectUrl = null;
      }

      // 即時プレビューは objectURL を使う（高速）
      const url = URL.createObjectURL(file);
      currentObjectUrl = url;
      $stalker.css('background-image', 'url(' + url + ')');

      // 永続保存用に base64 を localStorage に保存（可能な場合のみ）
      const reader = new FileReader();
      reader.onload = function () {
        try {
          localStorage.setItem(storageKey, reader.result);
        } catch (err) {
          // 保存できない場合は警告だけ（大きすぎるファイル等）
          console.warn('localStorage に保存できませんでした:', err);
        }
      };
      reader.readAsDataURL(file);
    });

    // リセット（デフォルト画像に戻す）
    $('#stalkerReset').on('click', function () {
      // 保存データを削除
      localStorage.removeItem(storageKey);

      // 解放中の objectURL があれば解放してクリア
      if (currentObjectUrl) {
        URL.revokeObjectURL(currentObjectUrl);
        currentObjectUrl = null;
      }

      // inline の background-image をクリアして CSS の初期値（style.css）に戻す
      $stalker.css('background-image', '');
    });
  });
})(jQuery);


$(function(){
  const stalker = document.getElementById('js-stalker');
  if (!stalker) return;

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let x = mouseX;
  let y = mouseY;
  const ease = 0.16; // 追従の滑らかさ（0-1で調整）

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  // タッチやウィンドウ外での挙動を補正
  window.addEventListener('mouseleave', () => {
    stalker.style.opacity = '0';
  });
  window.addEventListener('mouseenter', () => {
    stalker.style.opacity = '0.65';
  });

  function animate() {
    x += (mouseX - x) * ease;
    y += (mouseY - y) * ease;
    // translate3d で GPU 加速、中央合わせの translate(-50%,-50%) を末尾に入れる
    stalker.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%,-50%)`;
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
});