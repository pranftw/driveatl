import pmndrs from '../LICENSE.pmndrs.md?raw'
import ocean from '../LICENSE.oceandrive.md?raw'
import three from '../node_modules/three/LICENSE?raw'
import lucide from '../node_modules/lucide/LICENSE?raw'
import geist from '../node_modules/@fontsource-variable/geist/LICENSE?raw'

// Pranav's inline link mark uses the full square, from baseline to cap height.
const linkArrow='<svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M.6 .6H9.4V9.4M.6 9.4L9.4 .6"/></svg>'
export const credits=`<div class="credits">
  <div class="byline">
    <span>Idea by <a href="https://pranavsastry.com/" rel="author noopener noreferrer" target="_blank">Pranav${linkArrow}</a></span>
    <span aria-hidden="true">·</span>
    <span>Built by <strong>ChatGPT</strong></span>
  </div>
  <div>Based on <a href="https://github.com/pmndrs/racing-game" rel="noopener noreferrer" target="_blank">pmndrs/racing-game${linkArrow}</a></div>
</div>`

export const notices=[['pmndrs/racing-game',pmndrs],['Ocean Drive',ocean],['Three.js',three],['Lucide',lucide],['Geist',geist]]
notices.push(['Atlanta streets','Peachtree Street and the surrounding map use simplified 2025 TIGER/Line road centerlines from the U.S. Census Bureau, Fulton County, Georgia. Lane markings, traffic and control timing are training examples. https://www2.census.gov/geo/tiger/TIGER2025/ROADS/tl_2025_13121_roads.zip'],['Road and verge surfaces','Poly Haven CC0 assets. Asphalt 02 by Rob Tuytel, https://polyhaven.com/a/asphalt_02. Grass Ground by Charlotte Baglioni, https://polyhaven.com/a/grass_ground.'])
