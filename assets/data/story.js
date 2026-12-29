// This file holds what happens at the stations in the books and games.
//
// station_id -> { story_id -> description }
//
// The story_ids are defined in story_paths.js:
//     book_2033, book_2034, book_2035, game_2033, game_last_light
//
// D6 stations: 200 DOM PRAVITELSTVA, 201 GENSHTAB, 202 KREMLIN. The D6 stations PARK POBEDY and MAYAKOVSKAYA
// are at the same place as 194 and 142 on the main map, so use those ids.

// Example:
//   33: {
//     "book_2033": "What happens at VDNKH in the book.",
//     "game_2033": "What happens at VDNKH in the game."
//   }

var story_descriptions = {
}
