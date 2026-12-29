# Where the maps come from

Tag: `MAP-BUILD`. The maps are cartoons drawn over real geography by [`tools/build_map.py`](../tools/build_map.py).

| Part | Real or drawn |
| --- | --- |
| Coast, lakes, rivers | Real: [Natural Earth](https://www.naturalearthdata.com/) 1:10m, public domain |
| Heights (the color bands) | Real: [Terrain Tiles on AWS](https://registry.opendata.aws/terrain-tiles/), which combine public height surveys such as SRTM |
| Green flood land | Worked out from the real heights: land close to the river and hardly any higher than it |
| Lake Qarun | Worked out from the real heights: the bottom of the Faiyum hollow |
| Mountains, dunes, palms | Drawn, but only placed where the real land is high, sandy or green |

The maps show **today's** coast and river. Both have moved over 7,000 years, and Lake Qarun was larger then. Lake Nasser is left out because a modern dam made it.

## Rebuild them

1. In an empty data folder, download and unzip `ne_10m_land`, `ne_10m_lakes` and `ne_10m_rivers_lake_centerlines` from `https://naturalearth.s3.amazonaws.com/10m_physical/<name>.zip`, each into a folder of its own name.
2. Save height tiles as `tiles/<z>_<x>_<y>.png` from `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/<z>/<x>/<y>.png`: zoom 8 for Egypt, zoom 5 for the whole river.
3. Run `python3 tools/build_map.py <data folder> assets/map`.
4. Run `python3 tools/river_line.py`, which writes the line that boats follow on the map of Egypt.
