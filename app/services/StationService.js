app.service('StationService', function($filter) {
  this._stations = stations;
  this._stationNames = station_names;

  this.getList = function() {
    return this._stations;
  };

  // D6 stations which are not at the same place as a station of the main map
  this.getD6List = function() {
    return d6_stations.filter(function(d6Station) {
      return !stations.some(function(station) {
        return station.x_position === d6Station.x_position && station.y_position === d6Station.y_position;
      });
    });
  };

  this.getById = function(id) {
    var found = $filter('filter')(this._station, {
      station_id: id
    }, true);
    if (found.length) {
      return found[0];
    } else {
      return false;
    }
  };

  this.getNameByIdAndLocale = function(id, lang) {
    var found = $filter('filter')(this._stationNames, {
      station_id: id, name_set: lang
    }, true);
    if (found.length) {
      return found[0];
    } else {
      return false;
    }
  };

  this.getByName = function(name) {
    var found = $filter('filter')(this._stations.concat(this.getD6List()), {
      station_name: name
    }, true);
    if (found.length) {
      return found[0];
    } else {
      return false;
    }
  };
});
