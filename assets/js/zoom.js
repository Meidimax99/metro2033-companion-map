// Zoom the map with a pinch on touch screens, or with the mouse wheel / trackpad pinch
(function() {
  var MAP_SIZE = 2200;
  var MAX_ZOOM = 2;

  var holder = document.getElementById('canvasHolder');
  var content = document.getElementById('mapContent');
  var layer = document.getElementById('mapLayer');
  var zoom = 1;
  var pinch = null;

  // Zoomed out completely, the whole map fits on the screen
  function minZoom() {
    return Math.min(1, holder.clientWidth / MAP_SIZE, holder.clientHeight / MAP_SIZE);
  }

  // Position on the map (unzoomed pixels) shown at a point of the screen
  function mapPointAt(x, y) {
    var rect = layer.getBoundingClientRect();
    return { x: (x - rect.left) / zoom, y: (y - rect.top) / zoom };
  }

  // Change the zoom, keeping the given map point at x, y on the screen
  function zoomTo(newZoom, point, x, y) {
    zoom = Math.max(minZoom(), Math.min(MAX_ZOOM, newZoom));
    content.style.width = content.style.height = MAP_SIZE * zoom + 'px';
    layer.style.transform = 'scale(' + zoom + ')';

    var rect = layer.getBoundingClientRect();
    holder.scrollLeft += rect.left + point.x * zoom - x;
    holder.scrollTop += rect.top + point.y * zoom - y;
  }

  function touchInfo(e) {
    var a = e.touches[0], b = e.touches[1];
    return {
      x: (a.clientX + b.clientX) / 2,
      y: (a.clientY + b.clientY) / 2,
      distance: Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY))
    };
  }

  function updatePinch(e) {
    if (e.touches.length !== 2) {
      pinch = null;
      return;
    }
    if (e.cancelable) e.preventDefault();
    var t = touchInfo(e);
    pinch = { zoom: zoom, distance: t.distance, point: mapPointAt(t.x, t.y) };
  }

  holder.addEventListener('touchstart', updatePinch, { passive: false });
  holder.addEventListener('touchend', updatePinch, { passive: false });
  holder.addEventListener('touchcancel', updatePinch, { passive: false });
  holder.addEventListener('touchmove', function(e) {
    if (!pinch || e.touches.length !== 2) return;
    if (e.cancelable) e.preventDefault();
    var t = touchInfo(e);
    zoomTo(pinch.zoom * t.distance / pinch.distance, pinch.point, t.x, t.y);
  }, { passive: false });

  holder.addEventListener('wheel', function(e) {
    e.preventDefault();
    var delta = e.deltaY * (e.deltaMode === 1 ? 33 : 1); // Firefox may report lines
    var speed = e.ctrlKey ? 0.01 : 0.0015; // ctrlKey is set for a trackpad pinch
    zoomTo(zoom * Math.exp(-delta * speed), mapPointAt(e.clientX, e.clientY), e.clientX, e.clientY);
  }, { passive: false });
}());
