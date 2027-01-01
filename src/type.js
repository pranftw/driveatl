// One local variable font for the UI, map labels and decorative canvases.
// Road lettering and control symbols have their own vector outlines.
export function loadGeist(dataURL){
 const geist=new FontFace('Geist','url("'+dataURL+'") format("woff2")',{weight:'100 900'})
 document.fonts.add(geist)
 return geist.load()
}
