app.constant('config', {
});

// Angular Material replaces taps with its own click events, which breaks labels of checkboxes
app.config(function($mdGestureProvider) {
  $mdGestureProvider.skipClickHijack();
});
