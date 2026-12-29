// draws the paths of the books and games (assets/data/story_paths.js) on their own canvas

// the first selected story is red
var story_colours = ['#E10600', '#1565FF', '#00933B', '#A100C2', '#FF7A00'];

// the ways to get from station to station which need an explanation in the legend
var story_connections = [
	{id: 'surface', name: 'On the surface'},
	{id: 'vents',   name: 'Through the vents'},
	{id: 'tunnel',  name: 'Off the metro lines'},
	{id: 'd6',      name: 'D6'}
];

var shown_stories = []; // [{story, colour}]
var shown_story_stations = []; // ids of all stations on these paths

// neighbours of each station: {station_id: [{to, points, length}]}
var story_networks = {};
function get_story_network(via) {
	if (story_networks[via]) return story_networks[via];
	var network = story_networks[via] = {};

	function connect(from,to,points) {
		var length = 0;
		for (var n=1;n<points.length;n++) length += Math.hypot(points[n][0]-points[n-1][0], points[n][1]-points[n-1][1]);
		[[from,to],[to,from]].forEach(function(ends) {
			(network[ends[0].station_id] = network[ends[0].station_id] || []).push({to: ends[1].station_id, points: points, length: length});
		});
	}

	if (via === 'd6') {
		trace_sections(d6_lines, d6_stations).forEach(function(section) { connect(section.from, section.to, section.points); });
	} else {
		get_line_sections().forEach(function(section) { connect(section.from, section.to, section.points); });
		interchange_links.forEach(function(link) {
			var ends = [[link[0]*scale+xShim, link[1]*scale+yShim], [link[2]*scale+xShim, link[3]*scale+yShim]];
			var from = station_at(ends[0][0],ends[0][1]);
			var to = station_at(ends[1][0],ends[1][1]);
			if (from && to) connect(from, to, ends);
		});
	}
	return network;
}

// shortest way between two stations: [{from, to, points}], or null
function find_route(via,from,to) {
	var network = get_story_network(via);
	var distances = {};
	var reachedBy = {};
	var open = [from];
	distances[from] = 0;
	while (open.length) {
		open.sort(function(a,b) { return distances[a]-distances[b]; });
		var here = open.shift();
		if (here === to) break;
		(network[here] || []).forEach(function(edge) {
			var distance = distances[here]+edge.length;
			if (edge.to in distances && distances[edge.to] <= distance) return;
			distances[edge.to] = distance;
			reachedBy[edge.to] = {from: here, to: edge.to, points: edge.points};
			if (open.indexOf(edge.to) === -1) open.push(edge.to);
		});
	}
	if (!(to in distances)) return null;
	var route = [];
	while (to !== from) {
		route.unshift(reachedBy[to]);
		to = reachedBy[to].from;
	}
	return route;
}

// smooth curve through all points
function curve_through(points) {
	if (points.length < 3) return points;
	var curve = [];
	for (var n=0;n<points.length-1;n++) {
		var a = points[n-1] || points[n], b = points[n], c = points[n+1], d = points[n+2] || points[n+1];
		for (var step=0;step<=20;step++) {
			var t = step/20;
			curve.push([0,1].map(function(i) {
				return 0.5*(2*b[i] + (c[i]-a[i])*t + (2*a[i]-5*b[i]+4*c[i]-d[i])*t*t + (3*b[i]-a[i]-3*c[i]+d[i])*t*t*t);
			}));
		}
	}
	return curve;
}

function find_station(id) {
	return findRecord(stations,'station_id',id)[0] || findRecord(d6_stations,'station_id',id)[0];
}

// all parts of a story path between two stations: [{key, via, from, to, points}]
function get_story_parts(story) {
	var parts = [];
	story.story_path.forEach(function(stop,index) {
		if (index === 0) return;
		var from = story.story_path[index-1].station;
		var to = stop.station;
		var via = stop.via;
		var route = null;
		if (!find_station(from) || !find_station(to)) {
			console.warn(story.story_id+': unknown station in the connection '+from+' -> '+to);
			return;
		}
		if (via === 'metro' || via === 'd6') {
			route = find_route(via,from,to);
			if (!route) {
				console.warn(story.story_id+': no '+via+' connection '+from+' -> '+to+', drawing it as a tunnel');
				via = 'tunnel';
			}
		}
		if (!route) {
			var ends = [find_station(from), find_station(to)].map(function(s) { return [s.x_position,s.y_position]; });
			var points = [ends[0]].concat(stop.points || [], [ends[1]]).map(function(p) { return [p[0]*scale+xShim, p[1]*scale+yShim]; });
			// always from the lower to the higher id, so that parallel paths stay on their side
			if (from > to) points.reverse();
			route = [{from: from, to: to, points: curve_through(points)}];
		}
		route.forEach(function(part) {
			var key = via+' '+Math.min(part.from,part.to)+' '+Math.max(part.from,part.to);
			if (parts.some(function(other) { return other.key === key; })) return;
			parts.push({key: key, via: via, from: part.from, to: part.to, points: part.points});
		});
	});
	return parts;
}

