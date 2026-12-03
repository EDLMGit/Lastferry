# Nell’s working skiff

The empty tender has a square transom, a raised stem, three bands of lapstrake planking, pale gunwales and two timber thwarts. Its sea-green hull and open interior distinguish it from the yellow ferry. The working line runs from the skiff’s bow eye to the ferry’s stern bitt or to a cleat on the dock. A separate pair of short wake streaks follows the skiff while sailing.

The renderer samples an earlier point on the ferry’s production path. The tender takes the corner after the ferry and then swings onto its stern quarter as the ferry comes alongside. At each dry mooring it can be drawn into a separate berth. Its parked bow points at the dock cleat. With Reduced Motion the same final positions settle without the wake. Undo uses the restored game state and the ferry’s heading history.

The [geometry tests](../../tests/unit/nells-tow-clearance.test.ts) sweep the projected outlines of the actual meshes at 301 positions per legal tow passage, in both directions and for either starting berth heading. They check separation from the other hull, island footprints and dock piles. Further sweeps check the stationary skiff as the ferry passes alone and the skiff’s turn as its line is taken or secured. These checks caught two tight reverse cast-offs and an earlier parked berth that the ferry could brush on approach. The final placement leaves the ferry’s approach clear.

The [asset gallery](../../asset-gallery.html#nells-working-skiff) shows the runtime model; the story gallery includes the corresponding Harbor log painting. The painting uses the original Nell, lighthouse and water treatments, with a timber pier and the green skiff drawn for this job.
