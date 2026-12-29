// This file holds the books and games, and the path the story takes through the metro in each of them.
//
// STORY - (Books and games, in the order they are shown in the options)
//     story_id - (unique string id, also used in story.js)
//     story_name
//     story_type - ("book" or "game")
//     story_path - (list of stops, empty = the button in the options is disabled)
//
// STOP - (One step of a story path)
//     station - (station_id, also works for D6 stations)
//     via - (how the station is reached from the stop before, not needed for the first stop)
//         "metro"   - follow the metro lines, changing lines at interchanges. The stations in between
//                     are added automatically. Add them as stops to force a certain route.
//         "d6"      - follow the D6 lines
//         "tunnel"  - direct connection which is not part of a line
//         "surface" - direct connection on the surface
//         "vents"   - direct connection through the vents
//     points - (optional, for direct connections: list of [x,y] map positions to pass on the way)

var stories = [{
  "story_id": "book_2033",
  "story_name": "Metro 2033",
  "story_type": "book",
  // TEST - not the path of the book, only there to try out all kinds of connections
  "story_path": [
    {"station": 33},                                             // VDNKH
    {"station": 36, "via": "metro"},                             // PROSPEKT MIRA
    {"station": 131, "via": "surface"},                          // TRUBNAYA
    {"station": 11, "via": "vents", "points": [[590,418]]},      // TSVETNOY BULVAR
    {"station": 12, "via": "metro"},                             // CHEKHOVSKAYA
    {"station": 14, "via": "metro"},                             // BOROVITSKAYA
    {"station": 84, "via": "metro"},                             // BIBLIOTEKA IM. LENINA
    {"station": 202, "via": "tunnel", "points": [[534,638]]},    // KREMLIN (D6)
    {"station": 201, "via": "d6"}                                // GENSHTAB (D6)
  ]
}, {
  "story_id": "book_2034",
  "story_name": "Metro 2034",
  "story_type": "book",
  "story_path": []
}, {
  "story_id": "book_2035",
  "story_name": "Metro 2035",
  "story_type": "book",
  "story_path": []
}, {
  "story_id": "game_2033",
  "story_name": "Metro 2033",
  "story_type": "game",
  "story_path": []
}, {
  "story_id": "game_last_light",
  "story_name": "Metro Last Light",
  "story_type": "game",
  "story_path": []
}]
