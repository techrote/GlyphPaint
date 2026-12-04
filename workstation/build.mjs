import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const base='983880c7d7a05bf639a49db73f1fa3cdb165d436';
const legacy=execFileSync('git',['show',base+':GlyphPaint.html'],{encoding:'utf8',maxBuffer:4*1024*1024});
const read=p=>readFileSync('workstation/'+p,'utf8');
const script=p=>read(p).replace('export default ','');
const test=read('core.test.mjs');
const tf=test.slice(test.indexOf('function GlyphTests'),test.indexOf('\nconst results=GlyphTests'));
const js="/* Embedded experimental workstation: generated from workstation/core.mjs, core.test.mjs, gallery.mjs and ui.mjs. */\n"+script('core.mjs')+'\n'+tf+'\n'+script('gallery.mjs')+'\n'+script('ui.mjs').trimEnd()+'\nGlyphWorkstation(GlyphCore(),GlyphTests,GlyphGallery);\n';
new Function(js);
const html=legacy.replace('</body>','<script>\n'+js+'</script>\n</body>');
if(process.argv.includes('--check')){if(html!==readFileSync('GlyphPaint.html','utf8'))throw Error('Standalone HTML is not reproducible from accepted baseline + workstation sources');console.log('Exact source assembly PASS')}
else writeFileSync('GlyphPaint.html',html);
