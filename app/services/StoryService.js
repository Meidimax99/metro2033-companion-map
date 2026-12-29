app.service('StoryService', function() {
  this._stories = stories;
  this._descriptions = story_descriptions;

  this.getList = function() {
    return this._stories;
  };

  // Descriptions of a station in the order of the stories: [{story, text}]
  this.getDescriptions = function(stationId) {
    var descriptions = this._descriptions[stationId] || {};
    return this._stories.filter(function(story) {
      return descriptions[story.story_id];
    }).map(function(story) {
      return { story: story, text: descriptions[story.story_id] };
    });
  };
});
