app.controller('MapController', function($scope, $document, FactionService, LineService, StationService) {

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
  self.stations = loadAll();

  // Map
  centerOn(document.getElementById('mapContent'), 0, 0);
  self.highlight_stations = highlight_stations;
  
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
  self.applyFactionFilter = applyFactionFilter;
  self.clearFactionFilter = clearFactionFilter;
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
    applyFactionFilter();
    self.station = null;
  }

  // Faction filter functions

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

  function selectedFactions() {
    return self.filterableFactions.filter(function(faction) {
      return self.factionFilter[faction.id];
    }).map(function(faction) {
      return faction.id;
    });
  }

  function isFiltered() {
    return selectedFactions().length > 0;
  }

  function applyFactionFilter() {
    filter_factions(selectedFactions());
  }

  function clearFactionFilter() {
    self.factionFilter = {};
    applyFactionFilter();
  }

  /**
   *
   * Map functions
   *
   */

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
    var results = query ? self.stations.filter(createFilterFor(query)) : self.stations,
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
  function loadAll() {
    var allstations = StationService.getList();
    return allstations.map(function(station) {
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
