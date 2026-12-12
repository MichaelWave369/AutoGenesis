# First Boundary · protocol 1

Use seeds 31, 47, 59, 71, 83, 97, 109, 127 and 149. Run the original rule and a resource-limited variant on 240 × 144. For each seed and rule, evolve identical twins for 800 ticks. Rotate the center 5 × 5 by six phases in one twin only. Sample immediately and after 12, 60, 120 and 240 more ticks.

Primary outcome at +240 is the number of differing sites after subtracting the most frequent phase offset (lowest wins ties). Zero means phase recovery, 1–25 residual, above 25 spread by site count. Also report differing resource sites and changed directed phase differences on right and down edges, counting each link once. These are measurements of disturbance, not proof of autonomous boundaries. Compare matched seeds descriptively. No seed exclusions.

Variant starts with 16 units per site. Each tick exchange floor(abs(difference)/8) from richer to poorer along each cardinal link using old values. Add 2 units per site in the left half and 1 elsewhere, lose 1 everywhere. Pay 2 from available units for a successful phase advance. Cap remaining stock at 32. The supply step is imposed and must never be counted as a discovered boundary.
