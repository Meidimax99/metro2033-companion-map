app.controller('MapController', function($scope, $document, FactionService, LineService, StationService, StoryService) {

  //Initialization
  var self = this;
  self.isDisabled = false;

  self.station = null;
  self.line = null;
  self.faction = null;
  self.station_name = null;
  self.station_status = null;
  self.factions = FactionService.getList();
  self.lines = LineService.getList();
  self.stations = toItems(StationService.getList());
  self.d6Stations = toItems(StationService.getD6List());

  // Map
  centerOn(document.getElementById('mapContent'), 0, 0);
  self.highlight_stations = highlight_stations;
  self.toggleD6 = toggleD6;
  self.isD6StationVisible = isD6StationVisible;
  document.getElementById('canvasHolder').addEventListener('click', function(event) {
    if (angular.element(event.target).hasClass('station_link')) return;
    $scope.$apply(function() { mapClicked(event); });
  });
  
  //Search Panel
  self.simulateQuery = false;
  self.querySearch = querySearch;
  self.selectedItemChange = selectedItemChange;
  self.searchTextChange = searchTextChange;

  //Information Panel
  self.toggled = false;
  self.toggle = true;
  self.togglePanel = togglePanel;
  //Option Panel
  self.showOptions = false;
  self.language = 0;
  self.toggleOptionPanel = toggleOptionPanel;
  self.changeNames = changeNames;

  //Faction filter
  self.factionFilter = {};
  self.filterableFactions = countStations(self.factions);
  self.clearFactionFilter = clearFactionFilter;

  //Line filter
  self.lineFilter = {};
  self.filterableLines = uniqueLines(self.lines);
  self.clearLineFilter = clearLineFilter;

  //Story paths of the books and games
  self.stories = StoryService.getList();
  self.selectedStories = [];
  self.storyConnections = [];
  self.storyDescriptions = [];
  self.toggleStory = toggleStory;
  self.isStorySelected = isStorySelected;

  self.applyFilters = applyFilters;
  self.isFiltered = isFiltered;

  // ******************************
  // Internal methods
  // ******************************
  /**
   * Search for stations... use $timeout to simulate
   * remote dataservice call.
   */

  //  Option functions

  function changeNames(locale) {
    self.language = locale;
    name_set = self.language;
    print_station_labels();
    if (is_D6_shown()) draw_D6();
    applyFilters();
    self.station = null;
  }

  // Filter functions

  // List the factions which have stations on the map, with their number of stations
  function countStations(factions) {
    return factions.map(function(faction) {
      return {
        id: faction.faction_id,
        name: faction.faction_name,
        colour: faction.faction_colour,
        count: self.stations.filter(function(station) {
          return station.display.faction_id === faction.faction_id;
        }).length
      };
    }).filter(function(faction) {
      return faction.count > 0;
    });
  }

  // Extensions are separate entries with the same line number
  function uniqueLines(lines) {
    return lines.filter(function(line, index) {
      return lines.findIndex(function(other) {
        return other.line_number === line.line_number;
      }) === index;
    });
  }

  // Ids of the ticked entries of a filter
  function selected(filter) {
    return Object.keys(filter).filter(function(id) {
      return filter[id];
    }).map(Number);
  }

  function isFiltered(filter) {
    return selected(filter).length > 0;
  }

  function applyFilters() {
    filter_map(selected(self.factionFilter), selected(self.lineFilter));
  }

  function clearFactionFilter() {
    self.factionFilter = {};
    applyFilters();
  }

  function clearLineFilter() {
    self.lineFilter = {};
    applyFilters();
  }

  // Story functions

  function isStorySelected(story) {
    return self.selectedStories.some(function(entry) {
      return entry.story === story;
    });
  }

  function toggleStory(story) {
    var selectedStories = self.selectedStories.map(function(entry) {
      return entry.story;
    });
    if (isStorySelected(story)) selectedStories.splice(selectedStories.indexOf(story), 1);
    else selectedStories.push(story);

    self.selectedStories = selectedStories.map(function(selectedStory, index) {
      return { story: selectedStory, colour: story_colours[index % story_colours.length] };
    });
    self.storyConnections = story_connections.filter(function(connection) {
      return selectedStories.some(function(selectedStory) {
        return selectedStory.story_path.some(function(stop) {
          return stop.via === connection.id;
        });
      });
    });
    show_stories(self.selectedStories);
  }

  /**
   *
   * Map functions
   *
   */

  // Click on the map, but not on a station: close the information panel and highlight
  // the line at this point. Clicking a line again removes the highlight.
  function mapClicked(event) {
    closeStation();

    var canvas = document.getElementById('lineCanvas');
    var rect = canvas.getBoundingClientRect();
    var zoom = rect.width / canvas.width;
    var line = line_at((event.clientX - rect.left) / zoom, (event.clientY - rect.top) / zoom, 12 / zoom);
    if (line === null) return;

    var lines = selected(self.lineFilter);
    self.lineFilter = {};
    if (lines.length !== 1 || lines[0] !== line) self.lineFilter[line] = true;
    applyFilters();
  }

  function toggleD6() {
    if (is_D6_shown()) hide_D6();
    else draw_D6();
  }

  // D6 stations are only on the map while D6 or a story path through them is shown
  function isD6StationVisible(station) {
    return is_D6_shown() || shown_story_stations.indexOf(station.display.station_id) !== -1;
  }

  function closeStation() {
    if (self.station == null) return;
    self.station = null;
    self.faction = null;
    self.selectedItem = null;
    self.searchText = '';
    // Bring back the search box if the panel was collapsed
    self.toggle = true;
    self.toggled = false;
  }

  // Scroll the map so that the element is centered, ignoring coveredLeft pixels on the left
  function centerOn(element, coveredLeft, duration) {
    var holder = document.getElementById('canvasHolder');
    var view = holder.getBoundingClientRect();
    var target = element.getBoundingClientRect();

    // On narrow screens the panel covers nearly everything, so use the full width
    if (view.width < coveredLeft * 1.5) coveredLeft = 0;

    var left = holder.scrollLeft + target.left + target.width / 2 - (view.left + (view.width + coveredLeft) / 2);
    var top = holder.scrollTop + target.top + target.height / 2 - (view.top + view.height / 2);

    angular.element(holder).duScrollTo(left, top, duration);
  }

  function highlight_stations(station) {

    self.searchText = station.display.station_name;

    ctx[5].clearRect(0, 0, 2200, 2200);

    ctx[5].lineWidth = 2 * scale;
    ctx[5].strokeStyle = '#FF0000';

    circle(station.display['x_position'] * scale + xShim, station.display['y_position'] * scale + yShim, 12 * scale, 5);
    ctx[5].stroke();

    circle(station.display['x_position'] * scale + xShim, station.display['y_position'] * scale + yShim, 8 * scale, 5);
    ctx[5].stroke();

    // Center the station in the part of the map not covered by the information panel
    centerOn(document.getElementById('link-' + station.display.station_id), self.toggled ? 0 : 408, 500);

    selectedItem(station);
  }


  /**
   *
   * Searchbox functions
   *
   */

  function togglePanel() {
    self.toggle = !self.toggle;
    self.toggled = !self.toggled;
  }

  function toggleOptionPanel() {
    self.showOptions = !self.showOptions;
  }

  function querySearch(query) {
    var searchable = self.stations.concat(self.d6Stations.filter(isD6StationVisible));
    var results = query ? searchable.filter(createFilterFor(query)) : searchable,
      deferred;
    if (self.simulateQuery) {
      deferred = $q.defer();
      $timeout(function() {
        deferred.resolve(results);
      }, Math.random() * 1000, false);
      return deferred.promise;
    } else {
      return results;
    }
  }

  function selectedItem(item) {
    /**
     * Refresh data on Information Panel
     */

    self.toggle = true;

    if (item != null) {
      self.station = item.display;
      self.station_name = StationService.getNameByIdAndLocale(item.display.station_id, self.language);
      self.line = LineService.getById(item.display.line_id);
      self.faction = FactionService.getById(item.display.faction_id);
      self.storyDescriptions = StoryService.getDescriptions(item.display.station_id);
      if (self.line != false) {
        angular.element(document.querySelector('div.widget-pane-section-header-description')).css('background-color', self.line.line_colour);
        angular.element(document.querySelector('md-tabs-canvas')).css('background-color', shadeColor(self.line.line_colour, -20));
      }
      if (self.faction != false)
        angular.element(document.querySelector('div.panel-header-faction')).css('background-color', self.faction.faction_colour);
    }
  }

  function shadeColor(color, percent) { // deprecated. See below.
    var num = parseInt(color.slice(1), 16),
      amt = Math.round(2.55 * percent),
      R = (num >> 16) + amt,
      G = (num >> 8 & 0x00FF) + amt,
      B = (num & 0x0000FF) + amt;
    return "#" + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 + (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 + (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1);
  }

  function searchTextChange(text) {
    var station = StationService.getByName(text);
    if (!station) {
      self.station = null;
      self.faction = null;
    }
  }

  function selectedItemChange(item) {
    /**
     * Refresh data on Information Panel
     */
    self.toggle = true;

    if (item != null) {
      self.station = item.display;
      self.station_name = StationService.getNameByIdAndLocale(item.display.station_id, self.language);
      highlight_stations(item);
      self.line = LineService.getById(item.display.line_id);
      self.faction = FactionService.getById(item.display.faction_id);
      self.storyDescriptions = StoryService.getDescriptions(item.display.station_id);
      if (self.line != false) {
        angular.element(document.querySelector('div.widget-pane-section-header-description')).css('background-color', self.line.line_colour);
        angular.element(document.querySelector('md-tabs-canvas')).css('background-color', shadeColor(self.line.line_colour, -20));
      }
      if (self.faction != false)
      // This should be handled "the angular way"
        angular.element(document.querySelector('div.panel-header-faction')).css('background-color', self.faction.faction_colour);
    }
  }

  /**
   * Build `stations` list of key/value pairs
   */
  function toItems(stations) {
    return stations.map(function(station) {
      return {
        value: station.station_name.toLowerCase(),
        display: station
      };
    });
  }

  /**
   * Create filter function for a query string
   */
  function createFilterFor(query) {
    var lowercaseQuery = angular.lowercase(query);
    return function filterFn(station) {
      return (station.value.indexOf(lowercaseQuery) === 0);
    };
  }
});
