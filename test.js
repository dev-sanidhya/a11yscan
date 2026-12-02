const T=require('../mktest.js')(__dirname);const {ctx}=T;
const rules=h=>ctx.scan(h).findings.map(f=>f.rule);
// contrast maths
T.near('black on white is 21:1',ctx.ratio([0,0,0],[255,255,255]),21,1e-9);
T.near('white on white is 1:1',ctx.ratio([255,255,255],[255,255,255]),1,1e-9);
T.truthy('#767676 on white passes AA',ctx.ratio(ctx.parseColor('#767676'),[255,255,255])>=4.5);
T.truthy('#777777 on white fails AA',ctx.ratio(ctx.parseColor('#777777'),[255,255,255])<4.5);
T.eq('hex3',ctx.parseColor('#fff'),[255,255,255]);T.eq('hex6',ctx.parseColor('#0a0b0c'),[10,11,12]);T.eq('rgb()',ctx.parseColor('rgb(1, 2, 3)'),[1,2,3]);T.eq('named',ctx.parseColor('Black'),[0,0,0]);T.eq('unknown',ctx.parseColor('banana'),null);
T.eq('attr double quotes',ctx.attr('<img alt="x">','alt'),'x');T.eq('attr single quotes',ctx.attr("<img alt='y'>",'alt'),'y');T.eq('attr empty value',ctx.attr('<img alt="">','alt'),'');T.eq('attr missing',ctx.attr('<img>','alt'),null);
// each rule, hit and clean
T.truthy('missing lang',rules('<html><body><main></main></body></html>').indexOf('Language')>-1);
T.eq('lang present',rules('<html lang="en"><body><main></main></body></html>').indexOf('Language'),-1);
T.truthy('missing main',rules('<html lang="en"><body></body></html>').indexOf('Landmarks')>-1);
T.truthy('image without alt',rules('<img src="a.jpg">').indexOf('Image alt')>-1);
T.eq('image with empty alt is decorative and fine',rules('<img src="a.jpg" alt="">').indexOf('Image alt'),-1);
T.truthy('unlabelled input',rules('<input type="text" name="q">').indexOf('Form label')>-1);
T.eq('input with label for',rules('<label for="q">Q</label><input id="q" type="text">').indexOf('Form label'),-1);
T.eq('input with aria-label',rules('<input type="text" aria-label="Search">').indexOf('Form label'),-1);
T.eq('hidden and submit inputs ignored',rules('<input type="hidden"><input type="submit">').indexOf('Form label'),-1);
T.truthy('empty button',rules('<button></button>').indexOf('Unnamed control')>-1);
T.eq('button with text',rules('<button>Save</button>').indexOf('Unnamed control'),-1);
T.eq('icon button with aria-label',rules('<button aria-label="Close"><svg></svg></button>').indexOf('Unnamed control'),-1);
T.eq('link wrapping an image with alt',rules('<a href="/"><img src="l.png" alt="Home"></a>').indexOf('Unnamed control'),-1);
T.truthy('vague link text',rules('<a href="/x">Click here</a>').indexOf('Link text')>-1);
T.truthy('skipped heading',rules('<h1>A</h1><h3>B</h3>').indexOf('Heading order')>-1);
T.eq('sequential headings',rules('<h1>A</h1><h2>B</h2><h3>C</h3>').indexOf('Heading order'),-1);
T.truthy('two h1',rules('<h1>A</h1><h1>B</h1>').indexOf('Headings')>-1);
T.truthy('positive tabindex',rules('<div tabindex="2">x</div>').indexOf('Tab order')>-1);
T.eq('tabindex 0 is fine',rules('<div tabindex="0">x</div>').indexOf('Tab order'),-1);
T.truthy('low contrast inline',rules('<p style="color:#999;background:#fff">x</p>').indexOf('Contrast')>-1);
T.eq('good contrast inline',rules('<p style="color:#111;background:#fff">x</p>').indexOf('Contrast'),-1);
// score
T.eq('clean page scores 100',ctx.scan('<html lang="en"><body><main><h1>Hi</h1><p>text</p></main></body></html>').score,100);
const s=ctx.scan(ctx.SAMPLE_INPUTS[0]);
T.truthy('sample scores low',s.score<40);
['Language','Image alt','Form label','Unnamed control','Link text','Heading order','Contrast','Tab order'].forEach(r=>T.truthy('sample trips '+r,s.findings.some(f=>f.rule===r)));
const out=ctx.run(ctx.SAMPLE_INPUTS);T.eq('four stats',out.stats.length,4);T.eq('items match findings',out.items.length,s.findings.length);
T.eq('clean run says so',ctx.run(['<html lang="en"><body><main><h1>Hi</h1></main></body></html>']).items[0].sev,'ok');
T.done();
