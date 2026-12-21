// Public surface of the predictions feature ("Tahmin ve gerçek", CLAUDE.md §5).
// Server components read their own data; pages only place them.
export {
  PredictionsPanel,
  PredictionSummary,
  SeasonAccuracyStrip,
  PredictionMarker,
  getSeasonPredictions,
} from "./components/server";
