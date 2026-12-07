import { Button } from '@mui/material';
import { formatRegion } from '../lib/region.js';

// Optional search area: the user draws a rectangle on the video, and the
// processor only looks inside it.
export default function RegionSection({ region, drawing, onToggleDrawing, onClear }) {
  let help;
  if (drawing) {
    help = 'Drag a box on the video around the area to search. Esc to stop.';
  } else if (region) {
    help = 'Only this area is searched. Colors outside it are ignored, so draw it around everywhere the object can go.';
  } else {
    help = 'Optional. Draw a box to ignore matching colors elsewhere in the frame. Without one, the whole frame is searched.';
  }

  return (
    <div className="panel-section">
      <h2>Search area</h2>
      <div className="row">
        <Button
          variant={drawing ? 'contained' : 'outlined'}
          color={drawing ? 'warning' : 'inherit'}
          onClick={onToggleDrawing}
          aria-pressed={drawing}
          title="Draw search area (A)"
          startIcon={<span aria-hidden="true">⬚</span>}
          sx={{ flex: 'none' }}
        >
          {region ? 'Redraw area' : 'Draw area'}
        </Button>
        {region && (
          <>
            <span className="mono region-label" title="x, y · width × height in video pixels">
              {formatRegion(region)}
            </span>
            <Button size="small" color="inherit" onClick={onClear} sx={{ ml: 'auto' }}>
              Clear
            </Button>
          </>
        )}
      </div>
      <p className="muted small">{help}</p>
    </div>
  );
}
