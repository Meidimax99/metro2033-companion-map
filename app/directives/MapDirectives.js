app.directive('stationName', function (){
  return {
    restrict: 'E',
    templateUrl: 'app/directives/station-name.html'
  }
});

app.directive('stationDescription', function (){
  return {
    restrict: 'E',
    templateUrl: 'app/directives/station-description.html'
  }
});

app.directive('factionDescription', function (){
  return {
    restrict: 'E',
    templateUrl: 'app/directives/faction-description.html'
  }
});

app.directive('lineDescription', function (){
  return {
    restrict: 'E',
    templateUrl: 'app/directives/line-description.html'
  }
});

app.directive('stationImage', function (){
  return {
    restrict: 'E',
    templateUrl: 'app/directives/station-image.html'
  }
});

app.directive('optionsPanel', function (){
  return {
    restrict: 'E',
    templateUrl: 'app/directives/options-panel.html'
  }
});

app.directive('searchBox', function (){
  return {
    restrict: 'E',
    templateUrl: 'app/directives/search-box.html'
  }
});

app.directive('informationPanel', function (){
  return {
    restrict: 'E',
    templateUrl: 'app/directives/information-panel.html'
  }
});

app.directive('footerButtons', function (){
  return {
    restrict: 'E',
    templateUrl: 'app/directives/footer-buttons.html'
  }
});

app.directive('storyDescription', function (){
  return {
    restrict: 'E',
    templateUrl: 'app/directives/story-description.html'
  }
});

app.directive('storyLegend', function (){
  return {
    restrict: 'E',
    templateUrl: 'app/directives/story-legend.html'
  }
});

// Draws a sample of a story connection on a canvas in the legend
app.directive('storyConnection', function (){
  return {
    restrict: 'A',
    link: function(scope, element, attrs) {
      var via = scope.$eval(attrs.storyConnection);
      var context = element[0].getContext('2d');
      draw_story_line(context, via, [[8, 20], [80, 20]], '#555555');
      draw_story_badge(context, via, 44, 20, '#555555');
    }
  }
});