// move a line sideways
function shift_points(points,distance) {
	if (!distance) return points;
	return points.map(function(point,index) {
		var a = points[Math.max(0,index-3)], b = points[Math.min(points.length-1,index+3)];
		var length = Math.hypot(b[0]-a[0],b[1]-a[1]) || 1;
		return [point[0]-(b[1]-a[1])/length*distance, point[1]+(b[0]-a[0])/length*distance];
	});
}

function draw_story_line(context,via,points,colour) {
	context.save();
	context.lineJoin = 'round';
	context.lineCap = 'round';
	context.lineWidth = 6.5*scale;
	stroke_points(context, points, via === 'd6' ? '#000000' : '#FFFFFF');
	context.lineWidth = 4*scale;
	if (via === 'd6') {
		stroke_points(context, points, colour);
		context.lineWidth = 1.2*scale;
		stroke_points(context, points, '#F9C010');
	} else {
		if (via === 'surface') { context.lineCap = 'butt'; context.setLineDash([8*scale, 4*scale]); }
		if (via === 'vents')   { context.setLineDash([0, 6*scale]); }
		if (via === 'tunnel')  { context.lineWidth = 2*scale; }
		stroke_points(context, points, colour);
	}
	context.restore();
}

// sun for the surface, grille for the vents
function draw_story_badge(context,via,x,y,colour) {
	if (via !== 'surface' && via !== 'vents') return;
	context.save();
	context.translate(x,y);
	context.scale(scale,scale);
	context.lineCap = 'round';
	context.strokeStyle = context.fillStyle = colour;
	context.lineWidth = 1.5;
	context.beginPath();
	context.arc(0,0,8,0,rad(360));
	context.save();
	context.fillStyle = '#FFFFFF';
	context.fill();
	context.restore();
	context.stroke();
	context.beginPath();
	if (via === 'surface') {
		context.arc(0,0,2.2,0,rad(360));
		context.fill();
		context.beginPath();
		for (var angle=0;angle<360;angle+=45) {
			context.moveTo(3.8*Math.cos(rad(angle)), 3.8*Math.sin(rad(angle)));
			context.lineTo(5.5*Math.cos(rad(angle)), 5.5*Math.sin(rad(angle)));
		}
	} else {
		[[-3,3.5],[0,5],[3,3.5]].forEach(function(slat) {
			context.moveTo(-slat[1],slat[0]);
			context.lineTo(slat[1],slat[0]);
		});
	}
	context.stroke();
	context.restore();
}

// show the paths of these stories: [{story, colour}]
function show_stories(selected) {
	shown_stories = selected;
	draw_stories();
}

function draw_stories() {
	var storyCtx = document.getElementById('storyCanvas').getContext('2d');
	storyCtx.clearRect(0, 0, 2200, 2200);
	shown_story_stations = [];
	if (!shown_stories.length) return;

	// fade out the map, unless the filters or D6 already do
	if (!map_filtered && !is_D6_shown()) {
		storyCtx.globalAlpha = 0.75;
		storyCtx.fillStyle = '#EDE9DD';
		storyCtx.fillRect(0, 0, 2200, 2200);
		storyCtx.globalAlpha = 1;
	}
	storyCtx.textBaseline = 'middle';

	var users = {}; // colours of the paths using a part
	var shown = {};
	var paths = shown_stories.map(function(entry) {
		var parts = get_story_parts(entry.story);
		parts.forEach(function(part) {
			(users[part.key] = users[part.key] || []).push(entry.colour);
			shown[part.from] = shown[part.to] = true;
		});
		return {colour: entry.colour, parts: parts};
	});

	shown_story_stations = Object.keys(shown).map(Number);

	// paths using the same part are drawn side by side
	var badges = [];
	paths.forEach(function(path) {
		path.parts.forEach(function(part) {
			var lanes = users[part.key];
			var points = shift_points(part.points, (lanes.indexOf(path.colour)-(lanes.length-1)/2)*5*scale);
			draw_story_line(storyCtx, part.via, points, path.colour);

			var middle = points[Math.floor(points.length/2)];
			if (points.length === 2) middle = [(points[0][0]+points[1][0])/2, (points[0][1]+points[1][1])/2];
			var side = (lanes.indexOf(path.colour)-(lanes.length-1)/2)*18*scale;
			badges.push([part.via, middle[0]+side, middle[1], path.colour]);
		});
	});
	badges.forEach(function(badge) { draw_story_badge(storyCtx, badge[0], badge[1], badge[2], badge[3]); });

	// the drawing functions always use the main map canvases, so swap those while drawing
	var mapCtx = ctx;
	ctx = [storyCtx, storyCtx, storyCtx, storyCtx, storyCtx, storyCtx];
	try {
		var shownStations = shown_story_stations.map(find_station);
		shownStations.forEach(function(s) { station(s.x_position, s.y_position, s.faction_id, s.symbol_id); });
		shownStations.forEach(function(s) { name_station(s.station_id, s.label_point, s.x_position, s.y_position); });
	} finally {
		ctx = mapCtx;
	}
}
